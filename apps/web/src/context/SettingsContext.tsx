import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { loadSettings, saveSettings } from "../lib/settingsStorage";
import {
  createDefaultSettings,
  normalizeEditor,
  type AppSettings,
  type EditorType,
} from "../types/board";

type SettingsContextValue = {
  settings: AppSettings;
  setDefaultEditor: (editor: EditorType) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const setDefaultEditor = useCallback((editor: EditorType) => {
    setSettings((current) => ({ ...current, defaultEditor: editor }));
  }, []);

  const value = useMemo(
    () => ({
      settings,
      setDefaultEditor,
    }),
    [settings, setDefaultEditor]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within SettingsProvider");
  }
  return context;
}

export function useDefaultEditorFallback(): EditorType {
  const { settings } = useSettings();
  return normalizeEditor(settings.defaultEditor, createDefaultSettings().defaultEditor);
}
