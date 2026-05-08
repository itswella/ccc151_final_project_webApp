import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/authContext.jsx';
import Logo from '../components/Logo.jsx';

export default function SignIn() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const { error: signInError } = await signIn({ email, password });
    if (signInError) {
      setError(signInError);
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
          <h1>Log in</h1>
          <form onSubmit={handleSubmit} className="auth-form">
            <label>
              Email
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@example.com" />
            </label>
            <label>
              Password
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="••••••••" />
            </label>
            <button type="submit" className="primary-button" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
            {error && <p className="error-text">{error}</p>}
          </form>
          <p>
            New here? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
