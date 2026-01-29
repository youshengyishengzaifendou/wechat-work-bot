/**
 * 企业微信AI机器人 - 主入口
 */
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const logger = require('./utils/logger');
const weworkRoutes = require('./routes/wework');

const app = express();
const PORT = process.env.PORT || 3000;

// 打印欢迎信息
function printBanner() {
  const banner = `
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║       企业微信AI机器人 - WeChat Work AI Bot                 ║
║                  Version 1.0                             ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
`;
  console.log(banner);
}

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.text({ type: 'text/xml' })); // 企业微信发送XML格式

// 请求日志
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// 路由
app.use('/api', weworkRoutes);

// 首页
app.get('/', (req, res) => {
  res.json({
    service: '企业微信AI机器人',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      callback: 'POST /api/wework/callback',
      health: 'GET /api/health',
      test: 'POST /api/test/send'
    }
  });
});

// 错误处理
app.use((err, req, res, next) => {
  logger.error('服务器错误:', err.message);
  res.status(500).json({
    success: false,
    error: '服务器内部错误'
  });
});

// 启动服务
app.listen(PORT, () => {
  printBanner();
  logger.info('='.repeat(60));
  logger.info(`✅ 服务启动成功`);
  logger.info(`📍 端口: ${PORT}`);
  logger.info(`🔗 URL: http://localhost:${PORT}`);
  logger.info(`📚 企业ID: ${process.env.CORP_ID}`);
  logger.info(`🤖 AgentId: ${process.env.AGENT_ID}`);
  logger.info('='.repeat(60));
});

module.exports = app;
