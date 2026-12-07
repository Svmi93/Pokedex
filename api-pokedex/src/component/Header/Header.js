import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { useTeam } from '../../context/TeamContext';

export default function Header() {
  const { isDark, toggleTheme } = useTheme();
  const { team, maxSize } = useTeam();

  return (
    <header className="site-header">
      <a href="#main-content" className="skip-link visually-hidden">
        Aller au contenu principal
      </a>

      <div className="container header-inner">
        <Link to="/" className="brand">
          <svg
            className="brand-icon"
            viewBox="0 0 32 32"
            width="30"
            height="30"
            aria-hidden="true"
          >
            <circle cx="16" cy="16" r="14" fill="#ffffff" stroke="#18181b" strokeWidth="2.5" />
            <path d="M2 16a14 14 0 0 1 28 0z" fill="#e63946" stroke="#18181b" strokeWidth="2.5" />
            <line x1="2" y1="16" x2="30" y2="16" stroke="#18181b" strokeWidth="2.5" />
            <circle cx="16" cy="16" r="4.2" fill="#ffffff" stroke="#18181b" strokeWidth="2.5" />
          </svg>
          <span className="brand-name">Pokédex</span>
        </Link>

        <nav className="main-nav" aria-label="Principale">
          <ul className="nav-list">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Explorer
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/equipe"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Mon Équipe
                <span className="nav-badge" aria-label={`${team.length} Pokémon sur ${maxSize}`}>
                  {team.length}/{maxSize}
                </span>
              </NavLink>
            </li>
          </ul>
        </nav>

        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
        >
          {isDark ? (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
          <span className="theme-toggle-label">{isDark ? 'Clair' : 'Sombre'}</span>
        </button>
      </div>
    </header>
  );
}
