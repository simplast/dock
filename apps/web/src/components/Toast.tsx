import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { useToast } from "../context/ToastContext";

export function Toast() {
  const { message, kind, clear } = useToast();

  if (!message) return null;

  const isError = kind === "error";
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-[100] flex max-w-sm items-start gap-3 rounded-[var(--radius-lg)] border px-4 py-3 shadow-[var(--shadow-lg)] animate-toast-in ${
        isError
          ? "border-[var(--danger)]/30 bg-[var(--danger-soft)] text-[var(--danger)]"
          : "border-[var(--success)]/30 bg-[var(--success-soft)] text-[var(--success)]"
      }`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <p className="min-w-0 flex-1 text-sm font-medium text-[var(--text-primary)]">{message}</p>
      <button
        type="button"
        className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] focus-ring"
        onClick={clear}
        aria-label="Dismiss notification"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
