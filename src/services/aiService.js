/**
 * AI服务
 * 支持多个AI提供商：Anthropic Claude, OpenAI, 豆包
 */
const axios = require('axios');
const ConversationRepo = require('../database/repositories/ConversationRepository');
const logger = require('../utils/logger');

class AIService {
  constructor() {
    this.provider = process.env.AI_PROVIDER || 'anthropic';

    // 初始化AI配置
    if (this.provider === 'anthropic') {
      this.apiKey = process.env.ANTHROPIC_API_KEY;
      this.baseURL = process.env.ANTHROPIC_BASE_URL;
      this.model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5-20250929';
      logger.info(`✅ Claude配置初始化成功，BaseURL: ${this.baseURL}, Model: ${this.model}`);
    }
    // 可以添加其他provider的初始化
  }

  /**
   * 处理消息并生成AI回复
   */
  async processMessage(messageData) {
    try {
      const { from_wxid, content } = messageData;

      // 获取历史对话（最近5条）
      const history = await ConversationRepo.getHistory(from_wxid, 5);

      // 构建消息上下文
      const messages = this._buildMessages(history, content);

      // 调用AI生成回复
      const aiReply = await this._callAI(messages);

      // 保存对话历史
      const conversationId = `${from_wxid}_${Date.now()}`;
      await this._saveConversation(conversationId, from_wxid, content, aiReply);

      logger.info(`✅ AI处理完成: ${aiReply.substring(0, 50)}...`);
      return aiReply;

    } catch (error) {
      logger.error('❌ AI处理失败:', error.message);
      throw error;
    }
  }

  /**
   * 构建消息列表
   */
  _buildMessages(history, newContent) {
    const messages = [];

    // 添加历史对话
    for (const record of history) {
      messages.push({
        role: record.role === 'assistant' ? 'assistant' : 'user',
        content: record.content
      });
    }

    // 添加当前消息
    messages.push({
      role: 'user',
      content: newContent
    });

    return messages;
  }

  /**
   * 调用AI API
   */
  async _callAI(messages) {
    if (this.provider === 'anthropic') {
      return await this._callClaude(messages);
    }
    // 可以添加其他provider的调用
    throw new Error(`不支持的AI provider: ${this.provider}`);
  }

  /**
   * 调用Claude API
   */
  async _callClaude(messages) {
    try {
      const response = await axios.post(
        `${this.baseURL}/v1/messages`,
        {
          model: this.model,
          max_tokens: 1024,
          messages: messages,
          system: "你是一个智能助手，请用简洁、准确的中文回答用户的问题。"
        },
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json'
          },
          timeout: 30000
        }
      );

      return response.data.content[0].text;
    } catch (error) {
      logger.error('❌ 调用Claude API失败:', error.message);
      if (error.response) {
        logger.error(`   状态码: ${error.response.status}`);
        logger.error(`   响应: ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }

  /**
   * 保存对话历史
   */
  async _saveConversation(conversationId, wxid, userContent, aiReply) {
    // 保存用户消息
    await ConversationRepo.save({
      conversation_id: conversationId,
      wxid: wxid,
      role: 'user',
      content: userContent,
      model: this.model
    });

    // 保存AI回复
    await ConversationRepo.save({
      conversation_id: conversationId,
      wxid: wxid,
      role: 'assistant',
      content: aiReply,
      model: this.model
    });
  }
}

module.exports = new AIService();
