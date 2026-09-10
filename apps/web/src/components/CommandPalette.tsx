import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  CornerDownLeft,
  Plus,
  ScanLine,
  Settings,
  FolderOpen,
  Code2,
  SquareTerminal,
  type LucideIcon,
} from "lucide-react";
import { useBoard } from "../context/BoardContext";
import { editorLabel, launchEditor } from "../lib/launch";
import { useToast } from "../context/ToastContext";
import type { EditorType } from "../types/board";

type Command = {
  id: string;
  label: string;
  hint?: string;
  icon: LucideIcon;
  group: "Actions" | "Projects";
  run: () => void;
  keywords?: string;
};

type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
  onAddProject: () => void;
  onScan: () => void;
  onOpenSettings: () => void;
};

const editorIcon: Record<EditorType, LucideIcon> = {
  cursor: Code2,
  vscode: Code2,
  finder: FolderOpen,
  terminal: SquareTerminal,
};

export function CommandPalette({
  open,
  onClose,
  onAddProject,
  onScan,
  onOpenSettings,
}: CommandPaletteProps) {
  const { board } = useBoard();
  const { showInfo } = useToast();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    // Focus input on next tick
    const timer = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, [open]);

  const commands = useMemo<Command[]>(() => {
    const actions: Command[] = [
      {
        id: "add-project",
        label: "Add project",
        hint: "Create a new card",
        icon: Plus,
        group: "Actions",
        run: () => {
          onClose();
          onAddProject();
        },
        keywords: "new create card",
      },
      {
        id: "scan",
        label: "Scan directory",
        hint: "Discover repositories",
        icon: ScanLine,
        group: "Actions",
        run: () => {
          onClose();
          onScan();
        },
        keywords: "find repos git",
      },
      {
        id: "settings",
        label: "Open settings",
        hint: "Configure & export",
        icon: Settings,
        group: "Actions",
        run: () => {
          onClose();
          onOpenSettings();
        },
        keywords: "preferences config export import",
      },
    ];

    const projects: Command[] = board.cards
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((card) => ({
        id: `launch-${card.id}`,
        label: card.name,
        hint: `Open in ${editorLabel(card.editor)}`,
        icon: editorIcon[card.editor],
        group: "Projects" as const,
        run: () => {
          launchEditor(card.path, card.editor);
          showInfo(`Opening ${card.name} in ${editorLabel(card.editor)}…`);
          onClose();
        },
        keywords: card.path,
      }));

    return [...actions, ...projects];
  }, [board.cards, onClose, onAddProject, onScan, onOpenSettings, showInfo]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((cmd) => {
      const haystack = `${cmd.label} ${cmd.hint ?? ""} ${cmd.keywords ?? ""} ${cmd.group}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [commands, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        const cmd = filtered[activeIndex];
        if (cmd) cmd.run();
        return;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered, activeIndex, onClose]);

  // Scroll active item into view
  useEffect(() => {
    if (!open || !listRef.current) return;
    const active = listRef.current.querySelector<HTMLElement>(`[data-idx="${activeIndex}"]`);
    active?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  if (!open) return null;

  // Group filtered results preserving order
  const groups: { name: string; items: { cmd: Command; index: number }[] }[] = [];
  filtered.forEach((cmd, index) => {
    let group = groups.find((g) => g.name === cmd.group);
    if (!group) {
      group = { name: cmd.group, items: [] };
      groups.push(group);
    }
    group.items.push({ cmd, index });
  });

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center p-4 pt-[12vh] animate-fade-in"
      onClick={onClose}
      role="presentation"
    >
      <div className="absolute inset-0 bg-[var(--bg-overlay)] backdrop-blur-sm" />
      <div
        className="relative w-full max-w-xl overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-default)] glass shadow-[var(--shadow-xl)] animate-scale-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
      >
        {/* Search input */}
        <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects or run a command…"
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            aria-label="Search commands"
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="hidden shrink-0 rounded border border-[var(--border-default)] bg-[var(--bg-surface-2)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)] sm:inline">
            esc
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[50vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-[var(--text-muted)]">No results for "{query}"</p>
            </div>
          ) : (
            groups.map((group) => (
              <div key={group.name} className="mb-1">
                <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {group.name}
                </p>
                {group.items.map(({ cmd, index }) => {
                  const Icon = cmd.icon;
                  const active = index === activeIndex;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      data-idx={index}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-[var(--radius-md)] px-3 py-2 text-left transition-colors ${
                        active
                          ? "bg-[var(--accent-soft)] text-[var(--text-primary)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                      }`}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => cmd.run()}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? "text-[var(--accent-hover)]" : "text-[var(--text-muted)]"
                        }`}
                      />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        {cmd.label}
                      </span>
                      {cmd.hint ? (
                        <span className="shrink-0 text-xs text-[var(--text-muted)]">
                          {cmd.hint}
                        </span>
                      ) : null}
                      {active ? (
                        <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-[var(--accent-hover)]" />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2 text-[10px] text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-[var(--border-default)] bg-[var(--bg-surface-2)] px-1 py-0.5 font-mono">
                ↑↓
              </kbd>
              navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-[var(--border-default)] bg-[var(--bg-surface-2)] px-1 py-0.5 font-mono">
                ↵
              </kbd>
              select
            </span>
          </div>
          <span className="font-mono">{filtered.length} results</span>
        </div>
      </div>
    </div>
  );
}
