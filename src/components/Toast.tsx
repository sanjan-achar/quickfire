interface ToastItem {
  id: number;
  message: string;
}

export function ToastStack({ items }: { items: ToastItem[] }) {
  if (items.length === 0) return null;
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 md:bottom-6"
      aria-live="polite"
    >
      {items.map((toast) => (
        <div
          key={toast.id}
          className="animate-fade-up max-w-sm rounded-full px-4 py-2 text-center text-xs font-semibold text-white shadow-lg"
          style={{
            backgroundColor: 'rgba(20, 49, 75, 0.95)',
            border: '1px solid rgba(255,255,255,0.14)',
            backdropFilter: 'blur(12px)',
          }}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
