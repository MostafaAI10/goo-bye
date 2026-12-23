import { describe, expect, it } from "vitest";

import { formatIsoDate } from "@/lib/config";
import {
  csvCell,
  missingAmount,
  parseAmount,
  totalPrice,
  validateDateRange,
  validateStation,
} from "@/lib/rules";

describe("ticket price (BR-4)", () => {
  it("charges the fare for One Way and twice the fare for Return", () => {
    expect(totalPrice(16, "One Way")).toBe(16);
    expect(totalPrice(16, "Return")).toBe(32);
  });
});

describe("low balance (BKG-8)", () => {
  it("reports the missing amount, or nothing when the balance is enough", () => {
    expect(missingAmount(32, 20)).toBe(12);
    expect(missingAmount(32, 32)).toBe(0);
    expect(missingAmount(10, 50)).toBe(0);
  });
});

describe("recharge amount (RCH-4)", () => {
  it("accepts positive amounts with up to two decimals", () => {
    expect(parseAmount("50")).toEqual({ amount: 50 });
    expect(parseAmount(" 50.50 ")).toEqual({ amount: 50.5 });
  });
  it("rejects zero, negatives, three decimals, text and amounts over the limit", () => {
    for (const bad of ["", "0", "-5", "1.234", "abc", "10000.01"]) {
      expect(parseAmount(bad)).toHaveProperty("error");
    }
  });
});

describe("report dates (RPT-3)", () => {
  it("refuses a start date after the end date", () => {
    expect(validateDateRange("2026-12-24", "2026-12-23")).toContain("Date range error");
    expect(validateDateRange("2026-12-23", "2026-12-23")).toBeNull();
    expect(validateDateRange("", "2026-12-23")).not.toBeNull();
  });
});

describe("station form (STN-2)", () => {
  it("needs a name and a code", () => {
    expect(Object.keys(validateStation({ name: " ", code: "" }))).toEqual(["name", "code"]);
    expect(validateStation({ name: "West End", code: "WST" })).toEqual({});
    expect(validateStation({ name: "West End", code: "W-1" })).toHaveProperty("code");
  });
});

describe("export", () => {
  it("quotes commas and neutralises spreadsheet formulas", () => {
    expect(csvCell("Old Town, East")).toBe('"Old Town, East"');
    expect(csvCell("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(csvCell(12.5)).toBe("12.5");
  });
  it("formats database dates like 23 Dec 2026", () => {
    expect(formatIsoDate("2026-12-23")).toBe("23 Dec 2026");
  });
});
