import { afterEach, describe, expect, it, vi } from "vitest";
import { getStoredRoot, joinPath, pickFolder, setStoredRoot } from "./folderPicker";

type Handle = {
  name: string;
  getParentHandle?: () => Promise<Handle | null>;
};

function stubLocalStorage() {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  });
}

/** Install a showDirectoryPicker that resolves to `handle`. */
function stubPicker(handle: Handle | null) {
  vi.stubGlobal("window", {
    showDirectoryPicker: async () => {
      if (!handle) throw new Error("cancelled");
      return handle;
    },
  });
}

function chain(...names: string[]): Handle {
  // Build root→…→leaf so the leaf's getParentHandle walks back to the root.
  let node: Handle = { name: names[0]!, getParentHandle: async () => null };
  for (const name of names.slice(1)) {
    const parent = node;
    node = { name, getParentHandle: async () => parent };
  }
  return node;
}

describe("joinPath", () => {
  it("joins with a single slash", () => {
    expect(joinPath("/Users/doer", "dev")).toBe("/Users/doer/dev");
  });

  it("tolerates a trailing slash on the parent", () => {
    expect(joinPath("/Users/doer/", "dev")).toBe("/Users/doer/dev");
  });
});

describe("stored root", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("defaults to /Users when nothing is stored", () => {
    stubLocalStorage();
    expect(getStoredRoot()).toBe("/Users");
  });

  it("stores a normalized root and reads it back", () => {
    stubLocalStorage();
    setStoredRoot("/Volumes/work/");
    expect(getStoredRoot()).toBe("/Volumes/work");
  });
});

describe("pickFolder", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("returns an exact absolute path by walking parent handles", async () => {
    stubLocalStorage();
    stubPicker(chain("root", "dev", "dock"));

    await expect(pickFolder()).resolves.toEqual({
      path: "/root/dev/dock",
      exact: true,
      name: "dock",
    });
  });

  it("falls back to the stored root when getParentHandle is unavailable", async () => {
    stubLocalStorage();
    setStoredRoot("/Volumes/work");
    stubPicker({ name: "my-app" });

    await expect(pickFolder()).resolves.toEqual({
      path: "/Volumes/work/my-app",
      exact: false,
      name: "my-app",
    });
  });

  it("falls back instead of hanging when getParentHandle loops forever", async () => {
    // Regression: binding getParentHandle to the *original* handle made every
    // iteration return the same parent, which spun the tab forever.
    stubLocalStorage();
    setStoredRoot("/Users/doer");
    const self: Handle = { name: "loop" };
    self.getParentHandle = async () => self;
    stubPicker(self);

    const result = await pickFolder();
    expect(result).toEqual({ path: "/Users/doer/loop", exact: false, name: "loop" });
  });

  it("returns null when the user cancels the picker", async () => {
    stubLocalStorage();
    stubPicker(null);
    await expect(pickFolder()).resolves.toBeNull();
  });

  it("returns null when the browser has no directory picker", async () => {
    stubLocalStorage();
    vi.stubGlobal("window", {});
    await expect(pickFolder()).resolves.toBeNull();
  });
});
