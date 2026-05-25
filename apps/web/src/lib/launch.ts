import type { EditorType } from "../types/board";

export function buildEditorUrl(path: string, editor: EditorType): string {
  const scheme = editor === "cursor" ? "cursor" : "vscode";
  return `${scheme}://file${path}`;
}

export function launchEditor(path: string, editor: EditorType): string {
  const url = buildEditorUrl(path, editor);
  window.location.assign(url);
  return url;
}

export function editorLabel(editor: EditorType): string {
  return editor === "cursor" ? "Cursor" : "VS Code";
}
