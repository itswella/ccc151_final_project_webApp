import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/authContext.jsx';

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Charts', to: '/charts' },
  { label: 'Assessments', to: '/assessments' },
  { label: 'Reports', to: '/reports' },
  { label: 'Profile', to: '/profile' },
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
          <span>{user?.email}</span>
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
              {item.label}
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
