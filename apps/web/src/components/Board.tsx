import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { LayoutGrid, Loader2, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useBoard } from "../context/BoardContext";
import { ProjectCard } from "./ProjectCard";
import { EmptyState } from "./ui/EmptyState";
import { useUiActions } from "../context/UiActionsContext";

export function Board() {
  const { sortedCards, reorderCards, ready } = useBoard();
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const cardIds = useMemo(() => sortedCards.map((card) => card.id), [sortedCards]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const activeCard = activeCardId
    ? sortedCards.find((card) => card.id === activeCardId)
    : undefined;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveCardId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCardId(null);
    if (!over || active.id === over.id) return;

    const oldIndex = cardIds.indexOf(String(active.id));
    const newIndex = cardIds.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;

    reorderCards(arrayMove(cardIds, oldIndex, newIndex));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="mx-auto max-w-[var(--max-w)] px-6 py-5">
        {/* Board toolbar */}
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="font-medium text-[var(--text-secondary)]">
                {sortedCards.length}
              </span>
              projects
            </span>
          </div>
          <AddProjectButton label="New project" />
        </div>

        {!ready ? (
          <div className="flex items-center justify-center gap-2 py-16 text-xs text-[var(--text-muted)]">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading board…
          </div>
        ) : sortedCards.length === 0 ? (
          <EmptyState
            icon={<LayoutGrid className="h-5 w-5" />}
            title="No projects yet"
            description="Add your first project shortcut to start launching from one place."
            action={<AddProjectButton label="Add project" />}
          />
        ) : (
          <SortableContext items={cardIds} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {sortedCards.map((card) => (
                <ProjectCard key={card.id} card={card} />
              ))}
            </div>
          </SortableContext>
        )}
      </div>

      <DragOverlay dropAnimation={{ duration: 200, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }}>
        {activeCard ? (
          <div className="rotate-2 opacity-95">
            <ProjectCard card={activeCard} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function AddProjectButton({ label = "+ Project" }: { label?: string }) {
  const { openAddCard } = useUiActions();

  return (
    <button
      type="button"
      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-dashed border-[var(--border-default)] px-3 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-hover)] focus-ring"
      onClick={() => openAddCard()}
    >
      <Plus className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
