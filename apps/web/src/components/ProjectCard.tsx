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
  Code,
  Globe,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { editorLabel, launchEditor } from "../lib/launch";
import { useBoard } from "../context/BoardContext";
import { useToast } from "../context/ToastContext";
import type { ProjectCard as ProjectCardType } from "../types/board";
import { CardFormModal } from "./CardFormModal";

type ProjectCardProps = {
  card: ProjectCardType;
};

export function ProjectCard({ card }: ProjectCardProps) {
  const { deleteCard } = useBoard();
  const { showInfo, showError } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; right: number }>({ top: 0, right: 0 });
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: card.id, data: { type: "card", laneId: card.laneId } });

  const accentColor = card.color ?? "var(--color-primary)";
  const metadata = card.metadata;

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

  const handleLaunchTarget = (targetEditor: ProjectCardType["editor"], label: string) => {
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

  const metaFields = [
    { label: "stagingUrl", display: "Staging", value: metadata?.stagingUrl ?? "", type: "url" as const, icon: Globe },
    { label: "productionUrl", display: "Production", value: metadata?.productionUrl ?? "", type: "url" as const, icon: Globe },
    { label: "username", display: "Username", value: metadata?.username ?? "", type: "text" as const, icon: null },
    { label: "password", display: "Password", value: metadata?.password ?? "", type: "password" as const, icon: null },
  ].filter((f) => f.value);

  const maskedPassword = (metadata?.password ?? "").replace(/./g, "•");

  return (
    <>
      <article
        ref={setNodeRef}
        className={`group relative overflow-visible rounded-lg border-l-[3px] transition-[background-color] duration-[var(--transition-ui)] hover:bg-[var(--color-surface-hover)] focus-within:bg-[var(--color-surface-hover)] ${
          isDragging ? "opacity-60" : ""
        }`}
        style={{ transform: CSS.Transform.toString(transform), transition, borderLeftColor: accentColor }}
      >
        {/* Header: title + menu */}
        <div className="flex items-center gap-1 px-3 pt-2.5 pb-1">
          <button
            type="button"
            className="min-w-0 flex-1 cursor-pointer truncate text-left text-sm font-medium text-[var(--color-foreground)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
            onClick={handleLaunch}
            title={card.path}
            aria-label={`Open ${card.name} in ${editorLabel(card.editor)}`}
          >
            {card.name}
          </button>

          <div ref={menuRef} className="relative shrink-0">
            <button
              ref={triggerRef}
              type="button"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
              aria-label={`Actions for ${card.name}`}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={handleMenuToggle}
            >
              <Ellipsis className="h-4 w-4" />
            </button>

            {menuOpen ? (
              <div
                role="menu"
                className="fixed z-50 min-w-[7rem] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-raised)] py-1 shadow-xl"
                style={{ top: menuPos.top, right: menuPos.right }}
              >
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:bg-[var(--color-surface-hover)]"
                  onClick={() => {
                    setMenuOpen(false);
                    setEditOpen(true);
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm text-[var(--color-destructive)] hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:bg-[var(--color-surface-hover)]"
                  onClick={handleDelete}
                >
                  Delete
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* Metadata — visible on hover */}
        {metaFields.length > 0 && (
          <div className="pointer-events-none flex flex-col gap-1 px-3 pb-1 opacity-0 transition-opacity duration-[var(--transition-ui)] group-hover:pointer-events-auto group-hover:opacity-100">
            {metaFields.map((field) => (
              <div key={field.label} className="flex items-center gap-1.5 text-xs">
                <span className="shrink-0 text-[var(--color-muted)]">{field.display}</span>
                {field.type === "password" && showPassword ? (
                  <>
                    <span className="min-w-0 flex-1 truncate font-mono">{field.value}</span>
                    <button
                      type="button"
                      className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-[var(--color-muted)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowPassword(false);
                      }}
                      title="Hide password"
                      aria-label="Hide password"
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : field.type === "password" ? (
                  <>
                    <span className="min-w-0 flex-1 truncate font-mono">{maskedPassword}</span>
                    <button
                      type="button"
                      className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-[var(--color-muted)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowPassword(true);
                      }}
                      title="Show password"
                      aria-label="Show password"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : field.type === "url" ? (
                  <a
                    href={field.value}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-0 flex-1 truncate text-[var(--color-primary)] hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {field.value}
                  </a>
                ) : (
                  <span className="min-w-0 flex-1 truncate">{field.value}</span>
                )}
                <button
                  type="button"
                  className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-[var(--color-muted)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
                  title={`Copy ${field.display}`}
                  aria-label={`Copy ${field.display}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopy(field.display, field.value);
                  }}
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Actions footer */}
        <div className="tile-actions pointer-events-none flex items-center gap-1 px-3 pb-2 pt-1 opacity-0 transition-opacity duration-[var(--transition-ui)] group-hover:pointer-events-auto group-hover:opacity-100">
          {card.editor !== "cursor" && (
            <button
              type="button"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
              title="Open in Cursor"
              aria-label="Open in Cursor"
              onClick={() => handleLaunchTarget("cursor", editorLabel("cursor"))}
            >
              <Code className="h-3.5 w-3.5" />
            </button>
          )}
          {card.editor !== "vscode" && (
            <button
              type="button"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
              title="Open in VS Code"
              aria-label="Open in VS Code"
              onClick={() => handleLaunchTarget("vscode", editorLabel("vscode"))}
            >
              <Code className="h-3.5 w-3.5" />
            </button>
          )}
          {card.editor !== "finder" && (
            <button
              type="button"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
              title="Open in Finder"
              aria-label="Open in Finder"
              onClick={() => handleLaunchTarget("finder", editorLabel("finder"))}
            >
              <FolderOpen className="h-3.5 w-3.5" />
            </button>
          )}
          {card.editor !== "terminal" && (
            <button
              type="button"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
              title="Open in Terminal"
              aria-label="Open in Terminal"
              onClick={() => handleLaunchTarget("terminal", editorLabel("terminal"))}
            >
              <SquareTerminal className="h-3.5 w-3.5" />
            </button>
          )}
          {metadata?.stagingUrl && (
            <button
              type="button"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
              title="Open staging URL"
              aria-label="Open staging URL"
              onClick={handleLaunchStaging}
            >
              <Globe className="h-3.5 w-3.5" />
            </button>
          )}
          {metadata?.productionUrl && (
            <button
              type="button"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
              title="Open production URL"
              aria-label="Open production URL"
              onClick={handleLaunchProduction}
            >
              <Globe className="h-3.5 w-3.5" />
            </button>
          )}

          <span className="flex-1" />

          <button
            type="button"
            className="flex h-7 w-7 cursor-grab items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] active:cursor-grabbing"
            aria-label={`Drag ${card.name}`}
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>
        </div>
      </article>

      <CardFormModal open={editOpen} onClose={() => setEditOpen(false)} initial={card} />
    </>
  );
}
