import { useState, useMemo } from 'react';
import {
  Users,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Download,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import {
  MonthlyHiringChart,
  SourceAnalysisChart,
  ExperienceDistributionChart,
  ConversionTrendLine,
} from '../components/Charts';
import { MONTHLY_TREND_DATA } from '../data/mockCandidates';
import { exportCandidatesToCSV } from '../utils/helpers';

export default function Analytics({ candidates, interviews, onNotify }) {
  const [rangeTab, setRangeTab] = useState('year');

  const total = candidates.length;
  const shortlisted = candidates.filter((c) => c.status === 'Shortlisted').length;
  const interviewed = candidates.filter((c) => c.status === 'Interview Scheduled').length;
  const rejected = candidates.filter((c) => c.status === 'Rejected').length;
  const onHold = candidates.filter((c) => c.status === 'On Hold').length;

  const shortlistingPct = total ? Math.round(((shortlisted + interviewed) / total) * 100) : 0;
  const rejectionPct = total ? Math.round((rejected / total) * 100) : 0;
  const completedInterviews = interviews.filter((i) => i.status === 'Completed').length;
  const interviewConversionPct = total
    ? Math.round(((interviewed + completedInterviews) / total) * 100)
    : 0;

  const displayedTrends = useMemo(
    () => (rangeTab === 'quarter' ? MONTHLY_TREND_DATA.slice(-3) : MONTHLY_TREND_DATA),
    [rangeTab]
  );

  const sourceData = useMemo(() => {
    const counts = {};
    candidates.forEach((c) => {
      const key = c.source || 'Other';
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [candidates]);

  const experienceData = useMemo(() => {
    const buckets = [
      { band: '0–2 yrs', count: 0 },
      { band: '3–5 yrs', count: 0 },
      { band: '6–8 yrs', count: 0 },
      { band: '9+ yrs', count: 0 },
    ];
    candidates.forEach((c) => {
      const y = Number(c.experience || 0);
      if (y <= 2) buckets[0].count += 1;
      else if (y <= 5) buckets[1].count += 1;
      else if (y <= 8) buckets[2].count += 1;
      else buckets[3].count += 1;
    });
    return buckets;
  }, [candidates]);

  const conversionTrend = useMemo(
    () =>
      displayedTrends.map((m, idx) => ({
        month: m.month,
        rate:
          idx === displayedTrends.length - 1
            ? Math.max(22, interviewConversionPct)
            : Math.round((m.interviews / m.applications) * 100),
      })),
    [displayedTrends, interviewConversionPct]
  );

  const avgExpectedCtc = total
    ? (candidates.reduce((sum, c) => sum + Number(c.expectedCTC || 0), 0) / total).toFixed(1)
    : '0';

  const handleExportReport = () => {
    exportCandidatesToCSV(candidates, 'timetappers-analytics-export.csv');
    onNotify?.({
      type: 'success',
      title: 'Report exported',
      message: 'Pipeline dataset downloaded as CSV for further analysis.',
    });
  };

  return (
    <div className="page-enter">
      <div className="page-toolbar">
        <div>
          <div className="micro-label" style={{ marginBottom: 6 }}>07 · Telemetry &amp; Performance</div>
          <h2 className="page-toolbar-title">Insights</h2>
          <p className="page-toolbar-sub">
            Live funnel metrics, channel performance, and hiring velocity across Timetappers.com.
          </p>
        </div>
        <div className="page-toolbar-actions">
          <div className="underline-tabs" style={{ borderBottom: 'none', gap: 18, marginRight: 8 }}>
            <button
              type="button"
              className={`underline-tab ${rangeTab === 'quarter' ? 'active' : ''}`}
              onClick={() => setRangeTab('quarter')}
            >
              Quarter
            </button>
            <button
              type="button"
              className={`underline-tab ${rangeTab === 'year' ? 'active' : ''}`}
              onClick={() => setRangeTab('year')}
            >
              6 Months
            </button>
          </div>
          <button type="button" className="btn btn-secondary" onClick={handleExportReport}>
            <Download size={15} />
            Export CSV
          </button>
        </div>
      </div>

      {/* 4 Key Architectural KPI Cards */}
      <div className="stats-grid stats-grid--four">
        <StatCard
          index="01"
          label="Total Applications"
          value={String(total).padStart(2, '0')}
          trend="+18.6% MoM"
          trendDirection="up"
          icon={Users}
          tone="blue"
          footer={`Avg expected CTC: ₹${avgExpectedCtc} LPA`}
        />
        <StatCard
          index="02"
          label="Shortlisting Rate"
          value={`${shortlistingPct}%`}
          trend="+5.2%"
          trendDirection="up"
          icon={CheckCircle2}
          variant="lime"
          footer={`${shortlisted + interviewed} progressed past screening`}
        />
        <StatCard
          index="03"
          label="Rejection Rate"
          value={`${rejectionPct}%`}
          trend={`${rejected} closed`}
          trendDirection="down"
          icon={XCircle}
          tone="red"
          footer={`${onHold} currently on hold`}
        />
        <StatCard
          index="04"
          label="Interview Conversion"
          value={`${interviewConversionPct}%`}
          trend="+3.4%"
          trendDirection="up"
          icon={TrendingUp}
          variant="everglade"
          footer={`${interviews.length} total interview records`}
        />
      </div>

      {/* Monthly Hiring Trends */}
      <section className="card" style={{ marginBottom: 18 }}>
        <div className="card-header">
          <div>
            <div className="card-header-meta">
              <span className="card-index-chip">01</span>
              <h3 className="card-title">Monthly Hiring Trends</h3>
            </div>
            <p className="card-subtitle">Applications vs. Shortlisted, Interviews, and Hires</p>
          </div>
        </div>
        <div className="card-body">
          <MonthlyHiringChart data={displayedTrends} />
        </div>
      </section>

      {/* Source Analysis & Experience Distribution */}
      <div className="charts-grid charts-grid--equal" style={{ marginBottom: 18 }}>
        <section className="card">
          <div className="card-header">
            <div>
              <div className="card-header-meta">
                <span className="card-index-chip">02</span>
                <h3 className="card-title">Candidate Source Analysis</h3>
              </div>
              <p className="card-subtitle">Share of applicants by acquisition channel</p>
            </div>
          </div>
          <div className="card-body">
            <SourceAnalysisChart data={sourceData} />
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <div className="card-header-meta">
                <span className="card-index-chip">03</span>
                <h3 className="card-title">Experience Distribution</h3>
              </div>
              <p className="card-subtitle">Active applicant pool segmented by seniority</p>
            </div>
          </div>
          <div className="card-body">
            <ExperienceDistributionChart data={experienceData} />
          </div>
        </section>
      </div>

      {/* Conversion Line + Funnel Summary */}
      <div className="charts-grid charts-grid--equal">
        <section className="card">
          <div className="card-header">
            <div>
              <div className="card-header-meta">
                <span className="card-index-chip">04</span>
                <h3 className="card-title">Interview Conversion Trend</h3>
              </div>
              <p className="card-subtitle">Percentage of applicants reaching interview stage</p>
            </div>
          </div>
          <div className="card-body">
            <ConversionTrendLine data={conversionTrend} />
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <div className="card-header-meta">
                <span className="card-index-chip">05</span>
                <h3 className="card-title">Pipeline Conversion Funnel</h3>
              </div>
              <p className="card-subtitle">Live stage counts derived from current candidate pool</p>
            </div>
          </div>
          <div className="card-body">
            <div className="funnel-list">
              {[
                { label: 'Applied', value: total, color: '#29402d' },
                { label: 'Progressed (Shortlisted + Interview)', value: shortlisted + interviewed, color: '#5da629' },
                { label: 'Active Interviews', value: interviewed, color: '#8acc47' },
                { label: 'On Hold Pool', value: onHold, color: '#c2f230' },
                { label: 'Rejected', value: rejected, color: '#c93b3b' },
              ].map((row) => {
                const pct = total ? Math.round((row.value / total) * 100) : 0;
                return (
                  <div key={row.label}>
                    <div className="funnel-item-header">
                      <span className="font-medium text-secondary">{row.label}</span>
                      <span className="tabular-nums font-semibold text-primary">
                        {row.value} <span className="text-faint font-medium">({pct}%)</span>
                      </span>
                    </div>
                    <div className="funnel-track">
                      <div
                        className="funnel-fill"
                        style={{ width: `${pct}%`, backgroundColor: row.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
