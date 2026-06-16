import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { useMemo, useState } from "react";
import { useBoard } from "../context/BoardContext";
import { LaneColumn } from "./LaneColumn";
import { ProjectCard } from "./ProjectCard";

export function Board() {
  const { sortedLanes, reorderLanes, reorderCardsInLane, moveCard, board } = useBoard();
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const laneIds = useMemo(() => sortedLanes.map((lane) => lane.id), [sortedLanes]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const activeCard = activeCardId
    ? board.cards.find((card) => card.id === activeCardId)
    : undefined;

  const handleDragStart = (event: DragStartEvent) => {
    if (event.active.data.current?.type === "card") {
      setActiveCardId(String(event.active.id));
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCardId(null);
    if (!over) return;

    const activeType = active.data.current?.type;

    if (activeType === "lane") {
      if (active.id === over.id) return;
      const oldIndex = laneIds.indexOf(String(active.id));
      const newIndex = laneIds.indexOf(String(over.id));
      if (oldIndex === -1 || newIndex === -1) return;
      reorderLanes(arrayMove(laneIds, oldIndex, newIndex));
      return;
    }

    if (activeType === "card") {
      const activeId = String(active.id);
      const activeLaneId = String(active.data.current?.laneId);
      const overType = over.data.current?.type;

      let targetLaneId = activeLaneId;
      let targetIndex = 0;

      if (overType === "card") {
        targetLaneId = String(over.data.current?.laneId);
        const laneCards = board.cards
          .filter((card) => card.laneId === targetLaneId)
          .sort((a, b) => a.order - b.order);
        targetIndex = laneCards.findIndex((card) => card.id === over.id);
      } else if (overType === "lane") {
        targetLaneId = String(over.data.current?.laneId ?? over.id).replace(/^lane-drop-/, "");
        targetIndex = board.cards.filter((card) => card.laneId === targetLaneId).length;
      } else {
        return;
      }

      if (targetLaneId === activeLaneId) {
        const laneCards = board.cards
          .filter((card) => card.laneId === activeLaneId)
          .sort((a, b) => a.order - b.order)
          .map((card) => card.id);
        const oldIndex = laneCards.indexOf(activeId);
        const newIndex = targetIndex;
        if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;
        reorderCardsInLane(activeLaneId, arrayMove(laneCards, oldIndex, newIndex));
      } else {
        moveCard(activeId, targetLaneId, targetIndex);
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="mx-auto max-w-[1600px] px-6 py-4">
        <div className="mb-3 flex justify-end">
          <AddLaneButton />
        </div>

        <SortableContext items={laneIds} strategy={horizontalListSortingStrategy}>
          <div className="flex gap-0 overflow-x-auto pb-4">
            {sortedLanes.map((lane, index) => (
              <LaneColumn
                key={lane.id}
                lane={lane}
                isLast={index === sortedLanes.length - 1}
              />
            ))}
          </div>
        </SortableContext>
      </div>

      <DragOverlay>
        {activeCard ? (
          <div className="w-[260px] opacity-90">
            <ProjectCard card={activeCard} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function AddLaneButton() {
  const { addLane } = useBoard();

  return (
    <button
      type="button"
      className="cursor-pointer rounded-md px-3 py-1.5 text-xs text-[var(--color-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
      onClick={() => {
        const title = window.prompt("Lane title");
        if (title?.trim()) addLane(title.trim());
      }}
    >
      + Lane
    </button>
  );
}
