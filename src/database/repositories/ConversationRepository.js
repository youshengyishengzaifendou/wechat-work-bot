/**
 * AI对话历史数据访问层
 */
const db = require('../mysql');
const logger = require('../../utils/logger');

class ConversationRepository {
  /**
   * 保存对话记录
   */
  async save(conversationData) {
    try {
      const sql = `
        INSERT INTO ai_conversations
        (conversation_id, message_id, wxid, role, content, model, tokens_used)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;

      const values = [
        conversationData.conversation_id,
        conversationData.message_id || null,
        conversationData.wxid,
        conversationData.role,
        conversationData.content,
        conversationData.model || null,
        conversationData.tokens_used || null
      ];

      const [result] = await db.execute(sql, values);
      return result.insertId;
    } catch (error) {
      logger.error('❌ 保存对话记录失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取用户对话历史
   */
  async getHistory(wxid, limit = 10) {
    try {
      // LIMIT不能使用占位符，需要确保是安全的整数
      const safeLimit = parseInt(limit, 10);
      if (isNaN(safeLimit) || safeLimit < 1) {
        throw new Error('Invalid limit parameter');
      }

      const sql = `
        SELECT * FROM ai_conversations
        WHERE wxid = ?
        ORDER BY created_at DESC
        LIMIT ${safeLimit}
      `;

      const [rows] = await db.execute(sql, [wxid]);
      return rows.reverse(); // 按时间正序返回
    } catch (error) {
      logger.error('❌ 获取对话历史失败:', error.message);
      throw error;
    }
  }
}

module.exports = new ConversationRepository();
