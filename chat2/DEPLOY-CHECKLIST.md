# 上线检查清单

- [ ] D1 数据库已创建，wrangler.jsonc 中 database_id 已替换
- [ ] R2 bucket `bht-chat-uploads` 已创建
- [ ] D1 migration 0001、0002、0003 已在 remote 执行
- [ ] 已在 D1 中将专用管理员账号的 `is_admin` 设置为 1
- [ ] 已验证 `/admin.html` 管理员权限保护、封禁/解封、消息查看审计及退出登录
- [ ] Durable Object 首次部署/迁移成功
- [ ] Workers Builds 已连接 GitHub main 分支
- [ ] HTTPS、自定义域名、邮件服务（如需找回密码）已配置
- [ ] 依次执行 `migrations/0001_init.sql`、`migrations/0002_attachments.sql`、`migrations/0003_admin.sql`（或使用 Wrangler migrations）
- [ ] 运行 `python scripts/smoke_test.py` 检查本地数据库结构
- [ ] 测试两个独立账号注册、登录、好友申请（含拒绝后重发）、私聊、群聊和文件上传/下载权限
- [ ] 设置备份、日志、限流、监控与滥用防护
