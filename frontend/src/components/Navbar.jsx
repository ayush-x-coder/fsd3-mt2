import { NavLink } from 'react-router-dom';

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-title">Campus Events</span>
            <span className="brand-subtitle">Registration Portal</span>
          </div>
        </NavLink>

        <nav className="nav-links" aria-label="Primary Navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/events"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Manage Events
          </NavLink>
          <NavLink
            to="/register"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            Register Student
          </NavLink>
          <NavLink
            to="/registrations"
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            View Registrations
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
