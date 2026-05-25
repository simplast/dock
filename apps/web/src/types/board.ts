export type EditorType = "cursor" | "vscode";

export type Lane = {
  id: string;
  title: string;
  order: number;
};

export type ProjectCard = {
  id: string;
  laneId: string;
  order: number;
  name: string;
  path: string;
  editor: EditorType;
  color?: string;
};

export type BoardState = {
  schemaVersion: 2;
  lanes: Lane[];
  cards: ProjectCard[];
};

export type AppSettings = {
  defaultEditor: EditorType;
};

export const BOARD_STORAGE_KEY = "dock:v1:board";
export const SETTINGS_STORAGE_KEY = "dock:v1:settings";

export function createId(): string {
  return crypto.randomUUID();
}

export function createDefaultBoard(): BoardState {
  return {
    schemaVersion: 2,
    lanes: [
      {
        id: createId(),
        title: "Active",
        order: 0,
      },
    ],
    cards: [],
  };
}

export function createDefaultSettings(): AppSettings {
  return {
    defaultEditor: "cursor",
  };
}

export function isBoardState(value: unknown): value is BoardState {
  if (!value || typeof value !== "object") return false;
  const board = value as BoardState;
  return (
    board.schemaVersion === 2 &&
    Array.isArray(board.lanes) &&
    Array.isArray(board.cards)
  );
}

export function isAppSettings(value: unknown): value is AppSettings {
  if (!value || typeof value !== "object") return false;
  const settings = value as AppSettings;
  return settings.defaultEditor === "cursor" || settings.defaultEditor === "vscode";
}

export function normalizeOrders<T extends { order: number }>(items: T[]): T[] {
  return items
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((item, index) => ({ ...item, order: index }));
}

export function isAbsolutePath(path: string): boolean {
  return path.startsWith("/");
}

export function normalizeEditor(value: unknown, fallback: EditorType = "cursor"): EditorType {
  return value === "vscode" ? "vscode" : fallback;
}

type LegacyBoard = {
  schemaVersion?: number;
  lanes: Lane[];
  cards: Array<
    ProjectCard & {
      openMode?: string;
      customCommand?: string;
      editor?: string;
    }
  >;
};

export function migrateBoard(raw: unknown, fallbackEditor: EditorType = "cursor"): BoardState {
  if (!raw || typeof raw !== "object") {
    return createDefaultBoard();
  }

  const board = raw as LegacyBoard;
  if (!Array.isArray(board.lanes) || !Array.isArray(board.cards)) {
    return createDefaultBoard();
  }

  if (board.schemaVersion === 2 && isBoardState(board)) {
    return board;
  }

  return {
    schemaVersion: 2,
    lanes: board.lanes,
    cards: board.cards.map((card) => ({
      id: card.id,
      laneId: card.laneId,
      order: card.order,
      name: card.name,
      path: card.path,
      editor: normalizeEditor(card.editor, fallbackEditor),
      color: card.color,
    })),
  };
}
