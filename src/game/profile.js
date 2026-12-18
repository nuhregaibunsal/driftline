// Persistent player profile: crystals banked across runs, best score, runs played.
// Storage is injected so the logic can be tested without a browser; every
// access is wrapped in try/catch because localStorage can throw (private mode,
// blocked cookies) and the game must keep working without it.

import { emptyUpgrades, sanitizeUpgrades } from "./shop.js";
import { emptySkins, sanitizeSkins } from "./skins.js";
import { grantAchievements, sanitizeAchievements } from "./achievements.js";

export const PROFILE_KEY = "driftline-profile";
const LEGACY_BEST_KEY = "driftline-best";

export const emptyProfile = () => ({ crystals: 0, best: 0, runs: 0, upgrades: emptyUpgrades(), skins: emptySkins(), achievements: [] });

const count = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

function defaultStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** Reads the profile; falls back to the old single "best score" key, then to zeros. */
export function loadProfile(storage = defaultStorage()) {
  try {
    const raw = storage?.getItem(PROFILE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      return { crystals: count(data.crystals), best: count(data.best), runs: count(data.runs), upgrades: sanitizeUpgrades(data.upgrades), skins: sanitizeSkins(data.skins), achievements: sanitizeAchievements(data.achievements) };
    }
    const legacy = count(Number(storage?.getItem(LEGACY_BEST_KEY)));
    return { ...emptyProfile(), best: legacy };
  } catch {
    return emptyProfile();
  }
}

export function saveProfile(profile, storage = defaultStorage()) {
  try {
    storage?.setItem(PROFILE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false; // keep the profile in memory only
  }
}

/** Pure: the profile after one finished run. */
export function bankRun(profile, { score, crystals, achievements = [] }) {
  const finalScore = count(score);
  return {
    ...grantAchievements(profile, achievements),
    crystals: profile.crystals + count(crystals),
    best: Math.max(profile.best, finalScore),
    runs: profile.runs + 1
  };
}
