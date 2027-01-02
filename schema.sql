-- yoppi0515 · Cloudflare D1 数据库初始化脚本
-- 说明：全站及数据库不存储任何地区/location 字段。

-- 1. 全站点亮计数表（固定单行 id = 1）
CREATE TABLE IF NOT EXISTS site_stats (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  candles INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

INSERT OR IGNORE INTO site_stats (id, candles) VALUES (1, 0);

-- 2. 祝福卡片与 05.15 时间胶囊表（初始为空）
CREATE TABLE IF NOT EXISTS wishes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT NOT NULL,
  message TEXT NOT NULL,
  skin TEXT NOT NULL DEFAULT 'fluctus' CHECK (skin IN ('fluctus', 'valigia', 'page', 'live')),
  is_capsule INTEGER NOT NULL DEFAULT 0 CHECK (is_capsule IN (0, 1)),
  likes INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('approved', 'pending', 'blocked')),
  is_hidden INTEGER NOT NULL DEFAULT 0 CHECK (is_hidden IN (0, 1)),
  client_ip TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_wishes_created_at ON wishes (id DESC);
CREATE INDEX IF NOT EXISTS idx_wishes_skin_id ON wishes (skin, id DESC);
CREATE INDEX IF NOT EXISTS idx_wishes_status_id ON wishes (status, id DESC);
CREATE INDEX IF NOT EXISTS idx_wishes_status_skin_id ON wishes (status, skin, id DESC);
CREATE INDEX IF NOT EXISTS idx_wishes_hidden_status_id ON wishes (is_hidden, status, id DESC);

-- 3. 基础频率限制计数表（仅存储哈希化 IP 与窗口计数，不含明文 IP）
CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  window_start INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_window ON rate_limits (window_start);

-- 4. 审核与防刷动态规则配置表（持久化保存于 D1，修改后即时生效）
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- 5. 轻量按日访问统计表（按日本时间 JST 聚合，不存原始 IP）
CREATE TABLE IF NOT EXISTS visit_daily_stats (
  date TEXT NOT NULL,
  country TEXT NOT NULL,
  source TEXT NOT NULL,
  pv INTEGER NOT NULL DEFAULT 0,
  uv INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (date, country, source)
);

-- 6. 整站永久封禁 IP 黑名单表（管理后台路径自动放行，防止误封自锁）
CREATE TABLE IF NOT EXISTS banned_ips (
  ip TEXT PRIMARY KEY,
  reason TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_banned_ips_created_at ON banned_ips (created_at DESC);

