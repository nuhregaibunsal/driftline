// The crystal shop: permanent upgrades bought with banked crystals.
// Everything here is pure so it can be tested without a browser or the game loop.

export const UPGRADES = {
  weapon: { label: "Starting weapon", blurb: "Begin each run at a higher weapon level", max: 2, base: 60, growth: 2 },
  life: { label: "Extra life", blurb: "Start with 4 lives instead of 3", max: 1, base: 150, growth: 1 },
  shield: { label: "Starting shield", blurb: "Begin each run with the shield already up", max: 1, base: 100, growth: 1 },
  magnet: { label: "Crystal magnet", blurb: "Collect crystals from further away", max: 3, base: 40, growth: 2 }
};

export const UPGRADE_IDS = Object.keys(UPGRADES);

export const emptyUpgrades = () => ({ weapon: 0, life: 0, shield: 0, magnet: 0 });

/** Clamp unknown input (e.g. parsed JSON) into a valid upgrades object. */
export function sanitizeUpgrades(raw) {
  const out = emptyUpgrades();
  for (const id of UPGRADE_IDS) {
    const v = Number(raw?.[id]);
    out[id] = Number.isFinite(v) ? Math.max(0, Math.min(UPGRADES[id].max, Math.floor(v))) : 0;
  }
  return out;
}

/** Price of the next level of an upgrade, or null when it is maxed out. */
export function priceOf(id, upgrades) {
  const u = UPGRADES[id];
  const owned = upgrades[id] ?? 0;
  if (!u || owned >= u.max) return null;
  return Math.round(u.base * u.growth ** owned);
}

export function canBuy(id, profile) {
  const price = priceOf(id, profile.upgrades);
  return price !== null && profile.crystals >= price;
}

/** Pure: the profile after buying one level, or the same profile if it is not allowed. */
export function purchase(profile, id) {
  if (!canBuy(id, profile)) return profile;
  return {
    ...profile,
    crystals: profile.crystals - priceOf(id, profile.upgrades),
    upgrades: { ...profile.upgrades, [id]: profile.upgrades[id] + 1 }
  };
}

/** What a run starts with, given the owned upgrades. */
export function loadoutFor(upgrades = emptyUpgrades()) {
  const up = sanitizeUpgrades(upgrades);
  return {
    weaponLevel: 1 + up.weapon,
    maxLives: 3 + up.life,
    shield: up.shield > 0,
    magnet: up.magnet * 0.5 // extra pickup reach in lane units
  };
}
