export function prepareMelee(ctx) {
  const {
    pl,
    isNinja,
    isMage,
    isBarbarian,
    lvlBonus
  } = ctx;
  // --- БАЗОВОЕ ОРУЖИЕ ГЕРОЕВ ---
  const swingAmp = 0.68 + lvlBonus * 0.065;
  const swPhase = pl.sw * 5.2;
  const swVel = Math.cos(swPhase);
  const isSwinging = !isNinja && !isMage && !isBarbarian && swVel > 0.15;
  const bladeAngle = pl.fc - 0.38 + Math.sin(swPhase) * swingAmp;
  const swordReach = Math.max(36, pl.rng) + lvlBonus * 2.2;
  ctx.isSwinging = isSwinging;
  ctx.bladeAngle = bladeAngle;
  ctx.swordReach = swordReach;
}
