import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { loadBoard, saveBoard, type BoardSource } from "../lib/storage";
import {
  createId,
  normalizeOrders,
  type BoardState,
  type ProjectCard,
} from "../types/board";

type BoardContextValue = {
  board: BoardState;
  ready: boolean;
  source: BoardSource;
  addCard: (card: Omit<ProjectCard, "id" | "order">) => void;
  updateCard: (cardId: string, updates: Partial<ProjectCard>) => void;
  deleteCard: (cardId: string) => void;
  reorderCards: (cardIds: string[]) => void;
  replaceBoard: (board: BoardState) => void;
  sortedCards: ProjectCard[];
};

const BoardContext = createContext<BoardContextValue | null>(null);

const SAVE_DEBOUNCE_MS = 400;

export function BoardProvider({ children }: { children: ReactNode }) {
  const [board, setBoard] = useState<BoardState | null>(null);
  const [source, setSource] = useState<BoardSource>("local");
  const ready = board !== null;

  // Guards: never persist the initial empty state over a real board, and never
  // write after unmount.
  const loadedRef = useRef(false);
  const mountedRef = useRef(true);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;

    loadBoard().then((result) => {
      if (cancelled) return;
      setBoard(result.board);
      setSource(result.source);
      loadedRef.current = true;
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  // Debounced persistence.
  useEffect(() => {
    if (!ready || !loadedRef.current) return;

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      saveBoard(board).then((nextSource) => {
        if (mountedRef.current) setSource(nextSource);
      });
    }, SAVE_DEBOUNCE_MS);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [board, ready]);

  // Best-effort flush when the tab is hidden or closed.
  useEffect(() => {
    if (!ready) return;
    const flush = () => {
      void saveBoard(board);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
    };
  }, [board, ready]);

  const sortedCards = useMemo(
    () => normalizeOrders(board?.cards ?? []),
    [board?.cards]
  );

  const addCard = useCallback((card: Omit<ProjectCard, "id" | "order">) => {
    setBoard((current) => {
      if (!current) return current;
      return {
        ...current,
        cards: [...current.cards, { ...card, id: createId(), order: current.cards.length }],
      };
    });
  }, []);

  const updateCard = useCallback((cardId: string, updates: Partial<ProjectCard>) => {
    setBoard((current) => {
      if (!current) return current;
      return {
        ...current,
        cards: current.cards.map((card) =>
          card.id === cardId ? { ...card, ...updates } : card
        ),
      };
    });
  }, []);

  const deleteCard = useCallback((cardId: string) => {
    setBoard((current) => {
      if (!current) return current;
      return {
        ...current,
        cards: normalizeOrders(current.cards.filter((card) => card.id !== cardId)),
      };
    });
  }, []);

  const reorderCards = useCallback((cardIds: string[]) => {
    setBoard((current) => {
      if (!current) return current;
      const reordered = cardIds
        .map((id, order) => {
          const card = current.cards.find((item) => item.id === id);
          return card ? { ...card, order } : null;
        })
        .filter((card): card is ProjectCard => card !== null);

      const untouched = current.cards.filter((card) => !cardIds.includes(card.id));
      return { ...current, cards: normalizeOrders([...untouched, ...reordered]) };
    });
  }, []);

  const replaceBoard = useCallback((nextBoard: BoardState) => {
    setBoard(nextBoard);
    void saveBoard(nextBoard);
  }, []);

  const value = useMemo(
    () => ({
      board: board ?? { schemaVersion: 5 as const, cards: [] },
      ready,
      source,
      addCard,
      updateCard,
      deleteCard,
      reorderCards,
      replaceBoard,
      sortedCards,
    }),
    [
      board,
      ready,
      source,
      addCard,
      updateCard,
      deleteCard,
      reorderCards,
      replaceBoard,
      sortedCards,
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
