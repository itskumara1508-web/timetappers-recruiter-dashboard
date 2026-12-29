import { useState, useMemo } from 'react';
import {
  Search,
  Download,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Eye,
  Check,
  Pause,
  X as XIcon,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Users,
  RotateCcw,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import {
  EXPERIENCE_BANDS,
  STATUS_OPTIONS,
  formatCTC,
  formatDate,
  getAvatarGradient,
  getInitials,
  matchesExperienceBand,
  exportCandidatesToCSV,
} from '../utils/helpers';

export default function CandidateTable({
  candidates,
  onSelectCandidate,
  onStatusChange,
  onScheduleInterview,
  lockedStatus = null,
  initialSearch = '',
  pageSize = 7,
  title = 'Candidate Pipeline',
  subtitle = 'Review, filter, and manage active applicants.',
  onNotify,
  compact = false,
}) {
  const [localSearch, setLocalSearch] = useState(null);
  const [expFilter, setExpFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [companyFilter, setCompanyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState(lockedStatus || 'all');
  const [sortConfig, setSortConfig] = useState({ key: 'appliedDate', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);

  const search = localSearch !== null ? localSearch : initialSearch;

  const updateSearch = (val) => {
    setLocalSearch(val);
    setCurrentPage(1);
  };
  const updateExpFilter = (val) => {
    setExpFilter(val);
    setCurrentPage(1);
  };
  const updateLocationFilter = (val) => {
    setLocationFilter(val);
    setCurrentPage(1);
  };
  const updateCompanyFilter = (val) => {
    setCompanyFilter(val);
    setCurrentPage(1);
  };
  const updateStatusFilter = (val) => {
    setStatusFilter(val);
    setCurrentPage(1);
  };

  const locations = useMemo(
    () => Array.from(new Set(candidates.map((c) => c.location).filter(Boolean))).sort(),
    [candidates]
  );

  const companies = useMemo(
    () => Array.from(new Set(candidates.map((c) => c.currentCompany).filter(Boolean))).sort(),
    [candidates]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates.filter((c) => {
      if (lockedStatus && c.status !== lockedStatus) return false;
      if (!lockedStatus && statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (!matchesExperienceBand(Number(c.experience), expFilter)) return false;
      if (locationFilter !== 'all' && c.location !== locationFilter) return false;
      if (companyFilter !== 'all' && c.currentCompany !== companyFilter) return false;
      if (q) {
        const hay = [
          c.name,
          c.currentCompany,
          c.currentDesignation,
          c.appliedRole,
          c.location,
          c.reasonForChange,
          ...(c.skills || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [candidates, search, expFilter, locationFilter, companyFilter, statusFilter, lockedStatus]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    const { key, direction } = sortConfig;
    const mult = direction === 'asc' ? 1 : -1;

    copy.sort((a, b) => {
      let va = a[key];
      let vb = b[key];
      if (['experience', 'currentCTC', 'expectedCTC'].includes(key)) {
        return (Number(va || 0) - Number(vb || 0)) * mult;
      }
      if (key === 'appliedDate') {
        return (new Date(va).getTime() - new Date(vb).getTime()) * mult;
      }
      va = String(va || '').toLowerCase();
      vb = String(vb || '').toLowerCase();
      return va.localeCompare(vb) * mult;
    });

    return copy;
  }, [filtered, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
  };

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return <ArrowUpDown size={13} style={{ opacity: 0.4 }} />;
    return sortConfig.direction === 'asc' ? (
      <ArrowUp size={13} style={{ color: 'var(--primary)' }} />
    ) : (
      <ArrowDown size={13} style={{ color: 'var(--primary)' }} />
    );
  };

  const hasFilters =
    search.trim() !== '' ||
    expFilter !== 'all' ||
    locationFilter !== 'all' ||
    companyFilter !== 'all' ||
    (!lockedStatus && statusFilter !== 'all');

  const clearFilters = () => {
    setLocalSearch('');
    setExpFilter('all');
    setLocationFilter('all');
    setCompanyFilter('all');
    if (!lockedStatus) setStatusFilter('all');
    setCurrentPage(1);
  };

  const handleExport = () => {
    if (!sorted.length) {
      onNotify?.({
        type: 'warning',
        title: 'Nothing to export',
        message: 'Adjust your filters so at least one candidate is visible.',
      });
      return;
    }
    const label = lockedStatus ? lockedStatus.toLowerCase().replace(/\s+/g, '-') : 'all';
    exportCandidatesToCSV(sorted, `timetappers-${label}-candidates.csv`);
    onNotify?.({
      type: 'success',
      title: 'CSV exported',
      message: `Downloaded ${sorted.length} candidate record${sorted.length === 1 ? '' : 's'}.`,
    });
  };

  const startIdx = sorted.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(safePage * pageSize, sorted.length);

  return (
    <section className="card" aria-label={title}>
      {/* Header Row */}
      <div className="card-header">
        <div>
          <h2 className="card-title">{title}</h2>
          <p className="card-subtitle">
            {subtitle} Showing <strong className="text-primary tabular-nums">{sorted.length}</strong>{' '}
            {sorted.length === 1 ? 'candidate' : 'candidates'}.
          </p>
        </div>

        <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport}>
          <Download size={15} />
          Export CSV
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="table-toolbar">
        <div className="table-search-wrap">
          <Search size={15} className="table-search-icon" aria-hidden="true" />
          <input
            type="text"
            className="table-search-input"
            placeholder="Search by name, role, skill..."
            value={search}
            onChange={(e) => updateSearch(e.target.value)}
            aria-label="Search candidates"
          />
        </div>

        <div className="table-filters">
          <select
            className="filter-select"
            value={expFilter}
            onChange={(e) => updateExpFilter(e.target.value)}
            aria-label="Filter by experience"
          >
            {EXPERIENCE_BANDS.map((band) => (
              <option key={band.value} value={band.value}>
                {band.label}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={locationFilter}
            onChange={(e) => updateLocationFilter(e.target.value)}
            aria-label="Filter by location"
          >
            <option value="all">All Locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={companyFilter}
            onChange={(e) => updateCompanyFilter(e.target.value)}
            aria-label="Filter by current company"
          >
            <option value="all">All Companies</option>
            {companies.map((comp) => (
              <option key={comp} value={comp}>
                {comp}
              </option>
            ))}
          </select>

          {!lockedStatus && (
            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => updateStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Active filter chips */}
      {hasFilters && (
        <div className="filter-chips-bar">
          <span className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 500 }}>
            Active filters:
          </span>
          {search.trim() && (
            <span className="filter-chip">
              Query: “{search.trim()}”
              <button type="button" onClick={() => updateSearch('')} aria-label="Remove search filter">
                <XIcon size={12} />
              </button>
            </span>
          )}
          {expFilter !== 'all' && (
            <span className="filter-chip">
              Exp: {expFilter} yrs
              <button type="button" onClick={() => updateExpFilter('all')} aria-label="Remove experience filter">
                <XIcon size={12} />
              </button>
            </span>
          )}
          {locationFilter !== 'all' && (
            <span className="filter-chip">
              Location: {locationFilter}
              <button type="button" onClick={() => updateLocationFilter('all')} aria-label="Remove location filter">
                <XIcon size={12} />
              </button>
            </span>
          )}
          {companyFilter !== 'all' && (
            <span className="filter-chip">
              Company: {companyFilter}
              <button type="button" onClick={() => updateCompanyFilter('all')} aria-label="Remove company filter">
                <XIcon size={12} />
              </button>
            </span>
          )}
          {!lockedStatus && statusFilter !== 'all' && (
            <span className="filter-chip">
              Status: {statusFilter}
              <button type="button" onClick={() => updateStatusFilter('all')} aria-label="Remove status filter">
                <XIcon size={12} />
              </button>
            </span>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-xs"
            onClick={clearFilters}
            style={{ marginLeft: 'auto', color: 'var(--primary)' }}
          >
            <RotateCcw size={12} />
            Reset all
          </button>
        </div>
      )}

      {/* Table */}
      {paginated.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Users size={24} />
          </div>
          <h3 className="empty-state-title">No candidates found</h3>
          <p className="empty-state-desc">
            {hasFilters
              ? 'No candidates match the current search and filter combination. Try loosening or clearing your filters.'
              : lockedStatus
              ? `There are currently no candidates in the ${lockedStatus} stage.`
              : 'Add a new candidate to start building your hiring pipeline.'}
          </p>
          {hasFilters && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="table-scroll">
          <table className={`data-table ${compact ? 'data-table--compact' : ''}`}>
            <thead>
              <tr>
                <th className="sortable" onClick={() => toggleSort('name')}>
                  <span className="th-inner">Candidate {renderSortIcon('name')}</span>
                </th>
                <th className="sortable" onClick={() => toggleSort('experience')}>
                  <span className="th-inner">Exp. {renderSortIcon('experience')}</span>
                </th>
                <th className="sortable" onClick={() => toggleSort('currentCompany')}>
                  <span className="th-inner">Current Role &amp; Co. {renderSortIcon('currentCompany')}</span>
                </th>
                <th className="sortable" onClick={() => toggleSort('location')}>
                  <span className="th-inner">Location {renderSortIcon('location')}</span>
                </th>
                <th className="sortable" onClick={() => toggleSort('currentCTC')}>
                  <span className="th-inner">Curr. / Exp. CTC {renderSortIcon('currentCTC')}</span>
                </th>
                <th>Notice / Tenure</th>
                <th>Reason for Change</th>
                <th className="sortable" onClick={() => toggleSort('appliedDate')}>
                  <span className="th-inner">Applied {renderSortIcon('appliedDate')}</span>
                </th>
                <th className="sortable" onClick={() => toggleSort('status')}>
                  <span className="th-inner">Status {renderSortIcon('status')}</span>
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="candidate-cell">
                      <div
                        className="candidate-avatar"
                        style={{ background: c.avatarUrl ? 'transparent' : getAvatarGradient(c.name) }}
                      >
                        {c.avatarUrl ? (
                          <img src={c.avatarUrl} alt={c.name} />
                        ) : (
                          getInitials(c.name)
                        )}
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
                  <td className="tabular-nums font-medium text-primary">
                    {c.experience} yrs
                  </td>
                  <td>
                    <div className="font-medium text-primary truncate" style={{ maxWidth: 165 }}>
                      {c.currentCompany}
                    </div>
                    <div className="text-muted truncate" style={{ fontSize: '0.75rem', maxWidth: 165 }}>
                      {c.currentDesignation}
                    </div>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{c.location}</td>
                  <td className="tabular-nums" style={{ whiteSpace: 'nowrap' }}>
                    <div className="font-medium text-primary">{formatCTC(c.currentCTC)}</div>
                    <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                      Exp: {formatCTC(c.expectedCTC)}
                    </div>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <div className="font-medium text-primary">{c.noticePeriod}</div>
                    <div className="text-faint" style={{ fontSize: '0.73rem' }}>
                      {c.tenure || '—'}
                    </div>
                  </td>
                  <td>
                    <div className="reason-cell" title={c.reasonForChange}>
                      {c.reasonForChange || '—'}
                    </div>
                  </td>
                  <td className="tabular-nums" style={{ whiteSpace: 'nowrap' }}>
                    {formatDate(c.appliedDate)}
                  </td>
                  <td>
                    <StatusBadge status={c.status} />
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        title="View profile"
                        aria-label={`View ${c.name}'s profile`}
                        onClick={() => onSelectCandidate(c)}
                      >
                        <Eye size={15} />
                      </button>
                      {c.status !== 'Shortlisted' && (
                        <button
                          type="button"
                          className="icon-btn green"
                          title="Shortlist candidate"
                          aria-label={`Shortlist ${c.name}`}
                          onClick={() => onStatusChange(c, 'Shortlisted')}
                        >
                          <Check size={15} />
                        </button>
                      )}
                      {c.status !== 'On Hold' && (
                        <button
                          type="button"
                          className="icon-btn orange"
                          title="Put on hold"
                          aria-label={`Put ${c.name} on hold`}
                          onClick={() => onStatusChange(c, 'On Hold')}
                        >
                          <Pause size={14} />
                        </button>
                      )}
                      {c.status !== 'Rejected' && (
                        <button
                          type="button"
                          className="icon-btn red"
                          title="Reject candidate"
                          aria-label={`Reject ${c.name}`}
                          onClick={() => onStatusChange(c, 'Rejected')}
                        >
                          <XIcon size={15} />
                        </button>
                      )}
                      <button
                        type="button"
                        className="icon-btn blue"
                        title="Schedule interview"
                        aria-label={`Schedule interview with ${c.name}`}
                        onClick={() => onScheduleInterview(c)}
                      >
                        <CalendarPlus size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {sorted.length > 0 && (
        <div className="table-pagination">
          <span className="tabular-nums">
            Showing <strong>{startIdx}</strong>–<strong>{endIdx}</strong> of{' '}
            <strong>{sorted.length}</strong> candidates
          </span>

          <div className="pagination-controls">
            <button
              type="button"
              className="page-btn"
              disabled={safePage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft size={15} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                type="button"
                key={page}
                className={`page-btn tabular-nums ${safePage === page ? 'active' : ''}`}
                onClick={() => setCurrentPage(page)}
                aria-current={safePage === page ? 'page' : undefined}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              className="page-btn"
              disabled={safePage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
