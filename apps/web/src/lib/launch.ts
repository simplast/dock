import type { EditorType } from "../types/board";

function absolutePath(path: string): string {
  return path.startsWith("/") ? path : `/${path}`;
}

const LAUNCH_TARGETS: Record<EditorType, (path: string) => string> = {
  cursor: (path) => `cursor://file${absolutePath(path)}`,
  vscode: (path) => `vscode://file${absolutePath(path)}`,
  finder: (path) => `dock-finder://${absolutePath(path)}`,
  terminal: (path) => `dock-terminal://${absolutePath(path)}`,
};

export function buildEditorUrl(path: string, editor: EditorType): string {
  return LAUNCH_TARGETS[editor](path);
}

export function launchEditor(path: string, editor: EditorType): string {
  const url = buildEditorUrl(path, editor);
  window.location.assign(url);
  return url;
}

export function editorLabel(editor: EditorType): string {
  switch (editor) {
    case "cursor":
      return "Cursor";
    case "vscode":
      return "VS Code";
    case "finder":
      return "Finder";
    case "terminal":
      return "Terminal";
  }
}
