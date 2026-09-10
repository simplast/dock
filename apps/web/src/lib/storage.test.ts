import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BoardImportError } from "../types/board";
import { parseBoardImport } from "./storage";
import {
  fileBackendEnabled,
  loadBoardFromFile,
  loadBoardFromLocal,
  resetBackendProbe,
  saveBoardToFile,
  saveBoardToLocal,
} from "./storageBackend";
import { loadBoard, saveBoard } from "./storage";

const validV5Import = JSON.stringify({
  schemaVersion: 5,
  cards: [
    {
      id: "card-1",
      order: 0,
      name: "Imported App",
      path: "/Users/dev/imported",
      editor: "vscode",
      metadata: {
        credentials: [
          { id: "c1", env: "测试环境", username: "tester", password: "pw1" },
          { id: "c2", env: "生产环境", username: "admin", password: "pw2" },
        ],
      },
    },
  ],
});

const validV4Import = JSON.stringify({
  schemaVersion: 4,
  lanes: [{ id: "lane-1", title: "Active", order: 0 }],
  cards: [
    {
      id: "card-1",
      laneId: "lane-1",
      order: 0,
      name: "V4 App",
      path: "/Users/dev/v4app",
      editor: "vscode",
      metadata: { username: "admin", password: "secret" },
    },
  ],
});

const validV2Import = JSON.stringify({
  schemaVersion: 2,
  lanes: [{ id: "lane-1", title: "Active", order: 0 }],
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
  it("imports valid v5 board data", () => {
    const board = parseBoardImport(validV5Import);
    expect(board.schemaVersion).toBe(5);
    expect(board.cards[0]?.name).toBe("Imported App");
    expect(board.cards[0]?.metadata?.credentials).toHaveLength(2);
  });

  it("imports and migrates valid v4 board data to v5", () => {
    const board = parseBoardImport(validV4Import);
    expect(board.schemaVersion).toBe(5);
    expect(board).not.toHaveProperty("lanes");
    expect(board.cards[0]).not.toHaveProperty("laneId");
    expect(board.cards[0]?.metadata?.credentials).toEqual([
      { id: expect.any(String), env: "默认", username: "admin", password: "secret" },
    ]);
  });

  it("imports and migrates valid v2 board data to v5", () => {
    const board = parseBoardImport(validV2Import);
    expect(board.schemaVersion).toBe(5);
    expect(board.cards[0]?.editor).toBe("vscode");
  });

  it("imports and migrates valid v1 board data to v5", () => {
    const board = parseBoardImport(validV1Import);
    expect(board.schemaVersion).toBe(5);
    expect(board.cards[0]?.editor).toBe("vscode");
  });

  it("rejects invalid JSON", () => {
    expect(() => parseBoardImport("{not-json")).toThrow(BoardImportError);
  });

  it("rejects payloads missing the cards array", () => {
    expect(() => parseBoardImport(JSON.stringify({ schemaVersion: 5 }))).toThrow(BoardImportError);
  });

  it("rejects v4 payloads missing the lanes array", () => {
    expect(() =>
      parseBoardImport(JSON.stringify({ schemaVersion: 4, cards: [] }))
    ).toThrow(BoardImportError);
  });

  it("rejects malformed card entries", () => {
    expect(() =>
      parseBoardImport(
        JSON.stringify({
          schemaVersion: 5,
          cards: [{ id: "card-1" }],
        })
      )
    ).toThrow(BoardImportError);
  });
});

/**
 * `fileBackendEnabled()` probes the server through the `location` and `fetch`
 * globals, so stub those to steer the real code path instead of mocking the
 * module. The probe result is cached, so it must be reset per test.
 */
function enableFileBackend() {
  vi.stubGlobal("location", { protocol: "https:" });
  resetBackendProbe();
}

/** Build a fetch stub that routes by method, so the HEAD probe is handled. */
function fetchStub(handlers: {
  head?: () => Promise<Response> | Response;
  get?: () => Promise<Response> | Response;
  put?: () => Promise<Response> | Response;
}) {
  return vi.fn(async (_url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    if (method === "HEAD") return handlers.head ? handlers.head() : new Response(null, { status: 200 });
    if (method === "PUT") return handlers.put ? handlers.put() : new Response("{}", { status: 200 });
    return handlers.get ? handlers.get() : new Response("{}", { status: 404 });
  });
}

/** Minimal localStorage + fetch stubs so the backend logic can be unit tested. */
function stubLocalStorage() {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
    clear: () => store.clear(),
  });
  return store;
}

describe("loadBoard backend resolution", () => {
  beforeEach(() => {
    stubLocalStorage();
    resetBackendProbe();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const fileBoard = {
    schemaVersion: 5,
    cards: [{ id: "f1", order: 0, name: "From file", path: "/tmp/f", editor: "vscode" }],
  };

  const localBoard = {
    schemaVersion: 5,
    cards: [{ id: "l1", order: 0, name: "From local", path: "/tmp/l", editor: "vscode" }],
  };

  it("prefers the file backend when it has data", async () => {
    enableFileBackend();
    vi.stubGlobal(
      "fetch",
      fetchStub({ get: () => new Response(JSON.stringify(fileBoard), { status: 200 }) })
    );

    const result = await loadBoard();
    expect(result.source).toBe("file");
    expect(result.board.cards[0]?.name).toBe("From file");
  });

  it("does not use the file backend when the probe fails", async () => {
    enableFileBackend();
    localStorage.setItem("dock:v1:board", JSON.stringify(localBoard));
    const fetchMock = vi.fn(async () => {
      throw new Error("offline");
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await loadBoard();
    expect(result.source).toBe("local");
    // Only the probe ran — no GET/PUT against a server that is not there.
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe("HEAD");
  });

  it("seeds the file from localStorage when the file is missing", async () => {
    enableFileBackend();
    localStorage.setItem("dock:v1:board", JSON.stringify(localBoard));

    const put = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchStub({ get: () => new Response("{}", { status: 404 }), put }));

    const result = await loadBoard();
    expect(result.board.cards[0]?.name).toBe("From local");
    expect(result.source).toBe("file");
    expect(put).toHaveBeenCalled();
  });

  it("falls back to localStorage when the file backend errors", async () => {
    enableFileBackend();
    localStorage.setItem("dock:v1:board", JSON.stringify(localBoard));
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      })
    );

    const result = await loadBoard();
    expect(result.source).toBe("local");
    expect(result.board.cards[0]?.name).toBe("From local");
  });

  it("returns a default board when nothing is stored anywhere", async () => {
    enableFileBackend();
    vi.stubGlobal("fetch", fetchStub({ get: () => new Response("{}", { status: 404 }) }));

    const result = await loadBoard();
    expect(result.source).toBe("default");
    expect(result.board.cards).toHaveLength(0);
  });
});

describe("saveBoard", () => {
  beforeEach(() => {
    stubLocalStorage();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("reports the file backend on success", async () => {
    enableFileBackend();
    vi.stubGlobal("fetch", fetchStub({ put: () => new Response("{}", { status: 200 }) }));

    const board = parseBoardImport(validV5Import);
    expect(await saveBoard(board)).toBe("file");
  });

  it("caches the probe so repeated saves do not re-probe", async () => {
    enableFileBackend();
    const fetchMock = fetchStub({ put: () => new Response("{}", { status: 200 }) });
    vi.stubGlobal("fetch", fetchMock);

    const board = parseBoardImport(validV5Import);
    await saveBoard(board);
    await saveBoard(board);

    // One HEAD probe + two PUTs.
    expect(fetchMock.mock.calls.filter((c) => c[1]?.method === "HEAD")).toHaveLength(1);
    expect(fetchMock.mock.calls.filter((c) => c[1]?.method === "PUT")).toHaveLength(2);
  });

  it("reports local when the write fails but keeps the local mirror", async () => {
    enableFileBackend();
    vi.stubGlobal(
      "fetch",
      fetchStub({ put: () => Promise.reject(new Error("offline")) })
    );

    const board = parseBoardImport(validV5Import);
    expect(await saveBoard(board)).toBe("local");
    expect(localStorage.getItem("dock:v1:board")).toBeTruthy();
  });
});

describe("storageBackend primitives", () => {
  beforeEach(() => {
    stubLocalStorage();
    resetBackendProbe();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("detects the backend when the probe succeeds", async () => {
    enableFileBackend();
    vi.stubGlobal("fetch", fetchStub({}));
    await expect(fileBackendEnabled()).resolves.toBe(true);
  });

  it("reports no backend when the probe is rejected", async () => {
    enableFileBackend();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      })
    );
    await expect(fileBackendEnabled()).resolves.toBe(false);
  });

  it("reports no backend when a proxy or static host answers non-200", async () => {
    // Regression: a dev proxy whose upstream died returns 500, and a plain
    // static host returns 404. Neither is our board server.
    enableFileBackend();
    vi.stubGlobal("fetch", fetchStub({ head: () => new Response(null, { status: 500 }) }));
    await expect(fileBackendEnabled()).resolves.toBe(false);

    resetBackendProbe();
    vi.stubGlobal("fetch", fetchStub({ head: () => new Response(null, { status: 404 }) }));
    await expect(fileBackendEnabled()).resolves.toBe(false);
  });

  it("reports no backend when served from the file: protocol", async () => {
    resetBackendProbe();
    vi.stubGlobal("location", { protocol: "file:" });
    vi.stubGlobal("fetch", fetchStub({}));
    await expect(fileBackendEnabled()).resolves.toBe(false);
  });

  it("returns null for a 404 board file", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 404 }))
    );
    await expect(loadBoardFromFile()).resolves.toBeNull();
  });

  it("throws on a server error response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 500 }))
    );
    await expect(loadBoardFromFile()).rejects.toThrow(/500/);
  });

  it("throws when a PUT fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 500 }))
    );
    await expect(saveBoardToFile({ schemaVersion: 5, cards: [] })).rejects.toThrow(/500/);
  });

  it("round-trips through localStorage", () => {
    const board = parseBoardImport(validV5Import);
    saveBoardToLocal(board);
    expect(loadBoardFromLocal().cards[0]?.name).toBe("Imported App");
  });

  it("recovers from corrupt localStorage by returning a default board", () => {
    localStorage.setItem("dock:v1:board", "{not json");
    expect(loadBoardFromLocal()).toEqual({ schemaVersion: 5, cards: [] });
  });
});
