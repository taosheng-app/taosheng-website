-- 官网 APK 下载计数（D1：taosheng-stats）
-- kind：all = 当天全部真人下载（含 taosheng.cc）；cc = 其中来自 taosheng.cc；wechat = 其中微信内打开；en = 其中来自英文页；bot = 爬虫（不计入 all）
-- 总数：SELECT SUM(n) FROM downloads WHERE kind = 'all';
CREATE TABLE IF NOT EXISTS downloads (
  day  TEXT    NOT NULL,  -- 北京时间 YYYY-MM-DD
  kind TEXT    NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, kind)
);

-- taosheng.cc（国内服务器）报上来的累计数：每天每类报到了多少，用来只加增量（见 functions/api/stats-cc.js）
-- downloads 里的 all/wechat/en/bot 已包含 cc 站；kind = 'cc' 是其中来自 taosheng.cc 的真人下载
CREATE TABLE IF NOT EXISTS cc_totals (
  day  TEXT    NOT NULL,
  kind TEXT    NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, kind)
);
