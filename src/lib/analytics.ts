import type { ReportRow } from "./api";

export interface DayPoint {
  date: string;
  tickets: number;
  income: number;
}

export interface Group {
  name: string;
  tickets: number;
  income: number;
}

/** The last `days` calendar dates ending on `today` ("YYYY-MM-DD"), oldest first. */
export function lastDays(today: string, days: number): string[] {
  // Work in UTC so that daylight saving changes never skip or repeat a day.
  const end = Date.parse(`${today}T00:00:00Z`);
  return Array.from({ length: days }, (_, i) =>
    new Date(end - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10),
  );
}

// Add in piastres so that sums of money stay exact.
const add = (total: number, price: number) =>
  (Math.round(total * 100) + Math.round(price * 100)) / 100;

/** Tickets and income for every date given, including days with no sales. */
export function byDay(rows: ReportRow[], dates: string[]): DayPoint[] {
  const points = new Map(dates.map((date) => [date, { date, tickets: 0, income: 0 }]));
  for (const row of rows) {
    const point = points.get(row.travelDate.slice(0, 10));
    if (!point) continue;
    point.tickets += 1;
    point.income = add(point.income, row.totalPrice);
  }
  return [...points.values()];
}

/** Tickets and income per group, the busiest group first. */
export function groupRows(rows: ReportRow[], key: (row: ReportRow) => string): Group[] {
  const groups = new Map<string, Group>();
  for (const row of rows) {
    const name = key(row);
    const group = groups.get(name) ?? { name, tickets: 0, income: 0 };
    group.tickets += 1;
    group.income = add(group.income, row.totalPrice);
    groups.set(name, group);
  }
  return [...groups.values()].sort((a, b) => b.tickets - a.tickets || a.name.localeCompare(b.name));
}
