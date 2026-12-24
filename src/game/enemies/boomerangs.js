export function updateBoomerangs(ctx) {
  const {
    dt,
    pl,
    boomerangs
  } = ctx;
  // 1. Ледяной бумеранг
  boomerangs.length = 0;
  if (pl.boomerangLvl > 0) {
    pl.boomerangPhase = (pl.boomerangPhase || 0) + dt * 2.1;
    const cycle = pl.boomerangPhase % 5.2;
    if (cycle < 3.4) {
      const tNorm = cycle / 3.4;
      const orbitRad = 22 + Math.sin(tNorm * Math.PI) * (54 + pl.boomerangLvl * 8);
      const count = Math.min(4, pl.boomerangLvl);
      const baseAngle = cycle * 4.4;
      for (let b = 0; b < count; b++) {
        const a = baseAngle + (b * Math.PI * 2) / count;
        boomerangs.push({
          x: pl.x + Math.cos(a) * orbitRad,
          y: pl.y + Math.sin(a) * orbitRad,
          spin: cycle * 18 + b,
          dmg: 10 + (pl.boomerangLvl - 1) * 5
        });
      }
    }
  }
}
