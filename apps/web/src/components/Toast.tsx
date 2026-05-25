import { useToast } from "../context/ToastContext";

export function Toast() {
  const { message, kind } = useToast();
  if (!message) return null;

  const styles =
    kind === "error"
      ? "border-[var(--color-toast-error-border)] bg-[var(--color-toast-error-bg)] text-[var(--color-toast-error-text)]"
      : "border-[var(--color-toast-info-border)] bg-[var(--color-toast-info-bg)] text-[var(--color-toast-info-text)]";

  return (
    <div
      role="status"
      className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-lg border px-4 py-3 text-sm ${styles}`}
    >
      {message}
    </div>
  );
}
