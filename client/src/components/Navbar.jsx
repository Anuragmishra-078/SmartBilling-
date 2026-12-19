
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { UserRound, Menu, X } from 'lucide-react';
import { useAuth } from '../AuthContext.jsx';
import Logo from './Logo.jsx';
import ThemePicker from './ThemePicker.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate('/');
  };

  const links = user ? (
    <>
      <NavLink to="/dashboard" onClick={closeMenu}>Dashboard</NavLink>
      <NavLink to="/invoices" end onClick={closeMenu}>Invoices</NavLink>
      <NavLink to="/invoices/new" onClick={closeMenu}>New Invoice</NavLink>
      {user.role === 'admin' && (
        <NavLink to="/admin" onClick={closeMenu}>Users</NavLink>
      )}
      <NavLink to="/profile" className="nav-profile-link" onClick={closeMenu}>
        {user.profilePicture ? (
          <img src={user.profilePicture} alt="Profile" className="nav-profile-image" />
        ) : (
          <UserRound size={18} />
        )}
        <span>Profile</span>
      </NavLink>
      <div className="nav-theme"><ThemePicker /></div>
      <button className="btn btn-ghost" onClick={handleLogout}>Log out</button>
    </>
  ) : (
    <>
      <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
      <NavLink to="/login" onClick={closeMenu}>Log in</NavLink>
      <NavLink to="/register" onClick={closeMenu}>Register</NavLink>
      <div className="nav-theme"><ThemePicker /></div>
    </>
  );

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link
          to={user ? '/dashboard' : '/'}
          className="brand"
          aria-label="SmartBilling home"
          onClick={closeMenu}
        >
          <Logo size={30} />
          <span>SmartBilling</span>
        </Link>

        <nav className="nav-links desktop-nav">
          {links}
        </nav>

        <button
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={menuOpen}
        >
          <Menu size={25} />
        </button>
      </div>

      <div
        className={`mobile-menu-overlay ${menuOpen ? 'show' : ''}`}
        onClick={closeMenu}
      />

      <aside className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <div className="drawer-header">
          <Link
            to={user ? '/dashboard' : '/'}
            className="brand"
            onClick={closeMenu}
          >
            <Logo size={28} />
            <span>SmartBilling</span>
          </Link>

          <button
            className="drawer-close"
            onClick={closeMenu}
            aria-label="Close navigation menu"
          >
            <X size={23} />
          </button>
        </div>

        <nav className="drawer-links">
          {links}
        </nav>
      </aside>
    </header>
  );
}
