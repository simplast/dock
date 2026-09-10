import { BoardProvider } from "./context/BoardContext";
import { SettingsProvider } from "./context/SettingsContext";
import { ToastProvider } from "./context/ToastContext";
import { UiActionsProvider, useUiActions } from "./context/UiActionsContext";
import { Board } from "./components/Board";
import { Header } from "./components/Header";
import { Toast } from "./components/Toast";
import { CardFormModal } from "./components/CardFormModal";

function BoardShell() {
  const { addCardOpen, closeAddCard } = useUiActions();

  return (
    <>
      <a
        href="#board"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-[var(--radius-md)] focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--on-accent)]"
      >
        Skip to board
      </a>
      <div className="min-h-screen">
        <Header />
        <main id="board" tabIndex={-1}>
          <Board />
        </main>
        <Toast />
      </div>
      <CardFormModal open={addCardOpen} onClose={closeAddCard} />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <SettingsProvider>
        <BoardProvider>
          <UiActionsProvider>
            <BoardShell />
          </UiActionsProvider>
        </BoardProvider>
      </SettingsProvider>
    </ToastProvider>
  );
}
