import { useEffect, useState } from "react";
import { useBoard } from "../context/BoardContext";
import { useDefaultEditorFallback } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import type { ProjectCard } from "../types/board";
import { scanDirectoryForRepos, deduplicateScanResults, pickDirectory } from "../lib/scan";

const DEFAULT_MAX_DEPTH = 2;

type ScanModalProps = {
  open: boolean;
  onClose: () => void;
  defaultLaneId?: string;
};

export function ScanModal({ open, onClose, defaultLaneId }: ScanModalProps) {
  const { sortedLanes, board, addCard } = useBoard();
  const defaultEditor = useDefaultEditorFallback();
  const { showError, showInfo } = useToast();

  const [selectedLaneId, setSelectedLaneId] = useState(defaultLaneId ?? sortedLanes[0]?.id ?? "");
  const [results, setResults] = useState<Array<{ path: string; name: string }>>([]);
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (!open) return;
    const laneId = defaultLaneId ?? sortedLanes[0]?.id ?? "";
    setSelectedLaneId(laneId);
    setResults([]);
    setSelectedPaths(new Set());
  }, [open, defaultLaneId, sortedLanes]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleScan = async () => {
    const dirHandle = await pickDirectory();
    if (!dirHandle) return;

    setScanning(true);
    try {
      const rawResults = await scanDirectoryForRepos(dirHandle, {
        maxDepth: DEFAULT_MAX_DEPTH,
      });

      // Deduplicate against existing card paths
      const existingPaths = new Set(board.cards.map((c) => c.path));
      const filteredResults = deduplicateScanResults(rawResults, existingPaths);

      setResults(filteredResults.map((r) => ({ path: r.path, name: r.name })));
      setSelectedPaths(new Set(filteredResults.map((r) => r.path)));
      showInfo(`Found ${filteredResults.length} projects (${rawResults.length - filteredResults.length} already exists)`);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Scan failed");
    } finally {
      setScanning(false);
    }
  };

  const toggleSelect = (path: string) => {
    setSelectedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  const selectAll = () => {
    setSelectedPaths(new Set(results.map((r) => r.path)));
  };

  const deselectAll = () => {
    setSelectedPaths(new Set());
  };

  const handleCreateCards = () => {
    if (selectedPaths.size === 0) {
      showError("Select at least one project");
      return;
    }

    if (!selectedLaneId) {
      showError("Please select a lane");
      return;
    }

    const cardsToCreate: Omit<ProjectCard, "id" | "order">[] = [];
    for (const path of selectedPaths) {
      const result = results.find((r) => r.path === path);
      if (!result) continue;

      cardsToCreate.push({
        laneId: selectedLaneId,
        name: result.name,
        path: result.path,
        editor: defaultEditor,
        metadata: undefined,
      });
    }

    cardsToCreate.forEach((card) => addCard(card));
    showInfo(`Created ${cardsToCreate.length} project cards`);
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
        aria-labelledby="scan-modal-title"
      >
        <h2 id="scan-modal-title" className="mb-4 text-lg font-semibold">
          Scan Projects
        </h2>

        <div className="space-y-4">
          <label className="block space-y-1">
            <span className="text-sm text-[var(--color-muted)]">Lane</span>
            <select
              className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3 py-2"
              value={selectedLaneId}
              onChange={(event) => setSelectedLaneId(event.target.value)}
            >
              {sortedLanes.map((lane) => (
                <option key={lane.id} value={lane.id}>
                  {lane.title}
                </option>
              ))}
            </select>
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              className="flex-1 cursor-pointer rounded-md border border-[var(--color-border)] bg-[var(--color-input-bg)] px-3 py-2 text-sm hover:bg-[var(--color-surface-hover)]"
              onClick={handleScan}
              disabled={scanning}
            >
              {scanning ? "Scanning…" : "Browse Directory"}
            </button>
          </div>

          {results.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--color-muted)]">
                  {selectedPaths.size} of {results.length} selected
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="cursor-pointer text-xs text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
                    onClick={selectAll}
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    className="cursor-pointer text-xs text-[var(--color-muted)] hover:text-[var(--color-foreground)]"
                    onClick={deselectAll}
                  >
                    Deselect all
                  </button>
                </div>
              </div>

              <div className="max-h-48 overflow-y-auto rounded-md border border-[var(--color-border)]">
                {results.map((result) => (
                  <label
                    key={result.path}
                    className={`flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm hover:bg-[var(--color-surface-hover)] ${
                      selectedPaths.has(result.path)
                        ? "bg-[var(--color-surface-hover)]"
                        : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedPaths.has(result.path)}
                      onChange={() => toggleSelect(result.path)}
                      className="rounded border-[var(--color-border)]"
                    />
                    <span className="truncate">{result.name}</span>
                    <span className="ml-auto text-xs text-[var(--color-muted)] truncate max-w-[10rem]">
                      {result.path}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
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
            onClick={handleCreateCards}
            disabled={selectedPaths.size === 0}
          >
            Create {selectedPaths.size > 0 ? `${selectedPaths.size} cards` : "cards"}
          </button>
        </div>
      </div>
    </div>
  );
}
