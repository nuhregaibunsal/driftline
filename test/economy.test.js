import { describe, expect, it } from "vitest";
import { expectedCrystals, gapAt, spawnRate, spawnedBy, speedAt } from "../src/game/economy.js";
import { UPGRADES, priceOf } from "../src/game/shop.js";
import { SKINS } from "../src/game/skins.js";

const totalUpgrades = Object.entries(UPGRADES).reduce((sum, [id, u]) => {
  let owned = 0, total = 0;
  while (owned < u.max) total += priceOf(id, { [id]: owned++ });
  return sum + total;
}, 0);
const totalSkins = Object.values(SKINS).reduce((sum, s) => sum + (s.unlock.type === "crystals" ? s.unlock.price : 0), 0);

describe("income model", () => {
  it("caps speed and tightens the gap as the run speeds up", () => {
    expect(speedAt(0)).toBe(16);
    expect(speedAt(1000)).toBe(46);
    expect(gapAt(46)).toBeLessThan(gapAt(16));
  });

  it("earns faster the longer a run lasts", () => {
    expect(spawnRate(90)).toBeGreaterThan(spawnRate(0));
    expect(spawnedBy(120)).toBeGreaterThan(2 * spawnedBy(60) * 0.9);
  });
});

describe("shop economy", () => {
  it("lets a typical first run (60 s, half the crystals collected) afford a first upgrade", () => {
    const first = Math.min(...Object.keys(UPGRADES).map((id) => priceOf(id, {})));
    expect(expectedCrystals(60, 0.5)).toBeGreaterThanOrEqual(first);
  });

  it("does not let one 60 s run buy the cheapest skin and an upgrade together", () => {
    expect(expectedCrystals(60, 0.5)).toBeLessThan(100 + 150);
  });

  it("takes between 6 and 20 runs of 90 s (half collected) to buy everything", () => {
    const perRun = expectedCrystals(90, 0.5);
    const runs = (totalUpgrades + totalSkins) / perRun;
    expect(runs).toBeGreaterThan(6);
    expect(runs).toBeLessThan(20);
  });
});
