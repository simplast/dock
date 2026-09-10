import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type UiActionsContextValue = {
  addCardOpen: boolean;
  openAddCard: () => void;
  closeAddCard: () => void;
};

const UiActionsContext = createContext<UiActionsContextValue | null>(null);

/**
 * Holds board-level UI state (currently the "add project" modal) so both the
 * header and the empty board state can trigger it.
 */
export function UiActionsProvider({ children }: { children: ReactNode }) {
  const [addCardOpen, setAddCardOpen] = useState(false);

  const openAddCard = useCallback(() => setAddCardOpen(true), []);
  const closeAddCard = useCallback(() => setAddCardOpen(false), []);

  const value = useMemo(
    () => ({ addCardOpen, openAddCard, closeAddCard }),
    [addCardOpen, openAddCard, closeAddCard]
  );

  return <UiActionsContext.Provider value={value}>{children}</UiActionsContext.Provider>;
}

export function useUiActions() {
  const context = useContext(UiActionsContext);
  if (!context) {
    throw new Error("useUiActions must be used within UiActionsProvider");
  }
  return context;
}
