import { useState } from 'react';
import { useAuth } from '../lib/authContext.jsx';

export default function Settings() {
  const { user } = useAuth();
  const [theme, setTheme] = useState('auto');
  const [notifications, setNotifications] = useState(true);

  return (
    <div className="page-panel">
      <h1>Settings</h1>
      <div className="settings-grid">
        <section className="settings-card">
          <h2>Account</h2>
          <p>Manage your account info and review connected services.</p>
          <div className="settings-field">
            <strong>Name</strong>
            <span>{user?.firstName} {user?.middleName} {user?.lastName}</span>
          </div>
          <div className="settings-field">
            <strong>Email</strong>
            <span>{user?.email}</span>
          </div>
          <div className="settings-field">
            <strong>Gender</strong>
            <span>{user?.gender || 'Not provided'}</span>
          </div>
        </section>

        <section className="settings-card">
          <h2>Preferences</h2>
          <div className="settings-field">
            <label>
              Theme
              <select value={theme} onChange={(e) => setTheme(e.target.value)}>
                <option value="auto">Auto</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
          </div>
          <div className="settings-field">
            <label>
              <input type="checkbox" checked={notifications} onChange={(e) => setNotifications(e.target.checked)} />
              Enable notifications
            </label>
          </div>
        </section>
      </div>
    </div>
  );
}
