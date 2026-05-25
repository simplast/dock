import { describe, expect, it } from "vitest";
import { buildEditorUrl, editorLabel } from "./launch";

describe("buildEditorUrl", () => {
  it("builds a Cursor launch URL", () => {
    expect(buildEditorUrl("/Users/doer/dev/dock", "cursor")).toBe(
      "cursor://file/Users/doer/dev/dock"
    );
  });

  it("builds a VS Code launch URL", () => {
    expect(buildEditorUrl("/Users/dev/my-app", "vscode")).toBe(
      "vscode://file/Users/dev/my-app"
    );
  });

  it("builds a Finder launch URL", () => {
    expect(buildEditorUrl("/Users/doer/dev/dock", "finder")).toBe(
      "dock-finder:///Users/doer/dev/dock"
    );
  });

  it("builds a Terminal launch URL", () => {
    expect(buildEditorUrl("/Users/dev/my-app", "terminal")).toBe(
      "dock-terminal:///Users/dev/my-app"
    );
  });

  it("preserves trailing slash in path", () => {
    expect(buildEditorUrl("/Users/doer/proj/", "terminal")).toBe(
      "dock-terminal:///Users/doer/proj/"
    );
  });
});

describe("editorLabel", () => {
  it("returns labels for all targets", () => {
    expect(editorLabel("cursor")).toBe("Cursor");
    expect(editorLabel("vscode")).toBe("VS Code");
    expect(editorLabel("finder")).toBe("Finder");
    expect(editorLabel("terminal")).toBe("Terminal");
  });
});
