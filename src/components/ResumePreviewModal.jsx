import { X, Download, FileText } from 'lucide-react';
import { downloadResumeText, formatCTC } from '../utils/helpers';

export default function ResumePreviewModal({ candidate, onClose, onNotify }) {
  if (!candidate) return null;

  const handleDownload = () => {
    downloadResumeText(candidate);
    onNotify?.({
      type: 'success',
      title: 'Resume downloaded',
      message: `${candidate.name}'s resume downloaded successfully.`,
    });
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Resume Preview"
    >
      <div className="modal-dialog modal-dialog--lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="flex items-center gap-2">
            <FileText size={18} style={{ color: 'var(--primary)' }} />
            <h2 className="modal-title">
              {candidate.resumeName || `${candidate.name}_Resume.pdf`}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close resume preview">
            <X size={17} />
          </button>
        </div>

        <div className="modal-body" style={{ background: 'var(--bg-canvas)' }}>
          <article className="resume-paper">
            <div className="flex justify-between items-start gap-4 flex-wrap">
              <div>
                <h2>{candidate.name}</h2>
                <p style={{ color: 'var(--primary)', fontWeight: 600, marginTop: 2 }}>
                  {candidate.currentDesignation} · {candidate.currentCompany}
                </p>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'right' }}>
                <div>{candidate.email}</div>
                <div>{candidate.phone}</div>
                <div>{candidate.location}</div>
              </div>
            </div>

            <div
              className="flex flex-wrap gap-3"
              style={{
                marginTop: 12,
                padding: '8px 12px',
                borderRadius: 6,
                background: 'var(--bg-surface-subtle)',
                fontSize: '0.78rem',
              }}
            >
              <span><strong>Experience:</strong> {candidate.experience} yrs</span>
              <span><strong>Notice:</strong> {candidate.noticePeriod}</span>
              <span><strong>CTC:</strong> {formatCTC(candidate.currentCTC)} → {formatCTC(candidate.expectedCTC)}</span>
            </div>

            <h4>Summary</h4>
            <p style={{ color: 'var(--text-secondary)' }}>{candidate.summary}</p>

            <h4>Core Skills</h4>
            <div className="flex flex-wrap gap-2">
              {(candidate.skills || []).map((s) => (
                <span key={s} className="skill-pill">{s}</span>
              ))}
            </div>

            <h4>Experience</h4>
            <div className="flex-col gap-3">
              {(candidate.workExperience || []).map((exp, idx) => (
                <div key={idx}>
                  <div className="flex justify-between items-center flex-wrap">
                    <strong>{exp.role} — {exp.company}</strong>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {exp.duration}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', marginTop: 3 }}>• {exp.highlight}</p>
                </div>
              ))}
            </div>

            <h4>Education</h4>
            <div className="flex-col gap-2">
              {(candidate.education || []).map((edu, idx) => (
                <div key={idx} className="flex justify-between items-center flex-wrap">
                  <span><strong>{edu.degree}</strong>, {edu.institution}</span>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{edu.year}</span>
                </div>
              ))}
            </div>
          </article>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn-primary" onClick={handleDownload}>
            <Download size={15} /> Download Resume
          </button>
        </div>
      </div>
    </div>
  );
}
