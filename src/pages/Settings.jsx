import { useState } from 'react';
import {
  User,
  Palette,
  Bell,
  Database,
  Save,
  Download,
  RotateCcw,
  Moon,
  Sun,
} from 'lucide-react';
import { getInitials } from '../utils/helpers';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'data', label: 'Data & Export', icon: Database },
];

export default function Settings({
  recruiter,
  onSaveRecruiter,
  darkMode,
  onToggleDarkMode,
  onExportCSV,
  onExportJSON,
  onRequestReset,
}) {
  const [activeTab, setActiveTab] = useState('profile');
  const [form, setForm] = useState(recruiter);
  const [errors, setErrors] = useState({});

  const setField = (k, v) => {
    setForm((prev) => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors((prev) => ({ ...prev, [k]: undefined }));
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Valid email is required.';
    }
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    onSaveRecruiter({ ...form, name: form.name.trim(), email: form.email.trim() });
  };

  const handleTogglePref = (key) => {
    const updated = { ...form, [key]: !form[key] };
    setForm(updated);
    onSaveRecruiter(updated, true);
  };

  return (
    <div className="page-enter">
      <div className="page-toolbar">
        <div>
          <div className="micro-label" style={{ marginBottom: 6 }}>08 · Workspace Preferences</div>
          <h2 className="page-toolbar-title">Studio</h2>
          <p className="page-toolbar-sub">
            Customize your recruiter profile, visual theme, notifications, and workspace data.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        {/* Sidebar Tabs */}
        <nav className="settings-nav" aria-label="Settings sections">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                type="button"
                key={t.id}
                className={`settings-nav-item ${activeTab === t.id ? 'active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                <Icon size={16} />
                {t.label}
              </button>
            );
          })}
        </nav>

        {/* Active Tab Card */}
        <div>
          {activeTab === 'profile' && (
            <section className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Recruiter Profile</h3>
                  <p className="card-subtitle">Shown across sidebar, notes, and activity logs</p>
                </div>
              </div>
              <form onSubmit={handleProfileSave} noValidate>
                <div className="card-body flex-col gap-4">
                  <div className="flex items-center gap-4">
                    <div className="candidate-avatar lg" style={{ background: 'linear-gradient(135deg, #29402d 0%, #5da629 100%)', color: '#dfff40' }}>
                      {getInitials(form.name)}
                    </div>
                    <div>
                      <div className="font-semibold text-primary" style={{ fontSize: '1rem' }}>
                        {form.name}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                        {form.role} · {form.company}
                      </div>
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label" htmlFor="set-name">Full Name</label>
                      <input
                        id="set-name"
                        className={`form-input ${errors.name ? 'error' : ''}`}
                        value={form.name}
                        onChange={(e) => setField('name', e.target.value)}
                      />
                      {errors.name && <span className="form-error">{errors.name}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="set-email">Work Email</label>
                      <input
                        id="set-email"
                        type="email"
                        className={`form-input ${errors.email ? 'error' : ''}`}
                        value={form.email}
                        onChange={(e) => setField('email', e.target.value)}
                      />
                      {errors.email && <span className="form-error">{errors.email}</span>}
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label" htmlFor="set-role">Title / Role</label>
                      <input
                        id="set-role"
                        className="form-input"
                        value={form.role}
                        onChange={(e) => setField('role', e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="set-dept">Department</label>
                      <input
                        id="set-dept"
                        className="form-input"
                        value={form.department}
                        onChange={(e) => setField('department', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label" htmlFor="set-phone">Phone Number</label>
                      <input
                        id="set-phone"
                        className="form-input"
                        value={form.phone}
                        onChange={(e) => setField('phone', e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="set-loc">Office Location</label>
                      <input
                        id="set-loc"
                        className="form-input"
                        value={form.location}
                        onChange={(e) => setField('location', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center" style={{ paddingTop: 6 }}>
                    <span className="text-faint" style={{ fontSize: '0.78rem' }}>
                      Changes save locally in your browser.
                    </span>
                    <button type="submit" className="btn btn-primary">
                      <Save size={15} /> Save Profile
                    </button>
                  </div>
                </div>
              </form>
            </section>
          )}

          {activeTab === 'appearance' && (
            <section className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Appearance &amp; Display</h3>
                  <p className="card-subtitle">Tailor contrast, theme, and table density</p>
                </div>
              </div>
              <div className="card-body">
                <div className="settings-row">
                  <div>
                    <div className="font-semibold text-primary">Color Theme</div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                      Switch between crisp Light SaaS mode and comfortable Dark mode.
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={onToggleDarkMode}
                  >
                    {darkMode ? <Sun size={15} /> : <Moon size={15} />}
                    {darkMode ? 'Switch to Light' : 'Switch to Dark'}
                  </button>
                </div>

                <div className="settings-row">
                  <div>
                    <div className="font-semibold text-primary">Compact Table Spacing</div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                      Fit more candidate rows comfortably on smaller laptop screens.
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={!!form.compactTables}
                    className={`toggle-switch ${form.compactTables ? 'checked' : ''}`}
                    onClick={() => handleTogglePref('compactTables')}
                  >
                    <span className="toggle-switch-thumb" />
                  </button>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'notifications' && (
            <section className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Notification Preferences</h3>
                  <p className="card-subtitle">Control how Timetappers alerts you about hiring activity</p>
                </div>
              </div>
              <div className="card-body">
                {[
                  {
                    key: 'emailNotifications',
                    title: 'New Application Alerts',
                    desc: 'Receive instant updates when candidates apply to open roles.',
                  },
                  {
                    key: 'interviewReminders',
                    title: 'Interview Reminders',
                    desc: 'Get notified 1 hour before scheduled online and offline interviews.',
                  },
                  {
                    key: 'statusChangeAlerts',
                    title: 'Stage Change Logs',
                    desc: 'Track when candidates are shortlisted, held, or archived.',
                  },
                  {
                    key: 'weeklyDigest',
                    title: 'Weekly Hiring Digest',
                    desc: 'Receive a Monday morning summary of funnel conversion metrics.',
                  },
                ].map((pref) => (
                  <div className="settings-row" key={pref.key}>
                    <div>
                      <div className="font-semibold text-primary">{pref.title}</div>
                      <div className="text-muted" style={{ fontSize: '0.8rem' }}>{pref.desc}</div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={!!form[pref.key]}
                      className={`toggle-switch ${form[pref.key] ? 'checked' : ''}`}
                      onClick={() => handleTogglePref(pref.key)}
                    >
                      <span className="toggle-switch-thumb" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'data' && (
            <section className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Data Management &amp; Export</h3>
                  <p className="card-subtitle">All data persists locally using browser localStorage</p>
                </div>
              </div>
              <div className="card-body">
                <div className="settings-row">
                  <div>
                    <div className="font-semibold text-primary">Export Candidates (CSV)</div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                      Download a spreadsheet-compatible snapshot of every candidate record.
                    </div>
                  </div>
                  <button type="button" className="btn btn-secondary" onClick={onExportCSV}>
                    <Download size={15} /> Export CSV
                  </button>
                </div>

                <div className="settings-row">
                  <div>
                    <div className="font-semibold text-primary">Full Workspace Backup (JSON)</div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                      Export candidates, interviews, activities, and preferences in JSON format.
                    </div>
                  </div>
                  <button type="button" className="btn btn-secondary" onClick={onExportJSON}>
                    <Download size={15} /> Export JSON
                  </button>
                </div>

                <div className="settings-row">
                  <div>
                    <div className="font-semibold text-danger">Reset Demo Data</div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                      Restore the original Timetappers sample candidates, interviews, and activity logs.
                    </div>
                  </div>
                  <button type="button" className="btn btn-danger" onClick={onRequestReset}>
                    <RotateCcw size={15} /> Reset Data
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
