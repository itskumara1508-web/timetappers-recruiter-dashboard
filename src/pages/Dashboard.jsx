import { useState } from 'react';
import {
  Users,
  Sparkles,
  UserCheck,
  CalendarClock,
  UserX,
  TrendingUp,
  ArrowRight,
  Video,
  MapPin,
  Clock,
  CalendarPlus,
  UserPlus,
  CheckCircle2,
  PauseCircle,
  XCircle,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import Hero3DStage from '../components/Hero3DStage';
import { ApplicationTrendsChart, StatusDoughnutChart } from '../components/Charts';
import { WEEKLY_APPLICATION_TREND } from '../data/mockCandidates';
import {
  formatDate,
  formatRelativeTime,
  formatShortDate,
  formatTime12h,
  getAvatarGradient,
  getInitials,
} from '../utils/helpers';

export default function Dashboard({
  candidates,
  interviews,
  activities,
  onNavigate,
  onSelectCandidate,
  onOpenScheduleModal,
  onOpenAddModal,
  recruiter,
}) {
  const [effPeriod, setEffPeriod] = useState('year'); // 'month' | 'year'

  const total = candidates.length;
  const newApps = candidates.filter((c) => c.status === 'New Application').length;
  const shortlisted = candidates.filter((c) => c.status === 'Shortlisted').length;
  const scheduled = interviews.filter((i) => i.status === 'Scheduled').length;
  const rejected = candidates.filter((c) => c.status === 'Rejected').length;
  const onHold = candidates.filter((c) => c.status === 'On Hold').length;
  const interviewedCandidates = candidates.filter((c) => c.status === 'Interview Scheduled').length;
  const conversionRate = total > 0 ? Math.round(((shortlisted + interviewedCandidates) / total) * 100) : 0;

  // Efficiency widget matching video frame 00:09.000
  const efficiencyPct =
    effPeriod === 'year'
      ? Math.max(conversionRate, total > 0 ? Math.round(((total - rejected) / total) * 100) : 0)
      : Math.min(96, Math.max(12, conversionRate + 14));

  const statusDistribution = [
    { name: 'Shortlisted', value: shortlisted },
    { name: 'Interview Scheduled', value: interviewedCandidates },
    { name: 'New Application', value: newApps },
    { name: 'On Hold', value: onHold },
    { name: 'Rejected', value: rejected },
  ];

  const trendData = WEEKLY_APPLICATION_TREND.map((pt, idx) =>
    idx === WEEKLY_APPLICATION_TREND.length - 1
      ? {
          ...pt,
          applications: Math.max(pt.applications, total * 3 + newApps),
          shortlisted: Math.max(pt.shortlisted, shortlisted * 4 + interviewedCandidates),
          interviews: Math.max(pt.interviews, scheduled * 3),
        }
      : pt
  );

  const recentApplicants = [...candidates]
    .sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate))
    .slice(0, 5);

  const upcomingInterviews = [...interviews]
    .filter((i) => i.status === 'Scheduled')
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, 4);

  const getActivityIcon = (type) => {
    switch (type) {
      case 'shortlist':
        return <CheckCircle2 size={13} />;
      case 'hold':
        return <PauseCircle size={13} />;
      case 'reject':
        return <XCircle size={13} />;
      case 'interview':
        return <CalendarPlus size={13} />;
      default:
        return <UserPlus size={13} />;
    }
  };

  return (
    <div className="page-enter">
      {/* Editorial Wordmark Strip + Interactive 3D Translucent Glass Cube Stage */}
      <div className="editorial-hero">
        <div className="editorial-hero-content">
          <div className="editorial-meta-row">
            <span>2026</span>
            <span className="editorial-meta-dot" aria-hidden="true" />
            <span>Pulse · Talent OS</span>
            <span className="tabular-nums">[{String(total).padStart(2, '0')}]</span>
          </div>
          <h2 className="editorial-wordmark">
            Timetappers<span>.</span>
          </h2>
          <p className="page-toolbar-sub" style={{ marginTop: 8, maxWidth: 460 }}>
            Welcome back, <strong>{recruiter.name.split(' ')[0]}</strong> — monitor live pipeline velocity, shortlist top talent, and coordinate interviews with clarity.
          </p>
          <div className="page-toolbar-actions" style={{ marginTop: 18 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onOpenScheduleModal(null)}
            >
              <CalendarPlus size={15} />
              Schedule Interview
            </button>
            <button type="button" className="btn btn-primary" onClick={onOpenAddModal}>
              <UserPlus size={15} />
              Add Talent
            </button>
          </div>
        </div>

        <Hero3DStage activeCount={total} efficiency={efficiencyPct} />
      </div>

      {/* 6 Architectural KPI Tiles (01–06 with Lime Glass & Everglade Dark Feature Cards) */}
      <div className="stats-grid">
        <StatCard
          index="01"
          label="Total Applicants"
          value={String(total).padStart(2, '0')}
          trend="+14.2%"
          trendDirection="up"
          footer="Across all active pipelines"
          icon={Users}
          tone="blue"
          onClick={() => onNavigate('candidates')}
        />
        <StatCard
          index="02"
          label="Shortlisted Candidates"
          value={String(shortlisted).padStart(2, '0')}
          trend="+8.4%"
          trendDirection="up"
          footer="Approved for hiring panel"
          icon={UserCheck}
          variant="lime"
          onClick={() => onNavigate('shortlisted')}
        />
        <StatCard
          index="03"
          label="Interviews Scheduled"
          value={String(scheduled).padStart(2, '0')}
          trend={`${upcomingInterviews.length} upcoming`}
          trendDirection="up"
          footer="Confirmed calendar invites"
          icon={CalendarClock}
          variant="everglade"
          onClick={() => onNavigate('interviews')}
        />
        <StatCard
          index="04"
          label="New Applications"
          value={String(newApps).padStart(2, '0')}
          trend="Needs review"
          trendDirection="neutral"
          footer="Awaiting initial screening"
          icon={Sparkles}
          tone="slate"
          onClick={() => onNavigate('candidates')}
        />
        <StatCard
          index="05"
          label="Rejected Candidates"
          value={String(rejected).padStart(2, '0')}
          trend={`${total > 0 ? Math.round((rejected / total) * 100) : 0}% ratio`}
          trendDirection="down"
          footer="Closed this hiring cycle"
          icon={UserX}
          tone="red"
          onClick={() => onNavigate('rejected')}
        />
        <StatCard
          index="06"
          label="Hiring Conversion Rate"
          value={`${conversionRate}%`}
          trend="+4.1%"
          trendDirection="up"
          footer="Shortlisted & interviewing vs total"
          icon={TrendingUp}
          tone="green"
          onClick={() => onNavigate('analytics')}
        />
      </div>

      {/* Charts Row */}
      <div className="charts-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <div className="card-header-meta">
                <span className="card-index-chip">01</span>
                <h3 className="card-title">Application Trends</h3>
              </div>
              <p className="card-subtitle">Weekly candidate inflow, shortlists, and interviews</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              style={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.68rem' }}
              onClick={() => onNavigate('analytics')}
            >
              View All <ArrowRight size={13} />
            </button>
          </div>
          <div className="card-body">
            <ApplicationTrendsChart data={trendData} />
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <div className="card-header-meta">
                <span className="card-index-chip">02</span>
                <h3 className="card-title">Status Distribution</h3>
              </div>
              <p className="card-subtitle">Live breakdown by current stage</p>
            </div>
          </div>
          <div className="card-body">
            <StatusDoughnutChart data={statusDistribution} total={total} />
          </div>
        </section>
      </div>

      {/* Recent Applicants + Upcoming Interviews */}
      <div className="overview-bottom-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <div className="card-header-meta">
                <span className="card-index-chip">03</span>
                <h3 className="card-title">Recent Applicants</h3>
              </div>
              <p className="card-subtitle">Latest submissions awaiting review or action</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              style={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.68rem' }}
              onClick={() => onNavigate('candidates')}
            >
              View All <ArrowRight size={13} />
            </button>
          </div>
          <div className="table-scroll">
            <table className="data-table data-table--compact">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Company</th>
                  <th>Applied</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentApplicants.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="candidate-cell" style={{ minWidth: 160 }}>
                        <div
                          className="candidate-avatar sm"
                          style={{ background: c.avatarUrl ? 'transparent' : getAvatarGradient(c.name) }}
                        >
                          {c.avatarUrl ? <img src={c.avatarUrl} alt={c.name} /> : getInitials(c.name)}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <button
                            type="button"
                            className="candidate-name-btn truncate"
                            onClick={() => onSelectCandidate(c)}
                          >
                            {c.name}
                          </button>
                          <span className="candidate-sub truncate">{c.appliedRole}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="font-medium text-primary">{c.currentCompany}</div>
                      <div className="text-faint" style={{ fontSize: '0.73rem' }}>
                        {c.experience} yrs · {c.location}
                      </div>
                    </td>
                    <td className="tabular-nums" style={{ whiteSpace: 'nowrap' }}>
                      {formatDate(c.appliedDate)}
                    </td>
                    <td>
                      <StatusBadge status={c.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <div className="card-header-meta">
                <span className="card-index-chip">04</span>
                <h3 className="card-title">Upcoming Interviews</h3>
              </div>
              <p className="card-subtitle">Next scheduled conversations</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              style={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.68rem' }}
              onClick={() => onNavigate('interviews')}
            >
              Calendar <ArrowRight size={13} />
            </button>
          </div>
          {upcomingInterviews.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 20px' }}>
              <div className="empty-state-icon">
                <CalendarClock size={22} />
              </div>
              <div className="empty-state-title">No upcoming interviews</div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onOpenScheduleModal(null)}
              >
                Schedule one now
              </button>
            </div>
          ) : (
            <div>
              {upcomingInterviews.map((intv) => {
                const { month, day } = formatShortDate(intv.date);
                const cand = candidates.find((c) => c.id === intv.candidateId);
                return (
                  <div key={intv.id} className="compact-list-item">
                    <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
                      <div className="interview-date-chip">
                        <div className="interview-date-month">{month}</div>
                        <div className="interview-date-day">{day}</div>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <button
                          type="button"
                          className="candidate-name-btn truncate"
                          style={{ fontSize: '0.86rem' }}
                          onClick={() => cand && onSelectCandidate(cand)}
                        >
                          {intv.candidateName}
                        </button>
                        <div className="text-muted truncate" style={{ fontSize: '0.75rem' }}>
                          {intv.role} · {intv.interviewer}
                        </div>
                        <div
                          className="flex items-center gap-2 text-faint"
                          style={{ fontSize: '0.72rem', marginTop: 2 }}
                        >
                          <span className="flex items-center gap-1 tabular-nums">
                            <Clock size={11} /> {formatTime12h(intv.time)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className={`type-pill ${intv.type === 'Online' ? 'online' : 'offline'}`}>
                      {intv.type === 'Online' ? <Video size={11} /> : <MapPin size={11} />}
                      {intv.type}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Lower Pair: Signature Statistics Segmented Efficiency Panel (Frame 00:09.0!) + Activity Timeline */}
      <div className="overview-lower-pair">
        <section className="card">
          <div className="card-header">
            <div className="card-header-meta">
              <span className="card-index-chip">05</span>
              <h3 className="card-title">Pipeline Efficiency</h3>
            </div>
            <div className="underline-tabs" style={{ borderBottom: 'none', gap: 16 }}>
              <button
                type="button"
                className={`underline-tab ${effPeriod === 'month' ? 'active' : ''}`}
                style={{ padding: '4px 2px' }}
                onClick={() => setEffPeriod('month')}
              >
                Month
              </button>
              <button
                type="button"
                className={`underline-tab ${effPeriod === 'year' ? 'active' : ''}`}
                style={{ padding: '4px 2px' }}
                onClick={() => setEffPeriod('year')}
              >
                Year
              </button>
            </div>
          </div>

          <div className="card-body">
            <div className="efficiency-panel">
              <div>
                <div className="efficiency-figure">{efficiencyPct}%</div>
                <div className="text-secondary font-semibold" style={{ fontSize: '0.9rem', marginTop: 4 }}>
                  Active Funnel Quality
                </div>
                <div className="micro-label" style={{ marginTop: 8 }}>
                  ▸ {total} total candidates · {shortlisted + interviewedCandidates} progressed
                </div>
              </div>

              {/* Iconic Multi-Segment Rounded Bar (Everglade → Plantation → Pistachio → Lime Fizz) */}
              <div className="efficiency-segmented-bar" role="img" aria-label={`Pipeline efficiency ${efficiencyPct}%`}>
                <div
                  className="efficiency-seg efficiency-seg--dark"
                  style={{ width: `${Math.max(8, total ? Math.round((shortlisted / total) * 100) : 0)}%` }}
                  title={`Shortlisted: ${shortlisted}`}
                />
                <div
                  className="efficiency-seg efficiency-seg--mid"
                  style={{ width: `${Math.max(8, total ? Math.round((interviewedCandidates / total) * 100) : 0)}%` }}
                  title={`Interviews: ${interviewedCandidates}`}
                />
                <div
                  className="efficiency-seg efficiency-seg--pistachio"
                  style={{ width: `${Math.max(6, total ? Math.round((newApps / total) * 100) : 0)}%` }}
                  title={`New: ${newApps}`}
                />
                <div
                  className="efficiency-seg efficiency-seg--lime"
                  style={{ width: `${Math.max(4, total ? Math.round((onHold / total) * 100) : 0)}%` }}
                  title={`On Hold: ${onHold}`}
                />
                <div className="efficiency-seg efficiency-seg--rest" style={{ flex: 1 }} />
              </div>

              <div className="efficiency-legend">
                <div className="efficiency-mini-card">
                  <div className="efficiency-mini-bar" style={{ background: '#29402d' }} />
                  <div className="font-semibold text-primary" style={{ fontSize: '0.82rem' }}>
                    Shortlisted Pool
                  </div>
                  <div className="text-muted tabular-nums" style={{ fontSize: '0.76rem' }}>
                    {shortlisted} candidates ({total ? Math.round((shortlisted / total) * 100) : 0}%)
                  </div>
                </div>
                <div className="efficiency-mini-card">
                  <div className="efficiency-mini-bar" style={{ background: '#c2f230' }} />
                  <div className="font-semibold text-primary" style={{ fontSize: '0.82rem' }}>
                    Interview Track
                  </div>
                  <div className="text-muted tabular-nums" style={{ fontSize: '0.76rem' }}>
                    {interviewedCandidates} active ({scheduled} booked)
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <div className="card-header-meta">
                <span className="card-index-chip">06</span>
                <h3 className="card-title">Hiring Activity Timeline</h3>
              </div>
              <p className="card-subtitle">Real-time log of reviews and stage transitions</p>
            </div>
          </div>
          <div className="card-body">
            <div className="timeline">
              {activities.slice(0, 5).map((item) => (
                <div key={item.id} className="timeline-item">
                  <div className={`timeline-dot ${item.tone || ''}`}>
                    {getActivityIcon(item.type)}
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-text">
                      <strong>{item.actor}</strong> {item.text}
                    </div>
                    <div className="timeline-time">{formatRelativeTime(item.time)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
