import { useEffect } from 'react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5 overflow-y-auto"
      style={{ backgroundColor: 'var(--modal-ov)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="bg-[var(--pan)] border border-[var(--gldd)] rounded-xl p-6 w-full max-w-md shadow-xl">
        <h2 id="confirm-modal-title" className="font-display italic text-lg text-[var(--gldi)] mb-2">
          {title}
        </h2>
        <p className="text-xs leading-relaxed text-[var(--crmd)]">{message}</p>
        <div className="flex justify-end gap-2.5 mt-5 pt-3.5 border-t border-[var(--brd)]">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-1.5 text-xs rounded-md border border-[var(--gldd)] text-[var(--gldi)] hover:bg-[var(--gldd)] hover:text-[var(--bg)] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-3.5 py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
              danger
                ? 'border-[var(--red)] text-[var(--red)] hover:bg-[var(--red)] hover:text-white'
                : 'bg-[var(--gnd)] border-[var(--gn)] text-[var(--crm)] hover:bg-[var(--gn)] hover:text-white'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
