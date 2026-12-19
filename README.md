# Driftline — a neon runner

A synthwave endless runner and shooter built with **React Three Fiber**. Steer your ship down a
glowing grid, thread through walls, blast enemy swarms, power up your weapon and take down the
Sentinel boss — all while the speed keeps climbing.

**▶ [Play it live](https://nuhregaibunsal.github.io/driftline/)** — works on desktop and mobile.

<p align="center">
  <img src="docs/gameplay.png" alt="Gameplay" width="49%" />
  <img src="docs/menu.png" alt="Title screen" width="49%" />
</p>

## Features

- **Synthwave world** — scrolling neon grid (custom GLSL shader), striped retro sun, wireframe mountains, starfield and bloom post-processing
- **Speed ramp** — the track accelerates over time and obstacle patterns get tighter
- **Obstacle patterns** — pillars, double pillars, walls with a single gap and slaloms
- **Auto-fire combat** — five weapon levels (single → twin → spread → quad → 5-way fan); walls absorb bullets
- **Enemies** — swaying drones, divers that home in on you, and armoured tanks that take a beating
- **Sentinel boss** — arrives at 40 s and roughly every minute after, with a health bar, aimed spread shots and an enraged second phase
- **Power-ups** dropped by enemies — weapon +1, rapid fire, shield bubble and extra life; getting hit costs a weapon level
- **Crystals & combo** — every 5 crystals in a row raise the multiplier (up to ×5); getting hit resets it
- **3 lives** with invulnerability frames, camera shake and particle explosions
- **Juice** — ship banking, engine exhaust particles, speed-based FOV, synthesized sound effects (Web Audio, no asset files)
- **Crystal shop** — crystals banked after every run buy permanent upgrades: starting weapon level (2 levels), an extra life, a starting shield and a crystal magnet (3 levels)
- **Ship skins** — five colour schemes, chosen in the shop with a live preview on the ship; three cost crystals (100 / 250 / 450), one is free and one is earned as an achievement reward
- **Achievements** — five goals checked during a run (first boss, 100 kills, ×5 multiplier, 5 minutes alive, a flawless boss fight) with an in-run toast and a panel; *Sentinel down* unlocks the Sentinel skin
- **Best score**, crystals, upgrades, skins and achievements saved locally, pause on tab switch, touch/drag steering on phones

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Steer | `A` / `D` or `←` / `→` | drag left/right |
| Start / restart | `Space` or `Enter` | tap **Play** |
| Pause | `P` or `Esc` | ❚❚ button |
| Mute | `M` | 🔊 button |

## Progression and balance

Everything persistent lives in one `localStorage` profile, read defensively so the game still works when storage is blocked.

| Item | Price (crystals) |
|---|---|
| Starting weapon, level 1 / 2 | 60 / 180 |
| Extra life (4 lives) | 250 |
| Starting shield | 150 |
| Crystal magnet, level 1 / 2 / 3 | 60 / 120 / 240 |
| Skins: Ember / Aurora / Monochrome | 100 / 250 / 450 |

Prices come from an income model (`src/game/economy.js`) that follows the spawn rules: crystal income grows with speed, from about 1.5 crystals spawned per second at the start to about 7.8 at top speed. Assuming a player collects half of what spawns, a 60 s run banks about 110 crystals and a 90 s run about 230, so the first upgrade is affordable after one run and the whole catalogue (1,860 crystals) takes roughly eight 90 s runs. `test/economy.test.js` pins those targets, so a price change that breaks the pacing fails the tests. These are estimates from the spawn rules, not measurements from play sessions.

## Tests

```bash
npm test
```

Vitest covers the pure game logic: shop prices and purchases, skins, achievements, the profile and the economy model.

## Tech stack

- React 18 + Vite
- three.js + @react-three/fiber + @react-three/drei
- @react-three/postprocessing (bloom, vignette)
- GitHub Actions → GitHub Pages deployment

## Run locally

```bash
npm install
npm run dev
```

Then open the printed local URL (default: http://localhost:5173/driftline/).

## Project structure

```
src/
├── App.jsx          # phases (menu / playing / paused / over), input, canvas + effects
├── Hud.jsx          # score, multiplier, lives, speed bar and overlay screens
├── index.css        # HUD and menu styling
└── game/
    ├── state.js     # tuning constants and the mutable per-frame game state
    ├── shop.js      # upgrade catalogue, prices and purchases (pure)
    ├── skins.js     # ship skins and unlock rules (pure)
    ├── achievements.js  # achievement catalogue and unlock checks (pure)
    ├── profile.js   # persistent profile in localStorage
    ├── economy.js   # crystal income model used to balance prices
    ├── combat.js / Combat.jsx  # weapons, enemies, boss and their rendering
    ├── World.jsx    # game loop, ship, obstacles, crystals, particles, environment shaders
    └── audio.js     # synthesized sound effects
```

Built as part of the i2i Academy Three.js assignment.
