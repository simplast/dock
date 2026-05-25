import {
  SETTINGS_STORAGE_KEY,
  createDefaultSettings,
  normalizeEditor,
  type AppSettings,
} from "../types/board";

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return createDefaultSettings();

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return createDefaultSettings();

    const settings = parsed as { defaultEditor?: unknown };
    return {
      defaultEditor: normalizeEditor(settings.defaultEditor, createDefaultSettings().defaultEditor),
    };
  } catch {
    return createDefaultSettings();
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}
