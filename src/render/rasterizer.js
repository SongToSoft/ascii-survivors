import {
  COS30,
  CLEN
} from '../config.js';

export function createRasterizer(surface) {
  function pShadow(wx, wy, rad, alpha, cx, cy) {
    const {
      gW,
      gH,
      cPx,
      zoom,
      pBuf32
    } = surface;
    const dx = wx - cx,
      dy = wy - cy;
    const sc = zoom / cPx;
    const sxC = (dx - dy) * COS30 * sc + gW * 0.5;
    const syC = (dx + dy) * 0.5 * sc + gH * 0.5;
    const rx = rad * COS30 * sc * 1.15;
    const ry = rad * 0.5 * sc * 1.15;
    if (sxC + rx < 0 || sxC - rx >= gW || syC + ry < 0 || syC - ry >= gH) return;

    const x0 = Math.max(0, Math.floor(sxC - rx)),
      x1 = Math.min(gW - 1, Math.ceil(sxC + rx));
    const y0 = Math.max(0, Math.floor(syC - ry)),
      y1 = Math.min(gH - 1, Math.ceil(syC + ry));
    const invRx = 1 / (rx || 1),
      invRy = 1 / (ry || 1);

    for (let gy = y0; gy <= y1; gy++) {
      const ny = (gy - syC) * invRy;
      const ny2 = ny * ny;
      if (ny2 > 1) continue;
      let idx = gy * gW + x0;
      for (let gx = x0; gx <= x1; gx++) {
        const nx = (gx - sxC) * invRx;
        const d2 = nx * nx + ny2;
        if (d2 <= 1) {
          const w = (1 - d2) * alpha;
          const keep = 1 - w * 0.68;
          const col = pBuf32[idx];
          const r = ((col & 0xff) * keep) | 0;
          const g = (((col >>> 8) & 0xff) * keep) | 0;
          const b = (((col >>> 16) & 0xff) * keep) | 0;
          const ci = (col >>> 24) & 0xff;
          pBuf32[idx] = r | (g << 8) | (b << 16) | (ci << 24);
        }
        idx++;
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
    const dx = wx - cx,
      dy = wy - cy;
    const sc = zoom / cPx;
    const sxC = (dx - dy) * COS30 * sc + gW * 0.5;
    const syC = ((dx + dy) * 0.5 - wz) * sc + gH * 0.5;
    const srX = Math.max(0.55, rx * sc * 0.86);
    const srY = Math.max(0.55, ry * sc * 0.86);
    if (sxC + srX < 0 || sxC - srX >= gW || syC + srY < 0 || syC - srY >= gH) return;

    if (sh && wz > 0) {
      pShadow(wx, wy, Math.max(rx, ry) * 1.05, 0.35, cx, cy);
    }

    const vd = (dx + dy) * 0.5 + wz * 0.18;
    const x0 = Math.max(0, Math.floor(sxC - srX)),
      x1 = Math.min(gW - 1, Math.ceil(sxC + srX));
    const y0 = Math.max(0, Math.floor(syC - srY)),
      y1 = Math.min(gH - 1, Math.ceil(syC + srY));
    const invRx = 1 / srX,
      invRy = 1 / srY;
    const ic = ci >= CLEN ? CLEN - 1 : (ci < 0 ? 0 : ci);

    for (let gy = y0; gy <= y1; gy++) {
      const ny = (gy - syC) * invRy;
      const ny2 = ny * ny;
      if (ny2 > 1.05) continue;
      let idx = gy * gW + x0;
      for (let gx = x0; gx <= x1; gx++) {
        const nx = (gx - sxC) * invRx;
        const d2 = nx * nx + ny2;
        if (d2 <= 1.05 && vd >= zBuf[idx]) {
          zBuf[idx] = vd;
          const shade = 1.08 - d2 * 0.24 - ny * 0.12;
          const ir = Math.min(255, Math.max(0, (r * shade) | 0));
          const ig = Math.min(255, Math.max(0, (g * shade) | 0));
          const ib = Math.min(255, Math.max(0, (b * shade) | 0));
          pBuf32[idx] = ir | (ig << 8) | (ib << 16) | (ic << 24);
        }
        idx++;
      }
    }
  }

  function pBone(x1, y1, z1, x2, y2, z2, r1, r2, r, g, b, cx, cy, ci, sh = false) {
    const {
      cPx,
      zoom
    } = surface;
    const dx = x2 - x1,
      dy = y2 - y1,
      dz = z2 - z1;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const worldPx = cPx / (zoom || 1);
    const stepUnit = Math.max(1.15, worldPx * 0.16);
    const st = Math.max(3, Math.ceil(len / stepUnit));
    const invSt = 1 / st;
    for (let i = 0; i <= st; i++) {
      const t = i * invSt,
        rad = r1 + (r2 - r1) * t;
      pCell(x1 + dx * t, y1 + dy * t, z1 + dz * t, rad, rad, r, g, b, cx, cy, ci, sh && i === 0);
    }
  }

  return {
    pShadow,
    pCell,
    pBone
  };
}
