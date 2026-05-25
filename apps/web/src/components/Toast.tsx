import { useToast } from "../context/ToastContext";

export function Toast() {
  const { message, kind } = useToast();
  if (!message) return null;

  const styles =
    kind === "error"
      ? "border-red-500/40 bg-red-950/90 text-red-100"
      : "border-sky-500/40 bg-sky-950/90 text-sky-100";

  return (
    <div
      role="status"
      className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-lg border px-4 py-3 text-sm shadow-lg ${styles}`}
    >
      {message}
    </div>
  );
}
