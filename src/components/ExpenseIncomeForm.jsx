import { useState } from 'react';

export default function ExpenseIncomeForm({ type, onSubmit }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('General');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!description || !amount) return;
    onSubmit({ description, amount: Number(amount), category, type, created_at: new Date().toISOString() });
    setDescription('');
    setAmount('');
    setCategory('General');
  };

  return (
    <form className="entry-form" onSubmit={handleSubmit}>
      <h3>{type === 'expense' ? 'Add Expense' : 'Add Income'}</h3>
      <label>
        Description
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. groceries" />
      </label>
      <label>
        Amount
        <input
          type="number"
          min="0"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
        />
      </label>
      <label>
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>General</option>
          <option>Food</option>
          <option>Transport</option>
          <option>Health</option>
          <option>Work</option>
          <option>Leisure</option>
          <option>Saving</option>
        </select>
      </label>
      <button type="submit" className="primary-button">Save {type === 'expense' ? 'Expense' : 'Income'}</button>
    </form>
  );
}
