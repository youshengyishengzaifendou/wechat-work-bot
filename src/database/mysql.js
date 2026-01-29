/**
 * MySQL数据库连接
 */
const mysql = require('mysql2/promise');
const logger = require('../utils/logger');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'wechat_user',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'wechat_bot',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

// 测试数据库连接
pool.getConnection()
  .then(conn => {
    logger.info('✅ MySQL数据库连接成功');
    conn.release();
  })
  .catch(err => {
    logger.error('❌ MySQL连接失败:');
    logger.error(`   错误代码: ${err.code}`);
    logger.error(`   错误消息: ${err.message}`);
    logger.error(`   连接信息: ${process.env.DB_USER}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
  });

module.exports = pool;
