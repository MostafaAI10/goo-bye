import { describe, expect, it } from "vitest";

import { needsBrowserText } from "@/lib/receipt-pdf";

describe("needsBrowserText", () => {
  it("keeps Latin text as real PDF text", () => {
    expect(needsBrowserText("Mostafa Abdelhamed (CEN), 24 Dec 2026")).toBe(false);
  });

  it("draws Arabic names with the browser", () => {
    expect(needsBrowserText("مصطفى عبدالحميد")).toBe(true);
  });
});
