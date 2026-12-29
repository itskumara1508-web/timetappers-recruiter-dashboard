import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel} role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="modal-dialog modal-dialog--sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="flex items-center gap-2">
            <div
              className={`stat-icon-wrap ${tone === 'danger' ? 'red' : tone === 'warning' ? 'orange' : 'blue'}`}
              style={{ width: 32, height: 32, borderRadius: 8 }}
            >
              <AlertTriangle size={16} />
            </div>
            <h2 className="modal-title" id="confirm-title">{title}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onCancel} aria-label="Close dialog">
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          <p className="text-secondary" style={{ fontSize: '0.88rem', lineHeight: 1.55 }}>
            {message}
          </p>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${
              tone === 'danger' ? 'btn-danger-solid' : tone === 'warning' ? 'btn-warning' : 'btn-primary'
            }`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
