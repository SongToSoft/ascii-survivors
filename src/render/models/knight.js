import {
  COS30
} from '../../config.js';

export function createDrawKnight(rasterizer, pl) {
  const {
    pCell,
    pBone
  } = rasterizer;

  function drawKnight(cx, cy, w, tm, wat) {
    const {
      x,
      y,
      wp,
      fc
    } = pl, c = Math.cos(fc), s = Math.sin(fc), sub = wat ? -2.8 : 0;
    const hurt = pl.inv > 0.25 ? 1 : 0;
    const st = Math.sin(wp) * 6.5,
      lL = Math.max(0, Math.cos(wp)) * 3.6,
      lR = Math.max(0, -Math.cos(wp)) * 3.6;

    const hLx = x - s * 2.8,
      hLy = y + c * 2.8,
      kLx = hLx + c * (st * .65 + 1.3),
      kLy = hLy + s * (st * .65 + 1.3),
      fLx = hLx + c * st,
      fLy = hLy + s * st;
    pBone(hLx, hLy, 16.5 + sub, kLx, kLy, 9.5 + lL + sub, 2.2, 1.6, 112 + hurt * 90, 124 - hurt * 40, 146 - hurt * 50, cx, cy, 11, !wat);
    pCell(kLx + c * .8, kLy + s * .8, 9.5 + lL + sub, 1.5, 1.5, 205, 216, 238, cx, cy, 13);
    pBone(kLx, kLy, 9.5 + lL + sub, fLx, fLy, 2 + lL * .6 + sub, 1.6, 1.3, 94, 106, 128, cx, cy, 12);
    pBone(fLx, fLy, 1.4 + lL * .6 + sub, fLx + c * 3.5, fLy + s * 3.5, 1 + lL * .6 + sub, 1.4, 1, 78, 88, 108, cx, cy, 12);

    const hRx = x + s * 2.8,
      hRy = y - c * 2.8,
      kRx = hRx - c * (st * .65) + c * 1.3,
      kRy = hRy - s * (st * .65) + s * 1.3,
      fRx = hRx - c * st,
      fRy = hRy - s * st;
    pBone(hRx, hRy, 16.5 + sub, kRx, kRy, 9.5 + lR + sub, 2.2, 1.6, 112 + hurt * 90, 124 - hurt * 40, 146 - hurt * 50, cx, cy, 11, !wat);
    pCell(kRx + c * .8, kRy + s * .8, 9.5 + lR + sub, 1.5, 1.5, 205, 216, 238, cx, cy, 13);
    pBone(kRx, kRy, 9.5 + lR + sub, fRx, fRy, 2 + lR * .6 + sub, 1.6, 1.3, 94, 106, 128, cx, cy, 12);
    pBone(fRx, fRy, 1.4 + lR * .6 + sub, fRx + c * 3.5, fRy + s * 3.5, 1 + lR * .6 + sub, 1.4, 1, 78, 88, 108, cx, cy, 12);

    pBone(x - s * 4.2, y + c * 4.2, 17.2 + sub, x - s * 4.6 + c * .8, y + c * 4.6 + s * .8, 13.2 + sub, 1.6, 1.9, 164, 178, 202, cx, cy, 12);
    pBone(x + s * 4.2, y - c * 4.2, 17.2 + sub, x + s * 4.6 + c * .8, y - c * 4.6 + s * .8, 13.2 + sub, 1.6, 1.9, 164, 178, 202, cx, cy, 12);
    pBone(x, y, 16.2 + sub, x, y, 17.8 + sub, 3.7, 3.7, 118, 74, 44, cx, cy, 10);
    pCell(x + c * 3.5, y + s * 3.5, 17 + sub, 1.4, 1.2, 244, 206, 84, cx, cy, 14);

    const fl = Math.sin(tm * 4.2) * 1.2;
    for (let sd = -1; sd <= 1; sd += .33) {
      const bx = x - c * 7.8 - s * sd * 5.4 + w.x * (4.2 + fl),
        by = y - s * 7.8 + c * sd * 5.4 + w.y * (4.2 + fl);
      pBone(x - c * 2.6 - s * sd * 3.4, y - s * 2.6 + c * sd * 3.4, 26.5 + sub, bx, by, 8.2 + sub, 1.3, 1.6, 208, 44, 52, cx, cy, 9);
      pCell(bx, by, 7.6 + sub, 1.1, 1.1, 238, 198, 82, cx, cy, 12);
    }

    pBone(x, y, 17.8 + sub, x, y, 27.5 + sub, 3.5, 4.7, Math.min(255, 182 + hurt * 70), 196 - hurt * 60, 220 - hurt * 70, cx, cy, 13);
    pBone(x + c * 2.9, y + s * 2.9, 21.2 + sub, x + c * 3.3, y + s * 3.3, 25.8 + sub, 1.3, 1.8, 238, 200, 84, cx, cy, 14);
    pBone(x, y, 27.2 + sub, x, y, 28.2 + sub, 3.2, 2.4, 235, 196, 82, cx, cy, 13);

    pCell(x - s * 5.5, y + c * 5.5, 27 + sub, 2.6, 2.2, 202, 214, 238, cx, cy, 13);
    pCell(x - s * 5.8, y + c * 5.8, 25.2 + sub, 2.1, 1.8, 235, 196, 82, cx, cy, 12);
    pCell(x + s * 5.5, y - c * 5.5, 27 + sub, 2.6, 2.2, 202, 214, 238, cx, cy, 13);
    pCell(x + s * 5.8, y - c * 5.8, 25.2 + sub, 2.1, 1.8, 235, 196, 82, cx, cy, 12);

    pBone(x, y, 28 + sub, x, y, 31 + sub, 1.7, 1.6, 128, 138, 156, cx, cy, 10);
    pBone(x, y, 31 + sub, x, y, 35.5 + sub, 2.7, 2.4, 218, 228, 246, cx, cy, 14);
    pBone(x + c * 2.4 - s * 1.4, y + s * 2.4 + c * 1.4, 33.2 + sub, x + c * 2.4 + s * 1.4, y + s * 2.4 - c * 1.4, 33.2 + sub, .7, .7, 42, 48, 60, cx, cy, 8);
    pBone(x - c * .8, y - s * .8, 35.8 + sub, x - c * 6.2 + w.x * 2.4, y - s * 6.2 + w.y * 2.4, 36.8 + sub + fl * .3, 1.6, .8, 242, 54, 62, cx, cy, 10);

    const sLx = x - s * 5.6,
      sLy = y + c * 5.6,
      eLx = sLx - c * .6 - s * 1.6,
      eLy = sLy - s * .6 + c * 1.6,
      hndLx = eLx + c * 3.6 - s * 0.8,
      hndLy = eLy + s * 3.6 + c * 0.8;
    pBone(sLx, sLy, 26.5 + sub, eLx, eLy, 22.2 + sub, 1.6, 1.4, 148, 162, 184, cx, cy, 11);
    pCell(eLx, eLy, 22.2 + sub, 1.4, 1.4, 198, 210, 232, cx, cy, 13);
    pBone(eLx, eLy, 22.2 + sub, hndLx, hndLy, 19.8 + sub, 1.4, 1.3, 168, 182, 204, cx, cy, 12);
    pCell(hndLx, hndLy, 19.6 + sub, 1.4, 1.4, 210, 220, 240, cx, cy, 13);

    const shX = hndLx + c * 1.6 - s * 0.8,
      shY = hndLy + s * 1.6 + c * 0.8;
    pBone(shX, shY, 13.5 + sub, shX, shY, 24.8 + sub, 1.6, 3.9, 72, 136, 226, cx, cy, 12);
    pBone(shX + c * 1.3, shY + s * 1.3, 15.5 + sub, shX + c * 1.3, shY + s * 1.3, 23 + sub, .7, .7, 244, 206, 86, cx, cy, 14);
    pBone(shX + c * 1.3 - s * 2, shY + s * 1.3 + c * 2, 19.5 + sub, shX + c * 1.3 + s * 2, shY + s * 1.3 - c * 2, 19.5 + sub, .7, .7, 244, 206, 86, cx, cy, 14);

    const swPhase = pl.sw * 5.2,
      swSin = Math.sin(swPhase),
      swVel = Math.cos(swPhase),
      swA = fc - 0.38 + swSin * 0.68,
      sc = Math.cos(swA),
      ss = Math.sin(swA);
    const sRx = x + s * 5.6,
      sRy = y - c * 5.6,
      eRx = sRx + sc * 2.4 + s * 1.3,
      eRy = sRy + ss * 2.4 - c * 1.3,
      hndRx = eRx + sc * 3.6,
      hndRy = eRy + ss * 3.6;
    pBone(sRx, sRy, 26.5 + sub, eRx, eRy, 22.5 + sub, 1.6, 1.4, 148, 162, 184, cx, cy, 11);
    pCell(eRx, eRy, 22.5 + sub, 1.4, 1.4, 198, 210, 232, cx, cy, 13);
    pBone(eRx, eRy, 22.5 + sub, hndRx, hndRy, 20.2 + sub, 1.4, 1.3, 168, 182, 204, cx, cy, 12);
    pCell(hndRx, hndRy, 20.2 + sub, 1.4, 1.4, 210, 220, 240, cx, cy, 13);

    pCell(hndRx - sc * 2.4, hndRy - ss * 2.4, 19.6 + sub, 1.2, 1.2, 238, 198, 82, cx, cy, 13);
    pBone(hndRx - sc * 2, hndRy - ss * 2, 19.8 + sub, hndRx + sc * 2.5, hndRy + ss * 2.5, 20.5 + sub, .9, .9, 135, 82, 48, cx, cy, 10);
    const gX = hndRx + sc * 2.6,
      gY = hndRy + ss * 2.6;
    pBone(gX - ss * 4, gY + sc * 4, 20.5 + sub, gX + ss * 4, gY - sc * 4, 20.5 + sub, .9, .9, 242, 202, 84, cx, cy, 13);
    pBone(gX, gY, 20.6 + sub, hndRx + sc * 29, hndRy + ss * 29, 26.4 + sub, 1.7, .5, 246, 250, 255, cx, cy, 14);

    // Дуга удара мечом при активном взмахе вперёд (swVel > 0.15)
    if (swVel > 0.15) {
      const arcSteps = 7;
      const trailSpan = 0.85 * swVel;
      for (let i = 1; i <= arcSteps; i++) {
        const t = i / arcSteps;
        const fade = (1 - t) * swVel;
        const prevA = swA - t * trailSpan;
        const pc = Math.cos(prevA),
          ps = Math.sin(prevA);
        const rIn = 14 + t * 5,
          rOut = 30.5 - t * 2.5;
        const zArc = 24.5 + sub - t * 1.8;
        const lum = 0.35 + fade * 0.65;
        const ch = fade > 0.55 ? 13 : (fade > 0.3 ? 10 : 6);
        pBone(
          hndRx + pc * rIn, hndRy + ps * rIn, zArc,
          hndRx + pc * rOut, hndRy + ps * rOut, zArc + 1.2,
          1.3 * fade + 0.3, 0.5 * fade + 0.2,
          Math.round(130 * lum), Math.round(215 * lum), Math.round(255 * lum),
          cx, cy, ch
        );
      }
    }

    // Полоска здоровья (HP Bar) над головой рыцаря
    const maxHp = pl.maxHp || 100;
    const hpRatio = Math.max(0, Math.min(1, pl.hp / maxHp));
    const barZ = 42.5 + sub;
    const halfSpan = 8.5;
    // Горизонтальная ось вдоль экрана в изометрии: dx = +0.5/COS30, dy = -0.5/COS30
    const axis = 0.5 / COS30;

    // Тёмная подложка полоски HP
    pBone(
      x - halfSpan * axis, y + halfSpan * axis, barZ,
      x + halfSpan * axis, y - halfSpan * axis, barZ,
      1.35, 1.35, 26, 30, 38, cx, cy, 12
    );

    // Заполненная часть полоски HP (зелёный -> жёлтый -> красный)
    if (hpRatio > 0.01) {
      const fillEnd = -halfSpan + halfSpan * 2 * hpRatio;
      const hr = hpRatio > 0.5 ? Math.round(48 + (1 - hpRatio) * 410) : 244;
      const hg = hpRatio > 0.5 ? 228 : Math.round(52 + hpRatio * 350);
      const hb = hpRatio > 0.5 ? 88 : 54;
      pBone(
        x - halfSpan * axis, y + halfSpan * axis, barZ + 0.3,
        x + fillEnd * axis, y - fillEnd * axis, barZ + 0.3,
        0.95, 0.95, hr, hg, hb, cx, cy, 14
      );
    }
  }
  return drawKnight;
}
