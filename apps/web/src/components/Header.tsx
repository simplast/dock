import { useState } from "react";
import { Settings, ScanLine, Plus, Command } from "lucide-react";
import { SettingsPanel } from "./SettingsPanel";
import { ScanModal } from "./ScanModal";
import { CommandPalette } from "./CommandPalette";
import { useUiActions } from "../context/UiActionsContext";
import { useKeyboardShortcut } from "../lib/useKeyboardShortcut";

export function Header() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { openAddCard } = useUiActions();

  useKeyboardShortcut({ key: "k", meta: true }, () => setPaletteOpen((v) => !v));
  useKeyboardShortcut({ key: "n", meta: true }, () => openAddCard());

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] glass">
        <div className="mx-auto flex h-[var(--header-h)] max-w-[var(--max-w)] items-center justify-between px-6">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] bg-gradient-to-br from-[var(--accent)] to-[var(--accent-active)] shadow-[var(--shadow-glow)]">
              <span className="text-xs font-bold text-white">D</span>
            </div>
            <h1 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              Dock
            </h1>
            <span className="hidden rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)] sm:inline">
              launch board
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="hidden h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)]/60 px-3 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-ring md:inline-flex"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
            >
              <Command className="h-3.5 w-3.5" />
              <span>Search</span>
              <kbd className="ml-1 rounded border border-[var(--border-default)] bg-[var(--bg-surface-2)] px-1 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              className="hidden h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-md)] px-3 text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-ring sm:inline-flex"
              onClick={() => setScanOpen(true)}
              aria-label="Scan projects"
            >
              <ScanLine className="h-4 w-4" />
              Scan
            </button>
            <button
              type="button"
              className="flex h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-md)] bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)] focus-ring"
              onClick={() => openAddCard()}
              aria-label="Add project"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New</span>
            </button>
            <div className="mx-1 h-5 w-px bg-[var(--border-subtle)]" />
            <button
              type="button"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-ring"
              onClick={() => setSettingsOpen(true)}
              aria-label="Settings"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <ScanModal open={scanOpen} onClose={() => setScanOpen(false)} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onAddProject={() => openAddCard()}
        onScan={() => setScanOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />
    </>
  );
}
