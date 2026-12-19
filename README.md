# OpenRouter Agent (Abasthan Free Tier 专用)

极轻量 Node.js 聊天 Agent，调用 [OpenRouter](https://openrouter.ai) 免费模型（`meta-llama/llama-3.1-8b-instruct:free`），适合部署在 512MB 内存的免费 PaaS（如 Abasthan、Render 免费层等）。

## 功能
- Web 聊天界面（单页）
- 调用 OpenRouter 免费模型
- 简单会话记忆（内存，重启后清空）
- `/health` 健康检查（可配合 Uptime Robot 防免费层休眠）

## 本地运行

```bash
cd openrouter-agent
npm install
export OPENROUTER_API_KEY="sk-or-xxx"
npm start
# 打开 http://localhost:3000
```

## 部署到 Abasthan

1. 把本文件夹上传到 GitHub 仓库（公开或私有均可）
2. 登录 [Abasthan Dashboard](https://dashboard.abasthan.com)
3. 点击 **+ Create App**，选择 **Git 部署**，粘贴你的 GitHub 仓库地址
4. 运行时选择 **Node.js**
5. 在 **Environment Variables** 添加：
   - `OPENROUTER_API_KEY` = 你在 [openrouter.ai/keys](https://openrouter.ai/keys) 申请的 Key
   - `PORT` = `3000`（Abasthan 通常会自动注入，可留空）
6. 部署完成后，应用会跑在你的子域名上，例如：`https://cruelty-idolized-cow.abasthan.app`

## 防止免费层休眠（可选）

如果 Abasthan 免费层在长时间无访问后会休眠，可用 [Uptime Robot](https://uptimerobot.com) 每 5–10 分钟访问一次：
```
https://你的域名.abasthan.app/health
```

## 注意
- 免费模型有额度/速率限制，高并发会受限
- 会话历史仅存在服务器内存，应用重启后会话清空
- 512MB 内存不适合跑重型框架（LangChain 等），此代码仅用原生 Node + Express
