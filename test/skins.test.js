import { describe, expect, it } from "vitest";
import { DEFAULT_SKIN, SKINS, activeSkin, cssColor, emptySkins, equipSkin, lockReason, sanitizeSkins, unlockSkin } from "../src/game/skins.js";
import { emptyProfile, loadProfile, saveProfile } from "../src/game/profile.js";

const profile = (crystals, skins = emptySkins(), extra = {}) => ({ ...emptyProfile(), crystals, skins, ...extra });
const memory = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
};
const catalog = {
  ...SKINS,
  gold: { label: "Gold", unlock: { type: "achievement", achievement: "boss" }, hull: "#000", light: "#fff", edge: [1, 1, 1], wing: [1, 1, 1], engine: [1, 1, 1] }
};

describe("sanitizeSkins", () => {
  it("always owns the default skin and equips it when the active one is not owned", () => {
    expect(sanitizeSkins(undefined)).toEqual({ owned: [DEFAULT_SKIN], active: DEFAULT_SKIN });
    expect(sanitizeSkins({ owned: [], active: "ember" }).active).toBe(DEFAULT_SKIN);
  });

  it("drops unknown ids and duplicates", () => {
    const s = sanitizeSkins({ owned: ["ember", "ember", "bogus"], active: "ember" });
    expect(s).toEqual({ owned: ["classic", "ember"], active: "ember" });
  });
});

describe("unlockSkin", () => {
  it("spends the price and owns the skin", () => {
    const next = unlockSkin(profile(120), "ember");
    expect(next.crystals).toBe(20);
    expect(next.skins.owned).toContain("ember");
    expect(next.skins.active).toBe("classic");
  });

  it("does nothing when the player cannot afford it, or already owns it", () => {
    const poor = profile(99);
    expect(lockReason("ember", poor)).toBe("crystals");
    expect(unlockSkin(poor, "ember")).toBe(poor);
    const rich = unlockSkin(profile(500), "ember");
    expect(unlockSkin(rich, "ember")).toBe(rich);
  });

  it("does not mutate the input profile", () => {
    const p = profile(500);
    unlockSkin(p, "aurora");
    expect(p.crystals).toBe(500);
    expect(p.skins.owned).toEqual(["classic"]);
  });

  it("unlocks achievement skins for free once the achievement is earned", () => {
    const locked = profile(999);
    expect(lockReason("gold", locked, catalog)).toBe("achievement");
    expect(unlockSkin(locked, "gold", catalog)).toBe(locked);
    const earned = profile(999, emptySkins(), { achievements: ["boss"] });
    const next = unlockSkin(earned, "gold", catalog);
    expect(next.crystals).toBe(999);
    expect(next.skins.owned).toContain("gold");
  });
});

describe("equipSkin", () => {
  it("equips owned skins only", () => {
    const owned = unlockSkin(profile(500), "mono");
    expect(equipSkin(owned, "mono").skins.active).toBe("mono");
    expect(equipSkin(owned, "ember")).toBe(owned);
    expect(equipSkin(owned, "nope")).toBe(owned);
  });

  it("activeSkin falls back to the default", () => {
    expect(activeSkin({ active: "ghost" })).toBe(SKINS.classic);
    expect(activeSkin(equipSkin(unlockSkin(profile(500), "ember"), "ember").skins)).toBe(SKINS.ember);
  });
});

describe("profile storage", () => {
  it("round-trips skins and repairs a profile saved before skins existed", () => {
    const storage = memory();
    const saved = equipSkin(unlockSkin(profile(300), "aurora"), "aurora");
    saveProfile(saved, storage);
    expect(loadProfile(storage).skins).toEqual({ owned: ["classic", "aurora"], active: "aurora" });

    storage.setItem("driftline-profile", JSON.stringify({ crystals: 5, best: 9, runs: 1 }));
    expect(loadProfile(storage).skins).toEqual(emptySkins());
  });
});

describe("cssColor", () => {
  it("scales glow values into the 0-255 range", () => {
    expect(cssColor([0.6, 2.6, 3.2])).toBe("rgb(48, 207, 255)");
    expect(cssColor([0.5, 0.25, 0])).toBe("rgb(128, 64, 0)");
  });
});
