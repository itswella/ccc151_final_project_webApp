import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'budget_buddy',
});

async function seed() {
  const connection = await pool.getConnection();

  try {
    const demoEmail = 'demo@budgetbuddy.com';
    const demoPassword = 'Demo1234';

    const [existingUsers] = await connection.query('SELECT id FROM users WHERE email = ?', [demoEmail]);
    let userId;

    if (existingUsers.length > 0) {
      userId = existingUsers[0].id;
      console.log('Demo user already exists:', demoEmail);
    } else {
      const passwordHash = bcrypt.hashSync(demoPassword, 10);
      const [result] = await connection.query(
        'INSERT INTO users (email, first_name, last_name, gender, birthdate, password_hash) VALUES (?, ?, ?, ?, ?, ?)',
        [demoEmail, 'Demo', 'User', 'Other', '1990-01-01', passwordHash]
      );
      userId = result.insertId;
      console.log('Created demo user:', demoEmail);
      console.log('Demo password:', demoPassword);
    }

    const demoExpenses = [
      { description: 'Grocery shopping', amount: 1250.0, category: 'Groceries', notes: 'Fresh ingredients for the week' },
      { description: 'Utility bill', amount: 900.0, category: 'Utilities', notes: 'Electricity and internet' },
      { description: 'Dinner out', amount: 550.0, category: 'Dining', notes: 'Team celebration dinner' },
    ];

    const demoIncomes = [
      { description: 'Salary', amount: 30000.0, category: 'Salary' },
      { description: 'Freelance side gig', amount: 4200.0, category: 'Freelance' },
    ];

    const demoWallets = [
      { provider: 'GCASH', balance: 4200.0 },
      { provider: 'PayMaya', balance: 1200.0 },
    ];

    for (const expense of demoExpenses) {
      const [rows] = await connection.query(
        'SELECT id FROM expenses WHERE user_id = ? AND description = ? AND amount = ? LIMIT 1',
        [userId, expense.description, expense.amount]
      );
      if (rows.length === 0) {
        await connection.query(
          'INSERT INTO expenses (user_id, description, amount, category, notes) VALUES (?, ?, ?, ?, ?)',
          [userId, expense.description, expense.amount, expense.category, expense.notes]
        );
      }
    }

    for (const income of demoIncomes) {
      const [rows] = await connection.query(
        'SELECT id FROM incomes WHERE user_id = ? AND description = ? AND amount = ? LIMIT 1',
        [userId, income.description, income.amount]
      );
      if (rows.length === 0) {
        await connection.query(
          'INSERT INTO incomes (user_id, description, amount, category) VALUES (?, ?, ?, ?)',
          [userId, income.description, income.amount, income.category]
        );
      }
    }

    for (const wallet of demoWallets) {
      const [rows] = await connection.query(
        'SELECT id FROM wallets WHERE user_id = ? AND provider = ? LIMIT 1',
        [userId, wallet.provider]
      );
      if (rows.length === 0) {
        await connection.query(
          'INSERT INTO wallets (user_id, provider, balance) VALUES (?, ?, ?)',
          [userId, wallet.provider, wallet.balance]
        );
      }
    }

    console.log('✓ Demo data seeded successfully');
    console.log(`Use ${demoEmail} / ${demoPassword} to sign in.`);
  } catch (error) {
    console.error('Seed error:', error);
  } finally {
    await connection.release();
    await pool.end();
  }
}

seed();
