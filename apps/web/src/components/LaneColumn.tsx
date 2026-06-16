import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripHorizontal, Plus, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useBoard } from "../context/BoardContext";
import type { Lane } from "../types/board";
import { CardFormModal } from "./CardFormModal";
import { ProjectCard } from "./ProjectCard";

type LaneColumnProps = {
  lane: Lane;
  isLast?: boolean;
};

function LaneHeader({
  lane,
  onAddCard,
  cardCount,
}: {
  lane: Lane;
  onAddCard: () => void;
  cardCount: number;
}) {
  const { renameLane, deleteLane, sortedLanes } = useBoard();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(lane.title);
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: lane.id,
    data: { type: "lane" },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const otherLanes = sortedLanes.filter((item) => item.id !== lane.id);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="lane-header mb-2 flex items-center justify-between gap-2"
    >
      {editing ? (
        <input
          className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-background)] px-2 py-1 text-xs font-medium uppercase tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onBlur={() => {
            renameLane(lane.id, title);
            setEditing(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              renameLane(lane.id, title);
              setEditing(false);
            }
            if (event.key === "Escape") {
              setTitle(lane.title);
              setEditing(false);
            }
          }}
          autoFocus
        />
      ) : (
        <button
          type="button"
          className="cursor-pointer truncate text-left text-xs font-medium uppercase tracking-wide text-[var(--color-muted)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
          onClick={() => setEditing(true)}
        >
          {lane.title}
        </button>
      )}

      <div className="lane-actions flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          className="flex h-8 w-8 cursor-grab items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] active:cursor-grabbing"
          aria-label={`Drag lane ${lane.title}`}
          {...attributes}
          {...listeners}
        >
          <GripHorizontal className="h-4 w-4" />
        </button>
        <button
          type="button"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
          aria-label={`Add card to ${lane.title}`}
          onClick={onAddCard}
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[var(--color-destructive)] hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
          aria-label={`Delete lane ${lane.title}`}
          onClick={() => {
            if (sortedLanes.length === 1) {
              window.alert("You need at least one lane.");
              return;
            }

            if (cardCount === 0) {
              if (window.confirm(`Delete lane "${lane.title}"?`)) {
                deleteLane(lane.id);
              }
              return;
            }

            const targetLaneId =
              otherLanes.length === 1
                ? otherLanes[0]!.id
                : window.prompt(
                    `Move cards to lane:\n${otherLanes.map((item) => item.title).join(", ")}`
                  );

            const resolvedTarget = otherLanes.find(
              (item) => item.title === targetLaneId || item.id === targetLaneId
            )?.id;

            if (!resolvedTarget) return;
            if (window.confirm(`Delete lane "${lane.title}"?`)) {
              deleteLane(lane.id, resolvedTarget);
            }
          }}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function LaneColumn({ lane, isLast = false }: LaneColumnProps) {
  const { cardsForLane } = useBoard();
  const [addOpen, setAddOpen] = useState(false);
  const cards = cardsForLane(lane.id);
  const cardIds = useMemo(() => cards.map((card) => card.id), [cards]);
  const { setNodeRef, isOver } = useDroppable({
    id: `lane-drop-${lane.id}`,
    data: { type: "lane", laneId: lane.id },
  });

  return (
    <section
      ref={setNodeRef}
      className={`flex min-w-[220px] max-w-[320px] shrink-0 flex-col pr-4 ${
        isLast ? "" : "border-r border-[var(--color-border)]"
      } ${isOver ? "bg-[var(--color-surface-hover)]" : ""}`}
    >
      <LaneHeader lane={lane} onAddCard={() => setAddOpen(true)} cardCount={cards.length} />

      <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-1.5">
          {cards.length === 0 ? (
            <p className="py-2 text-xs text-[var(--color-muted)]">
              Drop a project here or add one
            </p>
          ) : (
            cards.map((card) => <ProjectCard key={card.id} card={card} />)
          )}
        </div>
      </SortableContext>

      <CardFormModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        defaultLaneId={lane.id}
      />
    </section>
  );
}
