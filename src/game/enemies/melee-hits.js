import {
  killEnemy
} from './kills.js';
import {
  normAngle
} from './math.js';
export function applyMeleeHits(ctx, e, i, motion) {
  const {
    pl,
    fireWalls,
    spawnParts,
    isBarbarian,
    lvlBonus,
    baseDmg,
    isSwinging,
    bladeAngle,
    swordReach
  } = ctx;
  const {
    d,
    nx,
    ny,
    stopDist,
    isFrozen
  } = motion;
  // Проверка попадания в огненную стену / кольцо мага
  let burnedDmg = 0;
  if (e.hitCd <= 0) {
    for (let w = 0; w < fireWalls.length; w++) {
      const fw = fireWalls[w];
      const rx = e.x - fw.x,
        ry = e.y - fw.y;
      const along = rx * fw.px + ry * fw.py;
      if (Math.abs(along) <= fw.halfLen + 5) {
        const perp = -rx * fw.py + ry * fw.px;
        if (Math.abs(perp) <= (fw.thickness || 9.5)) {
          burnedDmg = fw.dmg || baseDmg;
          break;
        }
      }
    }
  }
  // Проверка попадания мечом Жабьего рыцаря
  let swordDmg = 0;
  if (burnedDmg === 0 && e.hitCd <= 0 && isSwinging && d <= swordReach) {
    const toEnemyAngle = Math.atan2(e.y - pl.y, e.x - pl.x);
    const diff = Math.abs(normAngle(toEnemyAngle - bladeAngle));
    const hitCone = 0.28 + lvlBonus * 0.02 + Math.min(0.35, 6 / d);
    if (diff <= hitCone) {
      swordDmg = baseDmg;
    }
  }
  // Проверка попадания круговой секирой Демона-Варвара
  let axeDmg = 0;
  if (burnedDmg === 0 && isBarbarian && e.hitCd <= 0) {
    const axeReach = 34 + lvlBonus * 2.4;
    if (d <= axeReach) {
      const spinSpeed = 3.4 + lvlBonus * 0.28;
      const axeAngle = pl.sw * spinSpeed;
      const toEnemyAngle = Math.atan2(e.y - pl.y, e.x - pl.x);
      const diff = Math.abs(normAngle(toEnemyAngle - axeAngle));
      if (diff <= 0.62) {
        axeDmg = 15;
      }
    }
  }
  const takenDmg = burnedDmg || swordDmg || axeDmg;
  if (takenDmg > 0) {
    e.hp -= takenDmg;
    e.hurtT = 0.16;
    e.hitCd = 0.26;
    const kb = (e.isBoss || e.type === 'minotaur' || e.type === 'lich_knight' || e.type === 'amun_priestess') ? 0.4
      : (e.type === 'ogre' ? 1.8 : 5.5);

    e.x -= nx * kb;
    e.y -= ny * kb;
    if (e.hp <= 0) {
      killEnemy(ctx, i, 16);
      return true;
    } else {
      if (burnedDmg > 0) {
        spawnParts(e.x, e.y, 14, 6, 255, 140, 42, 11);
      } else {
        spawnParts(e.x, e.y, 16, 6, 240, 244, 255, 11);
      }
    }
  }
  return false;
}
