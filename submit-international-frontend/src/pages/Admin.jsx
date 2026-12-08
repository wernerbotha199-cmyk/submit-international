import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Icon from '../components/Icon';
import { useAuthStore } from '../stores/authStore';
import { useT, useI18n } from '../i18n/I18nProvider';
import { useRealtime, useRealtimeStatus } from '../hooks/useRealtime';
import './Admin.css';

const ROLES = [
  ['admin', 'Admin'],
  ['compliance_officer', 'Compliance officer'],
  ['viewer', 'Viewer'],
];
const errorText = (err, fallback) => err.response?.data?.error?.message || err.response?.data?.message || fallback;

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '—';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) { value /= 1024; i += 1; }
  return `${value.toFixed(i ? 1 : 0)} ${units[i]}`;
}

function formatUptime(seconds) {
  if (!seconds && seconds !== 0) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h ? `${h}h ${m}m` : `${m}m`;
}

function Kpi({ icon, label, value, tone }) {
  return (
    <div className={`adm-kpi ${tone ? `adm-kpi--${tone}` : ''}`}>
      <span className="adm-kpi__icon"><Icon name={icon} size={18} /></span>
      <div>
        <strong>{typeof value === 'number' ? value.toLocaleString() : value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

function Overview({ superView }) {
  const t = useT();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const live = useRealtimeStatus();
  const load = useCallback(() => {
    api.get('/admin/stats').then(({ data }) => { setStats(data); setError(''); })
      .catch((err) => setError(errorText(err, t('Could not load the overview.'))));
  }, [t]);
  useEffect(() => { load(); }, [load]);
  useRealtime(['', 'admin', 'user'], load, 800);

  if (error) return <div className="adm-alert" role="alert">{error}</div>;
  if (!stats) return <p className="adm-muted">{t('Loading overview…')}</p>;
  const sys = stats.system;
  return (
    <>
      <div className="adm-kpis">
        <Kpi icon="user" label={t('Users')} value={stats.users} />
        <Kpi icon="check" label={t('Active users')} value={stats.activeUsers} tone="ok" />
        {superView && <Kpi icon="building" label={t('Companies')} value={stats.companies} />}
        <Kpi icon="clipboardCheck" label={t('Open tasks')} value={stats.openTasks} />
        <Kpi icon="warning" label={t('Overdue tasks')} value={stats.overdueTasks} tone={stats.overdueTasks ? 'warn' : undefined} />
        <Kpi icon="folder" label={t('Documents')} value={stats.documents} />
        <Kpi icon="bell" label={t('Unread alerts')} value={stats.unreadNotifications} />
        <Kpi icon="book" label={t('Audit entries')} value={stats.auditEntries} />
      </div>
      {sys && (
        <section className="adm-panel">
          <header className="adm-panel__head"><h2>{t('System health')}</h2><span className="adm-pill adm-pill--ok"><span className="adm-dot" />{t('Operational')}</span></header>
          <div className="adm-health">
            <div><span>{t('Database')}</span><strong>{sys.database.connected ? t('Connected') : t('Unavailable')}</strong><small>{sys.database.engine} · {formatBytes(sys.database.sizeBytes)}</small></div>
            <div><span>{t('Realtime')}</span><strong>{live === 'live' ? t('Live') : t('Reconnecting…')}</strong><small>{t('{count} connected sessions', { count: sys.realtimeClients })}</small></div>
            <div><span>{t('Emma-i AI')}</span><strong>{sys.ai.configured ? t('Configured') : t('Not configured')}</strong><small>OpenRouter · {sys.ai.model || '—'}</small></div>
            <div><span>{t('Deadline engines')}</span><strong>{sys.deadlineEngines.live} / {sys.deadlineEngines.total}</strong><small>{t('{count} rules', { count: sys.deadlineEngines.rules })}</small></div>
            <div><span>{t('Uptime')}</span><strong>{formatUptime(sys.uptimeSeconds)}</strong><small>Node {sys.nodeVersion}</small></div>
          </div>
        </section>
      )}
    </>
  );
}

function AddUserModal({ superView, companies, onClose, onCreated }) {
  const t = useT();
  const [form, setForm] = useState({ name: '', email: '', role: 'viewer', password: '', companyId: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form };
      if (!payload.companyId) delete payload.companyId;
      const { data } = await api.post('/admin/users', payload);
      onCreated();
      if (data.temporaryPassword) setCreated({ email: form.email, password: data.temporaryPassword });
      else { toast.success(t('User created.')); onClose(); }
    } catch (err) {
      setError(errorText(err, t('Could not create the user.')));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" aria-labelledby="adm-add-title" onClick={onClose}>
      <div className="adm-modal__box" onClick={(e) => e.stopPropagation()}>
        <h3 id="adm-add-title">{t('Add user')}</h3>
        {created ? (
          <>
            <p className="adm-muted">{t('Share this temporary password securely. It is shown only once.')}</p>
            <div className="adm-secret"><span>{created.email}</span><code>{created.password}</code></div>
            <div className="adm-modal__actions">
              <button type="button" className="adm-btn adm-btn--ghost" onClick={() => navigator.clipboard?.writeText(created.password).then(() => toast.success(t('Copied.')))}>{t('Copy password')}</button>
              <button type="button" className="adm-btn adm-btn--primary" onClick={onClose}>{t('Done')}</button>
            </div>
          </>
        ) : (
          <form onSubmit={submit}>
            <label className="adm-field">{t('Full name')}
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="off" />
            </label>
            <label className="adm-field">{t('Email')}
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="off" />
            </label>
            <label className="adm-field">{t('Role')}
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {ROLES.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
              </select>
            </label>
            {superView && companies.length > 0 && (
              <label className="adm-field">{t('Company')}
                <select value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })}>
                  <option value="">{t('My company')}</option>
                  {companies.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.country_code})</option>)}
                </select>
              </label>
            )}
            <label className="adm-field">{t('Temporary password')} <small>{t('Leave blank to generate one')}</small>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
            </label>
            {error && <div className="adm-alert" role="alert">{error}</div>}
            <div className="adm-modal__actions">
              <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>{t('Cancel')}</button>
              <button type="submit" className="adm-btn adm-btn--primary" disabled={saving}>{saving ? t('Creating…') : t('Create user')}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Users({ superView, companies }) {
  const t = useT();
  const { locale } = useI18n();
  const me = useAuthStore((state) => state.user);
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const LIMIT = 20;

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams({ limit: LIMIT, offset: page * LIMIT });
      if (search) params.set('search', search);
      const { data } = await api.get(`/admin/users?${params}`);
      setUsers(data.users || []);
      setTotal(data.total || 0);
      setError('');
    } catch (err) {
      setError(errorText(err, t('Could not load users.')));
    } finally {
      setLoading(false);
    }
  }, [search, page, t]);
  useEffect(() => { const id = setTimeout(load, search ? 250 : 0); return () => clearTimeout(id); }, [load, search]);
  useRealtime(['admin', 'user'], load);

  const update = async (user, body, done) => {
    try {
      await api.put(`/admin/users/${user.id}`, body);
      toast.success(done);
      load();
    } catch (err) {
      toast.error(errorText(err, t('Update failed.')));
    }
  };

  return (
    <section className="adm-panel">
      {showAdd && <AddUserModal superView={superView} companies={companies} onClose={() => setShowAdd(false)} onCreated={load} />}
      <header className="adm-panel__head">
        <h2>{t('Users')} <span className="adm-count">{total}</span></h2>
        <div className="adm-toolbar">
          <input className="adm-search" value={search} placeholder={t('Search name, email or company…')}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }} aria-label={t('Search users')} />
          <button type="button" className="adm-btn adm-btn--primary" onClick={() => setShowAdd(true)}>+ {t('Add user')}</button>
        </div>
      </header>
      {error && <div className="adm-alert" role="alert">{error}</div>}
      {loading ? <p className="adm-muted">{t('Loading users…')}</p> : users.length === 0 ? <p className="adm-muted">{t('No users found.')}</p> : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr><th>{t('User')}</th>{superView && <th>{t('Company')}</th>}<th>{t('Role')}</th><th>{t('Status')}</th><th>{t('Last sign-in')}</th><th aria-label={t('Actions')} /></tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const self = u.id === me?.id;
                return (
                  <tr key={u.id} className={u.is_active ? '' : 'is-inactive'}>
                    <td>
                      <div className="adm-user">
                        <span className="adm-avatar">{(u.name || u.email).slice(0, 1).toUpperCase()}</span>
                        <div><strong>{u.name || '—'} {u.isSuperAdmin && <span className="adm-pill adm-pill--brand">{t('Platform admin')}</span>}{self && <span className="adm-you">{t('You')}</span>}</strong><small>{u.email}</small></div>
                      </div>
                    </td>
                    {superView && <td>{u.companyName || '—'}<small className="adm-sub">{u.country}</small></td>}
                    <td>
                      <select className="adm-select" value={u.role} disabled={self && !superView}
                        onChange={(e) => update(u, { role: e.target.value }, t('Role updated.'))} aria-label={t('Role')}>
                        {ROLES.map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
                      </select>
                    </td>
                    <td><span className={`adm-pill ${u.is_active ? 'adm-pill--ok' : 'adm-pill--off'}`}><span className="adm-dot" />{u.is_active ? t('Active') : t('Deactivated')}</span></td>
                    <td className="adm-nowrap">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString(locale) : t('Never')}</td>
                    <td className="adm-actions">
                      {superView && !self && (
                        <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm"
                          onClick={() => update(u, { isSuperAdmin: !u.isSuperAdmin }, u.isSuperAdmin ? t('Platform access removed.') : t('Platform access granted.'))}>
                          {u.isSuperAdmin ? t('Revoke platform admin') : t('Make platform admin')}
                        </button>
                      )}
                      {!self && (
                        <button type="button" className={`adm-btn adm-btn--sm ${u.is_active ? 'adm-btn--danger' : 'adm-btn--ghost'}`}
                          onClick={() => update(u, { is_active: !u.is_active }, u.is_active ? t('User deactivated.') : t('User activated.'))}>
                          {u.is_active ? t('Deactivate') : t('Activate')}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {total > LIMIT && (
        <div className="adm-pager">
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>{t('Previous')}</button>
          <span>{t('Page {page} of {pages}', { page: page + 1, pages: Math.ceil(total / LIMIT) })}</span>
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" disabled={(page + 1) * LIMIT >= total} onClick={() => setPage((p) => p + 1)}>{t('Next')}</button>
        </div>
      )}
    </section>
  );
}

function Companies({ companies, reload }) {
  const t = useT();
  const { locale } = useI18n();
  useRealtime(['admin', 'companies'], reload);
  return (
    <section className="adm-panel">
      <header className="adm-panel__head"><h2>{t('Companies')} <span className="adm-count">{companies.length}</span></h2></header>
      {companies.length === 0 ? <p className="adm-muted">{t('No companies yet.')}</p> : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>{t('Company')}</th><th>{t('Country')}</th><th>{t('Users')}</th><th>{t('Open tasks')}</th><th>{t('Created')}</th></tr></thead>
            <tbody>
              {companies.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong></td>
                  <td>{c.country_code}</td>
                  <td>{c.users}</td>
                  <td>{c.open_tasks}</td>
                  <td className="adm-nowrap">{new Date(c.created_at).toLocaleDateString(locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

const ACTION_TONE = { login: 'brand', register: 'ok', create: 'ok', update: 'info', delete: 'danger' };

function Audit() {
  const t = useT();
  const { locale } = useI18n();
  const [entries, setEntries] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const LIMIT = 25;
  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/admin/audit-log?limit=${LIMIT}&offset=${page * LIMIT}`);
      setEntries(data.entries || []);
      setTotal(data.total || 0);
      setError('');
    } catch (err) {
      setError(errorText(err, t('Could not load the audit log.')));
    } finally {
      setLoading(false);
    }
  }, [page, t]);
  useEffect(() => { load(); }, [load]);
  useRealtime(['', 'admin', 'user'], () => { if (page === 0) load(); }, 1000);

  return (
    <section className="adm-panel">
      <header className="adm-panel__head"><h2>{t('Audit log')} <span className="adm-count">{total}</span></h2></header>
      {error && <div className="adm-alert" role="alert">{error}</div>}
      {loading ? <p className="adm-muted">{t('Loading audit log…')}</p> : entries.length === 0 ? <p className="adm-muted">{t('No audit entries yet.')}</p> : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>{t('Time')}</th><th>{t('User')}</th><th>{t('Action')}</th><th>{t('Resource')}</th><th>{t('Detail')}</th></tr></thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id}>
                  <td className="adm-nowrap adm-mono">{new Date(e.created_at).toLocaleString(locale)}</td>
                  <td>{e.user_name || e.user_email || e.user_id || '—'}</td>
                  <td><span className={`adm-pill adm-pill--${ACTION_TONE[e.action] || 'info'}`}>{t(e.action)}</span></td>
                  <td>{e.resource_type}{e.jurisdiction ? ` · ${e.jurisdiction}` : ''}</td>
                  <td className="adm-detail">{e.details && typeof e.details === 'object' ? Object.entries(e.details).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join(' · ').slice(0, 140) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {total > LIMIT && (
        <div className="adm-pager">
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>{t('Previous')}</button>
          <span>{t('Page {page} of {pages}', { page: page + 1, pages: Math.ceil(total / LIMIT) })}</span>
          <button type="button" className="adm-btn adm-btn--ghost adm-btn--sm" disabled={(page + 1) * LIMIT >= total} onClick={() => setPage((p) => p + 1)}>{t('Next')}</button>
        </div>
      )}
    </section>
  );
}

export default function AdminPanel() {
  const t = useT();
  const user = useAuthStore((state) => state.user);
  const superView = Boolean(user?.isSuperAdmin);
  const isAdmin = superView || user?.role === 'admin';
  const [tab, setTab] = useState('overview');
  const [companies, setCompanies] = useState([]);
  const loadCompanies = useCallback(() => {
    if (!superView) return;
    api.get('/admin/companies').then(({ data }) => setCompanies(data.companies || [])).catch(() => {});
  }, [superView]);
  useEffect(() => { loadCompanies(); }, [loadCompanies]);

  if (!isAdmin) {
    return <div className="adm-page"><div className="adm-alert" role="alert">{t('You need administrator access to view this page.')}</div></div>;
  }
  const tabs = [
    ['overview', t('Overview'), 'dashboard'],
    ['users', t('Users'), 'user'],
    ...(superView ? [['companies', t('Companies'), 'building']] : []),
    ['audit', t('Audit log'), 'book'],
  ];
  return (
    <div className="adm-page" translate="no">
      <header className="adm-hero">
        <div>
          <span className="adm-eyebrow">{superView ? t('Platform administration') : t('Company administration')}</span>
          <h1>{superView ? t('Admin console') : t('Team & access')}</h1>
          <p>{superView ? t('Users, companies, audit trail and system health across the whole platform.') : t('Manage who in your company can access SubMIT and what they can do.')}</p>
        </div>
        <span className={`adm-pill ${superView ? 'adm-pill--brand' : 'adm-pill--info'}`}><Icon name="verified" size={14} /> {superView ? t('Platform admin') : t('Company admin')}</span>
      </header>
      <nav className="adm-tabs" role="tablist">
        {tabs.map(([id, label, icon]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={`adm-tab ${tab === id ? 'is-active' : ''}`} onClick={() => setTab(id)}>
            <Icon name={icon} size={15} /> {label}
          </button>
        ))}
      </nav>
      {tab === 'overview' && <Overview superView={superView} />}
      {tab === 'users' && <Users superView={superView} companies={companies} />}
      {tab === 'companies' && superView && <Companies companies={companies} reload={loadCompanies} />}
      {tab === 'audit' && <Audit />}
    </div>
  );
}
