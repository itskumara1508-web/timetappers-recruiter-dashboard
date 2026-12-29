# Timetappers — Recruiter Dashboard

A modern, SaaS-style Recruiter Dashboard built for **Timetappers.com** using React, Vite, custom CSS3, Lucide React, and Recharts. No Tailwind CSS or external UI frameworks are used.

## Features

- **Overview Dashboard**: 6 interactive KPI cards, weekly Application Trends area/line chart, Candidate Status Distribution doughnut chart, Recent Applicants table, Upcoming Interviews list, Hiring Activity Timeline, and Pipeline Stage Health bars.
- **Candidates Management**: Searchable, sortable, paginated table with multi-facet filtering (experience, location, company, status), active filter chips, CSV export, and inline status controls.
- **Stage Views**: Dedicated **Shortlisted**, **On Hold**, and **Rejected** pages synced immediately with every status change.
- **Candidate Profile Slide-Over**: Rich drawer displaying contact snapshot, CTC comparison, notice period & tenure, reason for change, summary, skills, work history, education, resume preview & download, editable recruiter notes, and activity history.
- **Interview Scheduling**: Validated scheduling/rescheduling modal (Online/Offline), calendar-style monthly grid, list view toggle, filters by type/status, and quick Mark Completed / Cancel actions.
- **Analytics**: Total applications, shortlisting %, rejection %, interview conversion rate, Monthly Hiring Trends bar chart, Source Analysis doughnut chart, Experience Distribution chart, Conversion Trend line, and funnel breakdown.
- **Settings & Polish**: Light/Dark theme toggle, compact table density toggle, recruiter profile editor, notification preferences, CSV & JSON backup exports, demo data reset with confirmation dialogs, toast notifications, skeleton loading states, and responsive breakpoints (1440px, 1280px, 768px, 375px).
- **Local Persistence**: All candidates, interviews, notes, activities, notifications, theme, and profile preferences persist in `localStorage`.

## Project Structure

```text
src/
  components/
    AddCandidateModal.jsx
    CandidateProfile.jsx
    CandidateTable.jsx
    Charts.jsx
    ConfirmDialog.jsx
    Header.jsx
    InterviewModal.jsx
    ResumePreviewModal.jsx
    Sidebar.jsx
    StatCard.jsx
    StatusBadge.jsx
    ToastContainer.jsx
  pages/
    Analytics.jsx
    Candidates.jsx
    Dashboard.jsx
    Interviews.jsx
    OnHold.jsx
    Rejected.jsx
    Settings.jsx
    Shortlisted.jsx
  data/
    mockCandidates.js
  utils/
    helpers.js
  styles/
    global.css
    dashboard.css
    components.css
  App.jsx
  main.jsx
```

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```
