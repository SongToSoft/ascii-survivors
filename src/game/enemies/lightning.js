import {
  killEnemy
} from './kills.js';
export function updateLightning(ctx) {
  const {
    dt,
    pl,
    enemies,
    lightnings,
    spawnParts
  } = ctx;
  // 2. Небесная молния
  for (let l = lightnings.length - 1; l >= 0; l--) {
    lightnings[l].life -= dt;
    if (lightnings[l].life <= 0) lightnings.splice(l, 1);
  }
  if (pl.lightningLvl > 0) {
    pl.lightningT -= dt;
    if (pl.lightningT <= 0 && enemies.length > 0) {
      const visible = ctx.visibleEnemies;
      visible.length = 0;
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (Math.abs(e.x - pl.x) <= 230 && Math.abs(e.y - pl.y) <= 185) {
          visible.push(e);
        }
      }
      if (visible.length > 0) {
        pl.lightningT = Math.max(0.85, 2.3 - (pl.lightningLvl - 1) * 0.25);
        const strikes = Math.min(visible.length, pl.lightningLvl);
        const strikeDmg = 15 + (pl.lightningLvl - 1) * 5;
        for (let k = 0; k < strikes; k++) {
          const pickIdx = (Math.random() * visible.length) | 0;
          const target = visible[pickIdx];
          visible.splice(pickIdx, 1);
          lightnings.push({
            x: target.x,
            y: target.y,
            seed: Math.random() * 100,
            life: 0.28,
            maxLife: 0.28
          });
          spawnParts(target.x, target.y, 16, 12, 130, 215, 255, 14);
          target.hp -= strikeDmg;
          target.hurtT = 0.18;
          if (target.hp <= 0) {
            const eIdx = enemies.indexOf(target);
            if (eIdx !== -1) {
              killEnemy(ctx, eIdx, 16);
            }
          }
        }
      }
    }
  }
}
