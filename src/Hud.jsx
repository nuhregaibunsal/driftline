import React from "react";
import { MAX_SPEED } from "./game/state.js";
import { MAX_WEAPON, POWER } from "./game/combat.js";
import { UPGRADES, UPGRADE_IDS, priceOf } from "./game/shop.js";
import { ACHIEVEMENTS, ACHIEVEMENT_IDS } from "./game/achievements.js";
import { SKINS, SKIN_IDS, cssColor, lockReason } from "./game/skins.js";

const stop = (e) => e.stopPropagation();

function Heart({ full }) {
  return (
    <svg viewBox="0 0 24 24" className={`heart ${full ? "full" : ""}`} aria-hidden="true">
      <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.4.7-1.3 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" />
    </svg>
  );
}

export default function Hud({ phase, hud, best, crystals, runs, lastRun, newBest, muted, onStart, onPause, onMute, onShop, onAchievements, onBuy, onSkin, onPreviewSkin, profile }) {
  const playing = phase === "playing" || phase === "paused";
  const speedPct = Math.min(100, (hud.speed / MAX_SPEED) * 100);

  return (
    <div className="hud">
      {playing && (
        <>
          <div className="hud-top">
            <div>
              <div className="label">Score</div>
              <div className="score">{hud.score.toLocaleString()}</div>
              <div className={`mult m${hud.multiplier}`}>
                x{hud.multiplier}
                <span className="streak">{hud.streak % 5}/5</span>
              </div>
            </div>
            <div className="right">
              <div className="lives">
                {Array.from({ length: hud.maxLives }, (_, i) => (
                  <Heart key={i} full={i < hud.lives} />
                ))}
              </div>
              <div className="speed">
                <div className="speed-fill" style={{ width: `${speedPct}%` }} />
              </div>
              <div className="label small">{Math.round(hud.speed * 9)} km/h</div>
              <div className="weapon" aria-label={`Weapon level ${hud.weapon}`}>
                <span className="label">Weapon</span>
                {Array.from({ length: MAX_WEAPON }, (_, i) => (
                  <i key={i} className={i < hud.weapon ? "on" : ""} />
                ))}
              </div>
              <div className="status">
                {hud.shield && <span className="chip" style={{ "--c": POWER.shield.color }}>Shield</span>}
                {hud.rapid > 0 && (
                  <span className="chip" style={{ "--c": POWER.rapid.color }}>Rapid {Math.ceil(hud.rapid)}s</span>
                )}
              </div>
            </div>
          </div>
          <div className="kills">{hud.kills} kills</div>
          {hud.boss !== null && (
            <div className="boss">
              <div className="boss-name">Sentinel</div>
              <div className="boss-bar"><div style={{ width: `${Math.max(0, hud.boss) * 100}%` }} /></div>
            </div>
          )}
          {hud.toast && (
            <div className="toast" key={hud.toast.text} style={{ "--c": hud.toast.color }}>{hud.toast.text}</div>
          )}
          {hud.achievement && (
            <div className="toast achievement" key={hud.achievement} role="status">{hud.achievement}</div>
          )}
          <div className="buttons" onPointerDown={stop}>
            <button onClick={onMute} aria-label={muted ? "Unmute" : "Mute"}>{muted ? "🔇" : "🔊"}</button>
            <button onClick={onPause} aria-label="Pause">{phase === "paused" ? "▶" : "❚❚"}</button>
          </div>
        </>
      )}

      {phase === "menu" && (
        <div className="overlay" onPointerDown={stop}>
          <div className="panel">
            <div className="kicker">a neon runner</div>
            <h1 className="title">DRIFTLINE</h1>
            <p className="tagline">Dodge the walls. Blast the swarm. Survive the Sentinel.</p>
            <button className="primary" onClick={onStart}>Play</button>
            <button className="secondary" onClick={() => onShop(true)}>Shop · {crystals.toLocaleString()} crystals</button>
            <button className="secondary" onClick={() => onAchievements(true)}>
              Achievements · {profile.achievements.length}/{ACHIEVEMENT_IDS.length}
            </button>
            <div className="controls">
              <span><kbd>A</kbd><kbd>D</kbd> or <kbd>←</kbd><kbd>→</kbd> steer</span>
              <span>drag on touch screens</span>
              <span><kbd>P</kbd> pause · <kbd>M</kbd> mute</span>
              <span>your ship fires on its own</span>
            </div>
            <div className="legend">
              {Object.entries(POWER).map(([k, p]) => (
                <span key={k}><i style={{ background: p.color }} />{p.label}</span>
              ))}
            </div>
            {best > 0 && <div className="best">Best: {best.toLocaleString()}</div>}
            {runs > 0 && (
              <div className="bank">{crystals.toLocaleString()} crystals banked · {runs} {runs === 1 ? "run" : "runs"}</div>
            )}
          </div>
        </div>
      )}

      {phase === "shop" && (
        <div className="overlay" onPointerDown={stop}>
          <div className="panel shop">
            <h2 className="title small">Shop</h2>
            <div className="bank" aria-live="polite">{profile.crystals.toLocaleString()} crystals</div>
            <ul className="shop-list">
              {UPGRADE_IDS.map((id) => {
                const u = UPGRADES[id];
                const owned = profile.upgrades[id];
                const price = priceOf(id, profile.upgrades);
                return (
                  <li key={id}>
                    <div className="shop-info">
                      <div className="shop-name">{u.label}</div>
                      <div className="shop-blurb">{u.blurb}</div>
                      <div className="shop-pips" aria-label={`${owned} of ${u.max} bought`}>
                        {Array.from({ length: u.max }, (_, i) => <i key={i} className={i < owned ? "on" : ""} />)}
                      </div>
                    </div>
                    <button
                      className="buy"
                      disabled={price === null || profile.crystals < price}
                      onClick={() => onBuy(id)}
                    >
                      {price === null ? "Owned" : `${price} crystals`}
                    </button>
                  </li>
                );
              })}
            </ul>
            <h3 className="shop-heading">Ship skins</h3>
            <ul className="skin-list">
              {SKIN_IDS.map((id) => {
                const skin = SKINS[id];
                const reason = lockReason(id, profile);
                const equipped = profile.skins.active === id;
                const label = equipped ? "Equipped" : reason === "owned" ? "Equip"
                  : skin.unlock.type === "achievement" ? `Earn: ${ACHIEVEMENTS[skin.unlock.achievement].label}` : `${skin.unlock.price} crystals`;
                return (
                  <li key={id} className={equipped ? "equipped" : ""}>
                    <span className="swatch" aria-hidden="true" style={{ "--a": cssColor(skin.edge), "--b": cssColor(skin.wing) }} />
                    <span className="skin-name">{skin.label}</span>
                    <button
                      className="buy"
                      disabled={equipped || (reason !== "owned" && reason !== null)}
                      onClick={() => onSkin(id)}
                      onMouseEnter={() => onPreviewSkin(id)}
                      onMouseLeave={() => onPreviewSkin(null)}
                      onFocus={() => onPreviewSkin(id)}
                      onBlur={() => onPreviewSkin(null)}
                      aria-label={`${skin.label}: ${label}`}
                    >
                      {label}
                    </button>
                  </li>
                );
              })}
            </ul>
            <button className="primary" onClick={() => onShop(false)}>Back</button>
          </div>
        </div>
      )}

      {phase === "achievements" && (
        <div className="overlay" onPointerDown={stop}>
          <div className="panel shop">
            <h2 className="title small">Achievements</h2>
            <div className="bank">{profile.achievements.length} of {ACHIEVEMENT_IDS.length} unlocked</div>
            <ul className="ach-list">
              {ACHIEVEMENT_IDS.map((id) => {
                const done = profile.achievements.includes(id);
                return (
                  <li key={id} className={done ? "done" : ""}>
                    <span className="ach-mark" aria-hidden="true">{done ? "✓" : ""}</span>
                    <div>
                      <div className="shop-name">{ACHIEVEMENTS[id].label}</div>
                      <div className="shop-blurb">{ACHIEVEMENTS[id].blurb}</div>
                    </div>
                    <span className="sr-only">{done ? "Unlocked" : "Locked"}</span>
                  </li>
                );
              })}
            </ul>
            <button className="primary" onClick={() => onAchievements(false)}>Back</button>
          </div>
        </div>
      )}

      {phase === "paused" && (
        <div className="overlay" onPointerDown={stop}>
          <div className="panel">
            <h2 className="title small">Paused</h2>
            <button className="primary" onClick={onPause}>Resume</button>
          </div>
        </div>
      )}

      {phase === "over" && (
        <div className="overlay" onPointerDown={stop}>
          <div className="panel">
            <h2 className="title small over">Crashed</h2>
            <div className="final">{hud.score.toLocaleString()}</div>
            <div className="over-stats">{hud.kills} kills · weapon lv {hud.weapon}</div>
            <div className="bank">
              +{lastRun.crystals} crystals · {crystals.toLocaleString()} banked
            </div>
            {lastRun.achievements.length > 0 && (
              <div className="ach-earned">
                {lastRun.achievements.map((id) => <span key={id}>{ACHIEVEMENTS[id].label}</span>)}
              </div>
            )}
            {newBest ? <div className="badge">New best!</div> : <div className="best">Best: {best.toLocaleString()}</div>}
            <button className="primary" onClick={onStart}>Play again</button>
            <button className="secondary" onClick={() => onShop(true)}>Shop · {crystals.toLocaleString()} crystals</button>
            <div className="controls"><span>or press <kbd>Space</kbd></span></div>
          </div>
        </div>
      )}
    </div>
  );
}
