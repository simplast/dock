import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useBoard } from "../context/BoardContext";
import { useDefaultEditorFallback } from "../context/SettingsContext";
import {
  isAbsolutePath,
  type EditorType,
  type ProjectCard,
  type CardMetadata,
} from "../types/board";

type CardFormModalProps = {
  open: boolean;
  onClose: () => void;
  initial?: ProjectCard;
  defaultLaneId?: string;
};

type FormState = {
  name: string;
  path: string;
  laneId: string;
  editor: EditorType;
  color: string;
  stagingUrl: string;
  productionUrl: string;
  username: string;
  password: string;
};

type PasswordVisibility = Record<string, boolean>;

const emptyForm = (laneId: string, defaultEditor: EditorType): FormState => ({
  name: "",
  path: "",
  laneId,
  editor: defaultEditor,
  color: "#3b82f6",
  stagingUrl: "",
  productionUrl: "",
  username: "",
  password: "",
});

function toMetadata(form: FormState): CardMetadata | undefined {
  const meta: CardMetadata = {};
  if (form.stagingUrl) meta.stagingUrl = form.stagingUrl;
  if (form.productionUrl) meta.productionUrl = form.productionUrl;
  if (form.username) meta.username = form.username;
  if (form.password) meta.password = form.password;
  return Object.keys(meta).length > 0 ? meta : undefined;
}

export function CardFormModal({
  open,
  onClose,
  initial,
  defaultLaneId,
}: CardFormModalProps) {
  const { sortedLanes, addCard, updateCard } = useBoard();
  const defaultEditor = useDefaultEditorFallback();
  const [form, setForm] = useState<FormState>(() =>
    emptyForm(defaultLaneId ?? sortedLanes[0]?.id ?? "", defaultEditor)
  );
  const [passwordsVisible, setPasswordsVisible] = useState<PasswordVisibility>({});
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setForm({
        name: initial.name,
        path: initial.path,
        laneId: initial.laneId,
        editor: initial.editor,
        color: initial.color ?? "#3b82f6",
        stagingUrl: initial.metadata?.stagingUrl ?? "",
        productionUrl: initial.metadata?.productionUrl ?? "",
        username: initial.metadata?.username ?? "",
        password: initial.metadata?.password ?? "",
      });
    } else {
      setForm(emptyForm(defaultLaneId ?? sortedLanes[0]?.id ?? "", defaultEditor));
    }
    setPasswordsVisible({});
    setErrors([]);
  }, [open, initial, defaultLaneId, sortedLanes, defaultEditor]);

  if (!open) return null;

  const validate = (): string[] => {
    const nextErrors: string[] = [];
    if (!form.name.trim()) nextErrors.push("Name is required");
    if (!form.path.trim()) nextErrors.push("Path is required");
    if (form.path.trim() && !isAbsolutePath(form.path.trim())) {
      nextErrors.push("Path must be an absolute path (start with /)");
    }
    if (!form.laneId) nextErrors.push("Lane is required");
    return nextErrors;
  };

  const handleSubmit = () => {
    const nextErrors = validate();
    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      return;
    }

    const metadata = toMetadata(form);

    const payload: Omit<ProjectCard, "id" | "order"> = {
      laneId: form.laneId,
      name: form.name.trim(),
      path: form.path.trim(),
      editor: form.editor,
      color: form.color,
      metadata,
    };

    if (initial) {
      updateCard(initial.id, payload);
    } else {
      addCard(payload);
    }

    onClose();
  };

  const togglePassword = (field: string) => {
    setPasswordsVisible((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const inputBase =
    "w-full rounded-md border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3 py-2";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-scrim)] p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="w-full max-w-lg rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-6"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-form-title"
      >
        <h2 id="card-form-title" className="mb-4 text-lg font-semibold">
          {initial ? "Edit project" : "Add project"}
        </h2>

        {errors.length > 0 && (
          <ul className="mb-4 space-y-1 rounded-md border border-[var(--color-error-border)] bg-[var(--color-error-bg)] p-3 text-sm text-[var(--color-error-text)]">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        )}

        <div className="space-y-4">
          <label className="block space-y-1">
            <span className="text-sm text-[var(--color-muted)]">Name</span>
            <input
              className={inputBase}
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              autoFocus
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm text-[var(--color-muted)]">Path</span>
            <input
              className={inputBase}
              placeholder="/Users/you/dev/project"
              onChange={(event) => setForm({ ...form, path: event.target.value })}
              value={form.path}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm text-[var(--color-muted)]">Lane</span>
            <select
              className={inputBase}
              value={form.laneId}
              onChange={(event) => setForm({ ...form, laneId: event.target.value })}
            >
              {sortedLanes.map((lane) => (
                <option key={lane.id} value={lane.id}>
                  {lane.title}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-sm text-[var(--color-muted)]">Editor</span>
            <select
              className={inputBase}
              value={form.editor}
              onChange={(event) =>
                setForm({ ...form, editor: event.target.value as EditorType })
              }
            >
              <option value="cursor">Cursor</option>
              <option value="vscode">VS Code</option>
              <option value="finder">Finder</option>
              <option value="terminal">Terminal</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-sm text-[var(--color-muted)]">Color</span>
            <input
              type="color"
              className="h-10 w-full rounded-md border border-[var(--color-border)] bg-[var(--color-input-bg)]"
              value={form.color}
              onChange={(event) => setForm({ ...form, color: event.target.value })}
            />
          </label>

          <div className="space-y-3">
            <h3 className="text-sm font-medium text-[var(--color-muted)]">Metadata</h3>

            <label className="block space-y-1">
              <span className="text-xs text-[var(--color-muted)]">Staging URL</span>
              <input
                className={inputBase}
                placeholder="https://staging.example.com"
                value={form.stagingUrl}
                onChange={(event) =>
                  setForm({ ...form, stagingUrl: event.target.value })
                }
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-[var(--color-muted)]">Production URL</span>
              <input
                className={inputBase}
                placeholder="https://app.example.com"
                value={form.productionUrl}
                onChange={(event) =>
                  setForm({ ...form, productionUrl: event.target.value })
                }
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-[var(--color-muted)]">Username</span>
              <input
                className={inputBase}
                placeholder="admin"
                value={form.username}
                onChange={(event) =>
                  setForm({ ...form, username: event.target.value })
                }
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-[var(--color-muted)]">Password</span>
              <div className="relative">
                <input
                  type={passwordsVisible["password"] ? "text" : "password"}
                  className={inputBase}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(event) =>
                    setForm({ ...form, password: event.target.value })
                  }
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
                  onClick={() => togglePassword("password")}
                  aria-label={
                    passwordsVisible["password"] ? "Hide password" : "Show password"
                  }
                  tabIndex={-1}
                >
                  {passwordsVisible["password"] ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </label>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            className="cursor-pointer rounded-md border border-[var(--color-border)] px-3 py-2 text-sm hover:bg-[var(--color-surface-hover)]"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="cursor-pointer rounded-md bg-[var(--color-primary)] px-3 py-2 text-sm font-medium text-[var(--color-on-primary)] hover:opacity-90"
            onClick={handleSubmit}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
