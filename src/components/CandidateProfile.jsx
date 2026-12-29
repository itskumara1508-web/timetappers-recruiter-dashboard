import { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  FileText,
  Download,
  Eye,
  Check,
  Pause,
  XCircle,
  CalendarPlus,
  MessageSquare,
  Send,
  History,
  Sparkles,
  Clock,
  Star,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import {
  formatCTC,
  formatDate,
  formatRelativeTime,
  getAvatarGradient,
  getInitials,
  downloadResumeText,
} from '../utils/helpers';

export default function CandidateProfile({
  candidate,
  onClose,
  onStatusChange,
  onScheduleInterview,
  onAddNote,
  onPreviewResume,
  onNotify,
}) {
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    if (!candidate) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [candidate, onClose]);

  if (!candidate) return null;

  const handleNoteSubmit = (e) => {
    e.preventDefault();
    const trimmed = noteText.trim();
    if (!trimmed) return;
    onAddNote(candidate.id, trimmed);
    setNoteText('');
  };

  const handleDownload = () => {
    downloadResumeText(candidate);
    onNotify?.({
      type: 'success',
      title: 'Resume downloaded',
      message: `${candidate.name}'s formatted resume has been saved.`,
    });
  };

  const getActivityTone = (type) => {
    if (type === 'interview') return 'blue';
    if (type === 'status') return 'green';
    return '';
  };

  return (
    <div
      className="drawer-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${candidate.name} Profile`}
    >
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="drawer-header">
          <div className="flex items-center gap-4" style={{ minWidth: 0 }}>
            <div
              className="candidate-avatar lg"
              style={{
                background: candidate.avatarUrl ? 'transparent' : getAvatarGradient(candidate.name),
              }}
            >
              {candidate.avatarUrl ? (
                <img src={candidate.avatarUrl} alt={candidate.name} />
              ) : (
                getInitials(candidate.name)
              )}
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  className="font-bold text-primary"
                  style={{ fontSize: '1.22rem', letterSpacing: '-0.02em' }}
                >
                  {candidate.name}
                </h2>
                <StatusBadge status={candidate.status} />
              </div>
              <p className="text-secondary" style={{ fontSize: '0.86rem', marginTop: 2 }}>
                {candidate.currentDesignation} at <strong>{candidate.currentCompany}</strong>
              </p>
              <div
                className="flex items-center gap-3 flex-wrap text-muted"
                style={{ fontSize: '0.76rem', marginTop: 6 }}
              >
                <span className="flex items-center gap-1">
                  <MapPin size={12} /> {candidate.location}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={12} /> {candidate.experience} yrs exp
                </span>
                <span className="flex items-center gap-1">
                  <Star size={12} style={{ color: '#f59e0b', fill: '#f59e0b' }} />
                  {candidate.rating || '4.2'} / 5
                </span>
                <span className="text-faint">{candidate.id}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close candidate profile"
          >
            <X size={18} />
          </button>
        </div>

        {/* Status Action Bar */}
        <div className="drawer-action-bar">
          <button
            type="button"
            className="btn btn-success btn-sm"
            disabled={candidate.status === 'Shortlisted'}
            onClick={() => onStatusChange(candidate, 'Shortlisted')}
          >
            <Check size={14} />
            Shortlist
          </button>
          <button
            type="button"
            className="btn btn-warning btn-sm"
            disabled={candidate.status === 'On Hold'}
            onClick={() => onStatusChange(candidate, 'On Hold')}
          >
            <Pause size={14} />
            Hold
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={candidate.status === 'Rejected'}
            onClick={() => onStatusChange(candidate, 'Rejected')}
          >
            <XCircle size={14} />
            Reject
          </button>
          <button
            type="button"
            className="btn btn-info btn-sm"
            style={{ marginLeft: 'auto' }}
            onClick={() => onScheduleInterview(candidate)}
          >
            <CalendarPlus size={14} />
            Schedule Interview
          </button>
        </div>

        {/* Body */}
        <div className="drawer-body">
          {/* Contact & Key Details */}
          <div className="profile-section">
            <h3 className="profile-section-title">Candidate Snapshot</h3>
            <div className="profile-meta-grid">
              <div className="profile-meta-box">
                <div className="profile-meta-label">Email Address</div>
                <div className="profile-meta-value flex items-center gap-2 truncate" style={{ fontSize: '0.84rem' }}>
                  <Mail size={13} className="text-muted" style={{ flexShrink: 0 }} />
                  <a href={`mailto:${candidate.email}`} className="truncate" style={{ color: 'var(--primary)' }}>
                    {candidate.email}
                  </a>
                </div>
              </div>
              <div className="profile-meta-box">
                <div className="profile-meta-label">Phone Number</div>
                <div className="profile-meta-value flex items-center gap-2 tabular-nums" style={{ fontSize: '0.84rem' }}>
                  <Phone size={13} className="text-muted" style={{ flexShrink: 0 }} />
                  <span>{candidate.phone}</span>
                </div>
              </div>
              <div className="profile-meta-box">
                <div className="profile-meta-label">Current / Expected CTC</div>
                <div className="profile-meta-value tabular-nums">
                  {formatCTC(candidate.currentCTC)} →{' '}
                  <span style={{ color: 'var(--primary)' }}>{formatCTC(candidate.expectedCTC)}</span>
                </div>
              </div>
              <div className="profile-meta-box">
                <div className="profile-meta-label">Notice Period &amp; Tenure</div>
                <div className="profile-meta-value">
                  {candidate.noticePeriod}{' '}
                  <span className="text-muted font-medium" style={{ fontSize: '0.78rem' }}>
                    ({candidate.tenure || 'N/A'})
                  </span>
                </div>
              </div>
              <div className="profile-meta-box">
                <div className="profile-meta-label">Role Applied &amp; Source</div>
                <div className="profile-meta-value" style={{ fontSize: '0.85rem' }}>
                  {candidate.appliedRole}{' '}
                  <span className="text-muted font-medium" style={{ fontSize: '0.76rem' }}>
                    · {candidate.source}
                  </span>
                </div>
              </div>
              <div className="profile-meta-box">
                <div className="profile-meta-label">Applied Date</div>
                <div className="profile-meta-value tabular-nums" style={{ fontSize: '0.85rem' }}>
                  {formatDate(candidate.appliedDate)}
                </div>
              </div>
            </div>

            <div className="profile-meta-box">
              <div className="profile-meta-label">Reason for Job Change</div>
              <div className="text-primary" style={{ fontSize: '0.86rem', lineHeight: 1.5 }}>
                {candidate.reasonForChange || 'Not specified'}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="profile-section">
            <h3 className="profile-section-title">
              <Sparkles size={13} /> Professional Summary
            </h3>
            <p className="text-secondary" style={{ fontSize: '0.87rem', lineHeight: 1.65 }}>
              {candidate.summary || 'No summary provided.'}
            </p>
          </div>

          {/* Skills */}
          <div className="profile-section">
            <h3 className="profile-section-title">Technical Skills</h3>
            <div className="flex flex-wrap gap-2">
              {(candidate.skills || []).map((skill) => (
                <span key={skill} className="skill-pill">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Work Experience */}
          <div className="profile-section">
            <h3 className="profile-section-title">
              <Briefcase size={13} /> Work Experience
            </h3>
            <div className="flex-col gap-2">
              {(candidate.workExperience || []).map((exp, idx) => (
                <div key={idx} className="experience-item">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-semibold text-primary" style={{ fontSize: '0.88rem' }}>
                      {exp.role}
                    </span>
                    <span className="text-faint tabular-nums" style={{ fontSize: '0.75rem' }}>
                      {exp.duration}
                    </span>
                  </div>
                  <div className="text-accent font-medium" style={{ fontSize: '0.8rem', marginTop: 1 }}>
                    {exp.company}
                  </div>
                  <p className="text-secondary" style={{ fontSize: '0.82rem', marginTop: 6, lineHeight: 1.5 }}>
                    {exp.highlight}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Education */}
          <div className="profile-section">
            <h3 className="profile-section-title">
              <GraduationCap size={13} /> Education
            </h3>
            <div className="flex-col gap-2">
              {(candidate.education || []).map((edu, idx) => (
                <div key={idx} className="experience-item">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="font-semibold text-primary" style={{ fontSize: '0.86rem' }}>
                      {edu.degree}
                    </span>
                    <span className="text-faint tabular-nums" style={{ fontSize: '0.75rem' }}>
                      {edu.year}
                    </span>
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 2 }}>
                    {edu.institution}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Resume */}
          <div className="profile-section">
            <h3 className="profile-section-title">
              <FileText size={13} /> Resume Document
            </h3>
            <div className="resume-card">
              <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
                <div className="stat-icon-wrap blue" style={{ width: 40, height: 40 }}>
                  <FileText size={18} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div className="font-semibold text-primary truncate" style={{ fontSize: '0.85rem' }}>
                    {candidate.resumeName || `${candidate.name.replace(/\s+/g, '_')}_Resume.pdf`}
                  </div>
                  <div className="text-faint" style={{ fontSize: '0.74rem' }}>
                    Updated {formatDate(candidate.resumeUpdated || candidate.appliedDate)}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onPreviewResume(candidate)}
                >
                  <Eye size={14} /> Preview
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleDownload}>
                  <Download size={14} /> Download
                </button>
              </div>
            </div>
          </div>

          {/* Recruiter Notes */}
          <div className="profile-section">
            <h3 className="profile-section-title">
              <MessageSquare size={13} /> Recruiter Notes ({(candidate.notes || []).length})
            </h3>
            <form onSubmit={handleNoteSubmit} className="flex-col gap-2">
              <textarea
                className="form-textarea"
                placeholder="Add interview feedback, salary alignment notes, or follow-up items..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                rows={2}
              />
              <div className="flex justify-between items-center">
                <span className="text-faint" style={{ fontSize: '0.73rem' }}>
                  Notes persist automatically in your browser.
                </span>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={!noteText.trim()}
                >
                  <Send size={13} /> Save Note
                </button>
              </div>
            </form>

            {(candidate.notes || []).length > 0 && (
              <div className="flex-col gap-2" style={{ marginTop: 6 }}>
                {candidate.notes.map((n) => (
                  <div
                    key={n.id}
                    className="profile-meta-box"
                    style={{ borderLeft: '3px solid var(--primary)' }}
                  >
                    <div className="flex justify-between items-center" style={{ marginBottom: 4 }}>
                      <span className="font-semibold text-primary" style={{ fontSize: '0.79rem' }}>
                        {n.author}
                      </span>
                      <span className="text-faint" style={{ fontSize: '0.72rem' }}>
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </div>
                    <p className="text-secondary" style={{ fontSize: '0.83rem', lineHeight: 1.5 }}>
                      {n.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Activity History */}
          <div className="profile-section">
            <h3 className="profile-section-title">
              <History size={13} /> Activity History
            </h3>
            <div className="timeline">
              {(candidate.activity || []).map((item) => (
                <div key={item.id} className="timeline-item">
                  <div className={`timeline-dot ${getActivityTone(item.type)}`}>
                    <History size={12} />
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-text">{item.text}</div>
                    <div className="timeline-time">{formatRelativeTime(item.timestamp)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
