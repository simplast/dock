export type EditorType = "cursor" | "vscode" | "finder" | "terminal";

export type CardMetadata = {
  stagingUrl?: string;
  productionUrl?: string;
  username?: string;
  password?: string;
};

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
  metadata?: CardMetadata;
};

export type BoardState = {
  schemaVersion: 4;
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
    schemaVersion: 4,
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
    board.schemaVersion === 4 &&
    Array.isArray(board.lanes) &&
    Array.isArray(board.cards)
  );
}

export function isAppSettings(value: unknown): value is AppSettings {
  if (!value || typeof value !== "object") return false;
  const settings = value as AppSettings;
  return (
    settings.defaultEditor === "cursor" ||
    settings.defaultEditor === "vscode" ||
    settings.defaultEditor === "finder" ||
    settings.defaultEditor === "terminal"
  );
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
  if (value === "vscode" || value === "finder" || value === "terminal") return value;
  return fallback;
}

export class BoardImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BoardImportError";
  }
}

type LegacyBoard = {
  schemaVersion?: number;
  lanes: Lane[];
  cards: Array<{
    id: string;
    laneId: string;
    order: number;
    name: string;
    path: string;
    editor?: string;
    color?: string;
    openMode?: string;
    customCommand?: string;
    metadata?: CardMetadata;
  }>;
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isValidOrder(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isLegacyEditor(value: unknown): boolean {
  return (
    value === undefined ||
    value === "cursor" ||
    value === "vscode" ||
    value === "custom" ||
    value === "none"
  );
}

function validateLane(lane: unknown, index: number): asserts lane is Lane {
  if (!lane || typeof lane !== "object") {
    throw new BoardImportError(`Lane at index ${index} must be an object`);
  }

  const item = lane as Record<string, unknown>;
  if (!isNonEmptyString(item.id)) {
    throw new BoardImportError(`Lane at index ${index} is missing a valid id`);
  }
  if (!isNonEmptyString(item.title)) {
    throw new BoardImportError(`Lane at index ${index} is missing a valid title`);
  }
  if (!isValidOrder(item.order)) {
    throw new BoardImportError(`Lane at index ${index} is missing a valid order`);
  }
}

function validateCard(card: unknown, index: number, schemaVersion: number): void {
  if (!card || typeof card !== "object") {
    throw new BoardImportError(`Card at index ${index} must be an object`);
  }

  const item = card as Record<string, unknown>;
  if (!isNonEmptyString(item.id)) {
    throw new BoardImportError(`Card at index ${index} is missing a valid id`);
  }
  if (!isNonEmptyString(item.laneId)) {
    throw new BoardImportError(`Card at index ${index} is missing a valid laneId`);
  }
  if (!isValidOrder(item.order)) {
    throw new BoardImportError(`Card at index ${index} is missing a valid order`);
  }
  if (!isNonEmptyString(item.name)) {
    throw new BoardImportError(`Card at index ${index} is missing a valid name`);
  }
  if (!isNonEmptyString(item.path)) {
    throw new BoardImportError(`Card at index ${index} is missing a valid path`);
  }

  if (schemaVersion === 2) {
    if (item.editor !== "cursor" && item.editor !== "vscode") {
      throw new BoardImportError(`Card at index ${index} has an invalid editor`);
    }
  } else if (schemaVersion === 3) {
    if (
      item.editor !== "cursor" &&
      item.editor !== "vscode" &&
      item.editor !== "finder" &&
      item.editor !== "terminal"
    ) {
      throw new BoardImportError(`Card at index ${index} has an invalid editor`);
    }
  } else if (!isLegacyEditor(item.editor)) {
    throw new BoardImportError(`Card at index ${index} has an invalid editor`);
  }

  if (item.color !== undefined && typeof item.color !== "string") {
    throw new BoardImportError(`Card at index ${index} has an invalid color`);
  }

  if (item.metadata !== undefined) {
    if (typeof item.metadata !== "object" || Array.isArray(item.metadata)) {
      throw new BoardImportError(`Card at index ${index} has an invalid metadata`);
    }
    const meta = item.metadata as Record<string, unknown>;
    for (const key of Object.keys(meta)) {
      if (
        key !== "stagingUrl" &&
        key !== "productionUrl" &&
        key !== "username" &&
        key !== "password"
      ) {
        throw new BoardImportError(`Card at index ${index} has an unknown metadata field: ${key}`);
      }
      if (meta[key] !== undefined && typeof meta[key] !== "string") {
        throw new BoardImportError(`Card at index ${index} has an invalid metadata.${key}`);
      }
    }
  }
}

export function validateBoardPayload(parsed: unknown): LegacyBoard {
  if (!parsed || typeof parsed !== "object") {
    throw new BoardImportError("Board data must be a JSON object");
  }

  const board = parsed as Record<string, unknown>;
  if (!Array.isArray(board.lanes)) {
    throw new BoardImportError("Board data must include a lanes array");
  }
  if (!Array.isArray(board.cards)) {
    throw new BoardImportError("Board data must include a cards array");
  }

  const schemaVersion = board.schemaVersion;
  if (schemaVersion !== undefined && schemaVersion !== 1 && schemaVersion !== 2 && schemaVersion !== 3 && schemaVersion !== 4) {
    throw new BoardImportError("Board schemaVersion must be 1, 2, 3, or 4");
  }

  const version = schemaVersion ?? 1;
  board.lanes.forEach((lane, index) => validateLane(lane, index));
  board.cards.forEach((card, index) => validateCard(card, index, version));

  const laneIds = new Set(board.lanes.map((lane) => (lane as Lane).id));
  board.cards.forEach((card, index) => {
    const laneId = (card as ProjectCard).laneId;
    if (!laneIds.has(laneId)) {
      throw new BoardImportError(`Card at index ${index} references an unknown lane`);
    }
  });

  return board as LegacyBoard;
}

export function migrateValidatedBoard(
  board: LegacyBoard,
  fallbackEditor: EditorType = "cursor"
): BoardState {
  if (board.schemaVersion === 4 && isBoardState(board)) {
    return board;
  }

  return {
    schemaVersion: 4,
    lanes: board.lanes,
    cards: board.cards.map((card) => ({
      id: card.id,
      laneId: card.laneId,
      order: card.order,
      name: card.name,
      path: card.path,
      editor: normalizeEditor(card.editor, fallbackEditor),
      color: card.color,
      metadata: card.metadata ?? {},
    })),
  };
}

export function migrateBoard(raw: unknown, fallbackEditor: EditorType = "cursor"): BoardState {
  if (!raw || typeof raw !== "object") {
    return createDefaultBoard();
  }

  const board = raw as LegacyBoard;
  if (!Array.isArray(board.lanes) || !Array.isArray(board.cards)) {
    return createDefaultBoard();
  }

  try {
    validateBoardPayload(raw);
    return migrateValidatedBoard(board, fallbackEditor);
  } catch {
    return createDefaultBoard();
  }
}
