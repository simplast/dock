import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useRef, useState } from "react";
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
  const { showInfo } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: card.id, data: { type: "card", laneId: card.laneId } });

  const accentColor = card.color ?? "var(--color-primary)";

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

  const handleDelete = () => {
    setMenuOpen(false);
    if (window.confirm(`Delete "${card.name}"?`)) {
      deleteCard(card.id);
    }
  };

  return (
    <>
      <article
        ref={setNodeRef}
        style={{
          transform: CSS.Transform.toString(transform),
          transition,
        }}
        className={`group relative flex h-10 items-stretch rounded-md transition-[background-color] duration-[var(--transition-ui)] hover:bg-[var(--color-surface-hover)] focus-within:bg-[var(--color-surface-hover)] ${
          isDragging ? "opacity-60" : ""
        }`}
      >
        <span
          className="my-1.5 w-[3px] shrink-0 rounded-full"
          style={{ backgroundColor: accentColor }}
          aria-hidden="true"
        />

        <button
          type="button"
          className="min-h-11 min-w-0 flex-1 truncate px-2 text-left text-sm font-medium text-[var(--color-foreground)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"
          onClick={handleLaunch}
          title={card.path}
          aria-label={`Open ${card.name} in ${editorLabel(card.editor)}`}
        >
          {card.name}
        </button>

        <div className="tile-actions flex shrink-0 items-center">
          <div ref={menuRef} className="relative">
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
              aria-label={`Actions for ${card.name}`}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              ⋯
            </button>

            {menuOpen ? (
              <div
                role="menu"
                className="absolute right-0 top-full z-20 mt-1 min-w-[7rem] rounded-md border border-[var(--color-border)] bg-[var(--color-background)] py-1"
              >
                <button
                  type="button"
                  role="menuitem"
                  className="block w-full px-3 py-2 text-left text-sm hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:bg-[var(--color-surface-hover)]"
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
                  className="block w-full px-3 py-2 text-left text-sm text-[var(--color-destructive)] hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:bg-[var(--color-surface-hover)]"
                  onClick={handleDelete}
                >
                  Delete
                </button>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            className="flex h-11 w-11 cursor-grab items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] active:cursor-grabbing"
            aria-label={`Drag ${card.name}`}
            {...attributes}
            {...listeners}
          >
            ⋮⋮
          </button>
        </div>
      </article>

      <CardFormModal open={editOpen} onClose={() => setEditOpen(false)} initial={card} />
    </>
  );
}
