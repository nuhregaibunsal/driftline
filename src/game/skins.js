// Ship colour skins. A skin is unlocked either by spending crystals or by an
// achievement (`unlock.achievement`). Pure functions only, so it is testable
// without a browser; the ship component reads `colors` to paint itself.

export const DEFAULT_SKIN = "classic";

// Colours are plain [r, g, b] arrays; values above 1 glow through the bloom pass.
export const SKINS = {
  classic: { label: "Classic", unlock: { type: "free" }, hull: "#0e7490", light: "#22d3ee", edge: [0.6, 2.6, 3.2], wing: [2.6, 0.5, 1.8], engine: [0.6, 2.6, 3.2] },
  ember: { label: "Ember", unlock: { type: "crystals", price: 100 }, hull: "#9a3412", light: "#fb923c", edge: [3.2, 1.5, 0.4], wing: [3.0, 0.6, 0.3], engine: [3.2, 1.6, 0.4] },
  aurora: { label: "Aurora", unlock: { type: "crystals", price: 250 }, hull: "#047857", light: "#34d399", edge: [0.5, 3.0, 1.6], wing: [1.2, 2.4, 3.0], engine: [0.6, 3.0, 1.8] },
  sentinel: { label: "Sentinel", unlock: { type: "achievement", achievement: "first_boss" }, hull: "#a16207", light: "#fde047", edge: [3.2, 2.6, 0.5], wing: [3.0, 1.6, 0.3], engine: [3.2, 2.6, 0.6] },
  mono: { label: "Monochrome", unlock: { type: "crystals", price: 450 }, hull: "#52525b", light: "#e4e4e7", edge: [2.6, 2.6, 2.6], wing: [1.6, 1.6, 1.8], engine: [2.8, 2.8, 2.8] }
};

export const SKIN_IDS = Object.keys(SKINS);

export const emptySkins = () => ({ owned: [DEFAULT_SKIN], active: DEFAULT_SKIN });

/** Clamp unknown input (e.g. parsed JSON) into a valid skins object. */
export function sanitizeSkins(raw, catalog = SKINS) {
  const owned = new Set([DEFAULT_SKIN]);
  if (Array.isArray(raw?.owned)) for (const id of raw.owned) if (Object.hasOwn(catalog, id)) owned.add(id);
  const active = owned.has(raw?.active) ? raw.active : DEFAULT_SKIN;
  return { owned: Object.keys(catalog).filter((id) => owned.has(id)), active };
}

export const isOwned = (id, skins) => skins.owned.includes(id);

/** Why a skin cannot be used yet: "owned", "crystals", "achievement" or null when it can be unlocked now. */
export function lockReason(id, profile, catalog = SKINS) {
  const skin = catalog[id];
  if (!skin) return "unknown";
  if (isOwned(id, profile.skins)) return "owned";
  const { unlock } = skin;
  if (unlock.type === "crystals") return profile.crystals >= unlock.price ? null : "crystals";
  if (unlock.type === "achievement") return (profile.achievements ?? []).includes(unlock.achievement) ? null : "achievement";
  return null;
}

/** Pure: the profile after unlocking a skin (spending crystals if it costs any), or the same profile if not allowed. */
export function unlockSkin(profile, id, catalog = SKINS) {
  if (lockReason(id, profile, catalog) !== null) return profile;
  const { unlock } = catalog[id];
  const cost = unlock.type === "crystals" ? unlock.price : 0;
  return {
    ...profile,
    crystals: profile.crystals - cost,
    skins: sanitizeSkins({ owned: [...profile.skins.owned, id], active: profile.skins.active }, catalog)
  };
}

/** Pure: equips an owned skin; anything else leaves the profile untouched. */
export function equipSkin(profile, id, catalog = SKINS) {
  if (!isOwned(id, profile.skins) || !catalog[id] || profile.skins.active === id) return profile;
  return { ...profile, skins: { ...profile.skins, active: id } };
}

export const activeSkin = (skins, catalog = SKINS) => catalog[skins?.active] ?? catalog[DEFAULT_SKIN];

/** CSS colour for a glow triple: scaled so its brightest channel is 1, for swatches in the UI. */
export function cssColor([r, g, b]) {
  const m = Math.max(r, g, b, 1);
  const to = (v) => Math.round((v / m) * 255);
  return `rgb(${to(r)}, ${to(g)}, ${to(b)})`;
}
