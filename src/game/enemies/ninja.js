import {
  findNearestEnemy
} from './targeting.js';
export function updateNinja(ctx) {
  const {
    dt,
    pl,
    enemies,
    shurikens,
    isNinja,
    lvlBonus,
    baseDmg
  } = ctx;
  if (pl.throwAnim > 0) pl.throwAnim = Math.max(0, pl.throwAnim - dt * 3.8);
  if (isNinja) {
    pl.throwT -= dt;
    if (pl.throwT <= 0 && enemies.length > 0) {
      const nearest = findNearestEnemy(enemies, pl.x, pl.y, (240 + lvlBonus * 12) ** 2);
      if (nearest) {
        pl.throwT = Math.max(0.20, 0.56 - lvlBonus * 0.032);
        pl.throwAnim = 1.0;
        const baseAng = Math.atan2(nearest.y - pl.y, nearest.x - pl.x);
        pl.fc = baseAng;
        const count = Math.min(6, 1 + Math.floor(pl.lvl / 2));
        const spread = Math.min(0.22, 0.14 + count * 0.012);
        for (let k = 0; k < count; k++) {
          const ang = baseAng + (k - (count - 1) * 0.5) * spread;
          shurikens.push({
            x: pl.x + Math.cos(ang) * 8,
            y: pl.y + Math.sin(ang) * 8,
            vx: Math.cos(ang) * (285 + lvlBonus * 8),
            vy: Math.sin(ang) * (285 + lvlBonus * 8),
            spin: Math.random() * 6.28,
            life: 1.0,
            dmg: baseDmg
          });
        }
      }
    }
  }
}
