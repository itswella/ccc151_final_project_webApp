import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import ExpenseIncomeForm from '../components/ExpenseIncomeForm.jsx';
import { formatCurrency } from '../utils/format.js';

function sortRecent(entries) {
  return [...entries].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

function normalizeAmountEntry(item) {
  return { ...item, amount: Number(item.amount) || 0 };
}

function normalizeWallet(item) {
  return { ...item, balance: Number(item.balance) || 0 };
}

function isCurrentMonth(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
}

function getCategoryEmoji(category) {
  const emojiMap = {
    groceries: '🛒',
    food: '🍔',
    transportation: '🚕',
    utilities: '⚡',
    entertainment: '🎬',
    school: '📚',
    health: '🏥',
    shopping: '🛍️',
    salary: '💼',
    freelance: '💻',
  };
  return emojiMap[category?.toLowerCase()] || '💰';
}

function getFinancialHealthScore(totalIncome, totalExpenses, consistentMonths = 3) {
  let score = 50; // base score

  // Savings rate: up to 30 points
  if (totalIncome > 0) {
    const savingsRate = ((totalIncome - totalExpenses) / totalIncome) * 100;
    score += Math.min(30, savingsRate / 3);
  }

  // Expense control: up to 20 points
  if (totalIncome > 0 && totalExpenses <= totalIncome * 0.7) {
    score += 20;
  } else if (totalIncome > 0 && totalExpenses <= totalIncome) {
    score += 10;
  }

  return Math.min(100, Math.max(0, Math.round(score)));
}

function getHealthStatus(score) {
  if (score >= 80) return { label: 'Excellent', emoji: '🟢', color: '#10b981' };
  if (score >= 60) return { label: 'Good', emoji: '🟢', color: '#10b981' };
  if (score >= 40) return { label: 'Fair', emoji: '🟡', color: '#f59e0b' };
  return { label: 'Needs Work', emoji: '🔴', color: '#ef4444' };
}

export default function Home() {
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showIncomeForm, setShowIncomeForm] = useState(false);
  const [walletName, setWalletName] = useState('');
  const [walletBalance, setWalletBalance] = useState('');

  useEffect(() => {
    async function loadEntries() {
      setLoading(true);
      try {
        const [expenseRes, incomeRes, walletRes] = await Promise.all([
          api.get('/api/expenses'),
          api.get('/api/incomes'),
          api.get('/api/wallets'),
        ]);
        setExpenses((expenseRes.expenses ?? []).map(normalizeAmountEntry));
        setIncomes((incomeRes.incomes ?? []).map(normalizeAmountEntry));
        setWallets((walletRes.wallets ?? []).map(normalizeWallet));
      } catch (fetchError) {
        setError(fetchError?.error || 'Unable to load entries');
      } finally {
        setLoading(false);
      }
    }
    loadEntries();
  }, []);

  const addEntry = async (entry) => {
    try {
      const endpoint = entry.type === 'expense' ? '/api/expenses' : '/api/incomes';
      const response = await api.post(endpoint, { description: entry.description, amount: entry.amount, category: entry.category, notes: entry.notes });
      if (entry.type === 'expense') {
        const expense = normalizeAmountEntry(response.expense);
        setExpenses((current) => sortRecent([...(current ?? []), expense]));
      } else {
        const income = normalizeAmountEntry(response.income);
        setIncomes((current) => sortRecent([...(current ?? []), income]));
      }
      setShowExpenseForm(false);
      setShowIncomeForm(false);
    } catch (submitError) {
      setError(submitError?.error || 'Unable to save entry');
    }
  };

  const addWallet = async (event) => {
    event.preventDefault();
    const balanceValue = Number(walletBalance);
    if (!walletName || Number.isNaN(balanceValue)) {
      setError('Provide wallet name and balance.');
      return;
    }
    try {
      const response = await api.post('/api/wallets', { provider: walletName, balance: balanceValue });
      setWallets((current) => [{ ...response.wallet, balance: Number(response.wallet.balance) || 0 }, ...(current ?? [])]);
      setWalletName('');
      setWalletBalance('');
    } catch (submitError) {
      setError(submitError?.error || 'Unable to save wallet');
    }
  };

  // Calculations
  const totalExpenses = useMemo(() => expenses.reduce((sum, item) => sum + item.amount, 0), [expenses]);
  const totalIncome = useMemo(() => incomes.reduce((sum, item) => sum + item.amount, 0), [incomes]);
  const balance = totalIncome - totalExpenses;
  const monthlyExpenses = useMemo(() => expenses.filter((item) => isCurrentMonth(item.created_at)), [expenses]);
  const monthlyIncome = useMemo(() => incomes.filter((item) => isCurrentMonth(item.created_at)), [incomes]);
  const monthlyExpenseTotal = useMemo(() => monthlyExpenses.reduce((sum, item) => sum + item.amount, 0), [monthlyExpenses]);
  const monthlyIncomeTotal = useMemo(() => monthlyIncome.reduce((sum, item) => sum + item.amount, 0), [monthlyIncome]);
  const monthlyBalance = monthlyIncomeTotal - monthlyExpenseTotal;

  const expenseCategories = useMemo(() => {
    const cats = {};
    monthlyExpenses.forEach((item) => {
      const cat = item.category || 'Unspecified';
      cats[cat] = (cats[cat] || 0) + item.amount;
    });
    return Object.entries(cats)
      .map(([name, amount]) => ({ name, amount, percent: monthlyExpenseTotal > 0 ? Math.round((amount / monthlyExpenseTotal) * 100) : 0 }))
      .sort((a, b) => b.amount - a.amount);
  }, [monthlyExpenses, monthlyExpenseTotal]);

  const recentTransactions = useMemo(() => {
    const all = [
      ...expenses.map((e) => ({ ...e, type: 'expense', sign: '-' })),
      ...incomes.map((i) => ({ ...i, type: 'income', sign: '+' })),
    ];
    return sortRecent(all).slice(0, 6);
  }, [expenses, incomes]);

  const financialHealthScore = useMemo(() => getFinancialHealthScore(monthlyIncomeTotal, monthlyExpenseTotal), [monthlyIncomeTotal, monthlyExpenseTotal]);
  const healthStatus = getHealthStatus(financialHealthScore);

  const aiInsight = useMemo(() => {
    if (!expenseCategories.length) return 'Log expenses to get AI insights.';
    const topCat = expenseCategories[0];
    const percentage = topCat.percent;
    const budgetAlert = percentage > 40 ? `You're spending ${percentage}% on ${topCat.name}. Consider reducing by ₱${Math.round(topCat.amount * 0.1)}/month to improve savings.` : `Your spending is well-balanced. Keep it up!`;
    return budgetAlert;
  }, [expenseCategories]);

  const totalWalletBalance = useMemo(() => wallets.reduce((sum, wallet) => sum + Number(wallet.balance), 0), [wallets]);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <h1> Welcome back to Budget Buddy</h1>
          <p>Your personal AI-powered financial assistant</p>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <button className="quick-action-btn income-btn" onClick={() => { setShowExpenseForm(false); setShowIncomeForm(!showIncomeForm); }}>
            + Add Income
          </button>
          <button className="quick-action-btn expense-btn" onClick={() => { setShowIncomeForm(false); setShowExpenseForm(!showExpenseForm); }}>
            + Add Expense
          </button>
          <button className="quick-action-btn wallet-btn" onClick={() => {}}>
            💳 E-Wallet
          </button>
          <button className="quick-action-btn transfer-btn" onClick={() => {}}>
            🔄 Transfer
          </button>
        </div>
      </div>

      {/* Summary Cards with Trends */}
      <section className="summary-cards-grid">
        <div className="summary-card balance-card">
          <div className="card-header">
            <span>💰 Available Balance</span>
          </div>
          <div className="card-amount">{formatCurrency(balance)}</div>
          <div className="card-meta">
            {monthlyBalance >= 0 ? <span className="trend positive">↑ +{formatCurrency(monthlyBalance)} this month</span> : <span className="trend negative">↓ {formatCurrency(monthlyBalance)} this month</span>}
          </div>
        </div>

        <div className="summary-card income-card">
          <div className="card-header">
            <span>📈 Income</span>
          </div>
          <div className="card-amount">{formatCurrency(totalIncome)}</div>
          <div className="card-meta">
            <span className="month-label">Monthly: {formatCurrency(monthlyIncomeTotal)}</span>
          </div>
        </div>

        <div className="summary-card expense-card">
          <div className="card-header">
            <span>📉 Expenses</span>
          </div>
          <div className="card-amount">{formatCurrency(totalExpenses)}</div>
          <div className="card-meta">
            <span className="month-label">Monthly: {formatCurrency(monthlyExpenseTotal)}</span>
          </div>
        </div>

        <div className="summary-card health-card">
          <div className="card-header">
            <span>💚 Financial Health</span>
          </div>
          <div className="health-score">
            <div className="score-number">{financialHealthScore}</div>
            <div className="score-label">{healthStatus.emoji} {healthStatus.label}</div>
          </div>
        </div>
      </section>

      {/* Forms */}
      {showExpenseForm && (
        <div className="form-panel">
          <ExpenseIncomeForm type="expense" onSubmit={addEntry} />
          <button className="close-btn" onClick={() => setShowExpenseForm(false)}>✕ Close</button>
        </div>
      )}

      {showIncomeForm && (
        <div className="form-panel">
          <ExpenseIncomeForm type="income" onSubmit={addEntry} />
          <button className="close-btn" onClick={() => setShowIncomeForm(false)}>✕ Close</button>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Left: Recent Transactions + Expense Breakdown */}
        <div className="dashboard-left">
          {/* Recent Transactions */}
          <section className="card">
            <h2>📊 Recent Transactions</h2>
            {loading ? (
              <p>Loading...</p>
            ) : recentTransactions.length === 0 ? (
              <p className="empty-state">No transactions yet. Add your first expense or income!</p>
            ) : (
              <div className="transaction-list">
                {recentTransactions.map((item) => (
                  <div key={item.id ?? item.created_at} className={`transaction-item ${item.type}`}>
                    <div className="transaction-left">
                      <span className="transaction-emoji">{getCategoryEmoji(item.category)}</span>
                      <div className="transaction-info">
                        <strong>{item.category || 'Unspecified'}</strong>
                        <small>{item.description}</small>
                      </div>
                    </div>
                    <div className="transaction-amount">
                      <span className={item.type}>{item.sign} {formatCurrency(item.amount)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Expense Breakdown */}
          <section className="card">
            <h2>Expense Breakdown</h2>
            {expenseCategories.length === 0 ? (
              <p className="empty-state">Add expenses to see breakdown</p>
            ) : (
              <div className="expense-breakdown">
                {expenseCategories.map((cat) => (
                  <div key={cat.name} className="breakdown-item">
                    <div className="breakdown-header">
                      <span className="category-name">{getCategoryEmoji(cat.name)} {cat.name}</span>
                      <span className="category-percent">{cat.percent}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${cat.percent}%` }} />
                    </div>
                    <span className="category-amount">{formatCurrency(cat.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right: AI Insights + E-Wallets + Budget Goals */}
        <div className="dashboard-right">
          {/* AI Insights */}
          <section className="card insight-card">
            <h2>🤖 AI Insight</h2>
            <p className="insight-text">{aiInsight}</p>
            <div className="insight-recommendation">
              💡 <strong>Tip:</strong> Track your spending feelings to unlock personalized recommendations
            </div>
          </section>

          {/* Budget Goals */}
          <section className="card">
            <h2>🎯 Savings Goals</h2>
            <div className="goals-list">
              <div className="goal-item">
                <div className="goal-header">
                  <span>Emergency Fund</span>
                  <span className="goal-percent">80%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill goal-progress" style={{ width: '80%' }} />
                </div>
                <div className="goal-amount">₱8,000 / ₱10,000</div>
              </div>
              <div className="goal-item">
                <div className="goal-header">
                  <span>Laptop Savings</span>
                  <span className="goal-percent">40%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill goal-progress" style={{ width: '40%' }} />
                </div>
                <div className="goal-amount">₱20,000 / ₱50,000</div>
              </div>
            </div>
          </section>

          {/* E-Wallets */}
          <section className="card">
            <h2>💳 E-Wallets</h2>
            {wallets.length > 0 ? (
              <>
                <div className="wallet-list">
                  {wallets.map((wallet) => (
                    <div key={wallet.id} className="wallet-item">
                      <span className="wallet-name">{wallet.provider}</span>
                      <span className="wallet-balance">{formatCurrency(wallet.balance)}</span>
                    </div>
                  ))}
                </div>
                <div className="wallet-total-bar">
                  <span>Total: {formatCurrency(totalWalletBalance)}</span>
                </div>
              </>
            ) : (
              <p className="empty-state">No wallets connected. Add one to track e-money balance.</p>
            )}
            <form className="wallet-form" onSubmit={addWallet}>
              <input placeholder="Wallet name" value={walletName} onChange={(e) => setWalletName(e.target.value)} />
              <input type="number" placeholder="Balance" value={walletBalance} onChange={(e) => setWalletBalance(e.target.value)} min="0" step="0.01" />
              <button type="submit">Add</button>
            </form>
          </section>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
    </div>
  );
}
