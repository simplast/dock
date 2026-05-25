import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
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
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: card.id, data: { type: "card", laneId: card.laneId } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    borderLeftColor: card.color ?? "#3b82f6",
  };

  const handleLaunch = () => {
    launchEditor(card.path, card.editor);
    showInfo(`Opening in ${editorLabel(card.editor)}…`);
  };

  return (
    <>
      <article
        ref={setNodeRef}
        style={style}
        className={`rounded-lg border border-white/10 border-l-4 bg-[#111827] p-3 shadow-sm ${
          isDragging ? "opacity-60" : ""
        }`}
      >
        <div className="mb-2 flex items-start justify-between gap-2">
          <button
            type="button"
            className="flex-1 text-left font-medium hover:text-sky-300"
            onClick={handleLaunch}
            title={`Open in ${editorLabel(card.editor)}`}
          >
            {card.name}
          </button>
          <button
            type="button"
            className="cursor-grab rounded px-1 text-slate-400 hover:bg-white/5 active:cursor-grabbing"
            aria-label={`Drag ${card.name}`}
            {...attributes}
            {...listeners}
          >
            ⋮⋮
          </button>
        </div>

        <p className="mb-3 truncate text-xs text-slate-400" title={card.path}>
          {card.path}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-md border border-white/10 px-2 py-1 text-xs hover:bg-white/5"
            onClick={() => setEditOpen(true)}
          >
            Edit
          </button>
          <button
            type="button"
            className="rounded-md border border-red-500/20 px-2 py-1 text-xs text-red-300 hover:bg-red-500/10"
            onClick={() => {
              if (window.confirm(`Delete "${card.name}"?`)) {
                deleteCard(card.id);
              }
            }}
          >
            Delete
          </button>
        </div>
      </article>

      <CardFormModal open={editOpen} onClose={() => setEditOpen(false)} initial={card} />
    </>
  );
}
