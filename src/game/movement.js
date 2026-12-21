import {
  terrain
} from '../world/terrain.js';

function resolvePropCollisions(pl, props) {
  if (!props) return;
  const pRad = 4.8; // Радиус хитбокса у ног персонажа

  for (let i = 0; i < props.length; i++) {
    const o = props[i];
    // Быстрая проверка по ограничивающему квадрату (36 ед.)
    if (Math.abs(pl.x - o.x) > 36 || Math.abs(pl.y - o.y) > 36) continue;

    if (o.t === 'tree') {
      const obsRad = 4.2 * o.sc;
      const minDist = pRad + obsRad;
      const dx = pl.x - o.x,
        dy = pl.y - o.y,
        d2 = dx * dx + dy * dy;
      if (d2 < minDist * minDist) {
        const d = Math.sqrt(d2) || 0.001;
        const push = minDist - d;
        pl.x += (dx / d) * push;
        pl.y += (dy / d) * push;
      }
    } else if (o.lumps) {
      // Проверка каждой глыбы в составе сложного валуна
      for (let k = 0; k < o.lumps.length; k++) {
        const l = o.lumps[k];
        const lx = o.x + l.dx,
          ly = o.y + l.dy;
        const obsRad = (l.rx + l.ry) * 0.45;
        const minDist = pRad + obsRad;
        const dx = pl.x - lx,
          dy = pl.y - ly,
          d2 = dx * dx + dy * dy;
        if (d2 < minDist * minDist) {
          const d = Math.sqrt(d2) || 0.001;
          const push = minDist - d;
          pl.x += (dx / d) * push;
          pl.y += (dy / d) * push;
        }
      }
    }
  }
}

export function updateMovement(state, world, inp, effects, dt) {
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

  // Разрешение коллизий со стволами деревьев и валунами
  resolvePropCollisions(pl, world?.props);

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
