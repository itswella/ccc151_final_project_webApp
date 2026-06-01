import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/authContext.jsx';
import Logo from '../components/Logo.jsx';

export default function Register() {
  const { signUp } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    if (!firstName || !lastName || !gender || !birthdate || !email || !password) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    const { error: signUpError } = await signUp({
      firstName,
      middleName,
      lastName,
      gender,
      birthdate,
      email,
      password,
    });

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
              First name
              <input value={firstName} onChange={(e) => setFirstName(e.target.value)} type="text" placeholder="First name" />
            </label>
            <label>
              Middle name
              <input value={middleName} onChange={(e) => setMiddleName(e.target.value)} type="text" placeholder="Middle name" />
            </label>
            <label>
              Last name
              <input value={lastName} onChange={(e) => setLastName(e.target.value)} type="text" placeholder="Last name" />
            </label>
            <label>
              Gender
              <select value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="">Select gender</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="non-binary">Non-binary</option>
                <option value="prefer not to say">Prefer not to say</option>
              </select>
            </label>
            <label>
              Birthdate
              <input value={birthdate} onChange={(e) => setBirthdate(e.target.value)} type="date" />
            </label>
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
