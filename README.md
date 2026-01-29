# 企业微信AI智能机器人

## 📋 项目简介

基于企业微信官方API的智能机器人，集成AI处理、MySQL数据库和向量检索，实现智能客服、知识库问答等功能。

## 🏗️ 技术架构

```
企业微信客户端
    ↓
企业微信服务器 (腾讯)
    ↓ Webhook回调
Node.js服务 (本项目)
    ├─ 企业微信API
    ├─ AI服务 (Claude/GPT/豆包)
    ├─ MySQL数据库
    └─ Qdrant向量检索
```

## ✨ 核心功能

- ✅ 接收企业微信消息回调
- ✅ AI智能回复 (支持Claude/GPT/豆包)
- ✅ 消息持久化存储 (MySQL)
- ✅ 对话上下文记忆
- ✅ 语义搜索 (Qdrant，可选)
- ✅ RAG知识库问答 (可选)

## 📁 项目结构

```
wechat-work-bot/
├── src/
│   ├── config/              # 配置管理
│   ├── services/            # 业务服务
│   │   ├── weworkService.js    # 企业微信API
│   │   ├── aiService.js        # AI服务
│   │   └── messageService.js   # 消息处理
│   ├── database/            # 数据库
│   │   ├── mysql.js
│   │   └── repositories/
│   │       ├── MessageRepository.js
│   │       └── ConversationRepository.js
│   ├── routes/              # API路由
│   │   └── wework.js
│   ├── utils/               # 工具函数
│   │   └── logger.js
│   └── index.js             # 主入口
├── logs/                    # 日志文件
├── .env                     # 环境配置
├── package.json
└── README.md
```

## 🚀 快速开始

### 1. 前置条件

- ✅ Node.js 16+
- ✅ MySQL 8.0+
- ✅ 企业微信管理员权限
- ✅ AI API Key (Claude/OpenAI等)

### 2. 安装依赖

```bash
cd wechat-work-bot
npm install
```

### 3. 配置环境变量

编辑 `.env` 文件：

```env
# 企业微信配置
CORP_ID=ww3d91a0be5a2db75d
AGENT_ID=1000002
CORP_SECRET=t8SreQQLgdIuXo6gHwPAFqRt0HHRGfIARdFwYDAIp-Q

# MySQL配置
DB_HOST=localhost
DB_USER=wechat_user
DB_PASSWORD=WechatBot@2026
DB_NAME=wechat_bot

# AI配置
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=your_api_key_here
```

### 4. 初始化数据库

确保MySQL数据库已创建并运行了建表SQL（参考`整体架构/database_init.sql`）

### 5. 启动服务

```bash
npm start
```

看到以下输出说明启动成功：

```
╔══════════════════════════════════════════════════════════╗
║       企业微信AI机器人 - WeChat Work AI Bot                 ║
╚══════════════════════════════════════════════════════════╝
✅ 服务启动成功
📍 端口: 3000
```

## 🔧 企业微信配置

### 第一步：配置接收消息服务器

1. 登录企业微信管理后台
2. 进入**应用管理** → 选择您的应用
3. 找到**接收消息**配置
4. 填写以下信息：

```
URL: http://您的服务器IP:3000/api/wework/callback
Token: mytoken123456
EncodingAESKey: (点击随机生成)
```

5. 点击保存

**注意**：
- 保存前请确保Node.js服务已启动
- 如果是本地测试，需要使用内网穿透工具（如ngrok）

### 第二步：验证URL

企业微信会发送GET请求验证URL，服务会自动响应。

### 第三步：测试消息接收

1. 在企业微信中向该应用发送消息
2. 查看服务日志，应该能看到：
   ```
   📨 收到消息 | 发送者: xxx | 内容: xxx
   ```

## 📡 API接口

### 企业微信回调

**URL**: `POST /api/wework/callback`
**说明**: 接收企业微信消息回调（由企业微信服务器调用）

### 测试接口

**URL**: `POST /api/test/send`
**说明**: 手动测试消息处理（用于开发调试）

**请求示例**：
```bash
curl -X POST http://localhost:3000/api/test/send \
  -H "Content-Type: application/json" \
  -d '{
    "from_wxid": "test_user",
    "content": "你好，AI助手"
  }'
```

### 健康检查

**URL**: `GET /api/health`
**响应示例**：
```json
{
  "status": "ok",
  "service": "wechat-work-bot",
  "timestamp": "2026-01-22T10:00:00.000Z"
}
```

## 🔍 日志查看

日志文件位置：
- `logs/combined.log` - 所有日志
- `logs/error.log` - 错误日志

实时查看日志：
```bash
tail -f logs/combined.log
```

## ⚙️ 配置说明

### AI提供商选择

在 `.env` 中配置 `AI_PROVIDER`：

**使用Claude**：
```env
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-xxx
ANTHROPIC_MODEL=claude-3-5-sonnet-20241022
```

**使用OpenAI**：
```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-xxx
OPENAI_MODEL=gpt-4
```

### 数据库配置

确保MySQL已创建以下表：
- `wechat_contacts` - 联系人表
- `wechat_messages` - 消息记录表
- `ai_conversations` - AI对话历史表
- `message_process_logs` - 处理日志表
- 其他表...

## 🐛 故障排查

### 问题1: access_token获取失败

**错误信息**：
```
❌ 获取access_token失败
```

**解决方法**：
1. 检查`.env`中的`CORP_ID`和`CORP_SECRET`是否正确
2. 确保网络能访问`https://qyapi.weixin.qq.com`

### 问题2: 企业微信收不到回复

**可能原因**：
- AI服务返回为空
- 网络问题导致发送失败
- 用户ID不正确

**解决方法**：
1. 查看日志文件确认AI是否正常处理
2. 检查`weworkService.js`中的发送日志

### 问题3: 数据库连接失败

**解决方法**：
1. 确认MySQL服务已启动
2. 检查`.env`中的数据库配置
3. 测试数据库连接：
   ```bash
   mysql -h localhost -u wechat_user -p
   ```

## 📊 性能优化建议

1. **启用Redis缓存**（可选）
   - 缓存access_token
   - 缓存用户对话历史

2. **使用消息队列**（高并发场景）
   - 引入RabbitMQ或Redis队列
   - 异步处理消息

3. **数据库优化**
   - 定期清理旧日志
   - 添加必要索引

## 🔒 安全建议

1. ✅ 不要将`.env`文件提交到Git
2. ✅ 使用HTTPS部署生产环境
3. ✅ 定期更新依赖包
4. ✅ 实现消息签名验证（防止伪造请求）

## 📈 后续扩展

- [ ] 接入Qdrant向量数据库
- [ ] 实现RAG知识库问答
- [ ] 支持图片、文件消息处理
- [ ] Web管理后台
- [ ] 消息统计分析

## 📞 技术支持

遇到问题请检查：
1. 日志文件 (`logs/combined.log`)
2. 企业微信管理后台的应用配置
3. 数据库连接状态

---

**版本**: v1.0
**创建日期**: 2026-01-22
**许可**: MIT
