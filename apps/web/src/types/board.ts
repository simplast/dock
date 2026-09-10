export type EditorType = "cursor" | "vscode" | "finder" | "terminal";

/** A named username/password pair, tagged with an environment attribute. */
export type Credential = {
  id: string;
  env: string;
  username: string;
  password: string;
};

export type CardMetadata = {
  stagingUrl?: string;
  productionUrl?: string;
  credentials?: Credential[];
};

export type ProjectCard = {
  id: string;
  order: number;
  name: string;
  path: string;
  editor: EditorType;
  color?: string;
  metadata?: CardMetadata;
};

export type BoardState = {
  schemaVersion: 5;
  cards: ProjectCard[];
};

export type AppSettings = {
  defaultEditor: EditorType;
};

export const BOARD_STORAGE_KEY = "dock:v1:board";
export const SETTINGS_STORAGE_KEY = "dock:v1:settings";

/** Preset environment attributes for credentials. */
export const CREDENTIAL_ENV_PRESETS = ["测试环境", "生产环境", "预发布环境"] as const;
/** Env assigned to credentials migrated from the legacy single username/password fields. */
export const LEGACY_CREDENTIAL_ENV = "默认";

export function createId(): string {
  return crypto.randomUUID();
}

export function createDefaultBoard(): BoardState {
  return {
    schemaVersion: 5,
    cards: [],
  };
}

export function createDefaultSettings(): AppSettings {
  return {
    defaultEditor: "vscode",
  };
}

export function isBoardState(value: unknown): value is BoardState {
  if (!value || typeof value !== "object") return false;
  const board = value as BoardState;
  return board.schemaVersion === 5 && Array.isArray(board.cards);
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

export function normalizeEditor(
  value: unknown,
  fallback: EditorType = "vscode"
): EditorType {
  if (value === "cursor" || value === "vscode" || value === "finder" || value === "terminal") {
    return value;
  }
  return fallback;
}

export function normalizeCredential(value: unknown): Credential {
  const item = (value ?? {}) as Record<string, unknown>;
  return {
    id: typeof item.id === "string" && item.id ? item.id : createId(),
    env: typeof item.env === "string" && item.env ? item.env : LEGACY_CREDENTIAL_ENV,
    username: typeof item.username === "string" ? item.username : "",
    password: typeof item.password === "string" ? item.password : "",
  };
}

export class BoardImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BoardImportError";
  }
}

type LegacyLane = {
  id: string;
  title: string;
  order: number;
};

type LegacyCard = {
  id: string;
  laneId?: string;
  order: number;
  name: string;
  path: string;
  editor?: string;
  color?: string;
  openMode?: string;
  customCommand?: string;
  metadata?: Record<string, unknown>;
};

type LegacyBoard = {
  schemaVersion?: number;
  lanes?: LegacyLane[];
  cards: LegacyCard[];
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

function validateLane(lane: unknown, index: number): asserts lane is LegacyLane {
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
  if (schemaVersion <= 4 && !isNonEmptyString(item.laneId)) {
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
  } else if (schemaVersion === 3 || schemaVersion === 4) {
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
        key !== "credentials" &&
        key !== "username" &&
        key !== "password"
      ) {
        throw new BoardImportError(`Card at index ${index} has an unknown metadata field: ${key}`);
      }
    }
    for (const key of ["stagingUrl", "productionUrl", "username", "password"] as const) {
      if (meta[key] !== undefined && typeof meta[key] !== "string") {
        throw new BoardImportError(`Card at index ${index} has an invalid metadata.${key}`);
      }
    }

    if (meta.credentials !== undefined) {
      if (!Array.isArray(meta.credentials)) {
        throw new BoardImportError(`Card at index ${index} has an invalid metadata.credentials`);
      }
      meta.credentials.forEach((credential, credentialIndex) => {
        if (!credential || typeof credential !== "object" || Array.isArray(credential)) {
          throw new BoardImportError(
            `Card at index ${index} has an invalid credential at index ${credentialIndex}`
          );
        }
        const entry = credential as Record<string, unknown>;
        if (entry.id !== undefined && typeof entry.id !== "string") {
          throw new BoardImportError(
            `Card at index ${index} has an invalid credential id at index ${credentialIndex}`
          );
        }
        if (entry.env !== undefined && typeof entry.env !== "string") {
          throw new BoardImportError(
            `Card at index ${index} has an invalid credential env at index ${credentialIndex}`
          );
        }
        if (entry.username !== undefined && typeof entry.username !== "string") {
          throw new BoardImportError(
            `Card at index ${index} has an invalid credential username at index ${credentialIndex}`
          );
        }
        if (entry.password !== undefined && typeof entry.password !== "string") {
          throw new BoardImportError(
            `Card at index ${index} has an invalid credential password at index ${credentialIndex}`
          );
        }
      });
    }
  }
}

export function validateBoardPayload(parsed: unknown): LegacyBoard {
  if (!parsed || typeof parsed !== "object") {
    throw new BoardImportError("Board data must be a JSON object");
  }

  const board = parsed as Record<string, unknown>;
  if (!Array.isArray(board.cards)) {
    throw new BoardImportError("Board data must include a cards array");
  }

  const schemaVersion = board.schemaVersion;
  if (
    schemaVersion !== undefined &&
    schemaVersion !== 1 &&
    schemaVersion !== 2 &&
    schemaVersion !== 3 &&
    schemaVersion !== 4 &&
    schemaVersion !== 5
  ) {
    throw new BoardImportError("Board schemaVersion must be between 1 and 5");
  }

  const version = schemaVersion ?? 1;

  if (version <= 4) {
    if (!Array.isArray(board.lanes)) {
      throw new BoardImportError("Board data must include a lanes array");
    }
    board.lanes.forEach((lane, index) => validateLane(lane, index));
  }

  board.cards.forEach((card, index) => validateCard(card, index, version));

  if (version <= 4) {
    const laneIds = new Set((board.lanes as LegacyLane[]).map((lane) => lane.id));
    board.cards.forEach((card, index) => {
      const laneId = (card as LegacyCard).laneId;
      if (!laneId || !laneIds.has(laneId)) {
        throw new BoardImportError(`Card at index ${index} references an unknown lane`);
      }
    });
  }

  return board as LegacyBoard;
}

/** Convert legacy metadata (single username/password) into the credentials list. */
export function migrateCardMetadata(metadata: Record<string, unknown> | undefined): CardMetadata {
  const meta = metadata ?? {};
  const result: CardMetadata = {};

  if (typeof meta.stagingUrl === "string" && meta.stagingUrl) {
    result.stagingUrl = meta.stagingUrl;
  }
  if (typeof meta.productionUrl === "string" && meta.productionUrl) {
    result.productionUrl = meta.productionUrl;
  }

  if (Array.isArray(meta.credentials)) {
    const credentials = meta.credentials
      .map((credential) => normalizeCredential(credential))
      .filter((credential) => credential.username || credential.password);
    if (credentials.length > 0) result.credentials = credentials;
  } else if (typeof meta.username === "string" && meta.username) {
    result.credentials = [
      {
        id: createId(),
        env: LEGACY_CREDENTIAL_ENV,
        username: meta.username,
        password: typeof meta.password === "string" ? meta.password : "",
      },
    ];
  }

  return result;
}

export function migrateValidatedBoard(
  board: LegacyBoard,
  fallbackEditor: EditorType = "vscode"
): BoardState {
  if (board.schemaVersion === 5 && isBoardState(board)) {
    return board;
  }

  const lanes: LegacyLane[] = Array.isArray(board.lanes) ? board.lanes : [];
  const laneOrder = new Map(lanes.map((lane) => [lane.id, lane.order]));

  const cards = board.cards
    .slice()
    .sort((a, b) => {
      const laneDelta = (laneOrder.get(a.laneId ?? "") ?? 0) - (laneOrder.get(b.laneId ?? "") ?? 0);
      if (laneDelta !== 0) return laneDelta;
      return a.order - b.order;
    })
    .map((card, index) => ({
      id: card.id,
      order: index,
      name: card.name,
      path: card.path,
      editor: normalizeEditor(card.editor, fallbackEditor),
      color: card.color,
      metadata: migrateCardMetadata(card.metadata),
    }));

  return {
    schemaVersion: 5,
    cards,
  };
}

export function migrateBoard(raw: unknown, fallbackEditor: EditorType = "vscode"): BoardState {
  if (!raw || typeof raw !== "object") {
    return createDefaultBoard();
  }

  const board = raw as LegacyBoard;
  if (!Array.isArray(board.cards)) {
    return createDefaultBoard();
  }

  try {
    validateBoardPayload(raw);
    return migrateValidatedBoard(board, fallbackEditor);
  } catch {
    return createDefaultBoard();
  }
}
