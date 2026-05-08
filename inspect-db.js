import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'budget_buddy',
});

async function inspect() {
  const conn = await pool.getConnection();
  try {
    const [schema] = await conn.query('SHOW CREATE TABLE users');
    console.log(schema[0]['Create Table']);
    const [rows] = await conn.query('SELECT COUNT(*) AS count FROM users');
    console.log('user count', rows[0].count);
  } finally {
    await conn.release();
    await pool.end();
  }
}

inspect().catch(err => { console.error(err); process.exit(1); });
