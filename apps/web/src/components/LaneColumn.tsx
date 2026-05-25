import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMemo, useState } from "react";
import { useBoard } from "../context/BoardContext";
import type { Lane } from "../types/board";
import { CardFormModal } from "./CardFormModal";
import { ProjectCard } from "./ProjectCard";

type LaneColumnProps = {
  lane: Lane;
};

function LaneHeader({
  lane,
  onAddCard,
}: {
  lane: Lane;
  onAddCard: () => void;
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
    <div ref={setNodeRef} style={style} className="mb-3 flex items-center justify-between gap-2">
      {editing ? (
        <input
          className="w-full rounded-md border border-white/10 bg-[#0b0f14] px-2 py-1 text-sm font-semibold"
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
          className="text-left text-sm font-semibold hover:text-sky-300"
          onClick={() => setEditing(true)}
        >
          {lane.title}
        </button>
      )}

      <div className="flex items-center gap-1">
        <button
          type="button"
          className="rounded px-1 text-slate-400 hover:bg-white/5"
          aria-label={`Drag lane ${lane.title}`}
          {...attributes}
          {...listeners}
        >
          ↔
        </button>
        <button
          type="button"
          className="rounded px-2 py-1 text-xs hover:bg-white/5"
          onClick={onAddCard}
        >
          + Card
        </button>
        <button
          type="button"
          className="rounded px-2 py-1 text-xs text-red-300 hover:bg-red-500/10"
          onClick={() => {
            if (sortedLanes.length === 1) {
              window.alert("You need at least one lane.");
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
          Delete
        </button>
      </div>
    </div>
  );
}

export function LaneColumn({ lane }: LaneColumnProps) {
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
      className={`flex w-80 shrink-0 flex-col rounded-xl border bg-[#0f172a]/70 p-3 ${
        isOver ? "border-sky-500/50" : "border-white/10"
      }`}
    >
      <LaneHeader lane={lane} onAddCard={() => setAddOpen(true)} />

      <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-40 flex-1 flex-col gap-3">
          {cards.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-white/10 p-6 text-center text-sm text-slate-500">
              Drop a project here or add a card
            </div>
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
