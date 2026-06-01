import { useState } from 'react';

export default function ExpenseIncomeForm({ type, onSubmit }) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!description || !amount) return;
    onSubmit({ description, amount: Number(amount), category: category.trim() || 'Unspecified', notes: notes.trim(), type });
    setDescription('');
    setAmount('');
    setCategory('');
    setNotes('');
  };

  return (
    <form className="entry-form" onSubmit={handleSubmit}>
      <h3>{type === 'expense' ? 'Add Expense' : 'Add Income'}</h3>
      <label>
        Description
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder={type === 'expense' ? 'e.g. groceries' : 'e.g. salary'} />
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
        <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder={type === 'expense' ? 'e.g. laundry, groceries, utilities' : 'e.g. salary, freelancing'} />
      </label>
      {type === 'expense' && (
        <label>
          Notes / Feelings
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="How did this purchase make you feel?" />
        </label>
      )}
      <button type="submit" className="primary-button">Save {type === 'expense' ? 'Expense' : 'Income'}</button>
    </form>
  );
}
