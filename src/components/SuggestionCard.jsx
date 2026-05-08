export default function SuggestionCard({ title, message }) {
  return (
    <section className="suggestion-card">
      <h3>{title}</h3>
      <p>{message}</p>
    </section>
  );
}
