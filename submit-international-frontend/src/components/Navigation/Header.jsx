import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Header.css';
import { getNavigationText } from '../../i18n/africaLocales';
import Icon from '../Icon';
import AiStatusChip from './AiStatusChip';

export default function Header({ onMenuClick, user, onLogout }) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const labels = getNavigationText(user?.preferredLocale || 'en-ZA');

  return (
    <header className="header" onKeyDown={(event) => {
      if (event.key === 'Escape') setShowUserMenu(false);
    }}>
      <div className="header-left">
        <button
          type="button"
          className="menu-toggle"
          onClick={onMenuClick}
          aria-label="Toggle navigation menu"
        >
          <Icon name="menu" />
        </button>
        <h1 className="header-title" translate="no">SubMIT™ International</h1>
      </div>

      <div className="header-right">
        <AiStatusChip />
        <div className="notification-bell" role="status" aria-label="Notifications">
          <Icon name="bell" className="bell-icon" />
        </div>

        <div className="user-menu-container">
          <button
            type="button"
            className="user-button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            aria-label={labels.profile}
            aria-haspopup="menu"
            aria-expanded={showUserMenu}
            aria-controls="header-user-menu"
          >
            <span className="user-avatar"><Icon name="user" size={17} /></span>
            <span className="user-name">{user?.email || 'User'}</span>
          </button>

          {showUserMenu && (
            <div className="user-dropdown" id="header-user-menu" role="menu" aria-label={labels.profile}>
              <a href="#profile" className="dropdown-item" role="menuitem" onClick={() => setShowUserMenu(false)}>{labels.profile}</a>
              <Link to="/settings" className="dropdown-item" role="menuitem" onClick={() => setShowUserMenu(false)}>{labels.settings}</Link>
              <hr />
              <button
                className="dropdown-item logout-btn"
                role="menuitem"
                onClick={() => {
                  setShowUserMenu(false);
                  onLogout();
                }}
              >
                {labels.logout}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
