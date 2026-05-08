import { formatCurrency } from '../utils/format.js';

export default function BudgetSummary({ expenses, incomes }) {
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0);
  const balance = totalIncome - totalExpenses;

  const topExpense = expenses.sort((a, b) => b.amount - a.amount)[0];

  return (
    <section className="summary-grid">
      <div className="summary-card">
        <h4>Wallet</h4>
        <p>{formatCurrency(balance)}</p>
        <span>Available funds after all entries</span>
      </div>
      <div className="summary-card">
        <h4>Monthly Expenses</h4>
        <p>{formatCurrency(totalExpenses)}</p>
        <span>Tracked this month</span>
      </div>
      <div className="summary-card">
        <h4>Income</h4>
        <p>{formatCurrency(totalIncome)}</p>
        <span>Recorded income</span>
      </div>
      <div className="summary-card">
        <h4>Needs vs Wants</h4>
        <p>{topExpense ? `${topExpense.category} is highest` : 'Add expenses to analyze'}</p>
        <span>AI suggestion based on spending</span>
      </div>
    </section>
  );
}
