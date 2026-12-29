import { useState } from 'react';
import { X, CalendarClock, Video, MapPin } from 'lucide-react';

export default function InterviewModal({
  open,
  candidates,
  preselectedCandidate = null,
  editingInterview = null,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() =>
    editingInterview
      ? {
          candidateId: editingInterview.candidateId,
          date: editingInterview.date,
          time: editingInterview.time,
          type: editingInterview.type,
          interviewer: editingInterview.interviewer,
          meetingLink: editingInterview.meetingLink || '',
          notes: editingInterview.notes || '',
        }
      : {
          candidateId: preselectedCandidate?.id || candidates[0]?.id || '',
          date: '2026-12-30',
          time: '11:00',
          type: 'Online',
          interviewer: 'Vikram Rao',
          meetingLink: 'https://meet.google.com/tt-interview-sync',
          notes: '',
        }
  );
  const [errors, setErrors] = useState({});

  if (!open) return null;

  const validate = () => {
    const next = {};
    if (!form.candidateId) next.candidateId = 'Please select a candidate.';
    if (!form.date) next.date = 'Choose an interview date.';
    if (!form.time) next.time = 'Choose an interview time.';
    if (!form.interviewer.trim()) next.interviewer = 'Interviewer name is required.';
    if (!form.meetingLink.trim()) {
      next.meetingLink =
        form.type === 'Online'
          ? 'Provide a meeting URL.'
          : 'Provide the office location / room.';
    } else if (
      form.type === 'Online' &&
      !/^https?:\/\/.+/i.test(form.meetingLink.trim())
    ) {
      next.meetingLink = 'Meeting link must start with https:// or http://';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const cand = candidates.find((c) => c.id === form.candidateId);
    onSave({
      ...(editingInterview || {}),
      ...form,
      interviewer: form.interviewer.trim(),
      meetingLink: form.meetingLink.trim(),
      notes: form.notes.trim(),
      candidateName: cand?.name || 'Candidate',
      role: cand?.appliedRole || 'Role',
      status: editingInterview?.status || 'Scheduled',
    });
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="interview-modal-title"
    >
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="flex items-center gap-2">
            <div className="stat-icon-wrap blue" style={{ width: 34, height: 34, borderRadius: 9 }}>
              <CalendarClock size={17} />
            </div>
            <div>
              <h2 className="modal-title" id="interview-modal-title">
                {editingInterview ? 'Reschedule Interview' : 'Schedule Interview'}
              </h2>
              <p className="text-muted" style={{ fontSize: '0.76rem' }}>
                Candidate status updates automatically to Interview Scheduled.
              </p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {/* Candidate */}
            <div className="form-group">
              <label className="form-label" htmlFor="int-candidate">
                Candidate <span className="required">*</span>
              </label>
              <select
                id="int-candidate"
                className={`form-select ${errors.candidateId ? 'error' : ''}`}
                value={form.candidateId}
                onChange={(e) => setForm({ ...form, candidateId: e.target.value })}
              >
                <option value="">Select candidate...</option>
                {candidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.appliedRole} ({c.currentCompany})
                  </option>
                ))}
              </select>
              {errors.candidateId && <span className="form-error">{errors.candidateId}</span>}
            </div>

            {/* Date & Time */}
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="int-date">
                  Interview Date <span className="required">*</span>
                </label>
                <input
                  id="int-date"
                  type="date"
                  className={`form-input ${errors.date ? 'error' : ''}`}
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
                {errors.date && <span className="form-error">{errors.date}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="int-time">
                  Interview Time <span className="required">*</span>
                </label>
                <input
                  id="int-time"
                  type="time"
                  className={`form-input ${errors.time ? 'error' : ''}`}
                  value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })}
                />
                {errors.time && <span className="form-error">{errors.time}</span>}
              </div>
            </div>

            {/* Type & Interviewer */}
            <div className="form-grid-2">
              <div className="form-group">
                <span className="form-label">Interview Type</span>
                <div className="segmented-control" style={{ width: '100%' }}>
                  <button
                    type="button"
                    className={`segmented-btn ${form.type === 'Online' ? 'active' : ''}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() =>
                      setForm({
                        ...form,
                        type: 'Online',
                        meetingLink: form.meetingLink.startsWith('http')
                          ? form.meetingLink
                          : 'https://meet.google.com/tt-interview-sync',
                      })
                    }
                  >
                    <Video size={14} /> Online
                  </button>
                  <button
                    type="button"
                    className={`segmented-btn ${form.type === 'Offline' ? 'active' : ''}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() =>
                      setForm({
                        ...form,
                        type: 'Offline',
                        meetingLink: form.meetingLink.startsWith('http')
                          ? 'Timetappers HQ, Indiranagar — Room 3A'
                          : form.meetingLink,
                      })
                    }
                  >
                    <MapPin size={14} /> Offline
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="int-interviewer">
                  Interviewer Name <span className="required">*</span>
                </label>
                <input
                  id="int-interviewer"
                  type="text"
                  className={`form-input ${errors.interviewer ? 'error' : ''}`}
                  placeholder="e.g. Vikram Rao"
                  value={form.interviewer}
                  onChange={(e) => setForm({ ...form, interviewer: e.target.value })}
                />
                {errors.interviewer && <span className="form-error">{errors.interviewer}</span>}
              </div>
            </div>

            {/* Link / Location */}
            <div className="form-group">
              <label className="form-label" htmlFor="int-link">
                {form.type === 'Online' ? 'Meeting Link' : 'Office Location / Room'}{' '}
                <span className="required">*</span>
              </label>
              <input
                id="int-link"
                type="text"
                className={`form-input ${errors.meetingLink ? 'error' : ''}`}
                placeholder={
                  form.type === 'Online'
                    ? 'https://meet.google.com/...'
                    : 'Timetappers HQ, Conference Room 3B'
                }
                value={form.meetingLink}
                onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
              />
              {errors.meetingLink && <span className="form-error">{errors.meetingLink}</span>}
            </div>

            {/* Notes */}
            <div className="form-group">
              <label className="form-label" htmlFor="int-notes">
                Additional Notes
              </label>
              <textarea
                id="int-notes"
                className="form-textarea"
                placeholder="Key focus areas, round details, or preparation guidance..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <CalendarClock size={15} />
              {editingInterview ? 'Save Changes' : 'Confirm Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
