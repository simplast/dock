import { useEffect, useState } from "react";
import { exportBoard, parseBoardImport } from "../lib/storage";
import { useBoard } from "../context/BoardContext";
import { useSettings } from "../context/SettingsContext";
import type { EditorType } from "../types/board";
import { useToast } from "../context/ToastContext";

type SettingsPanelProps = {
  open: boolean;
  onClose: () => void;
};

export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const { board, replaceBoard } = useBoard();
  const { settings, setDefaultEditor } = useSettings();
  const { showError } = useToast();
  const [importText, setImportText] = useState("");
  const [scanDefaultDir, setScanDefaultDir] = useState("");
  const [scanMaxDepth, setScanMaxDepth] = useState(2);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-[var(--color-scrim)]"
      onClick={onClose}
      role="presentation"
    >
      <aside
        className="h-full w-full max-w-md border-l border-[var(--color-border)] bg-[var(--color-surface-raised)] p-6"
        onClick={(event) => event.stopPropagation()}
        aria-label="Settings"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold">SYS_CONFIG</h2>
          <button
            type="button"
            className="cursor-pointer rounded px-2 py-1 text-sm text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)]"
            onClick={onClose}
          >
            DISCONNECT
          </button>
        </div>

        <section className="mb-8 space-y-3">
          <h3 className="text-sm font-medium text-[var(--color-muted)]">Default editor</h3>
          <select
            className="w-full border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3 py-2"
            value={settings.defaultEditor}
            onChange={(event) => setDefaultEditor(event.target.value as EditorType)}
          >
            <option value="cursor">Cursor</option>
            <option value="vscode">VS Code</option>
            <option value="finder">Finder</option>
            <option value="terminal">Terminal</option>
          </select>
        </section>

        <section className="mb-8 space-y-3">
          <h3 className="text-sm font-medium text-[var(--color-muted)]">Scan settings</h3>
          <label className="block">
            <span className="text-xs text-[var(--color-muted)]">Default directory</span>
            <input
              className="w-full border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3 py-2 text-sm"
              placeholder="/Users/you/projects"
              value={scanDefaultDir}
              onChange={(e) => setScanDefaultDir(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="text-xs text-[var(--color-muted)]">Max depth</span>
            <input
              type="number"
              min={1}
              max={10}
              className="w-full border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3 py-2 text-sm"
              value={scanMaxDepth}
              onChange={(e) => setScanMaxDepth(Number(e.target.value))}
            />
          </label>
          <button
            type="button"
            className="cursor-pointer rounded bg-[var(--color-primary)] px-3 py-2 text-sm font-medium text-[var(--color-on-primary)] hover:opacity-90"
            onClick={() => {
              // Settings persistence handled via SettingsContext in a full implementation
              onClose();
            }}
          >
            Save scan settings
          </button>
        </section>

        <section className="mb-8 space-y-3">
          <h3 className="text-sm font-medium text-[var(--color-muted)]">Export board</h3>
          <button
            type="button"
            className="cursor-pointer rounded bg-[var(--color-primary)] px-3 py-2 text-sm font-medium text-[var(--color-on-primary)] hover:opacity-90"
            onClick={() => exportBoard(board)}
          >
            Download JSON
          </button>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-medium text-[var(--color-muted)]">Import board</h3>
          <textarea
            className="h-32 w-full border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3 py-2 text-sm"
            placeholder="Paste board JSON here"
            value={importText}
            onChange={(event) => setImportText(event.target.value)}
          />
          <label className="block">
            <span className="sr-only">Import board file</span>
            <input
              type="file"
              accept="application/json,.json"
              className="block w-full text-sm text-[var(--color-muted)]"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setImportText(await file.text());
              }}
            />
          </label>
          <button
            type="button"
            className="cursor-pointer rounded border border-[var(--color-border)] px-3 py-2 text-sm hover:bg-[var(--color-surface-hover)]"
            onClick={() => {
              if (!window.confirm("Replace current board with imported data?")) return;
              try {
                replaceBoard(parseBoardImport(importText));
                setImportText("");
                onClose();
              } catch (error) {
                showError(error instanceof Error ? error.message : "Import failed");
              }
            }}
          >
            Import and replace
          </button>
        </section>
      </aside>
    </div>
  );
}
