import mysql from 'mysql2/promise';

async function hasColumn(conn, table, column) {
  const [rows] = await conn.query(
    'SELECT COUNT(*) AS count FROM information_schema.COLUMNS WHERE table_schema = ? AND table_name = ? AND column_name = ?',
    ['budget_buddy', table, column]
  );
  return !!rows[0].count;
}

async function migrate() {
  const pool = mysql.createPool({ host: '127.0.0.1', port: 3306, user: 'root', password: '', database: 'budget_buddy' });
  const conn = await pool.getConnection();

  if (await hasColumn(conn, 'expenses', 'userId')) {
    console.log('Renaming expenses.userId to user_id');
    await conn.query('ALTER TABLE expenses CHANGE COLUMN userId user_id INT(11) NOT NULL');
  }
  if (await hasColumn(conn, 'expenses', 'title')) {
    console.log('Renaming expenses.title to description');
    await conn.query('ALTER TABLE expenses CHANGE COLUMN title description VARCHAR(255) NOT NULL');
  }
  if (await hasColumn(conn, 'expenses', 'createdAt')) {
    console.log('Renaming expenses.createdAt to created_at');
    await conn.query('ALTER TABLE expenses CHANGE COLUMN createdAt created_at DATETIME NOT NULL');
  }
  if (!(await hasColumn(conn, 'expenses', 'notes'))) {
    console.log('Adding expenses.notes');
    await conn.query('ALTER TABLE expenses ADD COLUMN notes TEXT DEFAULT NULL AFTER category');
  }

  if (!(await hasColumn(conn, 'wallets', 'id'))) {
    console.log('Creating missing wallets table');
    await conn.query(`CREATE TABLE IF NOT EXISTS wallets (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      provider VARCHAR(100) NOT NULL,
      balance DECIMAL(12,2) NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      INDEX (user_id)
    )`);
  }

  console.log('Schema migration complete');
  await conn.release();
  await pool.end();
}

migrate().catch((err) => {
  console.error('Migration failure:', err);
  process.exit(1);
});