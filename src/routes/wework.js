/**
 * 企业微信回调路由
 */
const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { getSignature, decrypt } = require('@wecom/crypto');
const MessageService = require('../services/messageService');
const logger = require('../utils/logger');

/**
 * GET /api/callback
 * 验证URL（企业微信后台配置时使用）
 */
router.get('/callback', (req, res) => {
  try {
    const { msg_signature, timestamp, nonce, echostr } = req.query;
    const token = process.env.WEWORK_TOKEN;
    const encodingAESKey = process.env.WEWORK_ENCODING_AES_KEY;

    logger.info('📨 收到企业微信URL验证请求');
    logger.info(`   Signature: ${msg_signature}`);
    logger.info(`   Timestamp: ${timestamp}`);
    logger.info(`   Nonce: ${nonce}`);

    // 验证签名
    const signature = getSignature(token, timestamp, nonce, echostr);

    if (signature !== msg_signature) {
      logger.error('❌ 签名验证失败');
      return res.status(403).send('Signature verification failed');
    }

    // 解密echostr
    const { message } = decrypt(encodingAESKey, echostr);

    logger.info('✅ 企业微信URL验证成功');
    res.send(message);

  } catch (error) {
    logger.error('❌ URL验证失败:', error.message);
    logger.error('   错误详情:', error);
    res.status(500).send('Error');
  }
});

/**
 * POST /api/callback
 * 接收企业微信消息回调
 */
router.post('/callback', async (req, res) => {
  try {
    const messageXML = req.body;

    logger.info('📨 收到企业微信消息回调');
    logger.debug('消息内容:', messageXML);

    // TODO: 解析XML消息
    // 简化处理：假设req.body已被中间件解析为对象
    const message = messageXML;

    // 处理消息
    await MessageService.handleIncomingMessage(message);

    // 企业微信要求返回success或空字符串
    res.send('success');

  } catch (error) {
    logger.error('❌ 处理回调消息失败:', error.message);
    res.send('success'); // 即使失败也返回success，避免企业微信重试
  }
});

/**
 * POST /api/test/send
 * 测试接口：手动发送消息（用于调试）
 */
router.post('/test/send', async (req, res) => {
  try {
    const { from_wxid, content } = req.body;

    if (!from_wxid || !content) {
      return res.status(400).json({
        success: false,
        error: '缺少参数: from_wxid 或 content'
      });
    }

    // 模拟企业微信消息
    const fakeMessage = {
      FromUserName: from_wxid,
      Content: content,
      MsgType: 'text',
      MsgId: `test_${Date.now()}`
    };

    const result = await MessageService.handleIncomingMessage(fakeMessage);

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    logger.error('❌ 测试接口错误:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/health
 * 健康检查
 */
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'wechat-work-bot',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
