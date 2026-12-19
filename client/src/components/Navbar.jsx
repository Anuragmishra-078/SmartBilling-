
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { UserRound } from 'lucide-react';
import Logo from './Logo.jsx';
import ThemePicker from './ThemePicker.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link
          to={user ? '/dashboard' : '/'}
          className="brand"
          aria-label="SmartBilling home"
        >
          <Logo size={30} />
          <span>SmartBilling</span>
        </Link>

        <nav className="nav-links">
          {user ? (
            <>
              <NavLink to="/dashboard">Dashboard</NavLink>
              <NavLink to="/invoices" end>Invoices</NavLink>
              <NavLink to="/invoices/new">New Invoice</NavLink>

              {user.role === 'admin' && (
                <NavLink to="/admin">Users</NavLink>
              )}

              <NavLink to="/profile" className="nav-profile-link">
                {user.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt="Profile"
                    className="nav-profile-image"
                  />
                ) : (
                  <UserRound size={18} />
                )}
                <span>Profile</span>
              </NavLink>

              <ThemePicker />

              <button className="btn btn-ghost" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/" end>Home</NavLink>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/register">Register</NavLink>
              <ThemePicker />
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
