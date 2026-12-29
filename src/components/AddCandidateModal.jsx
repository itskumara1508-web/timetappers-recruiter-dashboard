import { useState } from 'react';
import { X, UserPlus, Upload } from 'lucide-react';
import { getTodayISO, STATUS_OPTIONS } from '../utils/helpers';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  appliedRole: '',
  experience: '',
  currentCompany: '',
  currentDesignation: '',
  location: '',
  currentCTC: '',
  expectedCTC: '',
  noticePeriod: '30 Days',
  tenure: '',
  reasonForChange: '',
  source: 'Timetappers Portal',
  status: 'New Application',
  skills: '',
  summary: '',
  avatarUrl: '',
};

export default function AddCandidateModal({ open, onClose, onAdd }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  if (!open) return null;

  const setField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, avatarUrl: 'Please select an image file.' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setField('avatarUrl', String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required.';
    if (!form.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.phone.trim()) next.phone = 'Phone number is required.';
    if (!form.appliedRole.trim()) next.appliedRole = 'Role applied is required.';
    if (form.experience === '' || Number.isNaN(Number(form.experience)) || Number(form.experience) < 0) {
      next.experience = 'Enter valid years of experience.';
    }
    if (!form.currentCompany.trim()) next.currentCompany = 'Current company is required.';
    if (!form.currentDesignation.trim()) next.currentDesignation = 'Current designation is required.';
    if (!form.location.trim()) next.location = 'Location is required.';
    if (form.currentCTC === '' || Number(form.currentCTC) < 0) {
      next.currentCTC = 'Enter valid current CTC (LPA).';
    }
    if (form.expectedCTC === '' || Number(form.expectedCTC) < 0) {
      next.expectedCTC = 'Enter valid expected CTC (LPA).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const skillsArr = form.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const idNum = Math.floor(2000 + Math.random() * 7999);
    const today = getTodayISO();

    const newCandidate = {
      id: `TT-${idNum}`,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      appliedRole: form.appliedRole.trim(),
      experience: Number(form.experience),
      currentCompany: form.currentCompany.trim(),
      currentDesignation: form.currentDesignation.trim(),
      location: form.location.trim(),
      currentCTC: Number(form.currentCTC),
      expectedCTC: Number(form.expectedCTC),
      noticePeriod: form.noticePeriod,
      tenure: form.tenure.trim() || '1 yr',
      reasonForChange: form.reasonForChange.trim() || 'Exploring career growth opportunities',
      appliedDate: today,
      status: form.status,
      source: form.source,
      rating: 4.3,
      avatarUrl: form.avatarUrl || undefined,
      summary:
        form.summary.trim() ||
        `${form.currentDesignation.trim()} with ${form.experience} years of experience currently at ${form.currentCompany.trim()}, applying for ${form.appliedRole.trim()}.`,
      skills: skillsArr.length ? skillsArr : ['Communication', 'Problem Solving'],
      workExperience: [
        {
          role: form.currentDesignation.trim(),
          company: form.currentCompany.trim(),
          duration: 'Current Role',
          highlight: `Contributing in ${form.location.trim()} (${form.tenure.trim() || 'Active tenure'}).`,
        },
      ],
      education: [
        {
          degree: 'Bachelor’s Degree',
          institution: 'Added via Recruiter Form',
          year: '—',
        },
      ],
      resumeName: `${form.name.trim().replace(/\s+/g, '_')}_Resume.pdf`,
      resumeUpdated: today,
      notes: [],
      activity: [
        {
          id: `act-${Date.now()}`,
          type: 'applied',
          text: `Added manually via Timetappers Dashboard (${form.source})`,
          timestamp: new Date().toISOString(),
        },
      ],
    };

    onAdd(newCandidate);
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-candidate-title"
    >
      <div className="modal-dialog modal-dialog--lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="flex items-center gap-2">
            <div className="stat-icon-wrap blue" style={{ width: 34, height: 34, borderRadius: 9 }}>
              <UserPlus size={17} />
            </div>
            <div>
              <h2 className="modal-title" id="add-candidate-title">
                Add New Candidate
              </h2>
              <p className="text-muted" style={{ fontSize: '0.76rem' }}>
                Add a candidate directly to the Timetappers hiring pipeline.
              </p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {/* Optional Avatar */}
            <div className="flex items-center gap-3">
              <label
                className="btn btn-secondary btn-sm"
                style={{ cursor: 'pointer' }}
              >
                <Upload size={14} />
                {form.avatarUrl ? 'Change Photo' : 'Upload Photo (Optional)'}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handlePhotoUpload}
                />
              </label>
              {form.avatarUrl && (
                <img
                  src={form.avatarUrl}
                  alt="Preview"
                  style={{ width: 36, height: 36, borderRadius: 9, objectFit: 'cover' }}
                />
              )}
              {errors.avatarUrl && <span className="form-error">{errors.avatarUrl}</span>}
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="cand-name">
                  Full Name <span className="required">*</span>
                </label>
                <input
                  id="cand-name"
                  className={`form-input ${errors.name ? 'error' : ''}`}
                  placeholder="e.g. Nisha Agarwal"
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cand-role">
                  Role Applied <span className="required">*</span>
                </label>
                <input
                  id="cand-role"
                  className={`form-input ${errors.appliedRole ? 'error' : ''}`}
                  placeholder="e.g. Senior Frontend Engineer"
                  value={form.appliedRole}
                  onChange={(e) => setField('appliedRole', e.target.value)}
                />
                {errors.appliedRole && <span className="form-error">{errors.appliedRole}</span>}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="cand-email">
                  Email <span className="required">*</span>
                </label>
                <input
                  id="cand-email"
                  type="email"
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cand-phone">
                  Phone <span className="required">*</span>
                </label>
                <input
                  id="cand-phone"
                  className={`form-input ${errors.phone ? 'error' : ''}`}
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="cand-company">
                  Current Company <span className="required">*</span>
                </label>
                <input
                  id="cand-company"
                  className={`form-input ${errors.currentCompany ? 'error' : ''}`}
                  placeholder="e.g. Razorpay"
                  value={form.currentCompany}
                  onChange={(e) => setField('currentCompany', e.target.value)}
                />
                {errors.currentCompany && <span className="form-error">{errors.currentCompany}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cand-designation">
                  Current Designation <span className="required">*</span>
                </label>
                <input
                  id="cand-designation"
                  className={`form-input ${errors.currentDesignation ? 'error' : ''}`}
                  placeholder="e.g. Software Engineer II"
                  value={form.currentDesignation}
                  onChange={(e) => setField('currentDesignation', e.target.value)}
                />
                {errors.currentDesignation && (
                  <span className="form-error">{errors.currentDesignation}</span>
                )}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="cand-location">
                  Current Location <span className="required">*</span>
                </label>
                <input
                  id="cand-location"
                  className={`form-input ${errors.location ? 'error' : ''}`}
                  placeholder="e.g. Bengaluru"
                  value={form.location}
                  onChange={(e) => setField('location', e.target.value)}
                />
                {errors.location && <span className="form-error">{errors.location}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cand-exp">
                  Total Experience (Years) <span className="required">*</span>
                </label>
                <input
                  id="cand-exp"
                  type="number"
                  step="0.5"
                  min="0"
                  max="40"
                  className={`form-input ${errors.experience ? 'error' : ''}`}
                  placeholder="e.g. 5"
                  value={form.experience}
                  onChange={(e) => setField('experience', e.target.value)}
                />
                {errors.experience && <span className="form-error">{errors.experience}</span>}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="cand-cctc">
                  Current CTC (LPA) <span className="required">*</span>
                </label>
                <input
                  id="cand-cctc"
                  type="number"
                  step="0.5"
                  min="0"
                  className={`form-input ${errors.currentCTC ? 'error' : ''}`}
                  placeholder="e.g. 22"
                  value={form.currentCTC}
                  onChange={(e) => setField('currentCTC', e.target.value)}
                />
                {errors.currentCTC && <span className="form-error">{errors.currentCTC}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cand-ectc">
                  Expected CTC (LPA) <span className="required">*</span>
                </label>
                <input
                  id="cand-ectc"
                  type="number"
                  step="0.5"
                  min="0"
                  className={`form-input ${errors.expectedCTC ? 'error' : ''}`}
                  placeholder="e.g. 28"
                  value={form.expectedCTC}
                  onChange={(e) => setField('expectedCTC', e.target.value)}
                />
                {errors.expectedCTC && <span className="form-error">{errors.expectedCTC}</span>}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="cand-notice">
                  Notice Period
                </label>
                <select
                  id="cand-notice"
                  className="form-select"
                  value={form.noticePeriod}
                  onChange={(e) => setField('noticePeriod', e.target.value)}
                >
                  <option value="Immediate">Immediate</option>
                  <option value="15 Days">15 Days</option>
                  <option value="30 Days">30 Days</option>
                  <option value="45 Days">45 Days</option>
                  <option value="60 Days">60 Days</option>
                  <option value="90 Days">90 Days</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cand-tenure">
                  Current Tenure
                </label>
                <input
                  id="cand-tenure"
                  className="form-input"
                  placeholder="e.g. 2 yrs 4 mos"
                  value={form.tenure}
                  onChange={(e) => setField('tenure', e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="cand-source">
                  Candidate Source
                </label>
                <select
                  id="cand-source"
                  className="form-select"
                  value={form.source}
                  onChange={(e) => setField('source', e.target.value)}
                >
                  <option value="Timetappers Portal">Timetappers Portal</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Referral">Referral</option>
                  <option value="Direct Website">Direct Website</option>
                  <option value="Naukri">Naukri</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cand-status">
                  Initial Stage
                </label>
                <select
                  id="cand-status"
                  className="form-select"
                  value={form.status}
                  onChange={(e) => setField('status', e.target.value)}
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="cand-skills">
                Skills (comma-separated)
              </label>
              <input
                id="cand-skills"
                className="form-input"
                placeholder="React, TypeScript, CSS, Figma"
                value={form.skills}
                onChange={(e) => setField('skills', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="cand-reason">
                Reason for Change
              </label>
              <input
                id="cand-reason"
                className="form-input"
                placeholder="e.g. Looking for product ownership and growth"
                value={form.reasonForChange}
                onChange={(e) => setField('reasonForChange', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="cand-summary">
                Professional Summary
              </label>
              <textarea
                id="cand-summary"
                className="form-textarea"
                placeholder="Brief highlights of experience and achievements..."
                value={form.summary}
                onChange={(e) => setField('summary', e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <UserPlus size={15} /> Add Candidate
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
