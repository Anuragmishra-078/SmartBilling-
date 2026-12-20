
import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { UserRound, Menu, X } from 'lucide-react';
import { useAuth } from '../AuthContext.jsx';
import Logo from './Logo.jsx';
import ThemePicker from './ThemePicker.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate('/');
  };

  const handleSectionClick = (event, sectionId) => {
    event.preventDefault();
    closeMenu();

    const targetHash = `#${sectionId}`;

    if (location.pathname === '/' && location.hash === targetHash) {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
      return;
    }

    navigate({
      pathname: '/',
      hash: targetHash,
    });
  };

  useEffect(() => {
    if (location.pathname !== '/' || !location.hash) return;

    const sectionId = decodeURIComponent(location.hash.slice(1));

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);

  const mainLinks = user ? (
    <>
      <NavLink to="/dashboard" onClick={closeMenu}>
        Dashboard
      </NavLink>

      <NavLink to="/invoices" end onClick={closeMenu}>
        Invoices
      </NavLink>

      <NavLink to="/invoices/new" onClick={closeMenu}>
        New Invoice
      </NavLink>

      {user.role === 'admin' && (
        <NavLink to="/admin" onClick={closeMenu}>
          Users
        </NavLink>
      )}
    </>
  ) : (
    <>
      <NavLink to="/" end onClick={closeMenu}>
        Home
      </NavLink>

      <a
        href="/#features"
        onClick={(event) => handleSectionClick(event, 'features')}
      >
        Features
      </a>

      <a
        href="/#how-it-works"
        onClick={(event) => handleSectionClick(event, 'how-it-works')}
      >
        How It Works
      </a>

      <a
        href="/#about"
        onClick={(event) => handleSectionClick(event, 'about')}
      >
        About
      </a>

      <a
        href="/#faq"
        onClick={(event) => handleSectionClick(event, 'faq')}
      >
        FAQ
      </a>
    </>
  );

  const rightLinks = user ? (
    <>
      <NavLink
        to="/profile"
        className="nav-profile-link"
        onClick={closeMenu}
      >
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

      <div className="nav-theme">
        <ThemePicker />
      </div>

      <button
        type="button"
        className="btn btn-ghost"
        onClick={handleLogout}
      >
        Log out
      </button>
    </>
  ) : (
    <>
      <div className="nav-theme">
        <ThemePicker />
      </div>

      <NavLink
        to="/login"
        className="btn btn-ghost"
        onClick={closeMenu}
      >
        Log in
      </NavLink>

      <NavLink
        to="/register"
        className="btn btn-ghost"
        onClick={closeMenu}
      >
        Register
      </NavLink>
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

        <nav className="nav-links nav-center-links desktop-nav">
          {mainLinks}
        </nav>

        <div className="nav-links nav-actions desktop-nav">
          {rightLinks}
        </div>

        <button
          type="button"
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
            type="button"
            className="drawer-close"
            onClick={closeMenu}
            aria-label="Close navigation menu"
          >
            <X size={23} />
          </button>
        </div>

        <nav className="drawer-links">
          {mainLinks}
          {rightLinks}
        </nav>
      </aside>
    </header>
  );
}
