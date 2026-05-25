import {
  BOARD_STORAGE_KEY,
  BoardImportError,
  createDefaultBoard,
  migrateBoard,
  migrateValidatedBoard,
  validateBoardPayload,
  type BoardState,
  type EditorType,
} from "../types/board";

export function loadBoard(): BoardState {
  try {
    const raw = localStorage.getItem(BOARD_STORAGE_KEY);
    if (!raw) return createDefaultBoard();

    const parsed: unknown = JSON.parse(raw);
    const board = migrateBoard(parsed);
    saveBoard(board);
    return board;
  } catch {
    return createDefaultBoard();
  }
}

export function saveBoard(board: BoardState): void {
  localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(board));
}

export function exportBoard(board: BoardState): void {
  const blob = new Blob([JSON.stringify(board, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `dock-board-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function parseBoardImport(raw: string, fallbackEditor: EditorType = "cursor"): BoardState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new BoardImportError("Invalid JSON");
  }

  const validated = validateBoardPayload(parsed);
  return migrateValidatedBoard(validated, fallbackEditor);
}
