import {
  BOARD_STORAGE_KEY,
  createDefaultBoard,
  migrateBoard,
  type BoardState,
} from "../types/board";

/**
 * Persistence backends.
 *
 * localStorage is the zero-setup baseline and the safety net. The file backend
 * (a tiny local server) writes to data/board.json inside the repo so the board
 * survives browser cache clears and can be versioned in git.
 */

export type BoardSource = "file" | "local" | "default";

const API_BASE = "/api/board";

/**
 * Whether the board server is actually reachable.
 *
 * Checking the protocol is not enough: any http(s) origin would pass, and every
 * save would fire a request that is guaranteed to fail. So we probe once and
 * cache the answer.
 *
 * board-server.mjs answers HEAD /api/board with 200 — that is the contract we
 * probe for. Anything else (404 from an unrelated static host, 500 from a proxy
 * whose upstream is down, or a network error) means "no file backend", so we
 * fall back to localStorage instead of writing into the void.
 */
let backendProbe: Promise<boolean> | null = null;

export function fileBackendEnabled(): Promise<boolean> {
  if (typeof fetch !== "function" || typeof location === "undefined") {
    return Promise.resolve(false);
  }
  if (location.protocol === "file:") return Promise.resolve(false);

  if (!backendProbe) {
    backendProbe = fetch(API_BASE, {
      method: "HEAD",
      headers: { Accept: "application/json" },
      cache: "no-store",
    })
      .then((response) => response.status === 200)
      .catch(() => false);
  }

  return backendProbe;
}

/** Test seam: forget the cached probe result. */
export function resetBackendProbe(): void {
  backendProbe = null;
}

export async function loadBoardFromFile(): Promise<BoardState | null> {
  const response = await fetch(API_BASE, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Board server responded ${response.status}`);
  }

  const parsed: unknown = await response.json();
  return migrateBoard(parsed);
}

export async function saveBoardToFile(board: BoardState): Promise<void> {
  const response = await fetch(API_BASE, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(board, null, 2),
  });

  if (!response.ok) {
    throw new Error(`Board server responded ${response.status}`);
  }
}

export function loadBoardFromLocal(): BoardState {
  try {
    const raw = localStorage.getItem(BOARD_STORAGE_KEY);
    if (!raw) return createDefaultBoard();

    const parsed: unknown = JSON.parse(raw);
    return migrateBoard(parsed);
  } catch {
    return createDefaultBoard();
  }
}

export function saveBoardToLocal(board: BoardState): void {
  try {
    localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(board));
  } catch {
    /* quota or private mode — the file backend is the durable copy */
  }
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
