// Helper utilities for Timetappers Recruiter Dashboard

export const STATUS_OPTIONS = [
  'New Application',
  'Shortlisted',
  'Interview Scheduled',
  'On Hold',
  'Rejected',
];

export const EXPERIENCE_BANDS = [
  { label: 'All Experience', value: 'all' },
  { label: '0–2 yrs (Junior)', value: '0-2' },
  { label: '3–5 yrs (Mid-level)', value: '3-5' },
  { label: '6–8 yrs (Senior)', value: '6-8' },
  { label: '9+ yrs (Lead/Principal)', value: '9+' },
];

export function getStatusClass(status) {
  switch (status) {
    case 'Shortlisted':
      return 'shortlisted';
    case 'On Hold':
      return 'on-hold';
    case 'Rejected':
      return 'rejected';
    case 'Interview Scheduled':
      return 'interview-scheduled';
    case 'New Application':
    default:
      return 'new-application';
  }
}

export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #29402d 0%, #3e5943 100%)',
  'linear-gradient(135deg, #3e5943 0%, #5da629 100%)',
  'linear-gradient(135deg, #1b2a1e 0%, #29402d 100%)',
  'linear-gradient(135deg, #5da629 0%, #8acc47 100%)',
  'linear-gradient(135deg, #2a352c 0%, #4a5d4d 100%)',
  'linear-gradient(135deg, #334d37 0%, #638f44 100%)',
  'linear-gradient(135deg, #1f3323 0%, #456b49 100%)',
  'linear-gradient(135deg, #4b6e37 0%, #8acc47 100%)',
];

export function getAvatarGradient(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

export function formatDate(isoStr) {
  if (!isoStr) return '—';
  const d = new Date(isoStr.length === 10 ? `${isoStr}T00:00:00` : isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDate(isoStr) {
  if (!isoStr) return { month: '—', day: '—' };
  const d = new Date(isoStr.length === 10 ? `${isoStr}T00:00:00` : isoStr);
  return {
    month: d.toLocaleDateString('en-IN', { month: 'short' }),
    day: String(d.getDate()).padStart(2, '0'),
  };
}

export function formatTime12h(time24) {
  if (!time24) return '—';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatRelativeTime(isoStr) {
  if (!isoStr) return 'Just now';
  const now = Date.now();
  const then = new Date(isoStr).getTime();
  if (Number.isNaN(then)) return isoStr;
  const diffSec = Math.max(0, Math.floor((now - then) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  return formatDate(isoStr);
}

export function matchesExperienceBand(years, band) {
  if (!band || band === 'all') return true;
  if (band === '0-2') return years >= 0 && years <= 2;
  if (band === '3-5') return years > 2 && years <= 5;
  if (band === '6-8') return years > 5 && years <= 8;
  if (band === '9+') return years >= 9;
  return true;
}

export function formatCTC(lpa) {
  const num = Number(lpa);
  if (Number.isNaN(num)) return String(lpa || '—');
  return `₹${num % 1 === 0 ? num : num.toFixed(1)} LPA`;
}

export function exportCandidatesToCSV(candidates, filename = 'timetappers-candidates.csv') {
  const headers = [
    'ID',
    'Candidate Name',
    'Email',
    'Phone',
    'Role Applied',
    'Experience (Yrs)',
    'Current Company',
    'Current Designation',
    'Current Location',
    'Current CTC (LPA)',
    'Expected CTC (LPA)',
    'Notice Period',
    'Reason for Change',
    'Source',
    'Application Date',
    'Status',
    'Skills',
  ];

  const escape = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = candidates.map((c) => [
    c.id,
    c.name,
    c.email,
    c.phone,
    c.appliedRole,
    c.experience,
    c.currentCompany,
    c.currentDesignation,
    c.location,
    c.currentCTC,
    c.expectedCTC,
    c.noticePeriod,
    c.reasonForChange,
    c.source,
    c.appliedDate,
    c.status,
    (c.skills || []).join('; '),
  ]);

  const csvContent = [
    headers.map(escape).join(','),
    ...rows.map((r) => r.map(escape).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadResumeText(candidate) {
  const lines = [
    `${candidate.name.toUpperCase()}`,
    `${candidate.currentDesignation} at ${candidate.currentCompany}`,
    `${candidate.location} | ${candidate.email} | ${candidate.phone}`,
    `Experience: ${candidate.experience} yrs | Notice Period: ${candidate.noticePeriod}`,
    `Current CTC: ${formatCTC(candidate.currentCTC)} | Expected CTC: ${formatCTC(candidate.expectedCTC)}`,
    '',
    'PROFESSIONAL SUMMARY',
    '------------------------------------------------------------',
    candidate.summary,
    '',
    'TECHNICAL SKILLS',
    '------------------------------------------------------------',
    (candidate.skills || []).join(', '),
    '',
    'WORK EXPERIENCE',
    '------------------------------------------------------------',
    ...(candidate.workExperience || []).flatMap((exp) => [
      `${exp.role} — ${exp.company} (${exp.duration})`,
      `  • ${exp.highlight}`,
      '',
    ]),
    'EDUCATION',
    '------------------------------------------------------------',
    ...(candidate.education || []).map(
      (edu) => `${edu.degree} — ${edu.institution} (${edu.year})`
    ),
    '',
    'Generated via Timetappers.com Recruiter Dashboard',
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${candidate.name.toLowerCase().replace(/\s+/g, '-')}-resume.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportJsonBackup(payload, filename = 'timetappers-backup.json') {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getTodayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
