import { useState, useRef, useEffect } from 'react';
import {
  Activity,
  Users,
  Sparkles,
  PauseCircle,
  Archive,
  CalendarClock,
  BarChart3,
  Sliders,
  Search,
  Bell,
  Plus,
  Moon,
  Sun,
  Menu,
  X,
  CheckCheck,
  Calendar,
  UserPlus,
  Download,
  Settings,
} from 'lucide-react';
import { getInitials, getAvatarGradient } from '../utils/helpers';
import StatusBadge from './StatusBadge';

const NAV_ITEMS = [
  { id: 'overview', index: '01', label: 'Pulse', icon: Activity, fullTitle: 'Pulse — Overview' },
  { id: 'candidates', index: '02', label: 'Talent Pool', icon: Users, countKey: 'all', fullTitle: 'Talent Pool — Candidates' },
  { id: 'shortlisted', index: '03', label: 'Shortlist', icon: Sparkles, countKey: 'shortlisted', tone: 'green', fullTitle: 'Shortlist — Approved Talent' },
  { id: 'on-hold', index: '04', label: 'Hold Queue', icon: PauseCircle, countKey: 'onHold', tone: 'orange', fullTitle: 'Hold Queue — On Hold' },
  { id: 'rejected', index: '05', label: 'Archive', icon: Archive, countKey: 'rejected', tone: 'red', fullTitle: 'Archive — Closed Profiles' },
  { id: 'interviews', index: '06', label: 'Schedule', icon: CalendarClock, countKey: 'interviews', fullTitle: 'Schedule — Interviews' },
  { id: 'analytics', index: '07', label: 'Insights', icon: BarChart3, fullTitle: 'Insights — Analytics' },
  { id: 'settings', index: '08', label: 'Studio', icon: Sliders, fullTitle: 'Studio — Settings' },
];

function BrandLogoMark() {
  return (
    <svg width="22" height="16" viewBox="0 0 28 20" fill="none" aria-hidden="true">
      <path d="M2 18L8.2 2H13.4L7.2 18H2Z" fill="#141C16" />
      <path d="M10.4 18L16.6 2H21.2L15 18H10.4Z" fill="#141C16" fillOpacity="0.88" />
      <path d="M18.6 2H23.2L27 18H22.2L18.6 2Z" fill="#141C16" fillOpacity="0.62" />
    </svg>
  );
}

export default function TopNav({
  activePage,
  onNavigate,
  counts,
  globalSearch,
  onGlobalSearchChange,
  candidates,
  notifications,
  onMarkAllRead,
  onNotificationClick,
  onSelectCandidate,
  onOpenAddModal,
  onExportCSV,
  darkMode,
  onToggleDarkMode,
  recruiter,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchFocused(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchQuery = globalSearch.trim().toLowerCase();
  const quickMatches = searchQuery
    ? candidates
        .filter(
          (c) =>
            c.name.toLowerCase().includes(searchQuery) ||
            c.currentCompany.toLowerCase().includes(searchQuery) ||
            c.appliedRole.toLowerCase().includes(searchQuery) ||
            c.location.toLowerCase().includes(searchQuery) ||
            (c.skills || []).some((s) => s.toLowerCase().includes(searchQuery))
        )
        .slice(0, 5)
    : [];

  const handleSelect = (id) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  const getNotifIcon = (type) => {
    if (type === 'interview') return <Calendar size={15} />;
    if (type === 'application') return <UserPlus size={15} />;
    return <Sparkles size={15} />;
  };

  return (
    <header className="topnav-shell">
      {/* Row 1: Everglade Brand & Utility Bar */}
      <div className="topnav-primary">
        <div className="topnav-inner">
          {/* Left: Brand Logo + Modern Wordmark */}
          <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
            <button
              type="button"
              className="topnav-brand"
              onClick={() => handleSelect('overview')}
              aria-label="Timetappers Pulse Home"
            >
              <div className="brand-logo-icon brand-logo-icon--3d">
                <BrandLogoMark />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div className="brand-title">
                  Timetappers<span className="brand-dot">.</span>
                </div>
                <div className="brand-subtitle">Talent OS · 2026</div>
              </div>
            </button>
          </div>

          {/* Center: Global Search */}
          <div className="topnav-search" ref={searchRef}>
            <Search size={15} className="topnav-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="topnav-search-input"
              placeholder="Search talent, role, company, skill..."
              value={globalSearch}
              onChange={(e) => onGlobalSearchChange(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              aria-label="Global candidate search"
            />
            {globalSearch && (
              <button
                type="button"
                className="topnav-search-clear"
                onClick={() => onGlobalSearchChange('')}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}

            {searchFocused && searchQuery && (
              <div className="search-results-dropdown" role="listbox">
                <div className="search-results-header">
                  {quickMatches.length > 0
                    ? `Matches [${quickMatches.length}]`
                    : 'No matching profiles'}
                </div>
                {quickMatches.length > 0 ? (
                  <>
                    {quickMatches.map((c) => (
                      <button
                        type="button"
                        key={c.id}
                        className="search-result-item"
                        onClick={() => {
                          onSelectCandidate(c);
                          setSearchFocused(false);
                        }}
                      >
                        <div
                          className="candidate-avatar sm"
                          style={{ background: getAvatarGradient(c.name) }}
                        >
                          {getInitials(c.name)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="font-semibold text-primary truncate" style={{ fontSize: '0.82rem' }}>
                            {c.name}
                          </div>
                          <div className="text-muted truncate" style={{ fontSize: '0.72rem' }}>
                            {c.appliedRole} · {c.currentCompany}
                          </div>
                        </div>
                        <StatusBadge status={c.status} />
                      </button>
                    ))}
                    <button
                      type="button"
                      className="dropdown-menu-item"
                      style={{
                        justifyContent: 'center',
                        color: 'var(--meadow)',
                        fontWeight: 700,
                        borderTop: '1px solid var(--border-subtle)',
                      }}
                      onClick={() => {
                        handleSelect('candidates');
                        setSearchFocused(false);
                      }}
                    >
                      Open in Talent Pool
                    </button>
                  </>
                ) : (
                  <div style={{ padding: '16px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Try searching by name, role, city, or skill.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2" style={{ flexShrink: 0 }}>
            <button
              type="button"
              className="topnav-icon-btn"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Light mode' : 'Dark mode'}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Notifications */}
            <div className="popover-anchor" ref={notifRef}>
              <button
                type="button"
                className="topnav-icon-btn"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={notifOpen}
              >
                <Bell size={16} />
                {unreadCount > 0 && <span className="topnav-notif-dot" />}
              </button>

              {notifOpen && (
                <div className="dropdown-panel" role="menu">
                  <div className="dropdown-header">
                    <div>
                      <div className="font-semibold text-primary" style={{ fontSize: '0.86rem' }}>
                        Activity Feed
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                        {unreadCount > 0 ? `${unreadCount} unread updates` : 'All caught up'}
                      </div>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs"
                        onClick={onMarkAllRead}
                      >
                        <CheckCheck size={13} /> Clear
                      </button>
                    )}
                  </div>
                  <div className="dropdown-list">
                    {notifications.length === 0 ? (
                      <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          type="button"
                          key={n.id}
                          className={`notif-item ${!n.read ? 'unread' : ''}`}
                          onClick={() => {
                            onNotificationClick(n);
                            setNotifOpen(false);
                          }}
                        >
                          <div className="notif-icon">{getNotifIcon(n.type)}</div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-primary truncate" style={{ fontSize: '0.8rem' }}>
                                {n.title}
                              </span>
                              <span className="text-faint" style={{ fontSize: '0.68rem', flexShrink: 0 }}>
                                {n.time}
                              </span>
                            </div>
                            <p className="text-muted" style={{ fontSize: '0.75rem', marginTop: 2, lineHeight: 1.4 }}>
                              {n.message}
                            </p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar */}
            <div className="popover-anchor" ref={profileRef}>
              <button
                type="button"
                className="topnav-profile-btn"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-label="Recruiter profile menu"
              >
                <div className="topnav-avatar">{getInitials(recruiter.name)}</div>
                <span className="topnav-profile-label truncate">
                  {recruiter.name.split(' ')[0]}
                </span>
              </button>

              {profileOpen && (
                <div className="dropdown-panel dropdown-panel--sm" role="menu">
                  <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-color)' }}>
                    <div className="font-semibold text-primary truncate" style={{ fontSize: '0.84rem' }}>
                      {recruiter.name}
                    </div>
                    <div className="text-muted truncate" style={{ fontSize: '0.72rem' }}>
                      {recruiter.email}
                    </div>
                  </div>
                  <div style={{ padding: '6px 0' }}>
                    <button
                      type="button"
                      className="dropdown-menu-item"
                      onClick={() => {
                        handleSelect('settings');
                        setProfileOpen(false);
                      }}
                    >
                      <Settings size={15} /> Studio Settings
                    </button>
                    <button
                      type="button"
                      className="dropdown-menu-item"
                      onClick={() => {
                        onExportCSV();
                        setProfileOpen(false);
                      }}
                    >
                      <Download size={15} /> Export Talent CSV
                    </button>
                    <button
                      type="button"
                      className="dropdown-menu-item"
                      onClick={() => {
                        onToggleDarkMode();
                        setProfileOpen(false);
                      }}
                    >
                      {darkMode ? <Sun size={15} /> : <Moon size={15} />}
                      {darkMode ? 'Light Theme' : 'Dark Theme'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Add Candidate CTA (Tennis Ball Accent) */}
            <button
              type="button"
              className="btn-lime header-add-btn"
              onClick={onOpenAddModal}
            >
              <Plus size={16} strokeWidth={2.5} />
              <span className="header-add-label">Add Talent</span>
            </button>

            {/* Mobile Hamburger */}
            <button
              type="button"
              className="topnav-icon-btn topnav-mobile-toggle"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Modern Horizontal Navigation Rail */}
      <nav className="topnav-rail" aria-label="Primary Navigation">
        <div className="topnav-rail-inner">
          <div className="topnav-links">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const count = item.countKey ? counts[item.countKey] : null;
              const isActive = activePage === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  className={`topnav-link ${isActive ? 'active' : ''}`}
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="topnav-link-idx">{item.index}</span>
                  <Icon size={14} strokeWidth={isActive ? 2.2 : 1.9} className="topnav-link-icon" />
                  <span>{item.label}</span>
                  {count !== null && (
                    <span
                      className={`topnav-count ${
                        item.tone ? `topnav-count--${item.tone}` : ''
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="topnav-rail-meta">
            <span className="topnav-status-dot" />
            <span>[{String(counts.all).padStart(2, '0')}] Active Profiles</span>
          </div>
        </div>
      </nav>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="topnav-mobile-drawer">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const count = item.countKey ? counts[item.countKey] : null;
            const isActive = activePage === item.id;
            return (
              <button
                type="button"
                key={item.id}
                className={`topnav-mobile-link ${isActive ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                <span className="topnav-link-idx">{item.index}</span>
                <Icon size={16} />
                <span>{item.label}</span>
                {count !== null && (
                  <span className={`topnav-count ${item.tone ? `topnav-count--${item.tone}` : ''}`} style={{ marginLeft: 'auto' }}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
