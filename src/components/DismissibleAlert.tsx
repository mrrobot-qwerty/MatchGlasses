import type { ReactNode } from 'react';

interface DismissibleAlertProps {
  children: ReactNode;
  onDismiss: () => void;
  className?: string;
}

export function DismissibleAlert({
  children,
  onDismiss,
  className = '',
}: DismissibleAlertProps) {
  return (
    <div
      className={`flex items-start justify-between gap-3 rounded-md bg-light-error-container px-3 py-2.5 text-light-on-error-container ${className}`}
      role="alert"
    >
      <p className="min-w-0 flex-1 font-body text-body-sm">{children}</p>
      <button
        type="button"
        aria-label="Cerrar aviso"
        title="Cerrar aviso"
        onClick={onDismiss}
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-light-on-error-container/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-error-container cursor-pointer"
      >
        <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
          close
        </span>
      </button>
    </div>
  );
}
