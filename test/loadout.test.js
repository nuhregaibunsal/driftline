import { describe, expect, it } from "vitest";
import { createState, resetState } from "../src/game/state.js";
import { loadoutFor } from "../src/game/shop.js";

describe("run start from a loadout", () => {
  it("applies bought upgrades to a fresh state", () => {
    const s = createState(loadoutFor({ weapon: 2, life: 1, shield: 1, magnet: 2 }));
    expect(s.lives).toBe(4);
    expect(s.maxLives).toBe(4);
    expect(s.weapon.level).toBe(3);
    expect(s.weapon.shield).toBe(true);
    expect(s.magnet).toBe(1);
  });

  it("resetState goes back to the plain start", () => {
    const s = createState(loadoutFor({ weapon: 2, life: 1, shield: 1, magnet: 3 }));
    resetState(s, loadoutFor());
    expect(s.lives).toBe(3);
    expect(s.weapon.level).toBe(1);
    expect(s.weapon.shield).toBe(false);
    expect(s.magnet).toBe(0);
  });
});
