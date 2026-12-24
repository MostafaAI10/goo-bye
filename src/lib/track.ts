/** A closed stadium-shaped track: two straights of `straight` joined by half circles of `radius`. */
export interface Track {
  straight: number;
  radius: number;
}

export interface TrackPoint {
  x: number;
  z: number;
}

export const trackLength = ({ straight, radius }: Track) => 2 * straight + 2 * Math.PI * radius;

/** The point `distance` along the track, starting at the left end of the front straight. */
export function trackPoint(track: Track, distance: number): TrackPoint {
  const { straight, radius } = track;
  const length = trackLength(track);
  const bend = Math.PI * radius;
  let s = ((distance % length) + length) % length;
  const half = straight / 2;

  if (s < straight) return { x: s - half, z: radius };
  s -= straight;
  if (s < bend) {
    const a = s / radius;
    return { x: half + radius * Math.sin(a), z: radius * Math.cos(a) };
  }
  s -= bend;
  if (s < straight) return { x: half - s, z: -radius };
  const a = (s - straight) / radius;
  return { x: -half - radius * Math.sin(a), z: -radius * Math.cos(a) };
}
