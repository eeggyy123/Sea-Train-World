export const SEGMENT_LENGTH = 160;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Adapted from golden-line/core/rng.js (MIT, Prasenjit/StarKnightt).
export function segmentSeed(a) {
  let h = 0x9e3779b9 ^ Math.imul(a | 0, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return (h ^ (h >>> 15)) >>> 0;
}
export function random(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function visibleSegments(distance) { const i = Math.floor(distance / SEGMENT_LENGTH); return Array.from({length:9}, (_,n) => i+n-2); }
export function clampLook(yaw,pitch) { return {yaw:clamp(yaw,-1.05,1.05),pitch:clamp(pitch,-.5,.5)}; }
export function createJourney() {
  return { distance:0, elapsed:0, paused:false, day:.12,
    step(dt,hidden) { if (hidden || this.paused) return 0; const d = clamp(dt,0,.05); this.distance += d*12; this.elapsed+=d; this.day=Math.min(1,this.day+d/480); return d; },
  };
}
