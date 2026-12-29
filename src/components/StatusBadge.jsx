import { getStatusClass } from '../utils/helpers';

export default function StatusBadge({ status }) {
  const cls = getStatusClass(status);
  return (
    <span className={`status-badge ${cls}`}>
      <span className="status-dot" aria-hidden="true" />
      {status}
    </span>
  );
}
