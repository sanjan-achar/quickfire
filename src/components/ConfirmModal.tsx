interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onCancel}
    >
      <div
        className="animate-sheet-up safe-pb w-full max-w-md rounded-t-3xl border p-6 text-center md:rounded-3xl"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto mb-4 h-1 w-10 rounded-full md:hidden"
          style={{ backgroundColor: 'var(--border-strong)' }}
        />
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
          {description}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[46px] rounded-xl text-sm font-semibold transition hover:opacity-90"
            style={{ backgroundColor: 'var(--elevated)', border: '1px solid var(--border)' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[46px] rounded-xl text-sm font-semibold text-white transition hover:brightness-110"
            style={{ backgroundColor: 'var(--coral)' }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
