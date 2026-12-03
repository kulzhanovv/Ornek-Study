export const paperWidth = 900;
export const paperHeight = 600;
export const maxInkPoints = 10_000;
export const maxInkStrokes = 250;
export const maxScratchpadText = 6_000;

export type InkPoint = [x: number, y: number];
export type InkStroke = { tool: "pen" | "eraser"; points: InkPoint[] };

export function scratchpadKey(userId: string | undefined, questionId: string) {
  const owner = userId === undefined ? "guest" : `account:${encodeURIComponent(userId)}`;
  return `ornek:scratchpad:v1:${owner}:${encodeURIComponent(questionId)}`;
}

export function readScratchpadInk(raw: string | null): InkStroke[] {
  if (raw === null || raw.length > 180_000) return [];
  try {
    const strokes: unknown = JSON.parse(raw);
    if (!Array.isArray(strokes) || strokes.length > maxInkStrokes) return [];
    let total = 0;
    for (const stroke of strokes) {
      if (!stroke || !["pen", "eraser"].includes(stroke.tool) || !Array.isArray(stroke.points) || !stroke.points.length)
        return [];
      total += stroke.points.length;
      if (total > maxInkPoints) return [];
      for (const point of stroke.points) {
        if (!Array.isArray(point) || point.length !== 2 || !Number.isInteger(point[0]) || !Number.isInteger(point[1])
          || point[0] < 0 || point[0] > paperWidth || point[1] < 0 || point[1] > paperHeight) return [];
      }
    }
    return strokes;
  } catch {
    return [];
  }
}
