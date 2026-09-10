import { describe, expect, it } from "vitest";
import {
  BoardImportError,
  LEGACY_CREDENTIAL_ENV,
  migrateBoard,
  migrateCardMetadata,
  migrateValidatedBoard,
  normalizeEditor,
  validateBoardPayload,
} from "./board";

const lane = { id: "lane-1", title: "Active", order: 0 };

const baseV5Board = {
  schemaVersion: 5 as const,
  cards: [
    {
      id: "card-1",
      order: 0,
      name: "My App",
      path: "/Users/dev/my-app",
      editor: "vscode" as const,
    },
  ],
};

const v4Board = {
  schemaVersion: 4 as const,
  lanes: [lane],
  cards: [
    {
      id: "card-1",
      laneId: "lane-1",
      order: 0,
      name: "My App",
      path: "/Users/dev/my-app",
      editor: "cursor" as const,
    },
  ],
};

describe("validateBoardPayload", () => {
  it("accepts valid v5 board data without lanes", () => {
    expect(validateBoardPayload(baseV5Board)).toEqual(baseV5Board);
  });

  it("accepts v4 board data with lanes", () => {
    expect(() => validateBoardPayload(v4Board)).not.toThrow();
  });

  it("accepts finder editor in v3 board", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 3,
        lanes: [lane],
        cards: [
          {
            id: "card-1",
            laneId: "lane-1",
            order: 0,
            name: "Finder Proj",
            path: "/Users/dev/finder-proj",
            editor: "finder",
          },
        ],
      })
    ).not.toThrow();
  });

  it("accepts terminal editor in v3 board", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 3,
        lanes: [lane],
        cards: [
          {
            id: "card-1",
            laneId: "lane-1",
            order: 0,
            name: "Term Proj",
            path: "/Users/dev/term-proj",
            editor: "terminal",
          },
        ],
      })
    ).not.toThrow();
  });

  it("rejects unknown editor in v3 board", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 3,
        lanes: [lane],
        cards: [
          {
            id: "card-1",
            laneId: "lane-1",
            order: 0,
            name: "Bad",
            path: "/tmp",
            editor: "sublime",
          },
        ],
      })
    ).toThrow(BoardImportError);
  });

  it("rejects v4 board missing the lanes array", () => {
    expect(() => validateBoardPayload({ schemaVersion: 4, cards: [] })).toThrow(BoardImportError);
  });

  it("rejects missing cards array", () => {
    expect(() => validateBoardPayload({ schemaVersion: 5, lanes: [] })).toThrow(BoardImportError);
  });

  it("rejects malformed cards", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 3,
        lanes: [lane],
        cards: [{ id: "card-1", laneId: "lane-1" }],
      })
    ).toThrow(BoardImportError);
  });

  it("rejects v5 cards with a missing path", () => {
    expect(() =>
      validateBoardPayload({ schemaVersion: 5, cards: [{ id: "card-1", order: 0, name: "X" }] })
    ).toThrow(BoardImportError);
  });

  it("rejects cards referencing unknown lanes", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 3,
        lanes: [lane],
        cards: [
          {
            id: "card-1",
            laneId: "missing-lane",
            order: 0,
            name: "My App",
            path: "/Users/dev/my-app",
            editor: "cursor",
          },
        ],
      })
    ).toThrow(BoardImportError);
  });

  it("accepts cards with credentials metadata", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 5,
        cards: [
          {
            id: "card-1",
            order: 0,
            name: "Meta App",
            path: "/Users/dev/meta",
            editor: "vscode",
            metadata: {
              stagingUrl: "https://staging.example.com",
              credentials: [
                { id: "c1", env: "测试环境", username: "admin", password: "secret" },
                { id: "c2", env: "生产环境", username: "root", password: "pw" },
              ],
            },
          },
        ],
      })
    ).not.toThrow();
  });

  it("rejects credentials that are not an array", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 5,
        cards: [
          {
            id: "card-1",
            order: 0,
            name: "Bad",
            path: "/Users/dev/bad",
            editor: "vscode",
            metadata: { credentials: { env: "生产环境" } },
          },
        ],
      })
    ).toThrow(BoardImportError);
  });

  it("rejects credentials with non-string values", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 5,
        cards: [
          {
            id: "card-1",
            order: 0,
            name: "Bad",
            path: "/Users/dev/bad",
            editor: "vscode",
            metadata: { credentials: [{ env: "生产环境", username: 123 }] },
          },
        ],
      })
    ).toThrow(BoardImportError);
  });

  it("rejects non-object metadata", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 5,
        cards: [
          {
            id: "card-1",
            order: 0,
            name: "Bad Meta",
            path: "/Users/dev/bad-meta",
            editor: "vscode",
            metadata: "invalid",
          },
        ],
      })
    ).toThrow(BoardImportError);
  });

  it("rejects unknown metadata fields", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 5,
        cards: [
          {
            id: "card-1",
            order: 0,
            name: "Bad Meta Field",
            path: "/Users/dev/bad-meta",
            editor: "vscode",
            metadata: { apiKey: "secret" },
          },
        ],
      })
    ).toThrow(BoardImportError);
  });

  it("accepts v5 schema version", () => {
    expect(() => validateBoardPayload({ schemaVersion: 5, cards: [] })).not.toThrow();
  });

  it("rejects unknown schema version", () => {
    expect(() => validateBoardPayload({ schemaVersion: 6, cards: [] })).toThrow(BoardImportError);
  });
});

describe("migrateCardMetadata", () => {
  it("converts legacy username/password into a single credential", () => {
    const meta = migrateCardMetadata({ username: "admin", password: "secret" });
    expect(meta.credentials).toHaveLength(1);
    expect(meta.credentials?.[0]?.env).toBe(LEGACY_CREDENTIAL_ENV);
    expect(meta.credentials?.[0]?.username).toBe("admin");
    expect(meta.credentials?.[0]?.password).toBe("secret");
  });

  it("keeps existing credentials untouched", () => {
    const meta = migrateCardMetadata({
      credentials: [{ id: "c1", env: "生产环境", username: "root", password: "pw" }],
      username: "legacy",
    });
    expect(meta.credentials).toHaveLength(1);
    expect(meta.credentials?.[0]?.username).toBe("root");
  });

  it("drops credentials without username or password", () => {
    const meta = migrateCardMetadata({
      credentials: [{ id: "c1", env: "生产环境", username: "", password: "" }],
    });
    expect(meta.credentials).toBeUndefined();
  });

  it("preserves urls", () => {
    const meta = migrateCardMetadata({
      stagingUrl: "https://staging.example.com",
      productionUrl: "https://prod.example.com",
    });
    expect(meta.stagingUrl).toBe("https://staging.example.com");
    expect(meta.productionUrl).toBe("https://prod.example.com");
  });
});

describe("migrateValidatedBoard", () => {
  it("migrates v1 cards and removes legacy fields", () => {
    const migrated = migrateValidatedBoard({
      schemaVersion: 1,
      lanes: [lane],
      cards: [
        {
          id: "card-1",
          laneId: "lane-1",
          order: 0,
          name: "Legacy App",
          path: "/Users/dev/legacy",
          editor: "custom",
          openMode: "editor",
          customCommand: "open -a Cursor",
        },
      ],
    });

    expect(migrated.schemaVersion).toBe(5);
    expect(migrated).not.toHaveProperty("lanes");
    expect(migrated.cards[0]).toMatchObject({
      id: "card-1",
      order: 0,
      name: "Legacy App",
      path: "/Users/dev/legacy",
      editor: "vscode",
    });
    expect(migrated.cards[0]).not.toHaveProperty("laneId");
  });

  it("flattens lanes into a single ordered card list", () => {
    const migrated = migrateValidatedBoard({
      schemaVersion: 4,
      lanes: [
        { id: "lane-a", title: "A", order: 0 },
        { id: "lane-b", title: "B", order: 1 },
      ],
      cards: [
        {
          id: "card-1",
          laneId: "lane-a",
          order: 0,
          name: "First",
          path: "/Users/dev/first",
          editor: "vscode",
        },
        {
          id: "card-2",
          laneId: "lane-b",
          order: 0,
          name: "Second",
          path: "/Users/dev/second",
          editor: "cursor",
        },
        {
          id: "card-3",
          laneId: "lane-a",
          order: 1,
          name: "Third",
          path: "/Users/dev/third",
          editor: "cursor",
        },
      ],
    });

    expect(migrated.cards.map((card) => card.name)).toEqual(["First", "Third", "Second"]);
    expect(migrated.cards.map((card) => card.order)).toEqual([0, 1, 2]);
  });

  it("adds empty metadata to migrated cards without metadata", () => {
    const migrated = migrateValidatedBoard({
      schemaVersion: 4,
      lanes: [lane],
      cards: [
        {
          id: "card-1",
          laneId: "lane-1",
          order: 0,
          name: "No Meta",
          path: "/Users/dev/no-meta",
          editor: "vscode",
        },
      ],
    });

    expect(migrated.schemaVersion).toBe(5);
    expect(migrated.cards[0]?.metadata).toEqual({});
  });

  it("passes through v5 board state unchanged", () => {
    const v5Board = {
      schemaVersion: 5 as const,
      cards: [
        {
          id: "card-1",
          order: 0,
          name: "V5 Card",
          path: "/Users/dev/v5",
          editor: "vscode" as const,
          metadata: {
            productionUrl: "https://prod.example.com",
            credentials: [{ id: "c1", env: "生产环境", username: "root", password: "pw" }],
          },
        },
      ],
    };
    const migrated = migrateValidatedBoard(v5Board);
    expect(migrated.schemaVersion).toBe(5);
    expect(migrated.cards[0]?.metadata?.productionUrl).toBe("https://prod.example.com");
    expect(migrated.cards[0]?.metadata?.credentials).toHaveLength(1);
  });
});

describe("migrateBoard load recovery", () => {
  it("falls back to a default board for corrupt load data", () => {
    const board = migrateBoard({ invalid: true });
    expect(board.schemaVersion).toBe(5);
    expect(board.cards).toHaveLength(0);
    expect(board).not.toHaveProperty("lanes");
  });
});

describe("normalizeEditor", () => {
  it("normalizes known editors and falls back to vscode", () => {
    expect(normalizeEditor("vscode")).toBe("vscode");
    expect(normalizeEditor("cursor")).toBe("cursor");
    expect(normalizeEditor("finder")).toBe("finder");
    expect(normalizeEditor("terminal")).toBe("terminal");
    expect(normalizeEditor("custom")).toBe("vscode");
    expect(normalizeEditor(undefined)).toBe("vscode");
  });
});
