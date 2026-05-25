import { describe, expect, it } from "vitest";
import { BoardImportError } from "../types/board";
import { parseBoardImport } from "./storage";

const validV2Import = JSON.stringify({
  schemaVersion: 2,
  lanes: [{ id: "lane-1", title: "Active", order: 0 }],
  cards: [
    {
      id: "card-1",
      laneId: "lane-1",
      order: 0,
      name: "Imported App",
      path: "/Users/dev/imported",
      editor: "vscode",
    },
  ],
});

const validV1Import = JSON.stringify({
  schemaVersion: 1,
  lanes: [{ id: "lane-1", title: "Active", order: 0 }],
  cards: [
    {
      id: "card-1",
      laneId: "lane-1",
      order: 0,
      name: "Legacy App",
      path: "/Users/dev/legacy",
      editor: "custom",
      openMode: "editor",
    },
  ],
});

describe("parseBoardImport", () => {
  it("imports valid v2 board data", () => {
    const board = parseBoardImport(validV2Import);
    expect(board.schemaVersion).toBe(2);
    expect(board.cards[0]?.editor).toBe("vscode");
    expect(board.cards[0]?.name).toBe("Imported App");
  });

  it("imports and migrates valid v1 board data", () => {
    const board = parseBoardImport(validV1Import);
    expect(board.schemaVersion).toBe(2);
    expect(board.cards[0]?.editor).toBe("cursor");
  });

  it("rejects invalid JSON", () => {
    expect(() => parseBoardImport("{not-json")).toThrow(BoardImportError);
  });

  it("rejects payloads missing lanes and cards arrays", () => {
    expect(() => parseBoardImport(JSON.stringify({ schemaVersion: 2 }))).toThrow(
      BoardImportError
    );
  });

  it("rejects malformed card entries", () => {
    expect(() =>
      parseBoardImport(
        JSON.stringify({
          schemaVersion: 2,
          lanes: [{ id: "lane-1", title: "Active", order: 0 }],
          cards: [{ id: "card-1" }],
        })
      )
    ).toThrow(BoardImportError);
  });
});
