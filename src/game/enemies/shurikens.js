import {
  killEnemy
} from './kills.js';
export function updateShurikens(ctx) {
  const {
    dt,
    enemies,
    shurikens,
    spawnParts
  } = ctx;
  // Обновление сюрикенов ниндзя
  for (let s = shurikens.length - 1; s >= 0; s--) {
    const sh = shurikens[s];
    sh.x += sh.vx * dt;
    sh.y += sh.vy * dt;
    sh.spin += dt * 24;
    sh.life -= dt;
    if (sh.life <= 0) {
      shurikens.splice(s, 1);
      continue;
    }
    let hitIndex = -1;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      const dx = e.x - sh.x,
        dy = e.y - sh.y;
      if (dx * dx + dy * dy <= 115) {
        hitIndex = i;
        break;
      }
    }
    if (hitIndex !== -1) {
      const e = enemies[hitIndex];
      e.hp -= sh.dmg;
      e.hurtT = 0.16;
      const spd = Math.hypot(sh.vx, sh.vy) || 1;
      const kb = (e.isBoss || e.type === 'minotaur' || e.type === 'lich_knight' || e.type === 'amun_priestess') ? 0.4
        : (e.type === 'ogre' ? 1.5 : 4.5);
      e.x += (sh.vx / spd) * kb;
      e.y += (sh.vy / spd) * kb;
      shurikens.splice(s, 1);
      if (e.hp <= 0) {
        killEnemy(ctx, hitIndex, 18);
      } else {
        spawnParts(e.x, e.y, 18, 6, 255, 108, 182, 11);
      }
    }
  }
}
