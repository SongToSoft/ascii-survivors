export function collectNearbyProps(props, pl, out = []) {
  out.length = 0;
  if (!props) return out;
  for (let i = 0; i < props.length; i++) {
    const o = props[i];
    if (Math.abs(o.x - pl.x) <= 360 && Math.abs(o.y - pl.y) <= 360) {
      out.push(o);
    }
  }
  return out;
}

export function resolveZombiePropCollisions(e, props) {
  const zRad = e.type === 'minotaur' ? 14.5
    : (e.type === 'amun_priestess' ? 10.2
    : (e.type === 'ogre' ? 6.2 : 4.4));

  for (let i = 0; i < props.length; i++) {
    const o = props[i];
    if (Math.abs(e.x - o.x) > 45 || Math.abs(e.y - o.y) > 45) continue;

    if (o.t === 'pillar') {
      const obsRad = (o.w || 9) * 0.58;
      const minDist = zRad + obsRad;
      const dx = e.x - o.x,
        dy = e.y - o.y,
        d2 = dx * dx + dy * dy;
      if (d2 < minDist * minDist) {
        const d = Math.sqrt(d2) || 0.001;
        const push = minDist - d;
        e.x += (dx / d) * push;
        e.y += (dy / d) * push;
      }
    } else if (o.t === 'tree' || o.t === 'palm') {
      const obsRad = 4.2 * o.sc;
      const minDist = zRad + obsRad;
      const dx = e.x - o.x,
        dy = e.y - o.y,
        d2 = dx * dx + dy * dy;
      if (d2 < minDist * minDist) {
        const d = Math.sqrt(d2) || 0.001;
        const push = minDist - d;
        e.x += (dx / d) * push;
        e.y += (dy / d) * push;
      }
    } else if (o.lumps) {
      for (let k = 0; k < o.lumps.length; k++) {
        const l = o.lumps[k];
        const lx = o.x + l.dx,
          ly = o.y + l.dy;
        const obsRad = (l.rx + l.ry) * 0.45;
        const minDist = zRad + obsRad;
        const dx = e.x - lx,
          dy = e.y - ly,
          d2 = dx * dx + dy * dy;
        if (d2 < minDist * minDist) {
          const d = Math.sqrt(d2) || 0.001;
          const push = minDist - d;
          e.x += (dx / d) * push;
          e.y += (dy / d) * push;
        }
      }
    }
  }
}

export {
  resolveZombiePropCollisions as resolveEnemyPropCollisions
};
