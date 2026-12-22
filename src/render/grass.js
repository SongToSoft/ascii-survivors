import {
  COS30
} from '../config.js';
import {
  terrain,
  fastSin
} from '../world/terrain.js';

export function createGrassRenderer(surface, CFG, rasterizer) {
  function drawTallGrass(cx, cy, w, tm, vTorch, activeTrails) {
    const {
      canvas: cv,
      gW,
      gH,
      cPx,
      zoom,
      zBuf,
      pBuf32
    } = surface;

    // Адаптивный шаг травы под размер ячейки и отдаление камеры (чтобы не рисовать по 4 травинки в один пиксель сетки)
    const worldCellPx = cPx / zoom;
    const cell = Math.max(8.5, worldCellPx * 1.48);
    const invCell = 1 / cell;
    const halfDiag = (Math.hypot(cv.width, cv.height) * 0.72) / zoom + 55;
    const rad = Math.max(280, halfDiag),
      rad2 = rad * rad;
    const gx0 = Math.floor((cx - rad) * invCell),
      gx1 = Math.ceil((cx + rad) * invCell);
    const gy0 = Math.floor((cy - rad) * invCell),
      gy1 = Math.ceil((cy + rad) * invCell);
    const tLen = activeTrails.length,
      vLen = vTorch.length,
      sc = zoom / cPx;

    const halfW = gW * 0.5,
      halfH = gH * 0.5;
    const isDenseGrid = gW * gH > 58000 || zoom < 0.75;
    const amb = CFG.AMB;

    for (let gy = gy0; gy <= gy1; gy++) {
      const baseWy = gy * cell;
      for (let gx = gx0; gx <= gx1; gx++) {
        let h = (gx * 374761393 + gy * 668265263) | 0;
        h = (h ^ (h >> 13)) * 1274126177;
        const r1 = ((h ^ (h >> 16)) >>> 0) * 2.3283064e-10;
        if (r1 < 0.16) continue;
        const r2 = (((h * 1664525 + 1013904223) >>> 0) * 2.3283064e-10);
        const wx = gx * cell + (r1 - .5) * (cell * 0.88),
          wy = baseWy + (r2 - .5) * (cell * 0.88);
        const dxC = wx - cx,
          dyC = wy - cy;
        if (dxC * dxC + dyC * dyC > rad2) continue;

        const baseSx = (dxC - dyC) * COS30 * sc + halfW,
          baseSy = (dxC + dyC) * 0.5 * sc + halfH;
        if (baseSx < -10 || baseSx >= gW + 10 || baseSy < -16 || baseSy >= gH + 10) continue;

        const tv = terrain(wx, wy);
        if (tv < 0.07) continue;

        let trm = 0;
        for (let ti = 0; ti < tLen; ti++) {
          const tr = activeTrails[ti];
          const mr = tr.r;
          const dx = wx - tr.x;
          if (dx > mr || dx < -mr) continue;
          const dy = wy - tr.y;
          if (dy > mr || dy < -mr) continue;
          const r2t = mr * mr,
            d2 = dx * dx + dy * dy;
          if (d2 < r2t) {
            const f = (1 - tr.t / tr.m) * (1 - d2 / r2t);
            if (f > trm) trm = f;
          }
        }

        const density = Math.min(1, (tv - 0.07) * 5);
        const tall = (8.5 + r2 * 6.0) * density * (1 - trm * 0.72);
        if (tall < 2.2) continue;

        let light = amb;
        for (let ti = 0; ti < vLen; ti++) {
          const tr = vTorch[ti];
          const dxT = wx - tr.x;
          if (dxT > 190 || dxT < -190) continue;
          const dyT = wy - tr.y;
          if (dyT > 190 || dyT < -190) continue;
          const d2 = dxT * dxT + dyT * dyT;
          if (d2 < 36000) light += tr.I / (1 + d2 * .00022);
        }

        const wavePhase = tm * 2.1 - (wx * w.x + wy * w.y) * 0.022;
        const micro = fastSin(wavePhase * 1.7 + r1 * 1.8) * 0.12;
        const gust = 0.72 + 0.32 * fastSin(wavePhase) + micro;
        const bend = gust * (2.4 + r2 * 1.4) * (1 - trm * 0.6);
        const leanX = w.x * bend,
          leanY = w.y * bend;

        const blades = isDenseGrid ? (r1 > 0.68 ? 2 : 1) : (r1 > 0.68 ? 3 : (r1 > 0.34 ? 2 : 1));
        const baseD = (dxC + dyC) * 0.5 + 0.32;

        for (let b = 0; b < blades; b++) {
          const ox = b === 0 ? 0 : (b === 1 ? 2.3 : -1.9),
            oy = b === 0 ? 0 : (b === 1 ? -1.7 : 1.5);
          const hMul = b === 0 ? 1.0 : (b === 1 ? 0.84 : 0.72);

          const p0sx = baseSx + (ox - oy) * COS30 * sc;
          const p0sy = baseSy + ((ox + oy) * 0.5 - 0.4) * sc;
          const tipDx = ox + leanX * hMul,
            tipDy = oy + leanY * hMul,
            tipZ = (tall - bend * 0.2) * hMul;
          const p1sx = baseSx + (tipDx - tipDy) * COS30 * sc;
          const p1sy = baseSy + ((tipDx + tipDy) * 0.5 - tipZ) * sc;
          const p1d = baseD + (tipDx + tipDy) * 0.5 + tipZ * 0.18;

          const dsx = p1sx - p0sx,
            dsy = p1sy - p0sy,
            dd = p1d - baseD;
          const steps = Math.max(2, Math.min(3, Math.ceil(Math.abs(dsx) + Math.abs(dsy))));
          const invSteps = 1 / steps;

          for (let s = 0; s <= steps; s++) {
            const t = s * invSteps,
              arc = t * t;
            const sx = (p0sx + dsx * (t * 0.3 + arc * 0.7) + 0.5) | 0;
            const sy = (p0sy + dsy * t + 0.5) | 0;
            if (sx < 0 || sx >= gW || sy < 0 || sy >= gH) continue;

            const vd = baseD + dd * t,
              idx = sy * gW + sx;
            if (vd >= zBuf[idx]) {
              zBuf[idx] = vd;
              const shade = (0.74 + t * 0.6 + gust * 0.07) * light;
              const r = (48 + t * 52 + r1 * 14) * shade;
              const g = (106 + t * 94 + r2 * 26) * shade;
              const bl = (42 + t * 34) * shade;
              const ir = r > 255 ? 255 : r | 0;
              const ig = g > 255 ? 255 : g | 0;
              const ib = bl > 255 ? 255 : bl | 0;
              const ci = t > 0.75 ? 5 : (t > 0.35 ? 7 : 4);
              pBuf32[idx] = ir | (ig << 8) | (ib << 16) | (ci << 24);
            }
          }
        }
      }
    }
  }
  return drawTallGrass;
}
