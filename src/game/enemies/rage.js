export function updateRage(ctx) {
  const {
    dt,
    pl,
    spawnParts,
    isBarbarian
  } = ctx;
  // Уникальный эффект Демона-Варвара: раз в минуту на 10 секунд становится неуязвимой и горит красным пламенем
  if (isBarbarian && pl.hp > 0) {
    if (pl.rageActiveT > 0) {
      pl.rageActiveT = Math.max(0, pl.rageActiveT - dt);
      if (Math.random() < 0.85) {
        const ra = Math.random() * 6.28;
        const rr = 3 + Math.random() * 7.5;
        spawnParts(pl.x + Math.cos(ra) * rr, pl.y + Math.sin(ra) * rr, 6 + Math.random() * 24, 1, 255, 38 + ((Math.random() * 45) | 0), 24, 14);
      }
    } else {
      pl.rageCycleT = (pl.rageCycleT || 0) + dt;
      if (pl.rageCycleT >= 60) {
        pl.rageCycleT -= 60;
        pl.rageActiveT = 10.0;
        spawnParts(pl.x, pl.y, 18, 28, 255, 42, 24, 14);
      }
    }
  }
}
