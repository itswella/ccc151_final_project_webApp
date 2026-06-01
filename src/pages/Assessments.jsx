import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { formatCurrency } from '../utils/format.js';

function parseAmount(value) {
  return Number(value) || 0;
}

export default function Assessments() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadExpenses() {
      setLoading(true);
      try {
        const response = await api.get('/api/expenses');
        setExpenses((response.expenses ?? []).map((item) => ({ ...item, amount: parseAmount(item.amount) })));
      } catch (fetchError) {
        setError(fetchError?.error || 'Unable to load assessments');
      } finally {
        setLoading(false);
      }
    }

    loadExpenses();
  }, []);

  const expenseSummary = useMemo(() => {
    if (!expenses.length) return null;
    const total = expenses.reduce((sum, item) => sum + parseAmount(item.amount), 0);
    const categories = expenses.reduce((acc, item) => {
      const category = item.category || 'Unspecified';
      acc[category] = (acc[category] || 0) + parseAmount(item.amount);
      return acc;
    }, {});
    const topCategory = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];
    const feelingEntries = expenses.filter((item) => item.notes);

    return {
      total,
      topCategory,
      feelingEntries,
    };
  }, [expenses]);

  return (
    <div className="page-panel">
      <h1>Assessments</h1>
      <p>Track how emotions affect your spending patterns and build awareness over time.</p>
      {loading ? (
        <p>Loading assessment data...</p>
      ) : error ? (
        <p className="error-text">{error}</p>
      ) : (
        <div className="assessments-grid">
          <section className="assessment-card">
            <h2>Monthly expense assessment</h2>
            {expenseSummary ? (
              <>
                <p>Total expenses: <strong>{formatCurrency(expenseSummary.total)}</strong></p>
                <p>Top category: <strong>{expenseSummary.topCategory[0]}</strong> ({formatCurrency(expenseSummary.topCategory[1])})</p>
                <p>Assessment: {expenseSummary.total > 0 ? 'Review your purchases and ask whether each one supports your monthly goals.' : 'Add expenses to begin your assessment.'}</p>
              </>
            ) : (
              <p>No expense data yet. Add purchases and describe how you felt when you bought them.</p>
            )}
          </section>

          <section className="assessment-card">
            <h2>Emotion insight</h2>
            {expenseSummary && expenseSummary.feelingEntries.length ? (
              expenseSummary.feelingEntries.slice(0, 5).map((item) => (
                <div key={item.id ?? item.created_at} className="assessment-note">
                  <strong>{item.description}</strong>
                  <p>{item.notes}</p>
                </div>
              ))
            ) : (
              <p>Add notes to your expense entries to see emotion-driven spending insight here.</p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
