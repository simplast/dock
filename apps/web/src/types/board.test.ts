import { describe, expect, it } from "vitest";
import {
  BoardImportError,
  migrateBoard,
  migrateValidatedBoard,
  normalizeEditor,
  validateBoardPayload,
} from "./board";

const lane = { id: "lane-1", title: "Active", order: 0 };

const baseV4Board = {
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
  it("accepts valid v4 board data", () => {
    expect(validateBoardPayload(baseV4Board)).toEqual(baseV4Board);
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

  it("rejects missing lanes array", () => {
    expect(() => validateBoardPayload({ cards: [] })).toThrow(BoardImportError);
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

  it("accepts cards with valid metadata", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 4,
        lanes: [lane],
        cards: [
          {
            id: "card-1",
            laneId: "lane-1",
            order: 0,
            name: "Meta App",
            path: "/Users/dev/meta",
            editor: "cursor",
            metadata: {
              stagingUrl: "https://staging.example.com",
              productionUrl: "https://prod.example.com",
              username: "admin",
              password: "secret",
            },
          },
        ],
      })
    ).not.toThrow();
  });

  it("accepts cards with partial metadata", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 4,
        lanes: [lane],
        cards: [
          {
            id: "card-1",
            laneId: "lane-1",
            order: 0,
            name: "Partial Meta",
            path: "/Users/dev/partial",
            editor: "cursor",
            metadata: { stagingUrl: "https://staging.example.com" },
          },
        ],
      })
    ).not.toThrow();
  });

  it("rejects cards with non-object metadata", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 4,
        lanes: [lane],
        cards: [
          {
            id: "card-1",
            laneId: "lane-1",
            order: 0,
            name: "Bad Meta",
            path: "/Users/dev/bad-meta",
            editor: "cursor",
            metadata: "invalid",
          },
        ],
      })
    ).toThrow(BoardImportError);
  });

  it("rejects cards with non-string metadata values", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 4,
        lanes: [lane],
        cards: [
          {
            id: "card-1",
            laneId: "lane-1",
            order: 0,
            name: "Bad Meta Type",
            path: "/Users/dev/bad-meta",
            editor: "cursor",
            metadata: { username: 123 },
          },
        ],
      })
    ).toThrow(BoardImportError);
  });

  it("rejects cards with unknown metadata fields", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 4,
        lanes: [lane],
        cards: [
          {
            id: "card-1",
            laneId: "lane-1",
            order: 0,
            name: "Bad Meta Field",
            path: "/Users/dev/bad-meta",
            editor: "cursor",
            metadata: { apiKey: "secret" },
          },
        ],
      })
    ).toThrow(BoardImportError);
  });

  it("accepts array metadata as invalid", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 4,
        lanes: [lane],
        cards: [
          {
            id: "card-1",
            laneId: "lane-1",
            order: 0,
            name: "Array Meta",
            path: "/Users/dev/array-meta",
            editor: "cursor",
            metadata: ["not", "object"],
          },
        ],
      })
    ).toThrow(BoardImportError);
  });

  it("accepts v4 schema version", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 4,
        lanes: [lane],
        cards: [],
      })
    ).not.toThrow();
  });

  it("rejects unknown schema version", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 5,
        lanes: [lane],
        cards: [],
      })
    ).toThrow(BoardImportError);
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

    expect(migrated.schemaVersion).toBe(4);
    expect(migrated.cards[0]).toEqual({
      id: "card-1",
      laneId: "lane-1",
      order: 0,
      name: "Legacy App",
      path: "/Users/dev/legacy",
      editor: "cursor",
      color: undefined,
      metadata: {},
    });
  });

  it("migrates v2 board to v3 preserving all data", () => {
    const migrated = migrateValidatedBoard({
      schemaVersion: 2,
      lanes: [lane],
      cards: [
        {
          id: "card-1",
          laneId: "lane-1",
          order: 0,
          name: "V2 App",
          path: "/Users/dev/v2app",
          editor: "vscode",
        },
      ],
    });

    expect(migrated.schemaVersion).toBe(4);
    expect(migrated.cards[0]?.editor).toBe("vscode");
    expect(migrated.cards[0]?.name).toBe("V2 App");
    expect(migrated.lanes).toEqual([lane]);
  });

  it("preserves lane and card ordering during migration", () => {
    const migrated = migrateValidatedBoard({
      schemaVersion: 1,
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
      ],
    });

    expect(migrated.lanes).toHaveLength(2);
    expect(migrated.cards.map((card) => card.name)).toEqual(["First", "Second"]);
  });

  it("adds empty metadata to migrated cards without metadata", () => {
    const migrated = migrateValidatedBoard({
      schemaVersion: 3,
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

    expect(migrated.schemaVersion).toBe(4);
    expect(migrated.cards[0]?.metadata).toEqual({});
  });

  it("preserves existing metadata during migration", () => {
    const migrated = migrateValidatedBoard({
      schemaVersion: 3,
      lanes: [lane],
      cards: [
        {
          id: "card-1",
          laneId: "lane-1",
          order: 0,
          name: "With Meta",
          path: "/Users/dev/with-meta",
          editor: "vscode",
          metadata: {
            stagingUrl: "https://staging.example.com",
            username: "admin",
          },
        },
      ],
    });

    expect(migrated.schemaVersion).toBe(4);
    expect(migrated.cards[0]?.metadata?.stagingUrl).toBe("https://staging.example.com");
    expect(migrated.cards[0]?.metadata?.username).toBe("admin");
    expect(migrated.cards[0]?.metadata?.productionUrl).toBeUndefined();
    expect(migrated.cards[0]?.metadata?.password).toBeUndefined();
  });

  it("passes through v4 board state unchanged", () => {
    const v4Board = {
      schemaVersion: 4 as const,
      lanes: [lane],
      cards: [
        {
          id: "card-1",
          laneId: "lane-1",
          order: 0,
          name: "V4 Card",
          path: "/Users/dev/v4",
          editor: "cursor",
          metadata: {
            productionUrl: "https://prod.example.com",
            password: "secret",
          },
        },
      ],
    };
    const migrated = migrateValidatedBoard(v4Board);
    expect(migrated.schemaVersion).toBe(4);
    expect(migrated.cards[0]?.metadata?.productionUrl).toBe("https://prod.example.com");
  });
});

describe("migrateBoard load recovery", () => {
  it("falls back to default board for corrupt load data", () => {
    const board = migrateBoard({ invalid: true });
    expect(board.schemaVersion).toBe(4);
    expect(board.lanes).toHaveLength(1);
    expect(board.lanes[0]?.title).toBe("Active");
    expect(board.cards).toHaveLength(0);
  });
});

describe("normalizeEditor", () => {
  it("normalizes known editors and falls back to cursor", () => {
    expect(normalizeEditor("vscode")).toBe("vscode");
    expect(normalizeEditor("finder")).toBe("finder");
    expect(normalizeEditor("terminal")).toBe("terminal");
    expect(normalizeEditor("custom")).toBe("cursor");
  });
});
