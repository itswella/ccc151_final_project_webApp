import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mysql from 'mysql2/promise';

dotenv.config();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'budget_buddy',
  waitForConnections: true,
  connectionLimit: 10,
});
const jwtSecret = process.env.JWT_SECRET || 'change-this-secret';

function getToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.split(' ')[1];
}

function requireAuth(req, res, next) {
  const token = getToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Missing authorization token' });
  }

  try {
    const payload = jwt.verify(token, jwtSecret);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function createJwt(user) {
  return jwt.sign({ id: user.id, email: user.email }, jwtSecret, { expiresIn: '8h' });
}

app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (email, password_hash, created_at) VALUES (?, ?, NOW())',
      [email, passwordHash]
    );

    const user = { id: result.insertId, email };
    const token = createJwt(user);
    res.json({ token, user });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Unable to register user' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const [rows] = await pool.query('SELECT id, email, password_hash FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = createJwt({ id: user.id, email: user.email });
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Unable to log in' });
  }
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  res.json({ user: req.user });
});

app.get('/api/expenses', requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, description, amount, category, created_at FROM expenses WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json({ expenses: rows });
  } catch (error) {
    console.error('Expenses fetch error:', error);
    res.status(500).json({ error: 'Unable to load expenses' });
  }
});

app.post('/api/expenses', requireAuth, async (req, res) => {
  const { description, amount, category } = req.body;
  if (!description || typeof amount !== 'number') {
    return res.status(400).json({ error: 'Description and numeric amount are required' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO expenses (user_id, description, amount, category, created_at) VALUES (?, ?, ?, ?, NOW())',
      [req.user.id, description, amount, category || 'General']
    );
    const [rows] = await pool.query('SELECT id, description, amount, category, created_at FROM expenses WHERE id = ?', [result.insertId]);
    res.json({ expense: rows[0] });
  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({ error: 'Unable to save expense' });
  }
});

app.get('/api/incomes', requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, description, amount, category, created_at FROM incomes WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json({ incomes: rows });
  } catch (error) {
    console.error('Incomes fetch error:', error);
    res.status(500).json({ error: 'Unable to load incomes' });
  }
});

app.post('/api/incomes', requireAuth, async (req, res) => {
  const { description, amount, category } = req.body;
  if (!description || typeof amount !== 'number') {
    return res.status(400).json({ error: 'Description and numeric amount are required' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO incomes (user_id, description, amount, category, created_at) VALUES (?, ?, ?, ?, NOW())',
      [req.user.id, description, amount, category || 'General']
    );
    const [rows] = await pool.query('SELECT id, description, amount, category, created_at FROM incomes WHERE id = ?', [result.insertId]);
    res.json({ income: rows[0] });
  } catch (error) {
    console.error('Create income error:', error);
    res.status(500).json({ error: 'Unable to save income' });
  }
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
