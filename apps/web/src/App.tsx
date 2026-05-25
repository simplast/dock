import { BoardProvider } from "./context/BoardContext";
import { SettingsProvider } from "./context/SettingsContext";
import { ToastProvider } from "./context/ToastContext";
import { Board } from "./components/Board";
import { Header } from "./components/Header";
import { Toast } from "./components/Toast";

export default function App() {
  return (
    <ToastProvider>
      <SettingsProvider>
        <BoardProvider>
          <div className="min-h-screen">
            <Header />
            <main>
              <Board />
            </main>
            <Toast />
          </div>
        </BoardProvider>
      </SettingsProvider>
    </ToastProvider>
  );
}
