import { describe, expect, it } from "vitest";

import { formatDate } from "@/lib/config";
import { isValidPassword, validateRegister } from "@/lib/validation";

describe("registration rules (REG-2)", () => {
  it("needs a password of at least 8 characters with a letter and a digit", () => {
    expect(isValidPassword("abc1234")).toBe(false);
    expect(isValidPassword("abcdefgh")).toBe(false);
    expect(isValidPassword("12345678")).toBe(false);
    expect(isValidPassword("abcd1234")).toBe(true);
  });

  it("names every missing or wrong field", () => {
    expect(Object.keys(validateRegister({ fullName: " ", email: "nope", password: "" }))).toEqual([
      "fullName",
      "email",
      "password",
    ]);
    expect(
      validateRegister({ fullName: "Mona Adel", email: "mona@example.com", password: "train2026" }),
    ).toEqual({});
  });
});

describe("dates", () => {
  it("reads like 23 Dec 2026", () => {
    expect(formatDate(new Date(2026, 11, 23))).toBe("23 Dec 2026");
  });
});
