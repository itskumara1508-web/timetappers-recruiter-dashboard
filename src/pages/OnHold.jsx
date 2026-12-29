import { PauseCircle } from 'lucide-react';
import CandidateTable from '../components/CandidateTable';

export default function OnHold({
  candidates,
  globalSearch,
  onSelectCandidate,
  onStatusChange,
  onScheduleInterview,
  onNotify,
  compactTables,
}) {
  const count = candidates.filter((c) => c.status === 'On Hold').length;

  return (
    <div className="page-enter">
      <div className="page-toolbar">
        <div>
          <div className="micro-label" style={{ marginBottom: 6 }}>04 · Paused Pipeline</div>
          <h2 className="page-toolbar-title">Hold Queue</h2>
          <p className="page-toolbar-sub">
            {count} candidate{count === 1 ? '' : 's'} currently paused pending budget approval, org clarity, or follow-up timing.
          </p>
        </div>
        <span className="status-badge on-hold" style={{ padding: '6px 12px' }}>
          <PauseCircle size={14} /> {count} On Hold
        </span>
      </div>

      <CandidateTable
        candidates={candidates}
        lockedStatus="On Hold"
        initialSearch={globalSearch}
        onSelectCandidate={onSelectCandidate}
        onStatusChange={onStatusChange}
        onScheduleInterview={onScheduleInterview}
        onNotify={onNotify}
        compact={compactTables}
        pageSize={8}
        title="Paused Applicants"
        subtitle="Shortlist or schedule an interview when headcount opens."
      />
    </div>
  );
}
