/**
 * The outline of a high-speed train car. x runs along the car (the front is +x),
 * y is height above the rails and z is sideways.
 */
export const CAR_LENGTH = 7;
export const NOSE_LENGTH = 5.2;

const BODY = { bottom: 0.42, top: 2.3, halfWidth: 0.86 };
const TIP = { bottom: 0.72, top: 0.92, halfWidth: 0.05 };

export interface Section {
  bottom: number;
  top: number;
  halfWidth: number;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The cross-section `fromTip` units behind the tip of the nose; the full body after the nose. */
export function section(fromTip: number): Section {
  const t = Math.min(1, Math.max(0, fromTip / NOSE_LENGTH));
  // A long low snout that rises into the roof, as on modern high-speed trains.
  const roof = 1 - (1 - t) ** 1.9;
  const belly = 1 - (1 - Math.min(1, t * 2.4)) ** 2;
  const sides = Math.sqrt(1 - (1 - t) ** 2.6);
  return {
    bottom: mix(TIP.bottom, BODY.bottom, belly),
    top: mix(TIP.top, BODY.top, roof),
    halfWidth: mix(TIP.halfWidth, BODY.halfWidth, sides),
  };
}

/** A point on the rounded-rectangle outline of a section; `angle` goes once around it. */
export function outline({ bottom, top, halfWidth }: Section, angle: number) {
  const curve = (v: number) => Math.sign(v) * Math.abs(v) ** 0.55;
  return {
    y: (bottom + top) / 2 + curve(Math.sin(angle)) * ((top - bottom) / 2),
    z: curve(Math.cos(angle)) * halfWidth,
  };
}
