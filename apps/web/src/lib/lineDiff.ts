export type DiffLineKind = "context" | "added" | "removed";

export interface DiffLine {
  kind: DiffLineKind;
  text: string;
  beforeLine: number | null;
  afterLine: number | null;
}

export interface LineDiffResult {
  lines: Array<DiffLine>;
  addedCount: number;
  removedCount: number;
  hasChanges: boolean;
}

const MAX_LCS_CELLS = 250_000;

function splitNormalizedLines(text: string): Array<string> {
  if (text.length === 0) {
    return [];
  }
  return text.replaceAll("\r\n", "\n").replaceAll("\r", "\n").split("\n");
}

function computeMiddleDiff(
  beforeMiddle: Array<string>,
  afterMiddle: Array<string>,
  beforeOffset: number,
  afterOffset: number,
): Array<DiffLine> {
  const m = beforeMiddle.length;
  const n = afterMiddle.length;

  if (m === 0 && n === 0) {
    return [];
  }

  if (m * n > MAX_LCS_CELLS) {
    const result: Array<DiffLine> = [];
    for (let i = 0; i < m; i += 1) {
      result.push({
        kind: "removed",
        text: beforeMiddle[i] ?? "",
        beforeLine: beforeOffset + i + 1,
        afterLine: null,
      });
    }
    for (let j = 0; j < n; j += 1) {
      result.push({
        kind: "added",
        text: afterMiddle[j] ?? "",
        beforeLine: null,
        afterLine: afterOffset + j + 1,
      });
    }
    return result;
  }

  const width = n + 1;
  const dp = new Int32Array((m + 1) * width);

  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      const idx = i * width + j;
      if (beforeMiddle[i] === afterMiddle[j]) {
        dp[idx] = (dp[(i + 1) * width + (j + 1)] ?? 0) + 1;
      } else {
        const down = dp[(i + 1) * width + j] ?? 0;
        const right = dp[i * width + (j + 1)] ?? 0;
        dp[idx] = down >= right ? down : right;
      }
    }
  }

  const lines: Array<DiffLine> = [];
  let i = 0;
  let j = 0;

  while (i < m && j < n) {
    if (beforeMiddle[i] === afterMiddle[j]) {
      lines.push({
        kind: "context",
        text: beforeMiddle[i] ?? "",
        beforeLine: beforeOffset + i + 1,
        afterLine: afterOffset + j + 1,
      });
      i += 1;
      j += 1;
    } else {
      const down = dp[(i + 1) * width + j] ?? 0;
      const right = dp[i * width + (j + 1)] ?? 0;
      if (down >= right) {
        lines.push({
          kind: "removed",
          text: beforeMiddle[i] ?? "",
          beforeLine: beforeOffset + i + 1,
          afterLine: null,
        });
        i += 1;
      } else {
        lines.push({
          kind: "added",
          text: afterMiddle[j] ?? "",
          beforeLine: null,
          afterLine: afterOffset + j + 1,
        });
        j += 1;
      }
    }
  }

  while (i < m) {
    lines.push({
      kind: "removed",
      text: beforeMiddle[i] ?? "",
      beforeLine: beforeOffset + i + 1,
      afterLine: null,
    });
    i += 1;
  }

  while (j < n) {
    lines.push({
      kind: "added",
      text: afterMiddle[j] ?? "",
      beforeLine: null,
      afterLine: afterOffset + j + 1,
    });
    j += 1;
  }

  return lines;
}

export function computeLineDiff(before: string, after: string): LineDiffResult {
  const beforeLines = splitNormalizedLines(before);
  const afterLines = splitNormalizedLines(after);

  let prefix = 0;
  while (
    prefix < beforeLines.length &&
    prefix < afterLines.length &&
    beforeLines[prefix] === afterLines[prefix]
  ) {
    prefix += 1;
  }

  let beforeEnd = beforeLines.length;
  let afterEnd = afterLines.length;
  while (
    beforeEnd > prefix &&
    afterEnd > prefix &&
    beforeLines[beforeEnd - 1] === afterLines[afterEnd - 1]
  ) {
    beforeEnd -= 1;
    afterEnd -= 1;
  }

  const lines: Array<DiffLine> = [];
  for (let i = 0; i < prefix; i += 1) {
    lines.push({
      kind: "context",
      text: beforeLines[i] ?? "",
      beforeLine: i + 1,
      afterLine: i + 1,
    });
  }

  const middleLines = computeMiddleDiff(
    beforeLines.slice(prefix, beforeEnd),
    afterLines.slice(prefix, afterEnd),
    prefix,
    prefix,
  );
  lines.push(...middleLines);

  const suffixCount = beforeLines.length - beforeEnd;
  for (let i = 0; i < suffixCount; i += 1) {
    const beforeIdx = beforeEnd + i;
    const afterIdx = afterEnd + i;
    lines.push({
      kind: "context",
      text: beforeLines[beforeIdx] ?? "",
      beforeLine: beforeIdx + 1,
      afterLine: afterIdx + 1,
    });
  }

  let addedCount = 0;
  let removedCount = 0;
  for (const line of lines) {
    if (line.kind === "added") {
      addedCount += 1;
    } else if (line.kind === "removed") {
      removedCount += 1;
    }
  }

  return {
    lines,
    addedCount,
    removedCount,
    hasChanges: addedCount > 0 || removedCount > 0,
  };
}
