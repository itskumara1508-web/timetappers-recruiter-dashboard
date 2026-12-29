import { UserPlus } from 'lucide-react';
import CandidateTable from '../components/CandidateTable';

export default function Candidates({
  candidates,
  globalSearch,
  onSelectCandidate,
  onStatusChange,
  onScheduleInterview,
  onOpenAddModal,
  onNotify,
  compactTables,
}) {
  return (
    <div className="page-enter">
      <div className="page-toolbar">
        <div>
          <div className="micro-label" style={{ marginBottom: 6 }}>02 · Pipeline Directory</div>
          <h2 className="page-toolbar-title">Talent Pool</h2>
          <p className="page-toolbar-sub">
            Review applicants, evaluate CTC expectations, filter by skills or location, and update hiring stages.
          </p>
        </div>
        <div className="page-toolbar-actions">
          <button type="button" className="btn btn-primary" onClick={onOpenAddModal}>
            <UserPlus size={16} />
            Add Talent
          </button>
        </div>
      </div>

      <CandidateTable
        candidates={candidates}
        initialSearch={globalSearch}
        onSelectCandidate={onSelectCandidate}
        onStatusChange={onStatusChange}
        onScheduleInterview={onScheduleInterview}
        onNotify={onNotify}
        compact={compactTables}
        pageSize={8}
        title="All Applicants"
        subtitle="Full applicant tracking view with sorting and multi-facet filtering."
      />
    </div>
  );
}
