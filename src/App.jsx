import { useState, useEffect, useCallback, useMemo } from 'react';
import TopNav from './components/TopNav';
import CandidateProfile from './components/CandidateProfile';
import InterviewModal from './components/InterviewModal';
import AddCandidateModal from './components/AddCandidateModal';
import ResumePreviewModal from './components/ResumePreviewModal';
import ConfirmDialog from './components/ConfirmDialog';
import ToastContainer from './components/ToastContainer';

import Dashboard from './pages/Dashboard';
import Candidates from './pages/Candidates';
import Shortlisted from './pages/Shortlisted';
import OnHold from './pages/OnHold';
import Rejected from './pages/Rejected';
import Interviews from './pages/Interviews';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

import {
  DEFAULT_RECRUITER,
  INITIAL_CANDIDATES,
  INITIAL_INTERVIEWS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ACTIVITIES,
} from './data/mockCandidates';
import { exportCandidatesToCSV, exportJsonBackup } from './utils/helpers';

const STORAGE_KEYS = {
  candidates: 'tt_candidates_v1',
  interviews: 'tt_interviews_v1',
  notifications: 'tt_notifications_v1',
  activities: 'tt_activities_v1',
  recruiter: 'tt_recruiter_v1',
  darkMode: 'tt_dark_mode_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export default function App() {
  const [candidates, setCandidates] = useState(() =>
    readStorage(STORAGE_KEYS.candidates, INITIAL_CANDIDATES)
  );
  const [interviews, setInterviews] = useState(() =>
    readStorage(STORAGE_KEYS.interviews, INITIAL_INTERVIEWS)
  );
  const [notifications, setNotifications] = useState(() =>
    readStorage(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );
  const [activities, setActivities] = useState(() =>
    readStorage(STORAGE_KEYS.activities, INITIAL_ACTIVITIES)
  );
  const [recruiter, setRecruiter] = useState(() =>
    readStorage(STORAGE_KEYS.recruiter, DEFAULT_RECRUITER)
  );
  const [darkMode, setDarkMode] = useState(() =>
    readStorage(STORAGE_KEYS.darkMode, false)
  );

  const [activePage, setActivePage] = useState('overview');
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchApplyToken, setSearchApplyToken] = useState(0);
  const [loading, setLoading] = useState(true);

  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [interviewModalState, setInterviewModalState] = useState({
    open: false,
    candidate: null,
    editingInterview: null,
  });
  const [resumeCandidate, setResumeCandidate] = useState(null);
  const [confirmState, setConfirmState] = useState({ open: false });
  const [toasts, setToasts] = useState([]);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.candidates, JSON.stringify(candidates));
  }, [candidates]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.interviews, JSON.stringify(interviews));
  }, [interviews]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.recruiter, JSON.stringify(recruiter));
  }, [recruiter]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.darkMode, JSON.stringify(darkMode));
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Brief initial skeleton load for polished feel
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 260);
    return () => clearTimeout(timer);
  }, []);

  const addToast = useCallback((toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const logActivity = useCallback(
    (type, text, tone = 'blue') => {
      const entry = {
        id: `act-${Date.now()}`,
        type,
        actor: recruiter.name,
        text,
        time: new Date().toISOString(),
        tone,
      };
      setActivities((prev) => [entry, ...prev].slice(0, 24));
    },
    [recruiter.name]
  );

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedCandidateId) || null,
    [candidates, selectedCandidateId]
  );

  const counts = useMemo(
    () => ({
      all: candidates.length,
      shortlisted: candidates.filter((c) => c.status === 'Shortlisted').length,
      onHold: candidates.filter((c) => c.status === 'On Hold').length,
      rejected: candidates.filter((c) => c.status === 'Rejected').length,
      interviews: interviews.filter((i) => i.status === 'Scheduled').length,
    }),
    [candidates, interviews]
  );

  // Status update handler (with confirmation dialogs for Hold & Reject)
  const applyStatusChange = useCallback(
    (candidate, newStatus) => {
      if (candidate.status === newStatus) return;
      const now = new Date().toISOString();

      setCandidates((prev) =>
        prev.map((c) =>
          c.id === candidate.id
            ? {
                ...c,
                status: newStatus,
                activity: [
                  {
                    id: `ca-${Date.now()}`,
                    type: newStatus === 'Interview Scheduled' ? 'interview' : 'status',
                    text: `Status changed from ${c.status} to ${newStatus} by ${recruiter.name}`,
                    timestamp: now,
                  },
                  ...(c.activity || []),
                ],
              }
            : c
        )
      );

      const tone =
        newStatus === 'Shortlisted'
          ? 'green'
          : newStatus === 'On Hold'
          ? 'orange'
          : newStatus === 'Rejected'
          ? 'red'
          : 'blue';

      const actType =
        newStatus === 'Shortlisted'
          ? 'shortlist'
          : newStatus === 'On Hold'
          ? 'hold'
          : newStatus === 'Rejected'
          ? 'reject'
          : 'interview';

      logActivity(
        actType,
        `moved ${candidate.name} to ${newStatus} (${candidate.appliedRole})`,
        tone
      );

      if (recruiter.statusChangeAlerts) {
        setNotifications((prev) => [
          {
            id: `notif-${Date.now()}`,
            title: `Candidate ${newStatus}`,
            message: `${candidate.name} was moved to ${newStatus}.`,
            time: 'Just now',
            read: false,
            type: 'status',
            candidateId: candidate.id,
          },
          ...prev,
        ].slice(0, 12));
      }

      addToast({
        type:
          newStatus === 'Rejected'
            ? 'error'
            : newStatus === 'On Hold'
            ? 'warning'
            : 'success',
        title: `Moved to ${newStatus}`,
        message: `${candidate.name}'s status has been updated.`,
      });
    },
    [recruiter.name, recruiter.statusChangeAlerts, logActivity, addToast]
  );

  const handleRequestStatusChange = useCallback(
    (candidate, newStatus) => {
      if (newStatus === 'Rejected') {
        setConfirmState({
          open: true,
          title: 'Reject Candidate?',
          message: `Are you sure you want to reject ${candidate.name} (${candidate.appliedRole})? You can reconsider and restore them from the Rejected tab anytime.`,
          confirmLabel: 'Yes, Reject',
          tone: 'danger',
          onConfirm: () => {
            applyStatusChange(candidate, newStatus);
            setConfirmState({ open: false });
          },
        });
        return;
      }

      if (newStatus === 'On Hold') {
        setConfirmState({
          open: true,
          title: 'Move Candidate On Hold?',
          message: `Put ${candidate.name} on hold while awaiting further review or headcount approval?`,
          confirmLabel: 'Move On Hold',
          tone: 'warning',
          onConfirm: () => {
            applyStatusChange(candidate, newStatus);
            setConfirmState({ open: false });
          },
        });
        return;
      }

      applyStatusChange(candidate, newStatus);
    },
    [applyStatusChange]
  );

  const handleAddCandidate = (newCandidate) => {
    setCandidates((prev) => [newCandidate, ...prev]);
    setAddModalOpen(false);
    logActivity(
      'applied',
      `added ${newCandidate.name} for ${newCandidate.appliedRole}`,
      'blue'
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: 'Candidate Added',
        message: `${newCandidate.name} (${newCandidate.appliedRole}) entered ${newCandidate.status}.`,
        time: 'Just now',
        read: false,
        type: 'application',
        candidateId: newCandidate.id,
      },
      ...prev,
    ].slice(0, 12));
    addToast({
      type: 'success',
      title: 'Candidate added',
      message: `${newCandidate.name} is now in your pipeline.`,
    });
  };

  const handleAddNote = (candidateId, text) => {
    const note = {
      id: `note-${Date.now()}`,
      author: recruiter.name,
      text,
      createdAt: new Date().toISOString(),
    };
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === candidateId
          ? {
              ...c,
              notes: [note, ...(c.notes || [])],
              activity: [
                {
                  id: `ca-${Date.now()}`,
                  type: 'status',
                  text: `Recruiter note added by ${recruiter.name}`,
                  timestamp: note.createdAt,
                },
                ...(c.activity || []),
              ],
            }
          : c
      )
    );
    addToast({
      type: 'success',
      title: 'Note saved',
      message: 'Your feedback has been attached to this profile.',
    });
  };

  const handleOpenScheduleModal = (candidate = null) => {
    setInterviewModalState({
      open: true,
      candidate,
      editingInterview: null,
    });
  };

  const handleEditInterview = (interview) => {
    setInterviewModalState({
      open: true,
      candidate: candidates.find((c) => c.id === interview.candidateId) || null,
      editingInterview: interview,
    });
  };

  const handleSaveInterview = (data) => {
    const isEditing = Boolean(data.id);
    if (isEditing) {
      setInterviews((prev) => prev.map((i) => (i.id === data.id ? data : i)));
      logActivity(
        'interview',
        `rescheduled ${data.candidateName}'s interview to ${data.date}`,
        'blue'
      );
      addToast({
        type: 'success',
        title: 'Interview updated',
        message: `Rescheduled ${data.candidateName} for ${data.date} at ${data.time}.`,
      });
    } else {
      const created = {
        ...data,
        id: `INT-${Math.floor(300 + Math.random() * 699)}`,
      };
      setInterviews((prev) => [created, ...prev]);

      const cand = candidates.find((c) => c.id === data.candidateId);
      if (cand) {
        setCandidates((prev) =>
          prev.map((c) =>
            c.id === cand.id
              ? {
                  ...c,
                  status: 'Interview Scheduled',
                  activity: [
                    {
                      id: `ca-${Date.now()}`,
                      type: 'interview',
                      text: `${data.type} interview scheduled on ${data.date} with ${data.interviewer}`,
                      timestamp: new Date().toISOString(),
                    },
                    ...(c.activity || []),
                  ],
                }
              : c
          )
        );
      }

      logActivity(
        'interview',
        `scheduled ${data.type.toLowerCase()} interview with ${data.candidateName}`,
        'blue'
      );

      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: 'Interview Scheduled',
          message: `${data.candidateName} on ${data.date} at ${data.time} with ${data.interviewer}.`,
          time: 'Just now',
          read: false,
          type: 'interview',
          candidateId: data.candidateId,
        },
        ...prev,
      ].slice(0, 12));

      addToast({
        type: 'success',
        title: 'Interview scheduled',
        message: `${data.candidateName} booked with ${data.interviewer}.`,
      });
    }

    setInterviewModalState({ open: false, candidate: null, editingInterview: null });
  };

  const handleUpdateInterviewStatus = (interviewId, status) => {
    setInterviews((prev) =>
      prev.map((i) => (i.id === interviewId ? { ...i, status } : i))
    );
    const target = interviews.find((i) => i.id === interviewId);
    if (target) {
      logActivity(
        status === 'Completed' ? 'shortlist' : 'reject',
        `marked ${target.candidateName}'s interview as ${status}`,
        status === 'Completed' ? 'green' : 'red'
      );
      addToast({
        type: status === 'Completed' ? 'success' : 'warning',
        title: `Interview ${status}`,
        message: `${target.candidateName}'s round updated.`,
      });
    }
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast({ type: 'info', title: 'All caught up', message: 'Notifications marked as read.' });
  };

  const handleNotificationClick = (notif) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    if (notif.candidateId) {
      setSelectedCandidateId(notif.candidateId);
    }
  };

  const handleSaveRecruiter = (updated, silent = false) => {
    setRecruiter(updated);
    if (!silent) {
      addToast({
        type: 'success',
        title: 'Settings saved',
        message: 'Recruiter profile and preferences updated.',
      });
    }
  };

  const handleExportAllCSV = () => {
    exportCandidatesToCSV(candidates, 'timetappers-all-candidates.csv');
    addToast({
      type: 'success',
      title: 'CSV exported',
      message: `Downloaded ${candidates.length} candidate records.`,
    });
  };

  const handleExportJSON = () => {
    exportJsonBackup({ recruiter, candidates, interviews, activities });
    addToast({
      type: 'success',
      title: 'Backup exported',
      message: 'Full JSON backup saved to your computer.',
    });
  };

  const handleRequestReset = () => {
    setConfirmState({
      open: true,
      title: 'Reset All Demo Data?',
      message:
        'This restores the default Timetappers sample candidates, interviews, notifications, and activity logs. Any locally added records will be cleared.',
      confirmLabel: 'Reset Workspace',
      tone: 'danger',
      onConfirm: () => {
        setCandidates(INITIAL_CANDIDATES);
        setInterviews(INITIAL_INTERVIEWS);
        setNotifications(INITIAL_NOTIFICATIONS);
        setActivities(INITIAL_ACTIVITIES);
        setRecruiter(DEFAULT_RECRUITER);
        setSelectedCandidateId(null);
        setConfirmState({ open: false });
        addToast({
          type: 'info',
          title: 'Workspace reset',
          message: 'Default demo data has been restored.',
        });
      },
    });
  };

  const renderPage = () => {
    if (loading) {
      return (
        <div className="flex-col gap-4" aria-label="Loading dashboard">
          <div className="skeleton" style={{ height: 52, width: '40%' }} />
          <div className="stats-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 122 }} />
            ))}
          </div>
          <div className="charts-grid">
            <div className="skeleton" style={{ height: 320 }} />
            <div className="skeleton" style={{ height: 320 }} />
          </div>
        </div>
      );
    }

    switch (activePage) {
      case 'candidates':
        return (
          <Candidates
            key={`candidates-${searchApplyToken}`}
            candidates={candidates}
            globalSearch={globalSearch}
            onSelectCandidate={(c) => setSelectedCandidateId(c.id)}
            onStatusChange={handleRequestStatusChange}
            onScheduleInterview={handleOpenScheduleModal}
            onOpenAddModal={() => setAddModalOpen(true)}
            onNotify={addToast}
            compactTables={recruiter.compactTables}
          />
        );
      case 'shortlisted':
        return (
          <Shortlisted
            candidates={candidates}
            globalSearch={globalSearch}
            onSelectCandidate={(c) => setSelectedCandidateId(c.id)}
            onStatusChange={handleRequestStatusChange}
            onScheduleInterview={handleOpenScheduleModal}
            onNotify={addToast}
            compactTables={recruiter.compactTables}
          />
        );
      case 'on-hold':
        return (
          <OnHold
            candidates={candidates}
            globalSearch={globalSearch}
            onSelectCandidate={(c) => setSelectedCandidateId(c.id)}
            onStatusChange={handleRequestStatusChange}
            onScheduleInterview={handleOpenScheduleModal}
            onNotify={addToast}
            compactTables={recruiter.compactTables}
          />
        );
      case 'rejected':
        return (
          <Rejected
            candidates={candidates}
            globalSearch={globalSearch}
            onSelectCandidate={(c) => setSelectedCandidateId(c.id)}
            onStatusChange={handleRequestStatusChange}
            onScheduleInterview={handleOpenScheduleModal}
            onNotify={addToast}
            compactTables={recruiter.compactTables}
          />
        );
      case 'interviews':
        return (
          <Interviews
            interviews={interviews}
            candidates={candidates}
            onScheduleNew={handleOpenScheduleModal}
            onEditInterview={handleEditInterview}
            onUpdateInterviewStatus={handleUpdateInterviewStatus}
            onSelectCandidate={(c) => setSelectedCandidateId(c.id)}
          />
        );
      case 'analytics':
        return (
          <Analytics
            candidates={candidates}
            interviews={interviews}
            onNotify={addToast}
          />
        );
      case 'settings':
        return (
          <Settings
            recruiter={recruiter}
            onSaveRecruiter={handleSaveRecruiter}
            darkMode={darkMode}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            onExportCSV={handleExportAllCSV}
            onExportJSON={handleExportJSON}
            onRequestReset={handleRequestReset}
          />
        );
      case 'overview':
      default:
        return (
          <Dashboard
            candidates={candidates}
            interviews={interviews}
            activities={activities}
            onNavigate={(page) => {
            if (page === 'candidates' && globalSearch.trim()) {
              setSearchApplyToken((n) => n + 1);
            }
            setActivePage(page);
          }}
            onSelectCandidate={(c) => setSelectedCandidateId(c.id)}
            onOpenScheduleModal={handleOpenScheduleModal}
            onOpenAddModal={() => setAddModalOpen(true)}
            recruiter={recruiter}
          />
        );
    }
  };

  return (
    <div className="app-shell">
      <TopNav
        activePage={activePage}
        onNavigate={(page) => {
          if (page === 'candidates' && globalSearch.trim()) {
            setSearchApplyToken((n) => n + 1);
          }
          setActivePage(page);
        }}
        counts={counts}
        globalSearch={globalSearch}
        onGlobalSearchChange={setGlobalSearch}
        candidates={candidates}
        notifications={notifications}
        onMarkAllRead={handleMarkAllNotificationsRead}
        onNotificationClick={handleNotificationClick}
        onSelectCandidate={(c) => setSelectedCandidateId(c.id)}
        onOpenAddModal={() => setAddModalOpen(true)}
        onExportCSV={handleExportAllCSV}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        recruiter={recruiter}
      />

      <div className="main-wrapper">
        <main className="main-content">{renderPage()}</main>
      </div>

      {/* Candidate Profile Slide-over */}
      {selectedCandidate && (
        <CandidateProfile
          key={selectedCandidate.id}
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidateId(null)}
          onStatusChange={handleRequestStatusChange}
          onScheduleInterview={(c) => {
            handleOpenScheduleModal(c);
          }}
          onAddNote={handleAddNote}
          onPreviewResume={(c) => setResumeCandidate(c)}
          onNotify={addToast}
        />
      )}

      {/* Add Candidate Modal */}
      {addModalOpen && (
        <AddCandidateModal
          open={addModalOpen}
          onClose={() => setAddModalOpen(false)}
          onAdd={handleAddCandidate}
        />
      )}

      {/* Interview Schedule Modal */}
      {interviewModalState.open && (
        <InterviewModal
          key={interviewModalState.editingInterview?.id || interviewModalState.candidate?.id || 'new'}
          open={interviewModalState.open}
          candidates={candidates}
          preselectedCandidate={interviewModalState.candidate}
          editingInterview={interviewModalState.editingInterview}
          onClose={() =>
            setInterviewModalState({ open: false, candidate: null, editingInterview: null })
          }
          onSave={handleSaveInterview}
        />
      )}

      {/* Resume Preview Modal */}
      <ResumePreviewModal
        candidate={resumeCandidate}
        onClose={() => setResumeCandidate(null)}
        onNotify={addToast}
      />

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        tone={confirmState.tone}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState({ open: false })}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
