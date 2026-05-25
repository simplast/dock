import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ToastKind = "error" | "info";

type ToastState = {
  message: string;
  kind: ToastKind;
} | null;

type ToastContextValue = {
  message: string | null;
  kind: ToastKind;
  showError: (message: string) => void;
  showInfo: (message: string) => void;
  clear: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState>(null);

  const show = useCallback((message: string, kind: ToastKind) => {
    setToast({ message, kind });
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  const showError = useCallback((message: string) => show(message, "error"), [show]);
  const showInfo = useCallback((message: string) => show(message, "info"), [show]);
  const clear = useCallback(() => setToast(null), []);

  const value = useMemo(
    () => ({
      message: toast?.message ?? null,
      kind: toast?.kind ?? "info",
      showError,
      showInfo,
      clear,
    }),
    [toast, showError, showInfo, clear]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
}
