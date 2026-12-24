import { describe, expect, it } from "vitest";

import { NOSE_LENGTH, section } from "@/lib/train-shape";

describe("train nose", () => {
  it("grows smoothly from a point into the full body", () => {
    let last = section(0);
    for (let x = 0.1; x <= NOSE_LENGTH + 1; x += 0.1) {
      const next = section(x);
      expect(next.top).toBeGreaterThanOrEqual(last.top);
      expect(next.halfWidth).toBeGreaterThanOrEqual(last.halfWidth);
      last = next;
    }
    expect(section(NOSE_LENGTH)).toEqual(section(NOSE_LENGTH + 10));
  });
});
