import logoSrc from '../logo.png';

export default function Logo() {
  return (
    <div className="logo-container">
      <img className="logo-image" src={logoSrc} alt="Budget Buddy logo" />
      <div className="logo-text">
        <h2 className="logo-title">Budget Buddy</h2>
        <p className="logo-subtitle">Smart budgeting for mindful spending</p>
      </div>
    </div>
  );
}
