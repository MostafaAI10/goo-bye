import { describe, expect, it } from "vitest";

import { byDay, groupRows, lastDays } from "@/lib/analytics";
import type { ReportRow } from "@/lib/api";

const row = (travelDate: string, totalPrice: number, ticketClass: "First" | "Second" = "First") =>
  ({ travelDate, totalPrice, ticketClass }) as ReportRow;

describe("dashboard figures", () => {
  it("lists the days up to today across a month boundary", () => {
    expect(lastDays("2027-01-01", 3)).toEqual(["2026-12-30", "2026-12-31", "2027-01-01"]);
  });

  it("keeps days without sales and ignores dates outside the range", () => {
    const rows = [row("2026-12-24", 0.1), row("2026-12-24", 0.2), row("2026-12-01", 5)];
    expect(byDay(rows, ["2026-12-23", "2026-12-24"])).toEqual([
      { date: "2026-12-23", tickets: 0, income: 0 },
      { date: "2026-12-24", tickets: 2, income: 0.3 },
    ]);
  });

  it("puts the busiest group first", () => {
    const rows = [row("2026-12-24", 8, "Second"), row("2026-12-24", 16), row("2026-12-24", 16)];
    expect(groupRows(rows, (r) => r.ticketClass)).toEqual([
      { name: "First", tickets: 2, income: 32 },
      { name: "Second", tickets: 1, income: 8 },
    ]);
  });
});
