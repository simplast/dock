import { describe, expect, it } from "vitest";
import {
  BoardImportError,
  migrateBoard,
  migrateValidatedBoard,
  normalizeEditor,
  validateBoardPayload,
} from "./board";

const lane = { id: "lane-1", title: "Active", order: 0 };

const baseV2Board = {
  schemaVersion: 2 as const,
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
  it("accepts valid v2 board data", () => {
    expect(validateBoardPayload(baseV2Board)).toEqual(baseV2Board);
  });

  it("rejects missing lanes array", () => {
    expect(() => validateBoardPayload({ cards: [] })).toThrow(BoardImportError);
  });

  it("rejects malformed cards", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 2,
        lanes: [lane],
        cards: [{ id: "card-1", laneId: "lane-1" }],
      })
    ).toThrow(BoardImportError);
  });

  it("rejects cards referencing unknown lanes", () => {
    expect(() =>
      validateBoardPayload({
        schemaVersion: 2,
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

    expect(migrated.schemaVersion).toBe(2);
    expect(migrated.cards[0]).toEqual({
      id: "card-1",
      laneId: "lane-1",
      order: 0,
      name: "Legacy App",
      path: "/Users/dev/legacy",
      editor: "cursor",
      color: undefined,
    });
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
});

describe("migrateBoard load recovery", () => {
  it("falls back to default board for corrupt load data", () => {
    const board = migrateBoard({ invalid: true });
    expect(board.schemaVersion).toBe(2);
    expect(board.lanes).toHaveLength(1);
    expect(board.lanes[0]?.title).toBe("Active");
    expect(board.cards).toHaveLength(0);
  });
});

describe("normalizeEditor", () => {
  it("normalizes vscode and falls back to cursor", () => {
    expect(normalizeEditor("vscode")).toBe("vscode");
    expect(normalizeEditor("custom")).toBe("cursor");
  });
});
