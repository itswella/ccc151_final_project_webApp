import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { formatCurrency } from '../utils/format.js';

function parseAmount(value) {
  return Number(value) || 0;
}

function formatDay(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function Charts() {
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadChartData() {
      setLoading(true);
      try {
        const [expenseRes, incomeRes] = await Promise.all([api.get('/api/expenses'), api.get('/api/incomes')]);
        setExpenses((expenseRes.expenses ?? []).map((item) => ({ ...item, amount: parseAmount(item.amount) })));
        setIncomes((incomeRes.incomes ?? []).map((item) => ({ ...item, amount: parseAmount(item.amount) })));
      } catch (fetchError) {
        setError(fetchError?.error || 'Unable to load chart data');
      } finally {
        setLoading(false);
      }
    }

    loadChartData();
  }, []);

  const summaryData = useMemo(() => {
    const dates = Array.from(new Set([...expenses, ...incomes].map((item) => formatDay(item.created_at)))).slice(-7);
    return dates.map((day) => ({
      day,
      expense: expenses.filter((item) => formatDay(item.created_at) === day).reduce((sum, item) => sum + item.amount, 0),
      income: incomes.filter((item) => formatDay(item.created_at) === day).reduce((sum, item) => sum + item.amount, 0),
    }));
  }, [expenses, incomes]);

  const totalExpenses = useMemo(() => expenses.reduce((sum, item) => sum + parseAmount(item.amount), 0), [expenses]);
  const totalIncome = useMemo(() => incomes.reduce((sum, item) => sum + parseAmount(item.amount), 0), [incomes]);

  return (
    <div className="page-panel">
      <h1>Charts</h1>
      <p>Visualize your daily income and spending to understand trends and improve saving habits.</p>

      {loading ? (
        <p>Loading chart data...</p>
      ) : error ? (
        <p className="error-text">{error}</p>
      ) : (
        <>
          <div className="chart-summary-grid">
            <div className="chart-summary-card">
              <h3>Total income</h3>
              <strong>{formatCurrency(totalIncome)}</strong>
            </div>
            <div className="chart-summary-card">
              <h3>Total expenses</h3>
              <strong>{formatCurrency(totalExpenses)}</strong>
            </div>
          </div>

          <div className="chart-grid">
            {summaryData.length ? summaryData.map((item) => (
              <div key={item.day} className="chart-bar-group">
                <div className="bar-wrapper">
                  <div className="bar expense-bar" style={{ height: `${Math.min(item.expense / 5, 120)}px` }} title={`${formatCurrency(item.expense)} expenses`} />
                  <div className="bar income-bar" style={{ height: `${Math.min(item.income / 5, 120)}px` }} title={`${formatCurrency(item.income)} income`} />
                </div>
                <span>{item.day}</span>
              </div>
            )) : (
              <p>No data available to render charts.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
