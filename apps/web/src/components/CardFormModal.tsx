import { useEffect, useState } from "react";
import { useBoard } from "../context/BoardContext";
import { useDefaultEditorFallback } from "../context/SettingsContext";
import {
  isAbsolutePath,
  type EditorType,
  type ProjectCard,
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
};

const emptyForm = (laneId: string, defaultEditor: EditorType): FormState => ({
  name: "",
  path: "",
  laneId,
  editor: defaultEditor,
  color: "#3b82f6",
});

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
      });
    } else {
      setForm(emptyForm(defaultLaneId ?? sortedLanes[0]?.id ?? "", defaultEditor));
    }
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

    const payload = {
      laneId: form.laneId,
      name: form.name.trim(),
      path: form.path.trim(),
      editor: form.editor,
      color: form.color,
    };

    if (initial) {
      updateCard(initial.id, payload);
    } else {
      addCard(payload);
    }

    onClose();
  };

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
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3 py-2"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              autoFocus
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm text-[var(--color-muted)]">Path</span>
            <input
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3 py-2"
              value={form.path}
              placeholder="/Users/you/dev/project"
              onChange={(event) => setForm({ ...form, path: event.target.value })}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm text-[var(--color-muted)]">Lane</span>
            <select
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3 py-2"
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
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3 py-2"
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
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            className="rounded-md border border-[var(--color-border)] px-3 py-2 text-sm hover:bg-[var(--color-surface-hover)]"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="rounded-md bg-[var(--color-primary)] px-3 py-2 text-sm font-medium text-[var(--color-on-primary)] hover:opacity-90"
            onClick={handleSubmit}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
