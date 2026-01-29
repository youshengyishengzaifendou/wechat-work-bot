/**
 * 消息数据访问层
 */
const db = require('../mysql');
const logger = require('../../utils/logger');

class MessageRepository {
  /**
   * 保存消息
   */
  async save(messageData) {
    try {
      const sql = `
        INSERT INTO wechat_messages
        (message_id, from_wxid, to_wxid, room_wxid, content,
         message_type, is_group, is_self, timestamp, raw_data)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const values = [
        messageData.message_id || null,
        messageData.from_wxid,
        messageData.to_wxid || null,
        messageData.room_wxid || null,
        messageData.content,
        messageData.message_type || 'text',
        messageData.is_group || false,
        messageData.is_self || false,
        messageData.timestamp || Date.now(),
        JSON.stringify(messageData.raw_data || {})
      ];

      const [result] = await db.execute(sql, values);
      logger.info(`✅ 消息已保存，ID: ${result.insertId}`);
      return result.insertId;
    } catch (error) {
      logger.error('❌ 保存消息失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取用户最近消息
   */
  async getRecentMessages(wxid, limit = 10) {
    try {
      const sql = `
        SELECT * FROM wechat_messages
        WHERE from_wxid = ? OR to_wxid = ?
        ORDER BY created_at DESC
        LIMIT ?
      `;

      const [rows] = await db.execute(sql, [wxid, wxid, limit]);
      return rows.reverse(); // 按时间正序返回
    } catch (error) {
      logger.error('❌ 获取历史消息失败:', error.message);
      throw error;
    }
  }

  /**
   * 根据ID查询消息
   */
  async findById(id) {
    const sql = 'SELECT * FROM wechat_messages WHERE id = ?';
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
  }
}

module.exports = new MessageRepository();
