#!/usr/bin/env python3.11
"""
taosheng.cc 的小服务，替代 taosheng.app 上 Cloudflare Pages Functions 的两个接口：

  GET /api/download-apk  跳转到魔搭的最新正式版安装包，并计一次下载
  GET /api/release       最新正式版信息 { version, size, sha256, notes, publishedAt }

下载计数先记在本机 SQLite，每小时把近几天的累计数报给 taosheng.app/api/stats-cc，
汇总进 Cloudflare 的下载统计。报的是累计数，重复报不会重复计，报失败下次自动补上。

只监听 127.0.0.1，由 nginx 转发。只用 Python 标准库。
"""
import datetime
import json
import os
import re
import sqlite3
import sys
import threading
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

RELEASE_BASE = 'https://modelscope.cn/models/OpenRecode/TaoSheng-releases/resolve/master/'
STABLE_VERSION = re.compile(r'^\d+(?:\.\d+)+$')
# 和 functions/api/download-apk.js 保持一致
BOT_UA = re.compile(r'bot|spider|crawl|slurp|preview|headless|python|curl|wget|go-http|okhttp|java/|facebookexternalhit|early hints', re.I)

LISTEN = ('127.0.0.1', int(os.environ.get('CC_PORT', '8787')))
DB_PATH = os.environ.get('CC_STATS_DB', '/var/lib/taosheng-cc/stats.db')
REPORT_URL = os.environ.get('CC_REPORT_URL', 'https://taosheng.app/api/stats-cc')
REPORT_TOKEN = os.environ.get('CC_STATS_TOKEN', '')
REPORT_EVERY = int(os.environ.get('CC_REPORT_EVERY', '3600'))
REPORT_DAYS = 3  # 每次报最近几天（北京时间）的累计数

MANIFEST_TTL = 120  # 秒；魔搭版本信息缓存多久
MANIFEST_STALE = 86400  # 魔搭读不到时，旧数据最多再用多久

_manifest = {'at': 0.0, 'data': None}
_manifest_lock = threading.Lock()
_db_lock = threading.Lock()


def log(*args):
    print(*args, file=sys.stderr, flush=True)


def beijing_day(offset_days=0):
    t = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=8, days=offset_days)
    return t.strftime('%Y-%m-%d')


def db():
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.execute('CREATE TABLE IF NOT EXISTS downloads (day TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, kind))')
    return conn


def manifest():
    """魔搭 update.json，短时缓存；读不到时在一天内用旧的。"""
    with _manifest_lock:
        now = time.time()
        if _manifest['data'] and now - _manifest['at'] < MANIFEST_TTL:
            return _manifest['data']
        try:
            req = urllib.request.Request(RELEASE_BASE + 'update.json', headers={'user-agent': 'taosheng-cc'})
            with urllib.request.urlopen(req, timeout=8) as res:
                m = json.load(res)
            version = m.get('versionName')
            apk = m.get('apk') or {}
            filename = f'TaoSheng-v{version}-arm64.apk'
            if not isinstance(version, str) or not STABLE_VERSION.match(version) or apk.get('file') != filename:
                raise ValueError('魔搭 update.json 里不是有效的正式版')
            _manifest.update(at=now, data=m)
            return m
        except Exception as e:  # noqa: BLE001
            log('读取魔搭版本失败：', e)
            if _manifest['data'] and now - _manifest['at'] < MANIFEST_STALE:
                return _manifest['data']
            raise


def count(ua, referer):
    if not ua or BOT_UA.search(ua):
        kinds = ['bot']
    else:
        kinds = ['all', 'cc']
        if re.search('MicroMessenger', ua, re.I):
            kinds.append('wechat')
        try:
            path = urlparse(referer).path
        except ValueError:
            path = ''
        if re.match(r'^/en(/|$)', path or ''):
            kinds.append('en')
    day = beijing_day()
    with _db_lock, db() as conn:
        conn.executemany(
            'INSERT INTO downloads (day, kind, n) VALUES (?, ?, 1) ON CONFLICT (day, kind) DO UPDATE SET n = n + 1',
            [(day, k) for k in kinds],
        )


def report_once():
    if not REPORT_TOKEN:
        log('没配 CC_STATS_TOKEN，跳过汇总')
        return
    since = beijing_day(-(REPORT_DAYS - 1))
    with _db_lock, db() as conn:
        rows = [{'day': d, 'kind': k, 'n': n} for d, k, n in conn.execute('SELECT day, kind, n FROM downloads WHERE day >= ? ORDER BY day, kind', (since,))]
    if not rows:
        return
    req = urllib.request.Request(
        REPORT_URL,
        data=json.dumps({'rows': rows}).encode(),
        method='POST',
        headers={'content-type': 'application/json', 'authorization': f'Bearer {REPORT_TOKEN}', 'user-agent': 'taosheng-cc'},
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as res:
            log('汇总到 taosheng.app：', res.status, res.read(200).decode(errors='replace'))
    except Exception as e:  # noqa: BLE001
        log('汇总失败，下次再报：', e)


def reporter():
    time.sleep(60)
    while True:
        report_once()
        time.sleep(REPORT_EVERY)


class Handler(BaseHTTPRequestHandler):
    server_version = 'taosheng-cc'
    sys_version = ''

    def send(self, status, body=b'', headers=None):
        self.send_response(status)
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.send_header('content-length', str(len(body)))
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)

    def do_GET(self):  # noqa: N802
        path = urlparse(self.path).path
        if path == '/api/download-apk':
            return self.download()
        if path == '/api/release':
            return self.release()
        return self.send(404, b'not found', {'content-type': 'text/plain; charset=utf-8'})

    def download(self):
        try:
            m = manifest()
        except Exception:  # noqa: BLE001
            msg = '魔搭下载暂时不可用，请稍后重试。ModelScope download unavailable. Please try again later.'
            return self.send(503, msg.encode(), {'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store'})
        try:
            count(self.headers.get('user-agent', ''), self.headers.get('referer', ''))
        except Exception as e:  # noqa: BLE001 计数出错不影响下载
            log('计数失败：', e)
        location = RELEASE_BASE + f"TaoSheng-v{m['versionName']}-arm64.apk"
        return self.send(302, b'', {'location': location, 'cache-control': 'no-store'})

    def release(self):
        try:
            m = manifest()
        except Exception as e:  # noqa: BLE001
            body = json.dumps({'error': str(e)}).encode()
            return self.send(502, body, {'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=30'})
        body = json.dumps({
            'version': m['versionName'], 'size': m['apk'].get('size'), 'sha256': m['apk'].get('sha256'),
            'notes': m.get('notes') or '', 'publishedAt': None,
        }, ensure_ascii=False).encode()
        return self.send(200, body, {'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=600'})

    def log_message(self, fmt, *args):  # nginx 已有访问日志
        pass


def main():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    db().close()
    if len(sys.argv) > 1 and sys.argv[1] == 'report':
        report_once()
        return
    threading.Thread(target=reporter, daemon=True).start()
    log('taosheng-cc 小服务启动', LISTEN)
    ThreadingHTTPServer(LISTEN, Handler).serve_forever()


if __name__ == '__main__':
    main()
