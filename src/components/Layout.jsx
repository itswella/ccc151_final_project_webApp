import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/authContext.jsx';

const navItems = [
  { label: 'Home', to: '/', icon: '🏠' },
  { label: 'Charts', to: '/charts', icon: '📊' },
  { label: 'Assessments', to: '/assessments', icon: '📝' },
  { label: 'Reports', to: '/reports', icon: '📄' },
  { label: 'Settings', to: '/settings', icon: '⚙️' },
  { label: 'Profile', to: '/profile', icon: '👤' },
];

export default function Layout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await signOut();
    navigate('/signin');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <div className="brand">Budget Buddy</div>
          <div className="brand-subtitle">Smart budgeting for mindful spending</div>
        </div>
        <div className="header-actions">
          <div className="user-display">
            <span className="user-avatar">👤</span>
            <div className="user-info">
              <span className="user-name">{user?.firstName || 'User'}</span>
              <span className="user-email">{user?.email}</span>
            </div>
          </div>
          <button className="ghost-button" onClick={onLogout}>Sign out</button>
        </div>
      </header>

      <div className="layout-grid">
        <nav className="side-nav">
          <div className="nav-title">Explore</div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              end={item.to === '/'}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <main className="page-content">
          <Outlet />
        </main>
      </div>

      <footer className="app-footer">
        {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
      </footer>
    </div>
  );
}
