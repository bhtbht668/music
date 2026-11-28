# BHT Chat2 部署说明

## 第一阶段：暂不启用附件

- Cloudflare Workers 名称：`chat2`
- Cloudflare 项目根目录：`chat2`
- D1 数据库：`bht-chat-db`
- D1 Database ID 已写入 `wrangler.jsonc`
- 当前不配置 R2，聊天、好友、群组和管理后台可先部署；附件上传与下载会提示暂未启用。
- `migrations/0002_attachments.sql` 保留，不能删除；附件元数据表仍由迁移创建。

Cloudflare Workers Builds 建议设置：

- Root directory：`chat2`
- Build command：`npm run build`
- Deploy command：`npm run db:remote && npm run deploy`

首次部署会先应用 D1 迁移，再部署 Worker。后续部署重复执行迁移命令时，Wrangler 只会应用尚未执行的迁移。

## 第二阶段：恢复附件上传与下载

1. 在 Cloudflare R2 创建 bucket：`bht-chat-uploads`。
2. 在 `wrangler.jsonc` 的顶层配置中恢复 R2 binding：

```jsonc
"r2_buckets": [
  { "binding": "UPLOADS", "bucket_name": "bht-chat-uploads" }
],
```

3. 前端 `public/app.js` 中恢复聊天输入框旁的文件选择按钮、`#file` input，以及 `$('#file').onchange=uploadFile` 事件绑定。
4. 管理后台 `public/admin.js` 的附件记录操作列可恢复下载链接。
5. 重新部署。Worker 的附件上传、普通下载和管理员下载逻辑仍保留在 `src/worker.ts` 中；当 R2 binding 存在时会自动启用。

注意：不要删除 `migrations/0002_attachments.sql`，也不要改动仓库中的旧版 `chat/` 目录或旧 Worker。
