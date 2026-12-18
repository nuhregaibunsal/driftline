import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS, grantAchievements, newlyUnlocked, sanitizeAchievements } from "../src/game/achievements.js";
import { bankRun, emptyProfile, loadProfile, saveProfile } from "../src/game/profile.js";

const stats = (extra = {}) => ({ bosses: 0, kills: 0, multiplier: 1, playTime: 0, flawlessBoss: false, ...extra });
const memory = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
};

describe("newlyUnlocked", () => {
  it("unlocks nothing at the start of a run", () => {
    expect(newlyUnlocked(stats(), [])).toEqual([]);
  });

  it("checks each threshold exactly", () => {
    expect(newlyUnlocked(stats({ bosses: 1 }), [])).toEqual(["first_boss"]);
    expect(newlyUnlocked(stats({ kills: 99 }), [])).toEqual([]);
    expect(newlyUnlocked(stats({ kills: 100 }), [])).toEqual(["kills_100"]);
    expect(newlyUnlocked(stats({ multiplier: 4 }), [])).toEqual([]);
    expect(newlyUnlocked(stats({ multiplier: 5 }), [])).toEqual(["multiplier_5"]);
    expect(newlyUnlocked(stats({ playTime: 299.9 }), [])).toEqual([]);
    expect(newlyUnlocked(stats({ playTime: 300 }), [])).toEqual(["survivor_5"]);
    expect(newlyUnlocked(stats({ flawlessBoss: true }), [])).toEqual(["flawless_boss"]);
  });

  it("skips ids that are already unlocked and reports several at once", () => {
    const s = stats({ bosses: 1, kills: 120 });
    expect(newlyUnlocked(s, ["first_boss"])).toEqual(["kills_100"]);
    expect(newlyUnlocked(s, [])).toEqual(["first_boss", "kills_100"]);
  });
});

describe("sanitizeAchievements", () => {
  it("drops unknown ids and duplicates and tolerates garbage", () => {
    expect(sanitizeAchievements(["kills_100", "kills_100", "bogus", "first_boss"])).toEqual(["first_boss", "kills_100"]);
    expect(sanitizeAchievements(undefined)).toEqual([]);
    expect(sanitizeAchievements("first_boss")).toEqual([]);
  });
});

describe("grantAchievements", () => {
  it("adds new ids and keeps the same object when nothing changes", () => {
    const p = emptyProfile();
    const next = grantAchievements(p, ["multiplier_5"]);
    expect(next.achievements).toEqual(["multiplier_5"]);
    expect(grantAchievements(next, ["multiplier_5"])).toBe(next);
    expect(grantAchievements(p, [])).toBe(p);
  });
});

describe("profile integration", () => {
  it("banks achievements earned during a run", () => {
    const next = bankRun(emptyProfile(), { score: 500, crystals: 3, achievements: ["first_boss"] });
    expect(next.achievements).toEqual(["first_boss"]);
    expect(next.runs).toBe(1);
  });

  it("persists achievements and defaults to none for old saves", () => {
    const storage = memory();
    saveProfile({ ...emptyProfile(), achievements: ["survivor_5"] }, storage);
    expect(loadProfile(storage).achievements).toEqual(["survivor_5"]);
    storage.setItem("driftline-profile", JSON.stringify({ crystals: 5 }));
    expect(loadProfile(storage).achievements).toEqual([]);
  });

  it("has a label and blurb for every achievement", () => {
    for (const a of Object.values(ACHIEVEMENTS)) {
      expect(a.label.length).toBeGreaterThan(0);
      expect(a.blurb.length).toBeGreaterThan(0);
    }
  });
});

describe("run integration", () => {
  it("queues one toast per new achievement and never repeats owned ones", async () => {
    const { createState } = await import("../src/game/state.js");
    const { checkAchievements } = await import("../src/game/combat.js");
    const s = createState({ weaponLevel: 1, maxLives: 3, shield: false, magnet: 0, achievements: ["kills_100"] });
    s.kills = 150;
    s.multiplier = 5;
    checkAchievements(s);
    expect(s.achievements.earned).toEqual(["multiplier_5"]);
    expect(s.achievements.toast.text).toBe("Achievement: Full multiplier");
    checkAchievements(s);
    expect(s.achievements.earned).toEqual(["multiplier_5"]);
  });

  it("marks a boss fight as hit when the ship takes damage while it is out", async () => {
    const { createState } = await import("../src/game/state.js");
    const { hurtPlayer } = await import("../src/game/combat.js");
    const s = createState({ weaponLevel: 1, maxLives: 3, shield: false, magnet: 0 });
    hurtPlayer(s, () => {});
    expect(s.bossHit).toBe(false); // no boss out
    s.invulnerable = 0;
    s.boss.active = true;
    hurtPlayer(s, () => {});
    expect(s.bossHit).toBe(true);
  });
});
