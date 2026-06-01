import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
});

async function initDb() {
  try {
    const connection = await pool.getConnection();
    console.log('Connected to MySQL server');

    const schema = `
      CREATE DATABASE IF NOT EXISTS budget_buddy;
      USE budget_buddy;

      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        first_name VARCHAR(100) DEFAULT NULL,
        middle_name VARCHAR(100) DEFAULT NULL,
        last_name VARCHAR(100) DEFAULT NULL,
        gender VARCHAR(50) DEFAULT NULL,
        birthdate DATE DEFAULT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      ALTER TABLE users
        ADD COLUMN IF NOT EXISTS first_name VARCHAR(100) DEFAULT NULL AFTER email,
        ADD COLUMN IF NOT EXISTS middle_name VARCHAR(100) DEFAULT NULL AFTER first_name,
        ADD COLUMN IF NOT EXISTS last_name VARCHAR(100) DEFAULT NULL AFTER middle_name,
        ADD COLUMN IF NOT EXISTS gender VARCHAR(50) DEFAULT NULL AFTER last_name,
        ADD COLUMN IF NOT EXISTS birthdate DATE DEFAULT NULL AFTER gender,
        ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255) NOT NULL AFTER birthdate,
        ADD COLUMN IF NOT EXISTS created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER password_hash;

      CREATE TABLE IF NOT EXISTS expenses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        description VARCHAR(255) NOT NULL,
        amount DECIMAL(12,2) NOT NULL,
        category VARCHAR(100) NOT NULL DEFAULT 'General',
        notes TEXT DEFAULT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX (user_id)
      );

      CREATE TABLE IF NOT EXISTS incomes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        description VARCHAR(255) NOT NULL,
        amount DECIMAL(12,2) NOT NULL,
        category VARCHAR(100) NOT NULL DEFAULT 'General',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX (user_id)
      );

      CREATE TABLE IF NOT EXISTS wallets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        provider VARCHAR(100) NOT NULL,
        balance DECIMAL(12,2) NOT NULL DEFAULT 0,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX (user_id)
      );
    `;

    await connection.query(schema);
    console.log('✓ Database and tables created/verified');
    await connection.release();
    await pool.end();
  } catch (error) {
    console.error('Database initialization error:', error);
    process.exit(1);
  }
}

initDb();
