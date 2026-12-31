import {
  terrain
} from '../../world/terrain.js';
import {
  resolveZombiePropCollisions
} from './collisions.js';

export function updateEnemyMovement(ctx, e, i) {
  const {
    dt,
    pl,
    enemies,
    addTrail,
    addRipple,
    nearbyProps,
    state
  } = ctx;
  if (e.hurtT > 0) e.hurtT = Math.max(0, e.hurtT - dt);
  if (e.hitCd > 0) e.hitCd = Math.max(0, e.hitCd - dt);
  if (e.boomCd > 0) e.boomCd = Math.max(0, e.boomCd - dt);
  if (e.freezeT > 0) e.freezeT = Math.max(0, e.freezeT - dt);
  const isFrozen = e.freezeT > 0;
  if (!isFrozen) {
    e.phase += dt * 6.8;
    if (e.atkAnim > 0) e.atkAnim = Math.max(0, e.atkAnim - dt * 3.2);
  }

  const stage = (state?.stage || ctx.stage || 1);
  const isSnow = stage === 3;
  const waterThresh = stage === 2 ? -0.52 : -0.22;

  const isGround = e.type !== 'bat' && e.type !== 'demoness';
  const ex = pl.x - e.x,
    ey = pl.y - e.y,
    d = Math.hypot(ex, ey) || 1,
    nx = ex / d,
    ny = ey / d,
    eTv = terrain(e.x, e.y),
    eWat = !isSnow && eTv < waterThresh && isGround;
  const baseSpd = e.type === 'bat' ? 70
    : (e.type === 'skeleton' ? 48
    : (e.type === 'ogre' ? 37
    : (e.type === 'demoness' ? 46
    : (e.type === 'minotaur' ? 42
    : (e.type === 'lich_knight' ? 50
    : (e.type === 'amun_priestess' ? 48 : 43))))));
  const spd = isFrozen ? 0 : baseSpd * (eWat ? .72 : 1);
  const stopDist = e.type === 'bat' ? 15.5
    : (e.type === 'skeleton' ? 19.5
    : (e.type === 'ogre' ? 23.0
    : (e.type === 'demoness' ? 21.0
    : (e.type === 'minotaur' ? 38.0
    : (e.type === 'lich_knight' ? 38.0
    : (e.type === 'amun_priestess' ? 32.0 : 18.5))))));
  if (!isFrozen) {
    if (d > stopDist) {
      const moveStep = Math.min(spd * dt, d - stopDist);
      e.x += nx * moveStep;
      e.y += ny * moveStep;
    } else if (d < stopDist - 1.5) {
      const pushOut = (stopDist - 1.5 - d) * Math.min(1, dt * 14);
      e.x -= nx * pushOut;
      e.y -= ny * pushOut;
    }
  }
  for (let j = i - 1; j >= 0 && j >= i - 12; j--) {
    const o = enemies[j];
    const ox = e.x - o.x,
      oy = e.y - o.y,
      od2 = ox * ox + oy * oy;
    const minSep = (e.type === 'minotaur' || o.type === 'minotaur') ? 22
      : ((e.type === 'amun_priestess' || o.type === 'amun_priestess') ? 17
      : ((e.type === 'lich_knight' || o.type === 'lich_knight') ? 22
      : ((e.type === 'ogre' || o.type === 'ogre') ? 14 : 11)));

    if (od2 > 0.01 && od2 < minSep * minSep) {
      const od = Math.sqrt(od2);
      const sep = (minSep - od) * 0.45;
      const sx = (ox / od) * sep,
        sy = (oy / od) * sep;
      e.x += sx;
      e.y += sy;
      o.x -= sx;
      o.y -= sy;
    }
  }
  if (isGround) {
    resolveZombiePropCollisions(e, nearbyProps);
    if (!isFrozen) {
      const onIce = isSnow && eTv < waterThresh;
      if (eWat) {
        e.ripT -= dt;
        if (e.ripT <= 0) {
          addRipple(e.x, e.y);
          e.ripT = .42;
        }
      } else if (onIce || stage === 2 || isSnow || eTv > .06) {
        e.trT -= dt;
        if (e.trT <= 0) {
          const trailRad = e.type === 'minotaur' ? 16
            : (e.type === 'amun_priestess' ? 12
            : (e.type === 'lich_knight' ? 12
            : (e.type === 'ogre' ? 10 : (onIce ? 9 : 7))));
          addTrail(e.x, e.y, trailRad);
          e.trT = .22;
        }
      }
    }
  }
  const motion = ctx.motion;
  motion.d = d;
  motion.nx = nx;
  motion.ny = ny;
  motion.stopDist = stopDist;
  motion.isFrozen = isFrozen;
  return motion;
}