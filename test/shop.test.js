import { describe, expect, it } from "vitest";
import { UPGRADES, canBuy, emptyUpgrades, loadoutFor, priceOf, purchase, sanitizeUpgrades } from "../src/game/shop.js";

const profile = (crystals, upgrades = {}) => ({ crystals, best: 0, runs: 0, upgrades: { ...emptyUpgrades(), ...upgrades } });

describe("priceOf", () => {
  it("scales with the level already owned", () => {
    expect(priceOf("magnet", emptyUpgrades())).toBe(60);
    expect(priceOf("magnet", { ...emptyUpgrades(), magnet: 1 })).toBe(120);
    expect(priceOf("magnet", { ...emptyUpgrades(), magnet: 2 })).toBe(240);
  });

  it("is null once maxed or for unknown ids", () => {
    expect(priceOf("life", { ...emptyUpgrades(), life: UPGRADES.life.max })).toBeNull();
    expect(priceOf("nope", emptyUpgrades())).toBeNull();
  });
});

describe("purchase", () => {
  it("spends crystals and adds one level", () => {
    const next = purchase(profile(150), "shield");
    expect(next.crystals).toBe(0);
    expect(next.upgrades.shield).toBe(1);
  });

  it("does nothing when the player cannot afford it", () => {
    const p = profile(149);
    expect(canBuy("shield", p)).toBe(false);
    expect(purchase(p, "shield")).toBe(p);
  });

  it("is a one-time purchase for the extra life", () => {
    const once = purchase(profile(1000), "life");
    expect(purchase(once, "life")).toBe(once);
    expect(once.crystals).toBe(750);
  });

  it("does not mutate the input profile", () => {
    const p = profile(500);
    purchase(p, "weapon");
    expect(p.crystals).toBe(500);
    expect(p.upgrades.weapon).toBe(0);
  });
});

describe("sanitizeUpgrades", () => {
  it("clamps junk into valid levels", () => {
    expect(sanitizeUpgrades({ weapon: 9, life: -1, shield: "x", magnet: 2.7 })).toEqual({ weapon: 2, life: 0, shield: 0, magnet: 2 });
    expect(sanitizeUpgrades(null)).toEqual(emptyUpgrades());
  });
});

describe("loadoutFor", () => {
  it("is the plain start without upgrades", () => {
    expect(loadoutFor(emptyUpgrades())).toEqual({ weaponLevel: 1, maxLives: 3, shield: false, magnet: 0 });
  });

  it("reflects owned upgrades", () => {
    expect(loadoutFor({ weapon: 2, life: 1, shield: 1, magnet: 3 })).toEqual({ weaponLevel: 3, maxLives: 4, shield: true, magnet: 1.5 });
  });
});
