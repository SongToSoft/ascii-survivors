import {
  COS30
} from '../config.js';
import {
  terrain
} from '../world/terrain.js';

function resolveObstacleCollisions(pl, props) {
  const plRad = 5.2;
  for (let i = 0; i < props.length; i++) {
    const o = props[i];
    if (Math.abs(pl.x - o.x) > 45 || Math.abs(pl.y - o.y) > 45) continue;

    if (o.t === 'pillar') {
      const obsRad = (o.w || 9) * 0.58;
      const minDist = plRad + obsRad;
      const dx = pl.x - o.x,
        dy = pl.y - o.y,
        d2 = dx * dx + dy * dy;
      if (d2 < minDist * minDist) {
        const d = Math.sqrt(d2) || 0.001;
        const push = minDist - d;
        pl.x += (dx / d) * push;
        pl.y += (dy / d) * push;
      }
    } else if (o.t === 'tree' || o.t === 'palm') {
      const obsRad = 4.2 * (o.sc || 1);
      const minDist = plRad + obsRad;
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
      for (let k = 0; k < o.lumps.length; k++) {
        const l = o.lumps[k];
        const lx = o.x + l.dx,
          ly = o.y + l.dy;
        const obsRad = (l.rx + l.ry) * 0.45;
        const minDist = plRad + obsRad;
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

export function updateMovement(state, world, keys, effects, dt) {
  const pl = state.player,
    {
      addTrail,
      addRipple,
      spawnParts
    } = effects;

  if (pl.inv > 0) pl.inv = Math.max(0, pl.inv - dt);

  if (pl.regen > 0 && pl.hp > 0 && pl.hp < pl.maxHp) {
    pl.hp = Math.min(pl.maxHp, pl.hp + pl.regen * dt);
  }

  let sx = 0,
    sy = 0;
  if (keys.u) sy -= 1;
  if (keys.d) sy += 1;
  if (keys.l) sx -= 1;
  if (keys.r) sx += 1;

  let wx = 0,
    wy = 0;
  if (sx || sy) {
    const l = Math.hypot(sx, sy);
    sx /= l;
    sy /= l;
    wx = sx * .5 / COS30 + sy;
    wy = sy - sx * .5 / COS30;
    const wl = Math.hypot(wx, wy);
    wx /= wl;
    wy /= wl;
    pl.fc = Math.atan2(wy, wx);
  }

  const stage = state.stage || 1;
  const isSnow = stage === 3;
  const waterThresh = stage === 2 ? -0.52 : -0.22;
  const tv = terrain(pl.x, pl.y),
    inWater = !isSnow && tv < waterThresh,
    spd = pl.spd * (inWater ? .64 : 1);

  pl.vx += (wx * spd - pl.vx) * Math.min(1, dt * 11);
  pl.vy += (wy * spd - pl.vy) * Math.min(1, dt * 11);
  pl.x += pl.vx * dt;
  pl.y += pl.vy * dt;

  if (world?.props) {
    resolveObstacleCollisions(pl, world.props);
  }

  const mv = Math.hypot(pl.vx, pl.vy);
  pl.sw += dt * (mv > 12 ? 1.45 : .65);

  if (mv > 12) {
    pl.wp += dt * mv * .115;
    const tvNow = terrain(pl.x, pl.y);
    const inWatNow = !isSnow && tvNow < waterThresh;
    const onIceNow = isSnow && tvNow < waterThresh;

    if (!inWatNow && Math.hypot(pl.x - state.lastTrailX, pl.y - state.lastTrailY) > 6.5) {
      if (onIceNow) {
        // Трещинки на льду на Уровне 3
        addTrail(pl.x, pl.y, 13);
        state.lastTrailX = pl.x;
        state.lastTrailY = pl.y;
      } else if (stage === 2 || isSnow || tvNow > .06) {
        // Следы на песке (этап 2), снегу (этап 3) и траве (этап 1)
        addTrail(pl.x, pl.y, 11);
        state.lastTrailX = pl.x;
        state.lastTrailY = pl.y;
      }
    }
    if (inWatNow) {
      pl.ripT -= dt;
      if (pl.ripT <= 0) {
        addRipple(pl.x, pl.y);
        spawnParts(pl.x, pl.y, 2, 4, 155, 220, 255, 5);
        pl.ripT = .24;
      }
    }
  } else {
    // Плавно приводим фазу шага к ближайшему положению покоя без прокручивания ног на месте
    const twoPi = Math.PI * 2;
    const rem = ((pl.wp % twoPi) + twoPi) % twoPi;
    const targetWp = pl.wp + (rem > Math.PI ? twoPi - rem : -rem);
    pl.wp += (targetWp - pl.wp) * Math.min(1, dt * 14);
    if (Math.abs(targetWp - pl.wp) < 0.02) pl.wp = 0;

    if (inWater) {
      pl.ripT -= dt;
      if (pl.ripT <= 0) {
        addRipple(pl.x, pl.y);
        pl.ripT = .75;
      }
    }
  }

  return !isSnow && terrain(pl.x, pl.y) < waterThresh;
}
