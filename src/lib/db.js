import mysql from 'mysql2';

const pool = mysql.createPool({
  host: process.env.DB_HOST || '192.168.1.10',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '123123',
  database: process.env.DB_NAME || 'knowledge_app',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 获取promise接口
const promisePool = pool.promise();

export default promisePool;