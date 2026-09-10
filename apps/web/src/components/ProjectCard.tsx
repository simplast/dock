import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Copy,
  Ellipsis,
  Eye,
  EyeOff,
  GripVertical,
  SquareTerminal,
  FolderOpen,
  Code2,
  Globe,
  KeyRound,
  Pencil,
  Trash2,
  Rocket,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { editorLabel, launchEditor } from "../lib/launch";
import { useBoard } from "../context/BoardContext";
import { useToast } from "../context/ToastContext";
import type { EditorType, ProjectCard as ProjectCardType } from "../types/board";
import { CardFormModal } from "./CardFormModal";

type ProjectCardProps = {
  card: ProjectCardType;
};

const editorIcon: Record<EditorType, typeof Code2> = {
  cursor: Code2,
  vscode: Code2,
  finder: FolderOpen,
  terminal: SquareTerminal,
};

export function ProjectCard({ card }: ProjectCardProps) {
  const { deleteCard } = useBoard();
  const { showInfo, showError } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [revealedPasswords, setRevealedPasswords] = useState<Set<string>>(new Set());
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; right: number }>({ top: 0, right: 0 });
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
  });

  const accentColor = card.color ?? "var(--accent)";
  const metadata = card.metadata;
  const MainIcon = editorIcon[card.editor];

  const togglePassword = (credentialId: string) => {
    setRevealedPasswords((current) => {
      const next = new Set(current);
      if (next.has(credentialId)) {
        next.delete(credentialId);
      } else {
        next.add(credentialId);
      }
      return next;
    });
  };

  const handleMenuToggle = useCallback(() => {
    setMenuOpen((open) => {
      if (!open && triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setMenuPos({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
      }
      return !open;
    });
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const handleLaunch = () => {
    launchEditor(card.path, card.editor);
    showInfo(`Opening in ${editorLabel(card.editor)}…`);
  };

  const handleLaunchTarget = (targetEditor: EditorType, label: string) => {
    launchEditor(card.path, targetEditor);
    showInfo(`Opening in ${label}…`);
  };

  const handleLaunchStaging = () => {
    if (!metadata?.stagingUrl) return;
    window.open(metadata.stagingUrl, "_blank");
    showInfo(`Opening staging URL…`);
  };

  const handleLaunchProduction = () => {
    if (!metadata?.productionUrl) return;
    window.open(metadata.productionUrl, "_blank");
    showInfo(`Opening production URL…`);
  };

  const handleDelete = () => {
    setMenuOpen(false);
    if (window.confirm(`Delete "${card.name}"?`)) {
      deleteCard(card.id);
    }
  };

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      showInfo(`Copied ${label}`);
    } catch {
      showError(`Failed to copy ${label}`);
    }
  };

  const credentials = metadata?.credentials ?? [];
  const otherEditors: EditorType[] = ["cursor", "vscode", "finder", "terminal"].filter(
    (e) => e !== card.editor
  ) as EditorType[];

  return (
    <>
      <article
        ref={setNodeRef}
        className={`card-surface group relative flex flex-col overflow-visible rounded-[var(--radius-md)] animate-card-enter ${
          isDragging ? "opacity-50" : ""
        }`}
        style={{ transform: CSS.Transform.toString(transform), transition }}
      >
        {/* Accent stripe */}
        <div
          className="absolute inset-y-0 left-0 w-[3px] rounded-l-[var(--radius-md)]"
          style={{ background: accentColor }}
        />

        <div className="flex flex-col pl-3.5">
          {/* Header: icon + title + menu */}
          <div className="flex items-center gap-2 px-2.5 pt-2.5 pb-1">
            <button
              type="button"
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--accent-hover)] focus-ring"
              onClick={handleLaunch}
              title={`Open in ${editorLabel(card.editor)}`}
              aria-label={`Open ${card.name} in ${editorLabel(card.editor)}`}
            >
              <MainIcon className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              className="min-w-0 flex-1 cursor-pointer truncate text-left text-sm font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--accent-hover)] focus-ring rounded-[var(--radius-sm)]"
              onClick={handleLaunch}
              title={card.path}
            >
              {card.name}
            </button>

            <div ref={menuRef} className="relative shrink-0">
              <button
                ref={triggerRef}
                type="button"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] opacity-0 transition-all hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-ring group-hover:opacity-100"
                aria-label={`Actions for ${card.name}`}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                onClick={handleMenuToggle}
              >
                <Ellipsis className="h-3.5 w-3.5" />
              </button>

              {menuOpen ? (
                <div
                  role="menu"
                  className="fixed z-50 min-w-[10rem] rounded-[var(--radius-md)] border border-[var(--border-default)] glass py-1 shadow-[var(--shadow-lg)] animate-scale-in"
                  style={{ top: menuPos.top, right: menuPos.right }}
                >
                  <button
                    type="button"
                    role="menuitem"
                    className="flex w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                    onClick={() => {
                      setMenuOpen(false);
                      setEditOpen(true);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="flex w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                    onClick={() => {
                      setMenuOpen(false);
                      handleLaunch();
                    }}
                  >
                    <Rocket className="h-3.5 w-3.5" />
                    Open {editorLabel(card.editor)}
                  </button>
                  <div className="my-1 h-px bg-[var(--border-subtle)]" />
                  <button
                    type="button"
                    role="menuitem"
                    className="flex w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left text-xs text-[var(--danger)] transition-colors hover:bg-[var(--danger-soft)]"
                    onClick={handleDelete}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {/* Path line */}
          <div className="px-2.5 pb-1">
            <p
              className="truncate font-mono text-[11px] text-[var(--text-muted)]"
              title={card.path}
            >
              {card.path}
            </p>
          </div>

          {/* Metadata — always visible */}
          <div className="flex flex-col gap-1 px-2.5 pb-1">
            {metadata?.stagingUrl ? (
              <MetaRow label="Staging">
                <a
                  href={metadata.stagingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 flex-1 truncate text-[var(--success)] hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  {metadata.stagingUrl}
                </a>
                <IconButton
                  label="Copy staging URL"
                  onClick={() => handleCopy("staging URL", metadata.stagingUrl!)}
                >
                  <Copy className="h-3 w-3" />
                </IconButton>
              </MetaRow>
            ) : null}

            {metadata?.productionUrl ? (
              <MetaRow label="Production">
                <a
                  href={metadata.productionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 flex-1 truncate text-[var(--accent-hover)] hover:underline"
                  onClick={(e) => e.stopPropagation()}
                >
                  {metadata.productionUrl}
                </a>
                <IconButton
                  label="Copy production URL"
                  onClick={() => handleCopy("production URL", metadata.productionUrl!)}
                >
                  <Copy className="h-3 w-3" />
                </IconButton>
              </MetaRow>
            ) : null}

            {credentials.map((credential) => {
              const revealed = revealedPasswords.has(credential.id);
              return (
                <MetaRow
                  key={credential.id}
                  label={
                    <span className="inline-flex min-w-0 items-center gap-1">
                      <KeyRound className="h-3 w-3 shrink-0" />
                      <span className="truncate">{credential.env}</span>
                    </span>
                  }
                >
                  <span className="shrink-0 font-mono text-[var(--text-secondary)]">
                    {credential.username || "—"}
                  </span>
                  <span className="shrink-0 font-mono text-[var(--text-secondary)]">
                    {revealed ? credential.password || "—" : "•".repeat(credential.password.length)}
                  </span>
                  <IconButton
                    label={revealed ? "Hide password" : "Show password"}
                    onClick={() => togglePassword(credential.id)}
                  >
                    {revealed ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  </IconButton>
                  <IconButton
                    label={`Copy ${credential.env} username`}
                    onClick={() => handleCopy(`${credential.env} username`, credential.username)}
                  >
                    <Copy className="h-3 w-3" />
                  </IconButton>
                  <IconButton
                    label={`Copy ${credential.env} password`}
                    onClick={() => handleCopy(`${credential.env} password`, credential.password)}
                  >
                    <Copy className="h-3 w-3" />
                  </IconButton>
                </MetaRow>
              );
            })}
          </div>

          {/* Actions footer */}
          <div className="mt-auto flex items-center gap-0.5 px-2.5 pb-2 pt-1">
            {otherEditors.map((editor) => {
              const Icon = editorIcon[editor];
              return (
                <button
                  key={editor}
                  type="button"
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--accent-hover)] focus-ring"
                  title={`Open in ${editorLabel(editor)}`}
                  aria-label={`Open in ${editorLabel(editor)}`}
                  onClick={() => handleLaunchTarget(editor, editorLabel(editor))}
                >
                  <Icon className="h-3 w-3" />
                </button>
              );
            })}
            {metadata?.stagingUrl && (
              <button
                type="button"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--success)] focus-ring"
                title="Open staging URL"
                aria-label="Open staging URL"
                onClick={handleLaunchStaging}
              >
                <Globe className="h-3 w-3" />
              </button>
            )}
            {metadata?.productionUrl && (
              <button
                type="button"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--accent-hover)] focus-ring"
                title="Open production URL"
                aria-label="Open production URL"
                onClick={handleLaunchProduction}
              >
                <Globe className="h-3 w-3" />
              </button>
            )}

            <span className="flex-1" />

            <button
              type="button"
              className="flex h-6 w-6 cursor-grab items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-ring active:cursor-grabbing"
              aria-label={`Drag ${card.name}`}
              {...attributes}
              {...listeners}
            >
              <GripVertical className="h-3 w-3" />
            </button>
          </div>
        </div>
      </article>

      <CardFormModal open={editOpen} onClose={() => setEditOpen(false)} initial={card} />
    </>
  );
}

function MetaRow({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-1.5 text-[11px]">
      <span className="flex w-[5.5rem] shrink-0 items-center truncate text-[var(--text-muted)]">
        {label}
      </span>
      {children}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-ring"
      title={label}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {children}
    </button>
  );
}
