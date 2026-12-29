import { useState, useMemo } from 'react';
import {
  CalendarPlus,
  Calendar as CalendarIcon,
  List,
  ChevronLeft,
  ChevronRight,
  Video,
  MapPin,
  Clock,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Edit3,
  User,
} from 'lucide-react';
import { formatDate, formatTime12h, formatShortDate } from '../utils/helpers';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Interviews({
  interviews,
  candidates,
  onScheduleNew,
  onEditInterview,
  onUpdateInterviewStatus,
  onSelectCandidate,
}) {
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' | 'list'
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentMonth, setCurrentMonth] = useState(() => new Date(2026, 11, 1)); // Dec 2026
  const [selectedDate, setSelectedDate] = useState('2026-12-30');

  const filteredInterviews = useMemo(() => {
    return interviews
      .filter((i) => {
        if (typeFilter !== 'all' && i.type !== typeFilter) return false;
        if (statusFilter !== 'all' && i.status !== statusFilter) return false;
        return true;
      })
      .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [interviews, typeFilter, statusFilter]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const cells = [];
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthDays - i);
      cells.push({ date: d, outside: true });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ date: new Date(year, month, day), outside: false });
    }
    const remaining = 42 - cells.length;
    for (let i = 1; i <= remaining; i++) {
      cells.push({ date: new Date(year, month + 1, i), outside: true });
    }
    return cells;
  }, [currentMonth]);

  const toISO = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const eventsByDate = useMemo(() => {
    const map = {};
    filteredInterviews.forEach((intv) => {
      if (!map[intv.date]) map[intv.date] = [];
      map[intv.date].push(intv);
    });
    return map;
  }, [filteredInterviews]);

  const selectedDateEvents = eventsByDate[selectedDate] || [];
  const monthLabel = currentMonth.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const todayISO = '2026-12-29';

  const getInterviewBadgeClass = (status) => {
    if (status === 'Completed') return 'shortlisted';
    if (status === 'Cancelled') return 'rejected';
    return 'interview-scheduled';
  };

  const renderInterviewCard = (intv) => {
    const { month, day } = formatShortDate(intv.date);
    const cand = candidates.find((c) => c.id === intv.candidateId);
    const isLink = /^https?:\/\//i.test(intv.meetingLink || '');

    return (
      <div
        key={intv.id}
        className="experience-item"
        style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
      >
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
            <div className="interview-date-chip">
              <div className="interview-date-month">{month}</div>
              <div className="interview-date-day">{day}</div>
            </div>
            <div style={{ minWidth: 0 }}>
              <button
                type="button"
                className="candidate-name-btn"
                style={{ fontSize: '0.92rem' }}
                onClick={() => cand && onSelectCandidate(cand)}
              >
                {intv.candidateName}
              </button>
              <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                {intv.role}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`type-pill ${intv.type === 'Online' ? 'online' : 'offline'}`}>
              {intv.type === 'Online' ? <Video size={11} /> : <MapPin size={11} />}
              {intv.type}
            </span>
            <span className={`status-badge ${getInterviewBadgeClass(intv.status)}`}>
              <span className="status-dot" />
              {intv.status}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 text-secondary" style={{ fontSize: '0.79rem' }}>
          <span className="flex items-center gap-1 tabular-nums">
            <Clock size={13} className="text-faint" />
            {formatDate(intv.date)} · {formatTime12h(intv.time)}
          </span>
          <span className="flex items-center gap-1">
            <User size={13} className="text-faint" />
            Interviewer: <strong className="text-primary">{intv.interviewer}</strong>
          </span>
        </div>

        {intv.meetingLink && (
          <div style={{ fontSize: '0.79rem' }}>
            {isLink ? (
              <a
                href={intv.meetingLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-accent font-medium"
              >
                <ExternalLink size={13} />
                {intv.meetingLink}
              </a>
            ) : (
              <span className="flex items-center gap-1 text-secondary">
                <MapPin size={13} className="text-faint" />
                {intv.meetingLink}
              </span>
            )}
          </div>
        )}

        {intv.notes && (
          <p className="text-muted" style={{ fontSize: '0.79rem', lineHeight: 1.45 }}>
            {intv.notes}
          </p>
        )}

        <div
          className="flex items-center gap-2 flex-wrap"
          style={{ paddingTop: 6, borderTop: '1px solid var(--border-subtle)' }}
        >
          <button
            type="button"
            className="btn btn-secondary btn-xs"
            onClick={() => onEditInterview(intv)}
          >
            <Edit3 size={12} /> Reschedule
          </button>
          {intv.status === 'Scheduled' && (
            <>
              <button
                type="button"
                className="btn btn-success btn-xs"
                onClick={() => onUpdateInterviewStatus(intv.id, 'Completed')}
              >
                <CheckCircle2 size={12} /> Mark Completed
              </button>
              <button
                type="button"
                className="btn btn-danger btn-xs"
                onClick={() => onUpdateInterviewStatus(intv.id, 'Cancelled')}
              >
                <XCircle size={12} /> Cancel
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="page-enter">
      {/* Toolbar */}
      <div className="page-toolbar">
        <div>
          <div className="micro-label" style={{ marginBottom: 6 }}>06 · Calendar &amp; Panels</div>
          <h2 className="page-toolbar-title">Schedule</h2>
          <p className="page-toolbar-sub">
            Coordinate online and in-person hiring panels across Timetappers teams.
          </p>
        </div>

        <div className="page-toolbar-actions">
          <div className="segmented-control">
            <button
              type="button"
              className={`segmented-btn ${viewMode === 'calendar' ? 'active' : ''}`}
              onClick={() => setViewMode('calendar')}
            >
              <CalendarIcon size={14} /> Calendar
            </button>
            <button
              type="button"
              className={`segmented-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List size={14} /> List View
            </button>
          </div>

          <select
            className="filter-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter interviews by type"
          >
            <option value="all">All Types</option>
            <option value="Online">Online</option>
            <option value="Offline">Offline</option>
          </select>

          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter interviews by status"
          >
            <option value="all">All Status</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <button type="button" className="btn btn-primary" onClick={() => onScheduleNew(null)}>
            <CalendarPlus size={16} />
            Schedule Interview
          </button>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <div className="interviews-layout">
          {/* Calendar Grid */}
          <section className="card" style={{ overflow: 'hidden' }}>
            <div className="calendar-card-header">
              <div className="flex items-center gap-2">
                <h3 className="card-title">{monthLabel}</h3>
                <span className="status-badge interview-scheduled" style={{ fontSize: '0.7rem' }}>
                  {filteredInterviews.length} total
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  onClick={() => {
                    setCurrentMonth(new Date(2026, 11, 1));
                    setSelectedDate(todayISO);
                  }}
                >
                  Today
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Previous month"
                  onClick={() =>
                    setCurrentMonth(
                      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
                    )
                  }
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Next month"
                  onClick={() =>
                    setCurrentMonth(
                      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
                    )
                  }
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="calendar-grid">
              {WEEKDAYS.map((wd) => (
                <div key={wd} className="calendar-weekday">
                  {wd}
                </div>
              ))}

              {calendarDays.map(({ date, outside }) => {
                const iso = toISO(date);
                const dayEvents = eventsByDate[iso] || [];
                const isSelected = selectedDate === iso;
                const isToday = iso === todayISO;
                return (
                  <button
                    type="button"
                    key={iso}
                    className={`calendar-day ${outside ? 'outside' : ''} ${
                      isSelected ? 'selected' : ''
                    } ${isToday ? 'today' : ''} ${dayEvents.length ? 'has-events' : ''}`}
                    onClick={() => setSelectedDate(iso)}
                  >
                    <span className="calendar-day-num">{date.getDate()}</span>
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className={`calendar-event-pill ${
                          ev.status === 'Completed'
                            ? 'completed'
                            : ev.status === 'Cancelled'
                            ? 'cancelled'
                            : ev.type === 'Offline'
                            ? 'offline'
                            : ''
                        }`}
                      >
                        {ev.time} {ev.candidateName.split(' ')[0]}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <span className="text-faint" style={{ fontSize: '0.66rem', paddingLeft: 2 }}>
                        +{dayEvents.length - 2} more
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Day Agenda Sidebar */}
          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">{formatDate(selectedDate)}</h3>
                <p className="card-subtitle">
                  {selectedDateEvents.length} interview{selectedDateEvents.length === 1 ? '' : 's'} on this day
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-xs"
                onClick={() => onScheduleNew(null)}
              >
                <CalendarPlus size={13} /> Add
              </button>
            </div>
            <div className="card-body">
              {selectedDateEvents.length === 0 ? (
                <div className="empty-state" style={{ padding: '32px 12px' }}>
                  <div className="empty-state-icon">
                    <CalendarIcon size={22} />
                  </div>
                  <div className="empty-state-title">Open day</div>
                  <p className="empty-state-desc">
                    No interviews scheduled on {formatDate(selectedDate)}. Click a highlighted date or schedule a new slot.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onScheduleNew(null)}
                  >
                    Schedule Interview
                  </button>
                </div>
              ) : (
                <div className="flex-col gap-3">
                  {selectedDateEvents.map(renderInterviewCard)}
                </div>
              )}
            </div>
          </section>
        </div>
      ) : (
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">All Scheduled Interviews</h3>
              <p className="card-subtitle">Chronological list of upcoming, completed, and cancelled rounds</p>
            </div>
          </div>
          <div className="card-body">
            {filteredInterviews.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">
                  <CalendarIcon size={24} />
                </div>
                <div className="empty-state-title">No interviews match filters</div>
                <p className="empty-state-desc">
                  Adjust the type or status dropdowns, or schedule a new interview.
                </p>
              </div>
            ) : (
              <div className="flex-col gap-3">
                {filteredInterviews.map(renderInterviewCard)}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
