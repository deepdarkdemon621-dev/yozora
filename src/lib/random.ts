export type Random = () => number;

export function createRandom(seed: number): Random {
  let state = seed >>> 0;

  return function random() {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomFloat(rng: Random, min: number, max: number): number {
  return rng() * (max - min) + min;
}

export function randomInt(rng: Random, min: number, max: number): number {
  return Math.floor(randomFloat(rng, min, max + 1));
}
