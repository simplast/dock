/**
 * Folder picking for the "browse" button next to the path field.
 *
 * Preferred path is the File System Access API `showDirectoryPicker()`, which
 * returns a real directory handle. Chromium exposes `getParentHandle()` (needed
 * to build an absolute POSIX path) only behind a flag, so when it is missing we
 * fall back to resolving the picked folder name against a parent folder the
 * user provides once (cached in localStorage).
 */

const ROOT_STORAGE_KEY = "dock:v1:fs-root";
/** Safety cap for the parent-handle walk (a sane filesystem depth). */
const MAX_PATH_DEPTH = 64;

type DirectoryHandle = FileSystemDirectoryHandle & {
  getParentHandle?: () => Promise<DirectoryHandle | null>;
};

export type PickedFolder = {
  /** Absolute POSIX path, e.g. /Users/doer/dev/dock */
  path: string;
  /** False when the path was resolved relative to a user-provided parent. */
  exact: boolean;
  /** Folder name, useful when asking the user for the parent folder. */
  name: string;
};

export function supportsDirectoryPicker(): boolean {
  return typeof window !== "undefined" && "showDirectoryPicker" in window;
}

export function getStoredRoot(): string {
  try {
    return localStorage.getItem(ROOT_STORAGE_KEY) ?? "/Users";
  } catch {
    return "/Users";
  }
}

export function setStoredRoot(root: string): void {
  try {
    localStorage.setItem(ROOT_STORAGE_KEY, root.replace(/\/+$/, "") || "/");
  } catch {
    /* ignore */
  }
}

/** Resolve a picked folder name against a parent folder. */
export function joinPath(parent: string, name: string): string {
  return `${parent.replace(/\/+$/, "")}/${name}`;
}

export async function pickFolder(): Promise<PickedFolder | null> {
  if (!supportsDirectoryPicker()) return null;

  let handle: DirectoryHandle;
  try {
    handle = await (window as unknown as {
      showDirectoryPicker: () => Promise<DirectoryHandle>;
    }).showDirectoryPicker();
  } catch {
    return null;
  }

  // Exact: walk up parent handles when the browser exposes them.
  if (handle.getParentHandle) {
    try {
      const parts: string[] = [];
      let current: DirectoryHandle | null = handle;
      // Bound guards: a broken/looping getParentHandle must not hang the tab.
      while (current && parts.length < MAX_PATH_DEPTH) {
        parts.unshift(current.name);
        const node: DirectoryHandle = current;
        const getParent = node.getParentHandle?.bind(node);
        current = getParent ? await getParent() : null;
      }
      const path = `/${parts.join("/")}`;
      if (current === null && path.length > 1) {
        return { path, exact: true, name: handle.name };
      }
    } catch {
      /* fall through to the relative fallback */
    }
  }

  // Fallback: resolve against the cached parent folder.
  return {
    path: joinPath(getStoredRoot(), handle.name),
    exact: false,
    name: handle.name,
  };
}
