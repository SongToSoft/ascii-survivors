import {
  killEnemy
} from './kills.js';
export function updateFireballs(ctx) {
  const {
    dt,
    enemies,
    fireballs,
    spawnParts
  } = ctx;
  // Обновление полёта фаерболов и взрыв по области
  for (let f = fireballs.length - 1; f >= 0; f--) {
    const fb = fireballs[f];
    fb.x += fb.vx * dt;
    fb.y += fb.vy * dt;
    fb.life -= dt;
    if (Math.random() < 0.45) {
      spawnParts(fb.x, fb.y, 17, 1, 255, 136, 34, 12);
    }
    if (fb.life <= 0) {
      fireballs.splice(f, 1);
      continue;
    }
    let hit = false;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      const dx = e.x - fb.x,
        dy = e.y - fb.y;
      if (dx * dx + dy * dy <= 145) {
        hit = true;
        break;
      }
    }
    if (hit) {
      spawnParts(fb.x, fb.y, 14, 16, 255, 118, 28, 14);
      const r2 = fb.blastRad * fb.blastRad;
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        const dx = e.x - fb.x,
          dy = e.y - fb.y;
        if (dx * dx + dy * dy <= r2) {
          e.hp -= fb.dmg;
          e.hurtT = 0.16;
          if (e.hp <= 0) {
            killEnemy(ctx, i, 16);
          }
        }
      }
      fireballs.splice(f, 1);
    }
  }
}
