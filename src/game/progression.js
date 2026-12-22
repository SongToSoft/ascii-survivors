export function updateProgression(state, dt) {
  const pl = state.player,
    {
      gems
    } = state;

  // Пассивная регенерация здоровья от перка «Живая кровь»
  if (pl.regen > 0 && pl.hp > 0 && pl.hp < pl.maxHp) {
    pl.hp = Math.min(pl.maxHp, pl.hp + pl.regen * dt);
  }

  for (let i = gems.length - 1; i >= 0; i--) {
    const g = gems[i],
      gx = pl.x - g.x,
      gy = pl.y - g.y,
      d = Math.hypot(gx, gy) || 1;
    if (d < 100) {
      g.x += (gx / d) * 240 * dt;
      g.y += (gy / d) * 240 * dt;
    }
    if (d < 16) {
      gems.splice(i, 1);
      pl.xp++;
      if (pl.xp >= pl.nxp) {
        pl.xp -= pl.nxp;
        pl.lvl++;
        pl.nxp = Math.round(pl.nxp * 1.35);
        pl.rng = Math.min(86, pl.rng + 4);
        state.pendingLevelUps = (state.pendingLevelUps || 0) + 1;
      }
    }
  }
}
