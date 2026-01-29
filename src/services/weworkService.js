/**
 * 企业微信API服务
 * 负责：
 * 1. 获取access_token
 * 2. 发送消息
 * 3. 管理token刷新
 */
const axios = require('axios');
const logger = require('../utils/logger');

class WeWorkService {
  constructor() {
    this.corpId = process.env.CORP_ID;
    this.corpSecret = process.env.CORP_SECRET;
    this.agentId = process.env.AGENT_ID;

    // access_token缓存
    this.accessToken = null;
    this.tokenExpireTime = 0;

    // 企业微信API基础URL
    this.baseURL = 'https://qyapi.weixin.qq.com/cgi-bin';
  }

  /**
   * 获取access_token
   * 企业微信access_token有效期为7200秒
   */
  async getAccessToken() {
    try {
      // 如果token未过期，直接返回缓存的token
      const now = Date.now();
      if (this.accessToken && now < this.tokenExpireTime) {
        return this.accessToken;
      }

      // 请求新的access_token
      const url = `${this.baseURL}/gettoken`;
      const response = await axios.get(url, {
        params: {
          corpid: this.corpId,
          corpsecret: this.corpSecret
        }
      });

      if (response.data.errcode === 0) {
        this.accessToken = response.data.access_token;
        // 提前5分钟刷新token
        this.tokenExpireTime = now + (response.data.expires_in - 300) * 1000;

        logger.info('✅ 企业微信access_token获取成功');
        return this.accessToken;
      } else {
        throw new Error(`获取access_token失败: ${response.data.errmsg}`);
      }
    } catch (error) {
      logger.error('❌ 获取access_token失败:', error.message);
      throw error;
    }
  }

  /**
   * 发送文本消息
   * @param {string} userId - 用户ID（企业成员UserID或外部联系人ExternalUserID）
   * @param {string} content - 消息内容
   */
  async sendTextMessage(userId, content) {
    try {
      const token = await this.getAccessToken();
      const url = `${this.baseURL}/message/send?access_token=${token}`;

      const data = {
        touser: userId,
        msgtype: 'text',
        agentid: this.agentId,
        text: {
          content: content
        },
        safe: 0
      };

      const response = await axios.post(url, data);

      if (response.data.errcode === 0) {
        logger.info(`✅ 消息发送成功: ${userId}`);
        return {
          success: true,
          msgid: response.data.msgid
        };
      } else {
        logger.error(`❌ 消息发送失败: ${response.data.errmsg}`);
        return {
          success: false,
          error: response.data.errmsg
        };
      }
    } catch (error) {
      logger.error('❌ 发送消息异常:', error.message);
      throw error;
    }
  }

  /**
   * 发送markdown消息
   * @param {string} userId - 用户ID
   * @param {string} content - Markdown内容
   */
  async sendMarkdownMessage(userId, content) {
    try {
      const token = await this.getAccessToken();
      const url = `${this.baseURL}/message/send?access_token=${token}`;

      const data = {
        touser: userId,
        msgtype: 'markdown',
        agentid: this.agentId,
        markdown: {
          content: content
        }
      };

      const response = await axios.post(url, data);

      if (response.data.errcode === 0) {
        logger.info(`✅ Markdown消息发送成功: ${userId}`);
        return { success: true };
      } else {
        logger.error(`❌ Markdown消息发送失败: ${response.data.errmsg}`);
        return { success: false, error: response.data.errmsg };
      }
    } catch (error) {
      logger.error('❌ 发送Markdown消息异常:', error.message);
      throw error;
    }
  }

  /**
   * 获取用户信息
   * @param {string} userId - 用户ID
   */
  async getUserInfo(userId) {
    try {
      const token = await this.getAccessToken();
      const url = `${this.baseURL}/user/get`;

      const response = await axios.get(url, {
        params: {
          access_token: token,
          userid: userId
        }
      });

      if (response.data.errcode === 0) {
        return response.data;
      } else {
        throw new Error(`获取用户信息失败: ${response.data.errmsg}`);
      }
    } catch (error) {
      logger.error('❌ 获取用户信息失败:', error.message);
      throw error;
    }
  }
}

// 导出单例
module.exports = new WeWorkService();
