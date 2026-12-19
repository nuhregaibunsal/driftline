// Expected crystal income, derived from the spawn rules in World.jsx, so shop
// prices can be checked against how fast players actually earn crystals.
// This is an estimate of what is *spawned*; real runs collect a fraction of it.

import { START_SPEED, MAX_SPEED, ACCELERATION } from "./state.js";

// Per obstacle pattern: the wall-with-gap pattern (26% of spawns) drops one orb,
// and the free band after it holds a 4-orb trail 65% of the time.
const ORBS_PER_PATTERN = 0.26 * 1 + 0.65 * 4;
// Share of patterns that are slaloms (24%) add 16 units to the gap after them.
const SLALOM_SHARE = 0.24;
const SLALOM_EXTRA = 16;

export const speedAt = (t) => Math.min(MAX_SPEED, START_SPEED + ACCELERATION * t);

/** Distance between patterns at a given speed (the difficulty ramp in World.jsx). */
export function gapAt(speed) {
  const d = (speed - START_SPEED) / (MAX_SPEED - START_SPEED);
  return 26 + (13 - 26) * d + SLALOM_SHARE * SLALOM_EXTRA;
}

/** Crystals spawned per second at time t of a run. */
export const spawnRate = (t) => (speedAt(t) * ORBS_PER_PATTERN) / gapAt(speedAt(t));

/** Crystals spawned over a run of `seconds`, integrated in 0.5 s steps. */
export function spawnedBy(seconds, step = 0.5) {
  let total = 0;
  for (let t = 0; t < seconds; t += step) total += spawnRate(t + step / 2) * step;
  return total;
}

/** Expected crystals banked, assuming the player collects `collect` (0-1) of what spawns. */
export const expectedCrystals = (seconds, collect = 0.5) => Math.round(spawnedBy(seconds) * collect);
