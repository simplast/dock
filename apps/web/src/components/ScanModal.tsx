import { useEffect, useState } from "react";
import { FolderSearch, Loader2, CheckCircle2, FileCode2 } from "lucide-react";
import { useBoard } from "../context/BoardContext";
import { useDefaultEditorFallback } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import type { ProjectCard } from "../types/board";
import { scanDirectoryForRepos, deduplicateScanResults, pickDirectory } from "../lib/scan";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";

const DEFAULT_MAX_DEPTH = 2;

type ScanModalProps = {
  open: boolean;
  onClose: () => void;
};

export function ScanModal({ open, onClose }: ScanModalProps) {
  const { board, addCard } = useBoard();
  const defaultEditor = useDefaultEditorFallback();
  const { showError, showInfo } = useToast();

  const [results, setResults] = useState<Array<{ path: string; name: string }>>([]);
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (!open) return;
    setResults([]);
    setSelectedPaths(new Set());
  }, [open]);

  if (!open) return null;

  const handleScan = async () => {
    const dirHandle = await pickDirectory();
    if (!dirHandle) return;

    setScanning(true);
    try {
      const rawResults = await scanDirectoryForRepos(dirHandle, {
        maxDepth: DEFAULT_MAX_DEPTH,
      });

      const existingPaths = new Set(board.cards.map((c) => c.path));
      const filteredResults = deduplicateScanResults(rawResults, existingPaths);

      setResults(filteredResults.map((r) => ({ path: r.path, name: r.name })));
      setSelectedPaths(new Set(filteredResults.map((r) => r.path)));
      showInfo(
        `Found ${filteredResults.length} projects (${rawResults.length - filteredResults.length} already exist)`
      );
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

  const selectAll = () => setSelectedPaths(new Set(results.map((r) => r.path)));
  const deselectAll = () => setSelectedPaths(new Set());

  const handleCreateCards = () => {
    if (selectedPaths.size === 0) {
      showError("Select at least one project");
      return;
    }

    const cardsToCreate: Omit<ProjectCard, "id" | "order">[] = [];
    for (const path of selectedPaths) {
      const result = results.find((r) => r.path === path);
      if (!result) continue;
      cardsToCreate.push({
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
    <Modal
      open={open}
      onClose={onClose}
      title="Scan projects"
      description="Discover git repositories in a directory and add them as cards."
      size="md"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleCreateCards}
            disabled={selectedPaths.size === 0}
          >
            {selectedPaths.size > 0 ? `Add ${selectedPaths.size} projects` : "Add projects"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Button
          variant="secondary"
          size="md"
          className="w-full"
          onClick={handleScan}
          disabled={scanning}
        >
          {scanning ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Scanning…
            </>
          ) : (
            <>
              <FolderSearch className="h-4 w-4" />
              Browse directory
            </>
          )}
        </Button>

        {results.length > 0 && (
          <div className="space-y-2 animate-slide-up">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--text-muted)]">
                <span className="font-medium text-[var(--accent-hover)]">{selectedPaths.size}</span>
                {" / "}
                {results.length} selected
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="cursor-pointer text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                  onClick={selectAll}
                >
                  Select all
                </button>
                <span className="text-[var(--border-strong)]">·</span>
                <button
                  type="button"
                  className="cursor-pointer text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                  onClick={deselectAll}
                >
                  Deselect all
                </button>
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto rounded-[var(--radius-md)] border border-[var(--border-subtle)]">
              {results.map((result) => {
                const selected = selectedPaths.has(result.path);
                return (
                  <label
                    key={result.path}
                    className={`flex cursor-pointer items-center gap-3 px-3 py-2 transition-colors hover:bg-[var(--bg-hover)] ${
                      selected ? "bg-[var(--accent-soft)]" : ""
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        selected
                          ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                          : "border-[var(--border-strong)]"
                      }`}
                    >
                      {selected ? <CheckCircle2 className="h-3 w-3" /> : null}
                    </span>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleSelect(result.path)}
                      className="sr-only"
                    />
                    <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                    <span className="min-w-0 flex-1 truncate text-sm text-[var(--text-primary)]">
                      {result.name}
                    </span>
                    <span className="max-w-[10rem] shrink-0 truncate font-mono text-[10px] text-[var(--text-muted)]">
                      {result.path}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
