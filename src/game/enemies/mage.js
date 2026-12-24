import {
  findNearestEnemy
} from './targeting.js';
export function updateMage(ctx) {
  const {
    dt,
    pl,
    enemies,
    fireWalls,
    spawnParts,
    isMage,
    lvlBonus,
    baseDmg
  } = ctx;
  if (pl.castAnim > 0) pl.castAnim = Math.max(0, pl.castAnim - dt * 2.6);
  if (isMage) {
    pl.castT -= dt;
    if (pl.castT <= 0 && enemies.length > 0) {
      const nearest = findNearestEnemy(enemies, pl.x, pl.y, (220 + lvlBonus * 14) ** 2);
      if (nearest) {
        pl.castT = Math.max(0.85, 1.85 - lvlBonus * 0.09);
        pl.castAnim = 1.0;
        const ang = Math.atan2(nearest.y - pl.y, nearest.x - pl.x);
        pl.fc = ang;
        const duration = 3.6 + lvlBonus * 0.35;
        const thickness = 9.5 + lvlBonus * 0.8;
        const heightScale = 1 + lvlBonus * 0.08;
        // Уникальный эффект Мага: 1% шанс создать огненное кольцо вокруг себя вместо стены
        if (Math.random() < 0.01) {
          const ringRad = 44 + lvlBonus * 3.5;
          const segs = 12;
          const segHalfLen = (Math.PI * ringRad) / segs + 3.0;
          for (let k = 0; k < segs; k++) {
            const ra = (k / segs) * Math.PI * 2;
            const rx = pl.x + Math.cos(ra) * ringRad;
            const ry = pl.y + Math.sin(ra) * ringRad;
            fireWalls.push({
              x: rx,
              y: ry,
              px: -Math.sin(ra),
              py: Math.cos(ra),
              halfLen: segHalfLen,
              thickness,
              heightScale,
              life: duration,
              maxLife: duration,
              sparkT: 0,
              dmg: baseDmg
            });
          }
          spawnParts(pl.x, pl.y, 16, 32, 255, 110, 28, 14);
        } else {
          const dist = Math.min(130, Math.max(38, Math.sqrt((nearest.x - pl.x) * (nearest.x - pl.x) + (nearest.y - pl.y) * (nearest.y - pl.y)) * 0.82));
          const wx = pl.x + Math.cos(ang) * dist;
          const wy = pl.y + Math.sin(ang) * dist;
          const halfLen = 28 + lvlBonus * 9.5;
          fireWalls.push({
            x: wx,
            y: wy,
            px: -Math.sin(ang),
            py: Math.cos(ang),
            halfLen,
            thickness,
            heightScale,
            life: duration,
            maxLife: duration,
            sparkT: 0,
            dmg: baseDmg
          });
          spawnParts(wx, wy, 12, 12 + lvlBonus, 255, 145, 42, 13);
        }
      }
    }
  }
}
