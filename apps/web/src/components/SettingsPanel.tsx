import { useEffect, useState } from "react";
import { Download, Upload, X, Settings2, Palette, Database, HardDrive, CloudOff } from "lucide-react";
import { exportBoard, parseBoardImport, type BoardSource } from "../lib/storage";
import { useBoard } from "../context/BoardContext";
import { useSettings } from "../context/SettingsContext";
import type { EditorType } from "../types/board";
import { useToast } from "../context/ToastContext";
import { Field, Select, Textarea } from "./ui/Field";
import { Button } from "./ui/Button";

type SettingsPanelProps = {
  open: boolean;
  onClose: () => void;
};

const SOURCE_LABEL: Record<BoardSource, string> = {
  file: "Saved to data/board.json",
  local: "Saved in browser storage",
  default: "No saved board yet",
};

export function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const { board, replaceBoard, source } = useBoard();
  const { settings, setDefaultEditor } = useSettings();
  const { showError, showInfo } = useToast();
  const [importText, setImportText] = useState("");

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
      className="fixed inset-0 z-50 flex justify-end animate-fade-in"
      onClick={onClose}
      role="presentation"
    >
      <div className="absolute inset-0 bg-[var(--bg-overlay)] backdrop-blur-sm" />
      <aside
        className="relative h-full w-full max-w-md animate-slide-in-right border-l border-[var(--border-default)] glass shadow-[var(--shadow-xl)]"
        onClick={(event) => event.stopPropagation()}
        aria-label="Settings"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-soft)] text-[var(--accent-hover)]">
              <Settings2 className="h-4 w-4" />
            </div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Settings</h2>
          </div>
          <button
            type="button"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-ring"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="h-[calc(100%-65px)] overflow-y-auto px-6 py-5">
          {/* Default editor */}
          <section className="mb-7 space-y-3">
            <div className="flex items-center gap-2">
              <Palette className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Default editor
              </h3>
            </div>
            <Field label="Launch target" hint="used for new cards">
              <Select
                value={settings.defaultEditor}
                onChange={(event) => setDefaultEditor(event.target.value as EditorType)}
              >
                <option value="cursor">Cursor</option>
                <option value="vscode">VS Code</option>
                <option value="finder">Finder</option>
                <option value="terminal">Terminal</option>
              </Select>
            </Field>
          </section>

          {/* Storage backend */}
          <section className="mb-7 space-y-3">
            <div className="flex items-center gap-2">
              {source === "file" ? (
                <HardDrive className="h-3.5 w-3.5 text-[var(--success)]" />
              ) : (
                <CloudOff className="h-3.5 w-3.5 text-[var(--warning)]" />
              )}
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Storage
              </h3>
            </div>
            <div
              className={`rounded-[var(--radius-md)] border p-3 ${
                source === "file"
                  ? "border-[var(--success)]/30 bg-[var(--success-soft)]"
                  : "border-[var(--warning)]/30 bg-[var(--warning-soft)]"
              }`}
            >
              <p
                className={`text-sm font-medium ${
                  source === "file" ? "text-[var(--success)]" : "text-[var(--warning)]"
                }`}
              >
                {SOURCE_LABEL[source]}
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {source === "file"
                  ? "Durable: lives in the repo, versioned with git, backed up on every change."
                  : "Run `npm run serve` to persist into data/board.json instead — browser storage is cleared with site data."}
              </p>
            </div>
          </section>

          {/* Data management */}
          <section className="mb-7 space-y-3">
            <div className="flex items-center gap-2">
              <Database className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Data
              </h3>
            </div>

            <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-4">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">Export board</p>
                  <p className="text-xs text-[var(--text-muted)]">Download a JSON backup</p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    exportBoard(board);
                    showInfo("Board exported");
                  }}
                >
                  <Download className="h-3.5 w-3.5" />
                  Export
                </Button>
              </div>

              <div className="h-px bg-[var(--border-subtle)]" />

              <div className="mt-3 space-y-2">
                <p className="text-sm font-medium text-[var(--text-primary)]">Import board</p>
                <Textarea
                  className="h-24 text-xs"
                  placeholder="Paste board JSON here"
                  value={importText}
                  onChange={(event) => setImportText(event.target.value)}
                />
                <label className="block">
                  <span className="sr-only">Import board file</span>
                  <input
                    type="file"
                    accept="application/json,.json"
                    className="block w-full cursor-pointer text-xs text-[var(--text-muted)] file:mr-3 file:cursor-pointer file:rounded-[var(--radius-sm)] file:border-0 file:bg-[var(--bg-hover)] file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[var(--text-secondary)] hover:file:bg-[var(--bg-raised)]"
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      setImportText(await file.text());
                    }}
                  />
                </label>
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    if (!window.confirm("Replace current board with imported data?")) return;
                    try {
                      replaceBoard(parseBoardImport(importText));
                      setImportText("");
                      showInfo("Board imported");
                      onClose();
                    } catch (error) {
                      showError(error instanceof Error ? error.message : "Import failed");
                    }
                  }}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Import and replace
                </Button>
              </div>
            </div>
          </section>

          {/* Stats */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Board stats
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3">
                <p className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                  {board.cards.length}
                </p>
                <p className="text-xs text-[var(--text-muted)]">projects</p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3">
                <p className="text-2xl font-semibold tabular-nums text-[var(--text-primary)]">
                  {board.cards.reduce(
                    (total, card) => total + (card.metadata?.credentials?.length ?? 0),
                    0
                  )}
                </p>
                <p className="text-xs text-[var(--text-muted)]">credentials</p>
              </div>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
