import { useEffect } from "react";

type KeyCombo = {
  key: string;
  meta?: boolean;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
};

type Options = {
  enabled?: boolean;
  preventDefault?: boolean;
};

/**
 * Register a global keyboard shortcut.
 * For `meta: true`, accepts either Cmd (macOS) or Ctrl (other platforms).
 */
export function useKeyboardShortcut(
  combo: KeyCombo,
  handler: () => void,
  options: Options = {}
): void {
  const { enabled = true, preventDefault = true } = options;

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const wantsPrimary = combo.meta === true || combo.ctrl === true;
      const hasPrimary = event.metaKey || event.ctrlKey;
      if (wantsPrimary && !hasPrimary) return;

      if (combo.shift === true && !event.shiftKey) return;
      if (combo.alt === true && !event.altKey) return;

      if (event.key.toLowerCase() !== combo.key.toLowerCase()) return;

      if (preventDefault) event.preventDefault();
      handler();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [combo.key, combo.meta, combo.ctrl, combo.shift, combo.alt, enabled, preventDefault, handler]);
}

export type { KeyCombo };
