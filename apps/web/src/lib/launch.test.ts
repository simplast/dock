import { describe, expect, it } from "vitest";
import { buildEditorUrl } from "./launch";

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
});
