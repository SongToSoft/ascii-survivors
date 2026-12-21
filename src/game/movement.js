import {
  terrain
} from '../world/terrain.js';
export function updateMovement(state, inp, effects, dt) {
  const pl = state.player;
  const {
    addRipple,
    addTrail
  } = effects;
  let dx = inp.r - inp.l,
    dy = inp.d - inp.u,
    ln = Math.hypot(dx, dy),
    pTv = terrain(pl.x, pl.y),
    pWat = pTv < -.22,
    mMul = pWat ? .72 : 1;
  if (ln > 0) {
    dx /= ln;
    dy /= ln;
    pl.vx = (dx + dy) * pl.spd * mMul;
    pl.vy = (dy - dx) * pl.spd * mMul;
    pl.fc = Math.atan2(pl.vy, pl.vx);
    pl.wp += dt * 9.0 * mMul;
    if (pWat) {
      pl.ripT -= dt;
      if (pl.ripT <= 0) {
        addRipple(pl.x, pl.y);
        pl.ripT = .28;
      }
    }
  } else {
    pl.vx *= .8;
    pl.vy *= .8;
  }
  pl.x += pl.vx * dt;
  pl.y += pl.vy * dt;

  // Скорость взмаха мечом у рыцаря растёт с уровнем (+12% за уровень, до x2.5)
  const swingSpeedMul = pl.hero === 'knight' ? Math.min(2.5, 1 + (pl.lvl - 1) * 0.12) : 1;
  pl.sw += dt * swingSpeedMul;

  if (pl.inv > 0) pl.inv -= dt;

  effects.updateTrails(dt);
  if (pTv > .06 && Math.hypot(pl.x - state.lastTrailX, pl.y - state.lastTrailY) >= 4.5) {
    addTrail(pl.x, pl.y, 11);
    state.lastTrailX = pl.x;
    state.lastTrailY = pl.y;
  }
  effects.updateRipples(dt);

  return pWat;
}
