import {
  COS30
} from '../config.js';
export function createRasterizer(surface) {
  function w2g(wx, wy, wz, cx, cy) {
    const {
      zoom,
      cPx,
      gW,
      gH
    } = surface;
    const rx = wx - cx,
      ry = wy - cy,
      sc = zoom / cPx;
    return {
      sx: (rx - ry) * COS30 * sc + gW * .5,
      sy: ((rx + ry) * .5 - wz) * sc + gH * .5,
      d: (rx + ry) * .5 + wz * .18
    };
  }

  // Единая круглая тень прямо под моделью персонажа на земле (изометрический круг 2:1)
  function pShadow(wx, wy, rad, alpha, cx, cy) {
    const {
      gW,
      gH,
      cPx,
      zoom,
      zBuf,
      pBuf32
    } = surface;
    const sc = zoom / cPx;
    const drx = wx - cx,
      dry = wy - cy;
    const ssx = (drx - dry) * COS30 * sc + gW * 0.5;
    const ssy = (drx + dry) * 0.5 * sc + gH * 0.5;
    const sRx = Math.max(1.2, rad * COS30 * sc);
    const sRy = Math.max(0.8, rad * 0.5 * sc);

    if (ssx + sRx < 0 || ssx - sRx >= gW || ssy + sRy < 0 || ssy - sRy >= gH) return;

    const invSRx = 1 / sRx,
      invSRy = 1 / sRy;
    const x0 = Math.max(0, (ssx - sRx) | 0),
      x1 = Math.min(gW - 1, Math.ceil(ssx + sRx));
    const y0 = Math.max(0, (ssy - sRy) | 0),
      y1 = Math.min(gH - 1, Math.ceil(ssy + sRy));

    for (let y = y0; y <= y1; y++) {
      const ny = (y - ssy) * invSRy,
        ny2 = ny * ny;
      if (ny2 > 1.0) continue;
      const row = y * gW;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - ssx) * invSRx,
          d2 = nx * nx + ny2;
        if (d2 > 1.0) continue;
        const idx = row + x;
        if (zBuf[idx] < -9000) {
          // Плавное затухание от тёмного центра к краю круга
          const fade = 1.0 - alpha * (1.0 - d2 * 0.72);
          const col = pBuf32[idx];
          const nr = ((col & 255) * fade) | 0;
          const ng = (((col >> 8) & 255) * fade) | 0;
          const nb = (((col >> 16) & 255) * fade) | 0;
          pBuf32[idx] = nr | (ng << 8) | (nb << 16) | (col & 0xff000000);
        }
      }
    }
  }

  function pCell(wx, wy, wz, rx, ry, r, g, b, cx, cy, ci, sh = false) {
    const {
      gW,
      gH,
      cPx,
      zoom,
      zBuf,
      pBuf32
    } = surface;
    const sc = zoom / cPx,
      gxR = rx * sc > .55 ? rx * sc : .55,
      gyR = ry * sc > .55 ? ry * sc : .55;
    const drx = wx - cx,
      dry = wy - cy;
    const psx = (drx - dry) * COS30 * sc + gW * .5;
    const psy = ((drx + dry) * .5 - wz) * sc + gH * .5;
    if (psx + gxR < 0 || psx - gxR >= gW || psy + gyR < 0 || psy - gyR >= gH) return;
    const pd = (drx + dry) * .5 + wz * .18;

    if (sh && wz > 1) {
      const sdrx = drx + wz * .45,
        sdry = dry + wz * .25;
      const ssx = (sdrx - sdry) * COS30 * sc + gW * .5;
      const ssy = (sdrx + sdry) * .5 * sc + gH * .5;
      const sRx = gxR * 1.15,
        sRy = gyR * .62;
      const invSRx = 1 / sRx,
        invSRy = 1 / sRy;
      const x0 = Math.max(0, (ssx - sRx) | 0),
        x1 = Math.min(gW - 1, Math.ceil(ssx + sRx));
      const y0 = Math.max(0, (ssy - sRy) | 0),
        y1 = Math.min(gH - 1, Math.ceil(ssy + sRy));
      for (let y = y0; y <= y1; y++) {
        const ny = (y - ssy) * invSRy,
          ny2 = ny * ny;
        if (ny2 > 1.0) continue;
        const row = y * gW;
        for (let x = x0; x <= x1; x++) {
          const nx = (x - ssx) * invSRx,
            d2 = nx * nx + ny2;
          if (d2 > 1.0) continue;
          const idx = row + x;
          if (zBuf[idx] < -9000) {
            const fade = 0.68 + 0.32 * d2;
            const col = pBuf32[idx];
            const nr = ((col & 255) * fade) | 0;
            const ng = (((col >> 8) & 255) * fade) | 0;
            const nb = (((col >> 16) & 255) * fade) | 0;
            pBuf32[idx] = nr | (ng << 8) | (nb << 16) | (col & 0xff000000);
          }
        }
      }
    }

    const invGxR = 1 / gxR,
      invGyR = 1 / gyR,
      rxHalf = rx * .5;
    const x0 = Math.max(0, (psx - gxR) | 0),
      x1 = Math.min(gW - 1, Math.ceil(psx + gxR));
    const y0 = Math.max(0, (psy - gyR) | 0),
      y1 = Math.min(gH - 1, Math.ceil(psy + gyR));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - psy) * invGyR,
        ny2 = ny * ny;
      if (ny2 > 1.05) continue;
      const row = y * gW;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - psx) * invGxR,
          d2 = nx * nx + ny2;
        if (d2 > 1.05) continue;
        const nz = (1.05 - d2) * 0.95,
          vd = pd + nz * rxHalf,
          idx = row + x;
        if (vd >= zBuf[idx]) {
          zBuf[idx] = vd;
          let l = .76 + (-nx * .45 - ny * .55 + nz * .7) * .6;
          if (l < .45) l = .45;
          else if (l > 1.45) l = 1.45;
          const ir = r * l > 255 ? 255 : (r * l) | 0;
          const ig = g * l > 255 ? 255 : (g * l) | 0;
          const ib = b * l > 255 ? 255 : (b * l) | 0;
          pBuf32[idx] = ir | (ig << 8) | (ib << 16) | (ci << 24);
        }
      }
    }
  }

  function pBone(x1, y1, z1, x2, y2, z2, r1, r2, r, g, b, cx, cy, ci, sh = false) {
    const {
      cPx
    } = surface;
    const dx = x2 - x1,
      dy = y2 - y1,
      dz = z2 - z1;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const stepUnit = cPx <= 5 ? 1.05 : Math.max(0.85, cPx * 0.13);
    const st = Math.max(3, Math.ceil(len / stepUnit));
    const invSt = 1 / st;
    for (let i = 0; i <= st; i++) {
      const t = i * invSt,
        rad = r1 + (r2 - r1) * t;
      pCell(x1 + dx * t, y1 + dy * t, z1 + dz * t, rad, rad, r, g, b, cx, cy, ci, sh && i === 0);
    }
  }
  return {
    w2g,
    pShadow,
    pCell,
    pBone
  };
}
