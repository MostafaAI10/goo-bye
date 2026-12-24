import { describe, expect, it } from "vitest";

import { todayIso } from "@/lib/config";

describe("todayIso", () => {
  it("uses the Cairo date, not the visitor's", () => {
    // 23:30 UTC is already the next day in Cairo.
    expect(todayIso(new Date("2026-12-23T23:30:00Z"))).toBe("2026-12-24");
  });
});
