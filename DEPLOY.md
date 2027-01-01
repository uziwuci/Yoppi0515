# 部署指南 — yoppi0515.eu.cc

本项目采用 **Cloudflare Pages + Pages Functions + D1 数据库** 全栈同源架构，零海外第三方 CDN 依赖，针对中国内地与日本直连访问做了优化。

---

## 一、构建参数

| 配置项 | 值 |
| --- | --- |
| Framework preset | `Vite` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js 版本 | `22`（根目录 `.node-version` 已锁定） |
| D1 绑定变量名 | **`DB`**（区分大小写，必须严格一致） |

---

## 二、创建并初始化 Cloudflare D1 数据库

### 方式 A：使用 Wrangler CLI（推荐）

```bash
# 1. 创建 D1 数据库
npx wrangler d1 create yoppi0515-db

# 2. 执行根目录 schema.sql 初始化表结构
npx wrangler d1 execute yoppi0515-db --remote --file=./schema.sql
```

### 方式 B：在 Cloudflare Dashboard 控制台执行

1. 进入 Cloudflare Dashboard → **Storage & Databases** → **D1 SQL Database** → **Create**。
2. 数据库名称填写 `yoppi0515-db`。
3. 进入新创建的数据库 → **Console** 标签页，将根目录 `schema.sql` 的全部内容粘贴并点击 **Execute**。

---

## 三、在 Cloudflare Pages 中绑定 D1 数据库

1. 进入 **Workers & Pages** → **Create** → **Pages** → 连接本项目 Git 仓库。
2. 配置构建命令为 `npm run build`，输出目录为 `dist`，完成首次部署。
3. 进入该项目 → **Settings** → **Bindings**（或 **Functions → D1 database bindings**）。
4. 添加 D1 数据库绑定：
   - **Variable name**：`DB`
   - **D1 database**：选择刚刚创建的 `yoppi0515-db`
   - 建议 **Production** 与 **Preview** 环境均绑定。
5. 回到 **Deployments** 触发一次 **Retry deployment** 使绑定生效。

---

## 四、绑定自定义域名

1. 进入 Pages 项目 → **Custom domains** → **Set up a custom domain**。
2. 输入 `yoppi0515.eu.cc` 并按提示完成 DNS 解析与 SSL 证书签发。

---

## 五、上线后快速核验

1. 访问 `https://yoppi0515.eu.cc/api/stats`，应返回类似 JSON：
   ```json
   {
     "ok": true,
     "candles": 0,
     "wishes_count": 0,
     "server_time": "...",
     "unlocked": false
   }
   ```
2. 正常页面底部应**不再显示** `Local Preview` 标识（仅在无后端 D1 环境的本地预览中自动降级显示）。
3. 访问 `https://yoppi0515.eu.cc/?preview=0515` 可提前预览零点 5 秒倒数、线香花火、主视觉变身与时间胶囊拆封效果。

---

## 六、后续内容自定义

- **专辑简介与曲目数据**：直接编辑 `src/data/albums.ts`。
- **界面中日双语文案与快捷印章**：直接编辑 `src/data/i18n.ts`。
- **专辑封面与试听链接**：由 `functions/api/album-meta.ts` 动态调用 Apple 官方 iTunes API 获取（仅返回 `mzstatic.com` 封面地址与 Apple Music 链接，仓库内不保存官方图片，并自带纯 CSS 文字封面兜底）。
- **背景音乐音频**：位于 `public/audio/bgm.mp3`（同源加载、`preload="none"`、默认严格静音，需点击右下角开关后淡入播放）。
- **本地带 D1 联调**（可选）：
  ```bash
  npm run build
  npx wrangler d1 execute yoppi0515-db --local --file=./schema.sql
  npx wrangler pages dev dist --d1 DB=yoppi0515-db
  ```

---

## 七、反捣乱防护与 `/admin` 审核后台配置

### 1. 已有 D1 数据库增量迁移（不破坏现有数据）

在 Cloudflare Dashboard → **D1** → `yoppi0515-db` → **Console** 中执行：

```sql
ALTER TABLE wishes ADD COLUMN status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('approved', 'pending', 'blocked'));
CREATE INDEX IF NOT EXISTS idx_wishes_status_id ON wishes (status, id DESC);
CREATE INDEX IF NOT EXISTS idx_wishes_status_skin_id ON wishes (status, skin, id DESC);

-- 隐藏/恢复公开功能增量迁移（不重建表，不破坏现有数据）
ALTER TABLE wishes ADD COLUMN is_hidden INTEGER NOT NULL DEFAULT 0 CHECK (is_hidden IN (0, 1));
CREATE INDEX IF NOT EXISTS idx_wishes_hidden_status_id ON wishes (is_hidden, status, id DESC);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS visit_daily_stats (
  date TEXT NOT NULL,
  country TEXT NOT NULL,
  source TEXT NOT NULL,
  pv INTEGER NOT NULL DEFAULT 0,
  uv INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (date, country, source)
);
```

### 2. Cloudflare Pages 环境变量（Settings → Environment variables）

| 变量名 | 说明 |
| --- | --- |
| `ADMIN_PASSWORD` | 审核后台 `/admin` 登录密码（仅存环境变量，建议设为 Secret 类型，强密码） |
| `REQUIRE_MODERATION` | 初始默认值：`true`（先审后发）或 `false`（未命中屏蔽词直接公开） |
| `BLOCKED_WORDS` | 初始默认逗号分隔屏蔽词列表（可含中/日/英文；后端会自动清洗空格、零宽字符、全角及标点后匹配） |
| `PROXY_SECRET` | 反向代理（如 Caddy）透传 `X-Proxy-Secret` 与 `X-Origin-Client-IP` 时的共享密钥（仅在 Cloudflare Pages 后台设为加密 Secret，**严禁写入 `wrangler.toml`**） |

配置完成后访问 `/admin`（手机竖屏直用，不在首页导航暴露入口）即可：
- 按「待审核 / 已公开 / 已隐藏 / 已拦截」筛选，支持一键隐藏、恢复公开、通过审核或二次确认彻底删除。
- 在「访问数据」标签页查看轻量按日统计（今日与累计 PV/UV、国家/地区分布、流量来源及最近 14 天趋势；按 JST 聚合、过滤常见爬虫、不存原始 IP）。
- 在「规则设置」标签页实时管理审核模式、违禁词处理方式（前台报错拒收 / 静默进已拦截 / 静默丢弃不入库）及屏蔽词增删（支持中/英文逗号批量导入）。保存后持久化写入 D1 `app_settings` 并立即生效，**优先级高于环境变量** `REQUIRE_MODERATION` / `BLOCKED_WORDS`（无需修改环境变量或重新部署）。

