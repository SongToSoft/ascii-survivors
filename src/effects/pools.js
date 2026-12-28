/** Ограниченные кольцевые пулы: без выделения объектов при каждом событии. */
export function createEffects(CFG) {
  const ripples = Array.from({
    length: CFG.MRIP
  }, () => ({
    a: false,
    x: 0,
    y: 0,
    t: 0,
    m: 1.75
  }));
  let rCur = 0;

  function addRipple(x, y) {
    const r = ripples[rCur];
    rCur = (rCur + 1) % CFG.MRIP;
    r.a = true;
    r.x = x;
    r.y = y;
    r.t = 0;
  }
  const trails = Array.from({
    length: CFG.MAX_TRAILS
  }, () => ({
    a: false,
    x: 0,
    y: 0,
    r: 10,
    t: 0,
    m: 2.8
  }));
  let trCur = 0;

  function addTrail(wx, wy, rad = 11) {
    const t = trails[trCur];
    trCur = (trCur + 1) % CFG.MAX_TRAILS;
    t.a = true;
    t.x = wx;
    t.y = wy;
    t.r = rad;
    t.t = 0;
    t.m = 2.8;
  }
  const parts = Array.from({
    length: CFG.MAXP
  }, () => ({
    a: false,
    x: 0,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    l: 0,
    r: 255,
    g: 255,
    b: 255,
    ch: 9,
    snow: false
  }));
  let pCur = 0;

  function spawnParts(x, y, z, cnt, r, g, b, ch = 9, isSnow = false) {
    for (let i = 0; i < cnt; i++) {
      const p = parts[pCur];
      pCur = (pCur + 1) % CFG.MAXP;
      p.a = true;
      p.x = x;
      p.y = y;
      p.z = z;
      p.snow = isSnow;
      if (isSnow) {
        p.vx = (Math.random() - .5) * 10;
        p.vy = (Math.random() - .5) * 10;
        p.vz = -(9 + Math.random() * 6);
        p.l = 3.5 + Math.random() * 1.5;
      } else {
        p.vx = (Math.random() - .5) * 90;
        p.vy = (Math.random() - .5) * 90;
        p.vz = 40 + Math.random() * 60;
        p.l = .45;
      }
      p.r = r;
      p.g = g;
      p.b = b;
      p.ch = ch;
    }
  }

  function updateRipples(dt) {
    for (const r of ripples)
      if (r.a) {
        r.t += dt;
        if (r.t >= r.m) r.a = false;
      }
  }

  function updateTrails(dt) {
    for (const t of trails)
      if (t.a) {
        t.t += dt;
        if (t.t >= t.m) t.a = false;
      }
  }

  function updateParticles(dt, wind) {
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (!p.a) continue;
      p.l -= dt;
      if (p.l <= 0) {
        p.a = false;
        continue;
      }
      if (p.snow) {
        const sway = Math.sin(p.l * 3.2 + i) * 6;
        p.x += (p.vx + sway + wind.x * 10) * dt;
        p.y += (p.vy + wind.y * 10) * dt;
        p.z += p.vz * dt;
        if (p.z <= 0) {
          p.z = 0;
          p.a = false;
        }
      } else {
        p.x += (p.vx + wind.x * 26) * dt;
        p.y += (p.vy + wind.y * 26) * dt;
        p.z = Math.max(0, p.z + p.vz * dt);
        p.vz -= 185 * dt;
      }
    }
  }
  return {
    ripples,
    trails,
    parts,
    addRipple,
    addTrail,
    spawnParts,
    updateRipples,
    updateTrails,
    updateParticles
  };
}