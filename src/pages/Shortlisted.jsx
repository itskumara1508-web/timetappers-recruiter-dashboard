import { UserCheck, CalendarPlus } from 'lucide-react';
import CandidateTable from '../components/CandidateTable';
import StatCard from '../components/StatCard';

export default function Shortlisted({
  candidates,
  globalSearch,
  onSelectCandidate,
  onStatusChange,
  onScheduleInterview,
  onNotify,
  compactTables,
}) {
  const list = candidates.filter((c) => c.status === 'Shortlisted');
  const immediateCount = list.filter(
    (c) => c.noticePeriod === 'Immediate' || c.noticePeriod === '15 Days'
  ).length;
  const avgExp = list.length
    ? (list.reduce((acc, c) => acc + Number(c.experience || 0), 0) / list.length).toFixed(1)
    : '0';

  return (
    <div className="page-enter">
      <div className="page-toolbar">
        <div>
          <div className="micro-label" style={{ marginBottom: 6 }}>03 · Approved Talent</div>
          <h2 className="page-toolbar-title">Shortlist</h2>
          <p className="page-toolbar-sub">
            High-potential talent approved for hiring manager evaluation and interviews.
          </p>
        </div>
        <div className="page-toolbar-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onScheduleInterview(list[0] || null)}
          >
            <CalendarPlus size={16} />
            Schedule Interview
          </button>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <StatCard
          index="01"
          label="Shortlisted Pool"
          value={String(list.length).padStart(2, '0')}
          trend="Ready"
          trendDirection="up"
          icon={UserCheck}
          variant="lime"
          footer="Candidates awaiting interview slot"
        />
        <StatCard
          index="02"
          label="Quick Joiners (≤15d)"
          value={String(immediateCount).padStart(2, '0')}
          trend="Fast track"
          trendDirection="up"
          icon={CalendarPlus}
          variant="everglade"
          footer="Immediate or 15-day notice period"
        />
        <StatCard
          index="03"
          label="Avg. Experience"
          value={`${avgExp} yrs`}
          trend="Balanced"
          trendDirection="neutral"
          icon={UserCheck}
          tone="slate"
          footer="Across shortlisted talent"
        />
      </div>

      <CandidateTable
        candidates={candidates}
        lockedStatus="Shortlisted"
        initialSearch={globalSearch}
        onSelectCandidate={onSelectCandidate}
        onStatusChange={onStatusChange}
        onScheduleInterview={onScheduleInterview}
        onNotify={onNotify}
        compact={compactTables}
        pageSize={8}
        title="Shortlisted Talent"
        subtitle="Proceed directly to scheduling interviews or revisiting notes."
      />
    </div>
  );
}
