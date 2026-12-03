/** Calendar dates use the browser's local timezone, including across DST changes. */
export function dateKey(date: Date): string {
  if (Number.isNaN(date.getTime())) throw new RangeError("Invalid date");
  return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}

export function parseDate(key: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key))
    throw new RangeError("Invalid calendar date");
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(12, 0, 0, 0);
  if (dateKey(date) !== key) throw new RangeError("Invalid calendar date");
  return date;
}

export function addDays(key: string, amount: number): string {
  if (!Number.isInteger(amount))
    throw new RangeError("Day offset must be an integer");
  const date = parseDate(key);
  date.setDate(date.getDate() + amount);
  return dateKey(date);
}

export function weekDays(anchor: string = todayKey()): string[] {
  const offset = (parseDate(anchor).getDay() + 6) % 7;
  const monday = addDays(anchor, -offset);
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

export function formatDate(
  key: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(
    "ru-RU",
    options ?? { day: "numeric", month: "long" },
  ).format(parseDate(key));
}
