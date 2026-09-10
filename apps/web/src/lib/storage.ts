import {
  BoardImportError,
  createDefaultSettings,
  migrateValidatedBoard,
  validateBoardPayload,
  type BoardState,
  type EditorType,
} from "../types/board";
import {
  exportBoard,
  type BoardSource,
  fileBackendEnabled,
  loadBoardFromFile,
  loadBoardFromLocal,
  saveBoardToFile,
  saveBoardToLocal,
} from "./storageBackend";

export type { BoardSource };
export { exportBoard };

export type LoadedBoard = {
  board: BoardState;
  source: BoardSource;
};

/**
 * Load from the file backend when available, otherwise localStorage.
 *
 * The file copy wins because it is the durable one. When it is missing but
 * localStorage has data (e.g. first run after starting the server), we seed the
 * file from localStorage so the two do not silently diverge.
 */
export async function loadBoard(): Promise<LoadedBoard> {
  if (await fileBackendEnabled()) {
    try {
      const fileBoard = await loadBoardFromFile();
      if (fileBoard) {
        return { board: fileBoard, source: "file" };
      }

      const localBoard = loadBoardFromLocal();
      if (localBoard.cards.length > 0) {
        try {
          await saveBoardToFile(localBoard);
          return { board: localBoard, source: "file" };
        } catch {
          return { board: localBoard, source: "local" };
        }
      }

      return { board: localBoard, source: "default" };
    } catch {
      /* server unreachable — fall through to localStorage */
    }
  }

  return { board: loadBoardFromLocal(), source: "local" };
}

/**
 * Persist to the file backend, and mirror into localStorage as a fallback.
 * Returns the source that actually succeeded so the UI can report it honestly.
 */
export async function saveBoard(board: BoardState): Promise<BoardSource> {
  saveBoardToLocal(board);

  if (await fileBackendEnabled()) {
    try {
      await saveBoardToFile(board);
      return "file";
    } catch {
      return "local";
    }
  }

  return "local";
}

export function parseBoardImport(
  raw: string,
  fallbackEditor: EditorType = createDefaultSettings().defaultEditor
): BoardState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new BoardImportError("Invalid JSON");
  }

  const validated = validateBoardPayload(parsed);
  return migrateValidatedBoard(validated, fallbackEditor);
}
