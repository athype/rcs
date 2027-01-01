import { describe, expect, it } from "vite-plus/test";
import { computeLineDiff } from "../lineDiff";

describe("computeLineDiff", () => {
  it("returns empty result when both inputs are empty", () => {
    expect(computeLineDiff("", "")).toEqual({
      lines: [],
      addedCount: 0,
      removedCount: 0,
      hasChanges: false,
    });
  });

  it("treats identical CRLF and LF content as unchanged context", () => {
    const result = computeLineDiff("## Rules\r\nBe polite.", "## Rules\nBe polite.");
    expect(result.hasChanges).toBe(false);
    expect(result.addedCount).toBe(0);
    expect(result.removedCount).toBe(0);
    expect(result.lines).toEqual([
      { kind: "context", text: "## Rules", beforeLine: 1, afterLine: 1 },
      { kind: "context", text: "Be polite.", beforeLine: 2, afterLine: 2 },
    ]);
  });

  it("detects added, removed, and unchanged lines with 1-based line numbers", () => {
    const before = ["## Title", "Line A", "Line B", "Footer"].join("\n");
    const after = ["## Title", "Line A updated", "Line B", "Line C", "Footer"].join("\n");

    const result = computeLineDiff(before, after);
    expect(result.hasChanges).toBe(true);
    expect(result.addedCount).toBe(2);
    expect(result.removedCount).toBe(1);
    expect(result.lines).toEqual([
      { kind: "context", text: "## Title", beforeLine: 1, afterLine: 1 },
      { kind: "removed", text: "Line A", beforeLine: 2, afterLine: null },
      { kind: "added", text: "Line A updated", beforeLine: null, afterLine: 2 },
      { kind: "context", text: "Line B", beforeLine: 3, afterLine: 3 },
      { kind: "added", text: "Line C", beforeLine: null, afterLine: 4 },
      { kind: "context", text: "Footer", beforeLine: 4, afterLine: 5 },
    ]);
  });
});
