import {
  killEnemy
} from './kills.js';
export function applyBoomerangHits(ctx, e, i) {
  const {
    boomerangs,
    spawnParts
  } = ctx;
  // Проверка попадания ледяным бумерангом
  if (e.boomCd <= 0 && boomerangs.length > 0) {
    for (let b = 0; b < boomerangs.length; b++) {
      const bm = boomerangs[b];
      const dx = e.x - bm.x,
        dy = e.y - bm.y;
      if (dx * dx + dy * dy <= 165) {
        e.hp -= bm.dmg;
        e.hurtT = 0.16;
        e.boomCd = 0.45;
        e.freezeT = e.isBoss ? 1.1 : 2.5;
        spawnParts(e.x, e.y, 15, 8, 120, 225, 255, 13);
        break;
      }
    }
    if (e.hp <= 0) {
      killEnemy(ctx, i, 16);
      return true;
    }
  }
  return false;
}
