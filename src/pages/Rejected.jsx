import { UserX } from 'lucide-react';
import CandidateTable from '../components/CandidateTable';

export default function Rejected({
  candidates,
  globalSearch,
  onSelectCandidate,
  onStatusChange,
  onScheduleInterview,
  onNotify,
  compactTables,
}) {
  const count = candidates.filter((c) => c.status === 'Rejected').length;

  return (
    <div className="page-enter">
      <div className="page-toolbar">
        <div>
          <div className="micro-label" style={{ marginBottom: 6 }}>05 · Closed Profiles</div>
          <h2 className="page-toolbar-title">Archive</h2>
          <p className="page-toolbar-sub">
            {count} archived candidate{count === 1 ? '' : 's'}. You can reconsider and move strong profiles back to Shortlist anytime.
          </p>
        </div>
        <span className="status-badge rejected" style={{ padding: '6px 12px' }}>
          <UserX size={14} /> {count} Archived
        </span>
      </div>

      <CandidateTable
        candidates={candidates}
        lockedStatus="Rejected"
        initialSearch={globalSearch}
        onSelectCandidate={onSelectCandidate}
        onStatusChange={onStatusChange}
        onScheduleInterview={onScheduleInterview}
        onNotify={onNotify}
        compact={compactTables}
        pageSize={8}
        title="Closed Applications"
        subtitle="Maintain audit notes and reconsider candidates for future roles."
      />
    </div>
  );
}
