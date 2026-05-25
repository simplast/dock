import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { loadBoard, saveBoard } from "../lib/storage";
import {
  createDefaultBoard,
  createId,
  normalizeOrders,
  type BoardState,
  type Lane,
  type ProjectCard,
} from "../types/board";

type BoardContextValue = {
  board: BoardState;
  addLane: (title: string) => void;
  renameLane: (laneId: string, title: string) => void;
  deleteLane: (laneId: string, targetLaneId?: string) => void;
  reorderLanes: (laneIds: string[]) => void;
  addCard: (card: Omit<ProjectCard, "id" | "order">) => void;
  updateCard: (cardId: string, updates: Partial<ProjectCard>) => void;
  deleteCard: (cardId: string) => void;
  moveCard: (cardId: string, laneId: string, order: number) => void;
  reorderCardsInLane: (laneId: string, cardIds: string[]) => void;
  replaceBoard: (board: BoardState) => void;
  cardsForLane: (laneId: string) => ProjectCard[];
  sortedLanes: Lane[];
};

const BoardContext = createContext<BoardContextValue | null>(null);

export function BoardProvider({ children }: { children: ReactNode }) {
  const [board, setBoard] = useState<BoardState>(() => loadBoard());

  useEffect(() => {
    saveBoard(board);
  }, [board]);

  const sortedLanes = useMemo(
    () => normalizeOrders(board.lanes),
    [board.lanes]
  );

  const cardsForLane = useCallback(
    (laneId: string) =>
      normalizeOrders(board.cards.filter((card) => card.laneId === laneId)),
    [board.cards]
  );

  const addLane = useCallback((title: string) => {
    setBoard((current) => {
      const lanes = normalizeOrders([
        ...current.lanes,
        { id: createId(), title: title.trim(), order: current.lanes.length },
      ]);
      return { ...current, lanes };
    });
  }, []);

  const renameLane = useCallback((laneId: string, title: string) => {
    setBoard((current) => ({
      ...current,
      lanes: current.lanes.map((lane) =>
        lane.id === laneId ? { ...lane, title: title.trim() } : lane
      ),
    }));
  }, []);

  const deleteLane = useCallback((laneId: string, targetLaneId?: string) => {
    setBoard((current) => {
      const remainingLanes = current.lanes.filter((lane) => lane.id !== laneId);
      if (remainingLanes.length === 0) {
        return createDefaultBoard();
      }

      const fallbackLaneId = targetLaneId ?? remainingLanes[0]!.id;
      const movedCards = current.cards.map((card) =>
        card.laneId === laneId ? { ...card, laneId: fallbackLaneId } : card
      );

      return {
        ...current,
        lanes: normalizeOrders(remainingLanes),
        cards: normalizeOrders(movedCards),
      };
    });
  }, []);

  const reorderLanes = useCallback((laneIds: string[]) => {
    setBoard((current) => ({
      ...current,
      lanes: laneIds
        .map((id, order) => {
          const lane = current.lanes.find((item) => item.id === id);
          return lane ? { ...lane, order } : null;
        })
        .filter((lane): lane is Lane => lane !== null),
    }));
  }, []);

  const addCard = useCallback((card: Omit<ProjectCard, "id" | "order">) => {
    setBoard((current) => {
      const laneCards = current.cards.filter((item) => item.laneId === card.laneId);
      return {
        ...current,
        cards: [
          ...current.cards,
          {
            ...card,
            id: createId(),
            order: laneCards.length,
          },
        ],
      };
    });
  }, []);

  const updateCard = useCallback((cardId: string, updates: Partial<ProjectCard>) => {
    setBoard((current) => ({
      ...current,
      cards: current.cards.map((card) =>
        card.id === cardId ? { ...card, ...updates } : card
      ),
    }));
  }, []);

  const deleteCard = useCallback((cardId: string) => {
    setBoard((current) => ({
      ...current,
      cards: normalizeOrders(current.cards.filter((card) => card.id !== cardId)),
    }));
  }, []);

  const moveCard = useCallback((cardId: string, laneId: string, order: number) => {
    setBoard((current) => {
      const cardsWithout = current.cards.filter((card) => card.id !== cardId);
      const targetCards = normalizeOrders(
        cardsWithout.filter((card) => card.laneId === laneId)
      );
      const movingCard = current.cards.find((card) => card.id === cardId);
      if (!movingCard) return current;

      const nextTargetCards = [...targetCards];
      nextTargetCards.splice(order, 0, { ...movingCard, laneId, order });
      const normalizedTarget = normalizeOrders(nextTargetCards);

      const otherCards = cardsWithout.filter((card) => card.laneId !== laneId);
      return {
        ...current,
        cards: normalizeOrders([...otherCards, ...normalizedTarget]),
      };
    });
  }, []);

  const reorderCardsInLane = useCallback((laneId: string, cardIds: string[]) => {
    setBoard((current) => {
      const laneCards = current.cards.filter((card) => card.laneId === laneId);
      const reordered = cardIds
        .map((id, order) => {
          const card = laneCards.find((item) => item.id === id);
          return card ? { ...card, order } : null;
        })
        .filter((card): card is ProjectCard => card !== null);

      const otherCards = current.cards.filter((card) => card.laneId !== laneId);
      return {
        ...current,
        cards: normalizeOrders([...otherCards, ...reordered]),
      };
    });
  }, []);

  const replaceBoard = useCallback((nextBoard: BoardState) => {
    setBoard(nextBoard);
    saveBoard(nextBoard);
  }, []);

  const value = useMemo(
    () => ({
      board,
      addLane,
      renameLane,
      deleteLane,
      reorderLanes,
      addCard,
      updateCard,
      deleteCard,
      moveCard,
      reorderCardsInLane,
      replaceBoard,
      cardsForLane,
      sortedLanes,
    }),
    [
      board,
      addLane,
      renameLane,
      deleteLane,
      reorderLanes,
      addCard,
      updateCard,
      deleteCard,
      moveCard,
      reorderCardsInLane,
      replaceBoard,
      cardsForLane,
      sortedLanes,
    ]
  );

  return <BoardContext.Provider value={value}>{children}</BoardContext.Provider>;
}

export function useBoard() {
  const context = useContext(BoardContext);
  if (!context) {
    throw new Error("useBoard must be used within BoardProvider");
  }
  return context;
}
