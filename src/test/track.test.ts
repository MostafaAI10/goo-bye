import { describe, expect, it } from "vitest";

import { trackLength, trackPoint } from "@/lib/track";

const track = { straight: 8, radius: 3 };

describe("train track", () => {
  it("closes on itself", () => {
    const start = trackPoint(track, 0);
    const end = trackPoint(track, trackLength(track) - 1e-9);
    expect(end.x).toBeCloseTo(start.x);
    expect(end.z).toBeCloseTo(start.z);
  });

  it("has no jumps between straights and bends", () => {
    for (let s = 0; s < trackLength(track); s += 0.05) {
      const a = trackPoint(track, s);
      const b = trackPoint(track, s + 0.05);
      expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeLessThan(0.0501);
    }
  });
});
