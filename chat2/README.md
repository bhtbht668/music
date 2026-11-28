# BHT Chat — Cloudflare 独立部署版（简体中文）

这是基于先前 HAR 中可恢复的 BHT Chat 前端页面、资源与接口线索重新实现的 Cloudflare 全栈项目。它不是 Airo 原始服务器的镜像：HAR 不包含原站数据库、服务器源代码、密钥或原用户数据，因此后端为独立重建。

## 技术结构

- **Workers + Workers Static Assets**：同一 Worker 托管前端并提供 `/api/*`。
- **D1**：用户、会话、好友关系、群组和消息数据。
- **R2**：头像及附件对象存储。
- **Durable Objects**：聊天房间 WebSocket 广播。
- **GitHub**：保存源码并通过 Cloudflare Workers Builds 自动部署。

Cloudflare 当前推荐新项目使用 Workers Static Assets 托管前端与全栈逻辑；Durable Objects 适合长连接与房间状态。参考官方文档：
- https://developers.cloudflare.com/workers/best-practices/
- https://developers.cloudflare.com/durable-objects/
- https://developers.cloudflare.com/d1/
- https://developers.cloudflare.com/r2/

## 已实现的后端能力

- 注册、登录、退出（服务端撤销当前会话）、会话 Cookie、PBKDF2 密码哈希
- 个人资料修改、用户搜索
- 好友申请、接受和拒绝、拒绝后重新申请、好友列表；双方互相申请时自动匹配为好友
- 私聊会话创建、群组创建、成员列表、邀请校验、成员退出/移除 API
- 管理后台：账号搜索、账号详情、封禁/解封、授予/撤销管理员、软删除账号；查看会话、消息内容、附件记录及受审计的附件下载
- 管理操作审计：记录管理员查看聊天内容、查看账号详情、账号状态变更和附件下载
- 消息发送、历史读取、消息编辑和撤回 API
- R2 文件上传与下载 API（单文件上限 15 MB；上传必须绑定会话，下载必须登录且属于该会话）
- Durable Objects WebSocket 房间广播
- 简体中文登录/注册/聊天界面，桌面与移动布局

## 重要的交付边界（请先阅读）

此版本是可部署的独立重建项目，不代表已经达到可直接承载真实公众用户的生产级 100% 完成状态。当前 UI 已覆盖基础注册登录、好友申请、好友搜索、私聊/群聊创建、消息收发和附件上传入口；群成员管理尚未接入完整可视化操作界面。比如密码找回/邮箱验证、管理员后台的高级配置/批量操作、端到端加密、群成员管理界面、已读回执 UI、可靠的在线状态/断线重连策略、滥用防护和生产级审计尚未完整实现。当前实时层提供 WebSocket 房间广播，但消息历史仍以 D1 为准，前端收到广播后刷新历史。附件下载会验证登录状态及会话成员身份。

上线前必须进行安全审计、负载测试、备份策略配置、邮件服务配置、速率限制与隐私政策/服务条款补齐。不要将此包宣传为已完成独立安全审计的商业级产品。

## 部署方式（GitHub + Cloudflare）

### A. 上传到 GitHub

1. 在 GitHub 创建一个新的 **Public 或 Private** 仓库（例如 `bht-chat`）。
2. 解压本项目 ZIP，把里面的全部文件上传到仓库根目录，提交到 `main` 分支。
3. 仓库根目录必须直接能看到 `package.json`、`wrangler.jsonc`、`src/`、`public/`、`migrations/`。

### B. Cloudflare 创建资源

1. 打开 Cloudflare Dashboard → **Workers & Pages** → Create → Workers。
2. 连接 GitHub，选择刚才的仓库。Build command：`npm run build`；Deploy command：`npx wrangler deploy`。
3. 在 Cloudflare D1 创建数据库，名字填写 `bht-chat-db`。进入数据库设置，复制 Database ID。
4. 把仓库 `wrangler.jsonc` 中 `REPLACE_WITH_D1_DATABASE_ID` 替换成真实 Database ID，再提交。
5. 在 R2 创建 bucket，名字填写 `bht-chat-uploads`。
6. D1 绑定名必须为 `DB`，R2 绑定名必须为 `UPLOADS`。Durable Object 绑定由 wrangler 配置声明，首次部署按 Cloudflare 提示完成迁移。
7. 部署成功后访问 Cloudflare 提供的 `*.workers.dev` 地址。

### C. 应用数据库迁移

在本地安装 Node.js 20+，进入项目目录：

```bash
npm install
npx wrangler login
npx wrangler d1 migrations apply bht-chat-db --remote
npm run build
npx wrangler deploy
```

如果通过 Workers Builds 自动部署，首次部署后仍需执行 D1 migration。不要把 `.dev.vars`、API Token、密码或任何密钥提交到 GitHub。


### 初始化管理员与管理后台

1. 先正常注册一个专用管理员账号。
2. 在 Cloudflare D1 Console 中执行下面的 SQL，将该账号提升为管理员（将邮箱替换为你注册时使用的邮箱）：

```sql
UPDATE users SET is_admin = 1 WHERE email = '你的管理员邮箱';
```

3. 重新登录后，聊天侧栏会出现“管理后台”，也可访问 `/admin.html`。
4. 后台可搜索账号、查看账号资料/好友/所属会话、封禁或解封、授予或撤销管理员、软删除账号；可查看所有会话的消息和附件记录。管理员查看聊天消息、查看账号详情及下载附件会写入 `admin_audit`。
5. 管理员权限不要授予普通运营账号。后台不会显示密码哈希或登录令牌；软删除会保留消息关联记录以避免破坏聊天历史，同时禁用账号并清除邮箱等个人资料字段。

### 数据库迁移说明

迁移文件按顺序执行：`0001_init.sql` 创建核心表，`0002_attachments.sql` 增加附件元数据表及邮箱大小写不敏感唯一索引，`0003_admin.sql` 增加管理员/封禁/软删除字段和后台审计表。已有测试数据的数据库若存在重复邮箱，执行第二个迁移前需要先清理重复记录。

离线检查数据库结构：`python scripts/smoke_test.py`。该脚本仅验证 SQLite/D1 兼容的迁移和基础关系，不等同于 Cloudflare 线上集成测试。

## 本地预览

```bash
npm install
npm run build
npx wrangler dev
```

本地需先执行 `npx wrangler d1 migrations apply bht-chat-db --local`，并按需创建本地 R2 bucket 绑定。

## 当前接口

- `POST /api/register`, `POST /api/login`, `POST /api/logout`, `GET /api/me`
- `PATCH /api/profile`, `GET /api/users/search?q=`
- `GET /api/friends`, `GET/POST /api/friend-requests`, `POST /api/friend-requests/:id`
- `GET/POST /api/conversations`, `GET/POST /api/conversations/:id/messages`
- `GET/POST /api/groups`, `GET/POST /api/groups/:id/members`, `GET/POST /api/groups/:id/messages`
- `PATCH/DELETE /api/messages/:id`, `POST /api/upload`, `GET /api/files/:key`, `GET /api/live/:conversationId`
