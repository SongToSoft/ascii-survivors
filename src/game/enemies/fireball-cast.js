import {
  findNearestEnemy
} from './targeting.js';
export function castFireballs(ctx) {
  const {
    dt,
    pl,
    enemies,
    fireballs
  } = ctx;
  // 3. Огненный шар
  if (pl.fireballLvl > 0) {
    pl.fireballT -= dt;
    if (pl.fireballT <= 0 && enemies.length > 0) {
      const nearest = findNearestEnemy(enemies, pl.x, pl.y, 260 * 260);
      if (nearest) {
        pl.fireballT = Math.max(0.75, 1.85 - (pl.fireballLvl - 1) * 0.18);
        const baseAng = Math.atan2(nearest.y - pl.y, nearest.x - pl.x);
        const count = Math.min(4, pl.fireballLvl);
        const spread = 0.22;
        for (let k = 0; k < count; k++) {
          const ang = baseAng + (k - (count - 1) * 0.5) * spread;
          fireballs.push({
            x: pl.x + Math.cos(ang) * 9,
            y: pl.y + Math.sin(ang) * 9,
            vx: Math.cos(ang) * 215,
            vy: Math.sin(ang) * 215,
            life: 1.4,
            dmg: 15 + (pl.fireballLvl - 1) * 5,
            blastRad: 28 + (pl.fireballLvl - 1) * 7
          });
        }
      }
    }
  }
}
