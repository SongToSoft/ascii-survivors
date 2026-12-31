export function updateEnemyAttack(ctx, e, motion) {
  const {
    dt,
    pl,
    spawnParts,
    isBarbarian
  } = ctx;
  const {
    d,
    nx,
    ny,
    stopDist,
    isFrozen
  } = motion;
  // Атака врага по игроку
  const atkRange = stopDist + 3.5;
  if (!isFrozen && d <= atkRange) {
    e.atkT -= dt;
    if (e.atkT <= 0) {
      e.atkT = e.type === 'bat' ? 0.85
          : (e.type === 'skeleton' ? 1.0
          : (e.type === 'ogre' ? 1.35
          : (e.type === 'demoness' ? 1.2
          : (e.type === 'minotaur' ? 1.45
          : (e.type === 'lich_knight' ? 1.45
          : (e.type === 'amun_priestess' ? 1.25 : 1.1))))));
        e.atkAnim = 1.0;
        e.x += nx * 2.5;
        e.y += ny * 2.5;

        if (pl.inv <= 0) {
          if (isBarbarian && (pl.rageActiveT || 0) > 0) {
            pl.inv = 0.25;
            spawnParts(pl.x - nx * 4, pl.y - ny * 4, 18, 8, 255, 58, 32, 14);
          } else if (pl.hero === 'knight' && Math.random() < 0.25) {
            pl.inv = 0.38;
            spawnParts(pl.x - nx * 5, pl.y - ny * 5, 19, 10, 232, 204, 112, 14);
          } else {
            const rawDmg = e.type === 'bat' ? 6
              : (e.type === 'skeleton' ? 14
              : (e.type === 'ogre' ? 22
              : (e.type === 'demoness' ? 26
              : (e.type === 'minotaur' ? 34
              : (e.type === 'lich_knight' ? 34
              : (e.type === 'amun_priestess' ? 38 : 10))))));
          const blockMul = 1 - (pl.dmgBlock || 0);
          const finalDmg = Math.max(1, Math.round(rawDmg * blockMul));
          pl.hp = Math.max(0, pl.hp - finalDmg);
          pl.inv = 0.45;
          spawnParts(pl.x - nx * 4, pl.y - ny * 4, 20, 7, 245, 58, 58, 12);
          if (pl.hp === 0) {
            return true;
          }
        }
      }
    }
  } else {
    if (e.atkT > 0.28) e.atkT = 0.28;
  }
  return false;
}
