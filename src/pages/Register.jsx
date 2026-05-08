import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/authContext.jsx';
import Logo from '../components/Logo.jsx';

export default function Register() {
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const { error: signUpError } = await signUp({ email, password });
    if (signUpError) {
      setError(signUpError);
    } else {
      navigate('/');
    }
    setLoading(false);
  };

  return (
    <div className="auth-wrapper">
      <Logo />
      <div className="auth-page">
        <div className="auth-card">
          <h1>Create your Budget Buddy account</h1>
          <form onSubmit={handleSubmit} className="auth-form">
            <label>
              Email
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@example.com" />
            </label>
            <label>
              Password
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••••" />
            </label>
            <button type="submit" className="primary-button" disabled={loading}>{loading ? 'Creating account…' : 'Register'}</button>
            {error && <p className="error-text">{error}</p>}
          </form>
          <p>
            Already have an account? <Link to="/signin">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
