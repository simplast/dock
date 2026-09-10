import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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

const AUTO_DISMISS_MS = 4000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const show = useCallback(
    (message: string, kind: ToastKind) => {
      clearTimer();
      setToast({ message, kind });
      timerRef.current = window.setTimeout(() => {
        setToast(null);
        timerRef.current = null;
      }, AUTO_DISMISS_MS);
    },
    [clearTimer]
  );

  const showError = useCallback((message: string) => show(message, "error"), [show]);
  const showInfo = useCallback((message: string) => show(message, "info"), [show]);
  const clear = useCallback(() => {
    clearTimer();
    setToast(null);
  }, [clearTimer]);

  useEffect(() => () => clearTimer(), [clearTimer]);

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
