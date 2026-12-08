import { NavLink } from 'react-router-dom';
import './Sidebar.css';
import { useAuthStore } from '../../stores/authStore';
import { getNavigationText } from '../../i18n/africaLocales';
import Icon from '../Icon';
import { useT } from '../../i18n/I18nProvider';
import { useRealtimeStatus } from '../../hooks/useRealtime';
import { CORE_MODULE_KEYS, MODULE_CONFIG } from '../../pages/Compliance/moduleConfig';

const COMPLIANCE_SUBMENU = CORE_MODULE_KEYS.map((key) => ({
  path: `/compliance/${key}`,
  label: MODULE_CONFIG[key].name,
}));

const NAVIGATION_ITEMS = [
  { path: '/', label: 'Dashboard', icon: 'dashboard' },
  {
    label: 'Compliance',
    icon: 'shieldCheck',
    submenu: COMPLIANCE_SUBMENU,
  },
  { path: '/africa-expansion', label: 'Africa Expansion', icon: 'globe' },
  { path: '/calendar', label: 'Calendar', icon: 'calendar' },
  { path: '/filing-workflows', label: 'Filing Workflows', icon: 'fileCheck' },
  { path: '/risk-analytics', label: 'Risk Analytics', icon: 'chart' },
  { path: '/maturity-roadmap', label: 'Maturity Roadmap', icon: 'target' },
  { path: '/audit', label: 'Audit Report', icon: 'clipboardCheck' },
  { path: '/industry-intel', label: 'Industry Intel', icon: 'building' },
  { path: '/vault', label: 'Vault', icon: 'lock' },
  { path: '/integrations', label: 'Integrations', icon: 'plug' },
  { path: '/whatsapp-alerts', label: 'WhatsApp Alerts', icon: 'smartphone' },
  { path: '/emma-i', label: 'Emma-i\u{2122} Chat', icon: 'sparkles' },
  { path: '/settings', label: 'Settings', icon: 'settings' },
];

export default function Sidebar({ isOpen, onClose }) {
  const locale = useAuthStore((state) => state.user?.preferredLocale || 'en-ZA');
  const user = useAuthStore((state) => state.user);
  const isAdmin = Boolean(user?.isSuperAdmin || user?.role === 'admin');
  const t = useT();
  const live = useRealtimeStatus();
  const items = isAdmin
    ? [...NAVIGATION_ITEMS.slice(0, -1), { path: '/admin', label: user?.isSuperAdmin ? 'Admin Console' : 'Team & Access', icon: 'verified' }, NAVIGATION_ITEMS.at(-1)]
    : NAVIGATION_ITEMS;
  const label = (item) => {
    const hand = translatedLabels[item.path];
    return hand && hand !== item.label ? hand : t(item.label);
  };
  const navText = getNavigationText(locale);
  const translatedLabels = { '/': navText.dashboard, '/africa-expansion': navText.africa, '/calendar': navText.calendar, '/filing-workflows': navText.filings, '/risk-analytics': navText.risk, '/maturity-roadmap': navText.roadmap, '/audit': navText.audit, '/industry-intel': navText.industry, '/vault': navText.vault, '/integrations': navText.integrations, '/whatsapp-alerts': navText.whatsapp, '/emma-i': navText.emma, '/settings': navText.settings };
  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`} translate="no">
      <div className="sidebar-header">
        <NavLink to="/" className="logo" aria-label="SubMIT International — Dashboard" onClick={() => onClose()}>
          <img src="/assets/brand/submit-logo-light.png" alt="SubMIT International" className="logo-image" width="196" height="90" />
        </NavLink>
        <button type="button" className="close-btn" onClick={onClose} aria-label="Close sidebar">
          <Icon name="close" />
        </button>
      </div>

      <nav className="sidebar-nav">
        {items.map((item) => (
          <div key={item.label} className="nav-item-group">
            {item.submenu ? (
              <>
                <div className="nav-label nav-group-title">
                  <Icon name={item.icon} size={15} />
                  <span>{navText.compliance !== 'Compliance' ? navText.compliance : t('Compliance')}</span>
                </div>
                <div className="submenu">
                  {item.submenu.map((sub) => (
                    <NavLink
                      key={sub.path}
                      to={sub.path}
                      className={({ isActive }) => `nav-link submenu-link${isActive ? ' active' : ''}`}
                      onClick={() => onClose()}
                    >
                      {t(sub.label)}
                    </NavLink>
                  ))}
                </div>
              </>
            ) : (
              <NavLink
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                onClick={() => onClose()}
              >
                <span className="nav-icon"><Icon name={item.icon} size={16} /></span>
                <span className="nav-label">{label(item)}</span>
              </NavLink>
            )}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p className="footer-brand"><img src="/assets/brand/submit-mark.png" alt="" width="18" height="18" /> Emma-i™ AI · OpenRouter</p>
        <p className={`realtime-status realtime-${live}`} title={t('Realtime updates')}>
          <span className="realtime-dot" aria-hidden="true" />
          {live === 'live' ? t('Live updates on') : live === 'offline' ? t('Offline') : t('Reconnecting…')}
        </p>
        <p className="version">v3.2.0</p>
      </div>
    </aside>
  );
}
