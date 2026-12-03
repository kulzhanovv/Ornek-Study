import { parse } from "mathjs";
const functions = new Set([
  "sin",
  "cos",
  "tan",
  "sqrt",
  "abs",
  "log",
  "exp",
  "asin",
  "acos",
  "atan",
]);
const symbols = new Set(["x", "a", "b", "c", "pi", "e", ...functions]);
export function compileExpression(
  input: string,
): (x: number, a: number, b?: number, c?: number) => number {
  const source = input
    .trim()
    .replace(/^y\s*=\s*/i, "")
    .replaceAll("π", "pi")
    .replaceAll("−", "-");
  if (!source || source.length > 150)
    throw new Error("Введи функцию длиной до 150 символов.");
  const node = parse(source);
  let count = 0;
  node.traverse((child) => {
    if (++count > 60)
      throw new Error("Упрости выражение: слишком много операций.");
    const n = child as unknown as {
      type: string;
      name?: string;
      op?: string;
      fn?: { name?: string };
      args?: unknown[];
    };
    if (
      ![
        "ConstantNode",
        "SymbolNode",
        "OperatorNode",
        "ParenthesisNode",
        "FunctionNode",
      ].includes(n.type)
    )
      throw new Error("Доступны только числовые функции от x с параметрами a, b, c.");
    if (n.type === "SymbolNode" && !symbols.has(n.name!))
      throw new Error(`Неизвестное обозначение: ${n.name}. Используй x, a, b или c.`);
    if (n.type === "OperatorNode" && !["+", "-", "*", "/", "^"].includes(n.op!))
      throw new Error("Используй +, −, *, / и ^.");
    if (
      n.type === "FunctionNode" &&
      (!functions.has(n.fn?.name ?? "") || n.args?.length !== 1)
    )
      throw new Error("Функции принимают один аргумент; например sin(x).");
  });
  const code = node.compile();
  return (x, a, b = 0, c = 0) => {
    try {
      const value = code.evaluate({ x, a, b, c });
      return typeof value === "number" && Number.isFinite(value) ? value : NaN;
    } catch {
      return NaN;
    }
  };
}
export function niceStep(span: number) {
  const base = 10 ** Math.floor(Math.log10(span / 10));
  return (
    [1, 2, 5, 10].map((n) => n * base).find((n) => span / n <= 12) ?? base * 10
  );
}

// Coordinates here are in view-box pixels. Check interior points before joining
// endpoints, using an off-grid probe to catch oscillations aligned with the grid.
export function sampleCurve(evaluate: (x: number) => number, width: number, height: number) {
  const commands: string[] = [];
  let lastX: number | undefined;
  let unresolved = false;
  let probesLeft = 20_000;
  const project = (x: number) => evaluate(x);
  function segment(left: number, yLeft: number, right: number, yRight: number, depth: number) {
    if (probesLeft < 2) {
      unresolved = true;
      lastX = undefined;
      return;
    }
    probesLeft -= 2;
    const middle = (left + right) / 2;
    const yMiddle = project(middle);
    const offset = (right - left) * 0.381966;
    const yOffset = project(left + offset);
    const ys = [yLeft, yMiddle, yOffset, yRight];
    if (ys.every(y => !Number.isFinite(y))) {
      lastX = undefined;
      return;
    }
    if (ys.every(y => y < -2) || ys.every(y => y > height + 2)) {
      lastX = undefined;
      return;
    }
    const smooth = ys.every(Number.isFinite) &&
      Math.abs(yMiddle - (yLeft + yRight) / 2) <= 1 &&
      Math.abs(yOffset - (yLeft + (yRight - yLeft) * 0.381966)) <= 1;
    if (!smooth) {
      if (depth < 2) {
        segment(left, yLeft, middle, yMiddle, depth + 1);
        segment(middle, yMiddle, right, yRight, depth + 1);
      } else {
        unresolved = true;
        lastX = undefined;
      }
      return;
    }
    if (lastX !== left) commands.push("M" + left + "," + yLeft.toFixed(2));
    commands.push("L" + right + "," + yRight.toFixed(2));
    lastX = right;
  }
  let previousY = project(0);
  for (let x = 0; x < width; x += 2) {
    const next = Math.min(width, x + 2);
    const nextY = project(next);
    segment(x, previousY, next, nextY, 0);
    previousY = nextY;
  }
  return { path: commands.join(" "), unresolved };
}
