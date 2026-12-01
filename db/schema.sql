-- 官网 APK 下载计数（D1：taosheng-stats）
-- kind：all = 当天全部真人下载；wechat = 其中微信内打开；en = 其中来自英文页；bot = 爬虫（不计入 all）
-- 总数：SELECT SUM(n) FROM downloads WHERE kind = 'all';
CREATE TABLE IF NOT EXISTS downloads (
  day  TEXT    NOT NULL,  -- 北京时间 YYYY-MM-DD
  kind TEXT    NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, kind)
);
