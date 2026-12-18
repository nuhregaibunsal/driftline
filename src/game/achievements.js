// Achievements. Each one is a pure test over the stats of the run in progress,
// so they can be checked every frame and unit-tested without a browser.
// Unlocked ids are stored in the profile and can unlock ship skins.

export const ACHIEVEMENTS = {
  first_boss: { label: "Sentinel down", blurb: "Destroy your first boss.", test: (s) => s.bosses >= 1 },
  kills_100: { label: "Centurion", blurb: "Shoot down 100 enemies in one run.", test: (s) => s.kills >= 100 },
  multiplier_5: { label: "Full multiplier", blurb: "Reach the x5 score multiplier.", test: (s) => s.multiplier >= 5 },
  survivor_5: { label: "Five minutes", blurb: "Survive for 5 minutes in a single run.", test: (s) => s.playTime >= 300 },
  flawless_boss: { label: "Untouchable", blurb: "Destroy a boss without being hit during the fight.", test: (s) => s.flawlessBoss }
};

export const ACHIEVEMENT_IDS = Object.keys(ACHIEVEMENTS);

/** Keeps only known ids, without duplicates, in catalogue order. */
export function sanitizeAchievements(raw, catalog = ACHIEVEMENTS) {
  const ids = new Set(Array.isArray(raw) ? raw : []);
  return Object.keys(catalog).filter((id) => ids.has(id));
}

/** Ids whose condition holds for `stats` and that are not in `unlocked` yet. */
export function newlyUnlocked(stats, unlocked, catalog = ACHIEVEMENTS) {
  const have = new Set(unlocked);
  return Object.keys(catalog).filter((id) => !have.has(id) && catalog[id].test(stats));
}

/** Pure: the profile with the given achievements added (same object if nothing is new). */
export function grantAchievements(profile, ids, catalog = ACHIEVEMENTS) {
  const merged = sanitizeAchievements([...(profile.achievements ?? []), ...ids], catalog);
  return merged.length === (profile.achievements ?? []).length ? profile : { ...profile, achievements: merged };
}
