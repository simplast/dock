import { useState } from "react";
import { SettingsPanel } from "./SettingsPanel";

export function Header() {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <>
      <header className="border-b border-white/10 bg-[#0f172a]/80 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Dock</h1>
            <p className="text-sm text-slate-400">Personal developer launch board</p>
          </div>

          <button
            type="button"
            className="rounded-md border border-white/10 px-3 py-2 text-sm hover:bg-white/5"
            onClick={() => setSettingsOpen(true)}
          >
            Settings
          </button>
        </div>
      </header>
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
