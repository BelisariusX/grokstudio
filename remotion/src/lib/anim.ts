import {Easing, interpolate} from 'remotion';
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.5, 0, 0.75, 0);
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** 0..1 progress between frames a and b with easing */
export const prog = (f: number, a: number, b: number, e = easeInOut) => interpolate(f, [a, b], [0, 1], {...clamp, easing: e});
/** fade in at a over d, fade out ending at z over d */
export const inOut = (f: number, a: number, z: number, d = 15) =>
  Math.min(interpolate(f, [a, a + d], [0, 1], clamp), interpolate(f, [z - d, z], [1, 0], clamp));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: number[], b: number[], t: number): [number, number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
/** camera keyframes: [[frame, pos, target], ...] with eased interpolation */
export type Key = {f: number; p: number[]; t: number[]; fov?: number};
export const camAt = (f: number, keys: Key[]) => {
  if (f <= keys[0].f) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f <= b.f) {
      const k = easeInOut((f - a.f) / Math.max(1, b.f - a.f));
      return {f, p: mix3(a.p, b.p, k), t: mix3(a.t, b.t, k), fov: lerp(a.fov ?? 35, b.fov ?? 35, k)};
    }
  }
  return keys[keys.length - 1];
};
