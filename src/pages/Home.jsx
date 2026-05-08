import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import ExpenseIncomeForm from '../components/ExpenseIncomeForm.jsx';
import BudgetSummary from '../components/BudgetSummary.jsx';
import SuggestionCard from '../components/SuggestionCard.jsx';
import { formatCurrency } from '../utils/format.js';

function sortRecent(entries) {
  return [...entries].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export default function Home() {
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadEntries() {
      setLoading(true);
      try {
        const [{ expenses: expenseData }, { incomes: incomeData }] = await Promise.all([
          api.get('/api/expenses'),
          api.get('/api/incomes'),
        ]);
        setExpenses(expenseData ?? []);
        setIncomes(incomeData ?? []);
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
      const payload = {
        description: entry.description,
        amount: entry.amount,
        category: entry.category,
      };
      const response = await api.post(endpoint, payload);
      if (entry.type === 'expense') {
        setExpenses((current) => sortRecent([...(current ?? []), response.expense]));
      } else {
        setIncomes((current) => sortRecent([...(current ?? []), response.income]));
      }
    } catch (submitError) {
      setError(submitError?.error || 'Unable to save entry');
    }
  };

  const totalExpenses = useMemo(() => expenses.reduce((sum, item) => sum + item.amount, 0), [expenses]);
  const totalIncome = useMemo(() => incomes.reduce((sum, item) => sum + item.amount, 0), [incomes]);
  const balance = totalIncome - totalExpenses;

  return (
    <div className="home-page">
      <div className="hero-panel">
        <div>
          <h1>Welcome back to Budget Buddy</h1>
          <p>Track your spending, stay mindful, and get AI-powered budgeting suggestions.</p>
        </div>
        <div className="mini-summary">
          <div>
            <span>Balance</span>
            <strong>{formatCurrency(balance)}</strong>
          </div>
          <div>
            <span>Expenses</span>
            <strong>{formatCurrency(totalExpenses)}</strong>
          </div>
          <div>
            <span>Income</span>
            <strong>{formatCurrency(totalIncome)}</strong>
          </div>
        </div>
      </div>

      <BudgetSummary expenses={expenses} incomes={incomes} />

      <div className="split-grid">
        <div className="panel">
          <h2>Quick Budget Actions</h2>
          <ExpenseIncomeForm type="expense" onSubmit={addEntry} />
          <ExpenseIncomeForm type="income" onSubmit={addEntry} />
        </div>

        <aside className="suggestions-panel">
          <SuggestionCard
            title="Needs vs Wants"
            message="Review each category and label recurring wants. Aim to convert one non-essential expense into savings this month."
          />
          <SuggestionCard
            title="Monthly Expense Summary"
            message={`You have ${expenses.length} expense entries and ${incomes.length} income entries. Keep essential categories in focus.`}
          />
          <SuggestionCard
            title="Psychological Spending Check"
            message="If you feel stressed, pause before spending. Track emotion-linked purchases in Assessments."
          />
        </aside>
      </div>

      <section className="list-section">
        <h2>Recent activity</h2>
        {loading ? (
          <p>Loading budget history...</p>
        ) : error ? (
          <p className="error-text">{error}</p>
        ) : (
          <div className="activity-grid">
            <div className="activity-card">
              <h3>Expenses</h3>
              {expenses.length ? (
                expenses.slice(0, 5).map((item) => (
                  <div key={item.id ?? item.created_at} className="activity-row expense-row">
                    <span>{item.description}</span>
                    <span>{formatCurrency(item.amount)}</span>
                  </div>
                ))
              ) : (
                <p>No expenses yet.</p>
              )}
            </div>
            <div className="activity-card">
              <h3>Income</h3>
              {incomes.length ? (
                incomes.slice(0, 5).map((item) => (
                  <div key={item.id ?? item.created_at} className="activity-row income-row">
                    <span>{item.description}</span>
                    <span>{formatCurrency(item.amount)}</span>
                  </div>
                ))
              ) : (
                <p>No income records yet.</p>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
