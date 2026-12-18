import { describe, expect, it } from "vitest";
import { emptyUpgrades } from "../src/game/shop.js";
import { PROFILE_KEY, bankRun, emptyProfile, loadProfile, saveProfile } from "../src/game/profile.js";

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = String(v);
    }
  };
}

const brokenStorage = {
  getItem() {
    throw new Error("blocked");
  },
  setItem() {
    throw new Error("blocked");
  }
};

describe("bankRun", () => {
  it("adds crystals, counts the run and keeps the higher score", () => {
    const p = bankRun({ crystals: 10, best: 500, runs: 2, upgrades: emptyUpgrades() }, { score: 300, crystals: 7 });
    expect(p).toEqual({ crystals: 17, best: 500, runs: 3, upgrades: emptyUpgrades() });
    expect(bankRun(p, { score: 900, crystals: 0 }).best).toBe(900);
  });

  it("ignores junk values", () => {
    expect(bankRun(emptyProfile(), { score: NaN, crystals: -4 })).toEqual({ ...emptyProfile(), runs: 1 });
  });
});

describe("loadProfile / saveProfile", () => {
  it("round-trips through storage", () => {
    const storage = memoryStorage();
    const p = { crystals: 42, best: 1234, runs: 5, upgrades: { weapon: 1, life: 1, shield: 0, magnet: 2 }, skins: { owned: ["classic", "ember"], active: "ember" }, achievements: ["kills_100"] };
    expect(saveProfile(p, storage)).toBe(true);
    expect(loadProfile(storage)).toEqual(p);
  });

  it("migrates the old best-score key", () => {
    expect(loadProfile(memoryStorage({ "driftline-best": "777" }))).toEqual({ ...emptyProfile(), best: 777 });
  });

  it("survives corrupt data", () => {
    expect(loadProfile(memoryStorage({ [PROFILE_KEY]: "{nope" }))).toEqual(emptyProfile());
    expect(loadProfile(memoryStorage({ [PROFILE_KEY]: JSON.stringify({ crystals: "x", best: -1 }) }))).toEqual(emptyProfile());
  });

  it("works when storage throws", () => {
    expect(loadProfile(brokenStorage)).toEqual(emptyProfile());
    expect(saveProfile({ ...emptyProfile(), crystals: 1 }, brokenStorage)).toBe(false);
  });

  it("works when storage is missing", () => {
    expect(loadProfile(null)).toEqual(emptyProfile());
    expect(saveProfile(emptyProfile(), null)).toBe(true);
  });
});
