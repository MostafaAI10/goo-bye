import { describe, expect, it } from "vitest";

import { formatDate } from "@/lib/config";
import { validateLogin, validateRegister } from "@/lib/validation";

describe("registration rules (REG-2)", () => {
  it("names every missing or wrong field", () => {
    expect(Object.keys(validateRegister({ fullName: " ", email: "nope" }))).toEqual([
      "fullName",
      "email",
    ]);
    expect(validateRegister({ fullName: "Mona Adel", email: "mona@example.com" })).toEqual({});
  });
});

describe("login rules (LOG-2)", () => {
  it("needs a valid e-mail", () => {
    expect(validateLogin({ email: "" })).toHaveProperty("email");
    expect(validateLogin({ email: "mona@" })).toHaveProperty("email");
    expect(validateLogin({ email: "mona@example.com" })).toEqual({});
  });
});

describe("dates", () => {
  it("reads like 23 Dec 2026", () => {
    expect(formatDate(new Date(2026, 11, 23))).toBe("23 Dec 2026");
  });
});
