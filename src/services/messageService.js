/**
 * 消息处理服务
 * 整合：消息保存 + AI处理 + 企业微信回复
 */
const MessageRepo = require('../database/repositories/MessageRepository');
const AIService = require('./aiService');
const WeWorkService = require('./weworkService');
const logger = require('../utils/logger');

class MessageService {
  /**
   * 处理收到的企业微信消息
   */
  async handleIncomingMessage(weworkMessage) {
    try {
      const { FromUserName, Content, MsgType, MsgId } = weworkMessage;

      logger.info(`📨 收到消息 | 发送者: ${FromUserName} | 内容: ${Content}`);

      // 1. 格式化消息数据
      const messageData = {
        message_id: MsgId,
        from_wxid: FromUserName,
        content: Content,
        message_type: MsgType || 'text',
        timestamp: Date.now(),
        raw_data: weworkMessage
      };

      // 2. 保存消息到数据库
      const messageId = await MessageRepo.save(messageData);

      // 3. 如果是文本消息，调用AI处理
      if (MsgType === 'text') {
        const aiReply = await AIService.processMessage(messageData);

        // 4. 通过企业微信发送回复
        await WeWorkService.sendTextMessage(FromUserName, aiReply);

        return {
          success: true,
          messageId: messageId,
          reply: aiReply
        };
      }

      return {
        success: true,
        messageId: messageId
      };

    } catch (error) {
      logger.error('❌ 消息处理失败:', error.message);
      throw error;
    }
  }
}

module.exports = new MessageService();
