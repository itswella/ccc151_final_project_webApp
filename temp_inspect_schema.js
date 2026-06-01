import mysql from 'mysql2/promise';

async function inspect() {
  const pool = mysql.createPool({
    host: '127.0.0.1',
    port: 3306,
    user: 'root',
    password: '',
    database: 'budget_buddy',
  });
  const conn = await pool.getConnection();
  for (const table of ['users', 'expenses', 'incomes', 'wallets']) {
    try {
      const [rows] = await conn.query(`SHOW COLUMNS FROM ${table}`);
      console.log('TABLE', table);
      rows.forEach((r) => console.log(r.Field, r.Type, r.Null, r.Extra));
    } catch (e) {
      console.log('ERROR', table, e.message);
    }
  }
  await conn.release();
  await pool.end();
}

inspect().catch((err) => {
  console.error(err);
  process.exit(1);
});