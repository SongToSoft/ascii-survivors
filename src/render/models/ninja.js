export function createDrawNinja(rasterizer, pl) {
  const {
    pCell: rawCell,
    pBone: rawBone
  } = rasterizer;

  function drawNinja(cx, cy, w, tm, wat) {
    const flash = pl.inv > 0 && Math.floor(pl.inv * 24) % 2 === 1;
    const tintR = r => (flash ? Math.min(255, r * 0.45 + 195) : r);
    const tintG = g => (flash ? g * 0.25 : g);
    const tintB = b => (flash ? b * 0.25 : b);

    const pCell = (wx, wy, wz, rx, ry, r, g, b, cx0, cy0, ci, sh = false) =>
      rawCell(wx, wy, wz, rx, ry, tintR(r), tintG(g), tintB(b), cx0, cy0, ci, sh);
    const pBone = (x1, y1, z1, x2, y2, z2, r1, r2, r, g, b, cx0, cy0, ci, sh = false) =>
      rawBone(x1, y1, z1, x2, y2, z2, r1, r2, tintR(r), tintG(g), tintB(b), cx0, cy0, ci, sh);

    const {
      x,
      y,
      wp,
      fc
    } = pl;
    const c = Math.cos(fc),
      s = Math.sin(fc),
      sub = wat ? -2.6 : 0;

    // Реалистичная кинематика шага (длина ноги ~17 ед., пропорция 7.5 голов)
    const st = Math.sin(wp) * 6.4;
    const lL = Math.max(0, Math.cos(wp)) * 3.4;
    const lR = Math.max(0, -Math.cos(wp)) * 3.4;
    const bob = Math.abs(Math.sin(wp)) * 0.6;

    // Таз (естественная женская ширина бёдер без карикатурных сфер)
    pBone(x - s * 2.1, y + c * 2.1, 17.2 + sub + bob, x + s * 2.1, y - c * 2.1, 17.2 + sub + bob, 2.0, 2.0, 78, 84, 96, cx, cy, 12);

    // Левая нога: бедро -> колено -> голень в обмотках -> стопа таби
    const hLx = x - s * 2.3,
      hLy = y + c * 2.3;
    const kLx = hLx + c * (st * 0.62 + 1.1),
      kLy = hLy + s * (st * 0.62 + 1.1);
    const fLx = hLx + c * st,
      fLy = hLy + s * st;
    pBone(hLx, hLy, 17.2 + sub + bob, kLx, kLy, 9.8 + lL + sub, 1.85, 1.25, 84, 90, 102, cx, cy, 12, !wat);
    pCell(kLx + c * 0.5, kLy + s * 0.5, 9.8 + lL + sub, 1.15, 1.15, 112, 120, 134, cx, cy, 13);
    pBone(kLx, kLy, 9.8 + lL + sub, fLx, fLy, 1.8 + lL * 0.6 + sub, 1.25, 0.9, 64, 70, 80, cx, cy, 11);
    // Крестовые бинты на голени
    pBone((kLx + fLx) * 0.5, (kLy + fLy) * 0.5, 4.2 + lL * 0.75 + sub, (kLx + fLx) * 0.5, (kLy + fLy) * 0.5, 7.6 + lL * 0.85 + sub, 1.18, 1.25, 132, 140, 154, cx, cy, 13);
    pBone(fLx, fLy, 1.2 + lL * 0.6 + sub, fLx + c * 2.9, fLy + s * 2.9, 0.9 + lL * 0.6 + sub, 1.05, 0.75, 42, 46, 54, cx, cy, 12);

    // Правая нога
    const hRx = x + s * 2.3,
      hRy = y - c * 2.3;
    const kRx = hRx - c * (st * 0.62) + c * 1.1,
      kRy = hRy - s * (st * 0.62) + s * 1.1;
    const fRx = hRx - c * st,
      fRy = hRy - s * st;
    pBone(hRx, hRy, 17.2 + sub + bob, kRx, kRy, 9.8 + lR + sub, 1.85, 1.25, 84, 90, 102, cx, cy, 12, !wat);
    pCell(kRx + c * 0.5, kRy + s * 0.5, 9.8 + lR + sub, 1.15, 1.15, 112, 120, 134, cx, cy, 13);
    pBone(kRx, kRy, 9.8 + lR + sub, fRx, fRy, 1.8 + lR * 0.6 + sub, 1.25, 0.9, 64, 70, 80, cx, cy, 11);
    pBone((kRx + fRx) * 0.5, (kRy + fRy) * 0.5, 4.2 + lR * 0.75 + sub, (kRx + fRx) * 0.5, (kRy + fRy) * 0.5, 7.6 + lR * 0.85 + sub, 1.18, 1.25, 132, 140, 154, cx, cy, 13);
    pBone(fRx, fRy, 1.2 + lR * 0.6 + sub, fRx + c * 2.9, fRy + s * 2.9, 0.9 + lR * 0.6 + sub, 1.05, 0.75, 42, 46, 54, cx, cy, 12);

    // Поясница, естественная талия, пояс оби и набедренная повязка туники
    const tz0 = 17.5 + sub + bob;
    pBone(x, y, tz0, x + c * 0.4, y + s * 0.4, tz0 + 4.2, 2.35, 2.15, 74, 80, 92, cx, cy, 11);
    // Свисающая спереди и сзади пола серой туники шиноби
    pBone(x + c * 2.1, y + s * 2.1, tz0 + 1.0, x + c * 2.9 + st * 0.15 * c, y + s * 2.9 + st * 0.15 * s, tz0 - 4.5, 1.5, 1.2, 88, 94, 108, cx, cy, 11);
    pBone(x - c * 2.1, y - s * 2.1, tz0 + 1.0, x - c * 3.1 + w.x * 1.4, y - s * 3.1 + w.y * 1.4, tz0 - 4.8, 1.6, 1.3, 76, 82, 94, cx, cy, 10);

    // Пояс оби с металлической пряжкой и лентами
    pBone(x, y, tz0 + 0.8, x, y, tz0 + 2.4, 2.45, 2.42, 46, 50, 58, cx, cy, 10);
    pCell(x + c * 2.3, y + s * 2.3, tz0 + 1.6, 0.95, 0.85, 168, 178, 194, cx, cy, 14);
    const fl = Math.sin(tm * 5.2) * 1.3;
    pBone(x - c * 2.4, y - s * 2.4, tz0 + 1.2, x - c * 7.2 + w.x * 3.4, y - s * 7.2 + w.y * 3.4, tz0 - 5.2 + fl, 0.95, 0.65, 122, 130, 144, cx, cy, 10);

    // Грудная клетка с анатомическим расширением к плечам и естественным рельефом груди
    pBone(x + c * 0.4, y + s * 0.4, tz0 + 4.2, x + c * 0.7, y + s * 0.7, tz0 + 9.8, 2.2, 3.1, 88, 94, 106, cx, cy, 12);
    // Плавный анатомический контур груди (интегрирован в торс, без отдельных шаров)
    pBone(x + c * 1.7 - s * 1.15, y + s * 1.7 + c * 1.15, tz0 + 5.6, x + c * 1.9 - s * 1.25, y + s * 1.9 + c * 1.25, tz0 + 8.0, 1.25, 1.35, 104, 112, 126, cx, cy, 13);
    pBone(x + c * 1.7 + s * 1.15, y + s * 1.7 - c * 1.15, tz0 + 5.6, x + c * 1.9 + s * 1.25, y + s * 1.9 - c * 1.25, tz0 + 8.0, 1.25, 1.35, 104, 112, 126, cx, cy, 13);
    // Перекрестье жилета
    pBone(x + c * 2.2 - s * 1.8, y + s * 2.2 + c * 1.8, tz0 + 9.4, x + c * 2.2 + s * 1.6, y + s * 2.2 - c * 1.6, tz0 + 4.4, 0.55, 0.55, 50, 54, 62, cx, cy, 11);
    pBone(x + c * 2.2 + s * 1.8, y + s * 2.2 - c * 1.8, tz0 + 9.4, x + c * 2.2 - s * 1.6, y + s * 2.2 + c * 1.6, tz0 + 4.4, 0.55, 0.55, 50, 54, 62, cx, cy, 11);

    // Аккуратные плечевые щитки шиноби
    pCell(x + c * 0.6 - s * 3.5, y + s * 0.6 + c * 3.5, tz0 + 9.4, 1.35, 1.25, 116, 124, 138, cx, cy, 13);
    pCell(x + c * 0.6 + s * 3.5, y + s * 0.6 - c * 3.5, tz0 + 9.4, 1.35, 1.25, 116, 124, 138, cx, cy, 13);

    // Шея и лёгкий серый шарф с развевающимся концом
    const neckZ = tz0 + 10.0;
    pBone(x + c * 0.7, y + s * 0.7, neckZ, x + c * 0.9, y + s * 0.9, neckZ + 2.3, 1.25, 1.15, 244, 206, 180, cx, cy, 11);
    pBone(x + c * 0.7, y + s * 0.7, neckZ + 0.2, x + c * 0.8, y + s * 0.8, neckZ + 1.8, 2.05, 1.95, 124, 132, 146, cx, cy, 13);
    pBone(
      x - c * 1.3, y - s * 1.3, neckZ + 1.0,
      x - c * 8.4 + w.x * (4.8 + fl), y - s * 8.4 + w.y * (4.8 + fl), neckZ - 3.6 + fl * 0.5,
      1.35, 0.75, 118, 126, 140, cx, cy, 12
    );

    // Голова реалистичного масштаба: открытый верх лица, маска ТОЛЬКО на нижней части (нос/рот)
    const headZ = neckZ + 2.3;
    const hx = x + c * 1.0,
      hy = y + s * 1.0;
    pBone(hx, hy, headZ, hx, hy, headZ + 4.8, 1.9, 1.85, 248, 210, 184, cx, cy, 13);
    // Серая маска на нижней половине лица
    pBone(hx + c * 0.25, hy + s * 0.25, headZ, hx + c * 0.35, hy + s * 0.35, headZ + 2.1, 1.96, 1.92, 66, 72, 82, cx, cy, 12);
    pCell(hx + c * 1.75, hy + s * 1.75, headZ + 2.1, 0.75, 0.75, 74, 80, 90, cx, cy, 12);

    // Открытые глаза
    pCell(hx + c * 1.85 - s * 0.75, hy + s * 1.85 + c * 0.75, headZ + 3.0, 0.55, 0.55, 56, 218, 138, cx, cy, 14);
    pCell(hx + c * 1.85 + s * 0.75, hy + s * 1.85 - c * 0.75, headZ + 3.0, 0.55, 0.55, 56, 218, 138, cx, cy, 14);

    // Длинные заострённые эльфийские уши
    pBone(hx - s * 1.8, hy + c * 1.8, headZ + 2.8, hx - s * 5.0 - c * 1.6, hy + c * 5.0 - s * 1.6, headZ + 4.5, 0.75, 0.28, 248, 210, 184, cx, cy, 12);
    pBone(hx + s * 1.8, hy - c * 1.8, headZ + 2.8, hx + s * 5.0 - c * 1.6, hy - c * 5.0 - s * 1.6, headZ + 4.5, 0.75, 0.28, 248, 210, 184, cx, cy, 12);

    // Волосы (чёлка + высокий хвост на ветру)
    pBone(hx + c * 0.4, hy + s * 0.4, headZ + 4.0, hx + c * 0.6, hy + s * 0.6, headZ + 5.1, 2.0, 1.85, 238, 206, 92, cx, cy, 13);
    pBone(hx - c * 0.6, hy - s * 0.6, headZ + 4.6, hx - c * 2.1, hy - s * 2.1, headZ + 6.3, 1.75, 1.3, 238, 206, 92, cx, cy, 13);
    pBone(
      hx - c * 2.1, hy - s * 2.1, headZ + 6.1,
      hx - c * 7.2 + w.x * 3.1, hy - s * 7.2 + w.y * 3.1, headZ - 0.8 + fl * 0.4,
      1.45, 0.6, 238, 206, 92, cx, cy, 12
    );

    // Левая рука с предплечьем и наручем
    const sLx = x + c * 0.6 - s * 3.6,
      sLy = y + s * 0.6 + c * 3.6;
    const eLx = sLx - c * 0.6 - s * 1.2,
      eLy = sLy - s * 0.6 + c * 1.2;
    const hndLx = eLx + c * 2.8 - s * 0.4,
      hndLy = eLy + s * 2.8 + c * 0.4;
    pBone(sLx, sLy, tz0 + 9.0, eLx, eLy, tz0 + 5.2, 1.05, 0.88, 86, 92, 104, cx, cy, 11);
    pBone(eLx, eLy, tz0 + 5.2, hndLx, hndLy, tz0 + 3.4, 0.88, 0.78, 52, 56, 64, cx, cy, 12);

    // Правая бросковая рука
    const throwAnim = pl.throwAnim || 0;
    const thrSwing = Math.sin(throwAnim * Math.PI);
    const sRx = x + c * 0.6 + s * 3.6,
      sRy = y + s * 0.6 - c * 3.6;
    const eRx = sRx + c * (1.1 + thrSwing * 2.0) + s * 1.0,
      eRy = sRy + s * (1.1 + thrSwing * 2.0) - c * 1.0;
    const hndRx = eRx + c * (2.5 + thrSwing * 3.2),
      hndRy = eRy + s * (2.5 + thrSwing * 3.2);
    pBone(sRx, sRy, tz0 + 9.0, eRx, eRy, tz0 + 5.4 + thrSwing * 1.4, 1.05, 0.88, 86, 92, 104, cx, cy, 11);
    pBone(eRx, eRy, tz0 + 5.4 + thrSwing * 1.4, hndRx, hndRy, tz0 + 3.8 + thrSwing * 1.8, 0.88, 0.78, 52, 56, 64, cx, cy, 12);

    // Сюрикен в пальцах перед броском
    if (throwAnim < 0.35) {
      const shZ = tz0 + 4.1;
      pBone(hndRx - s * 2.0, hndRy + c * 2.0, shZ, hndRx + s * 2.0, hndRy - c * 2.0, shZ, 0.55, 0.55, 225, 238, 255, cx, cy, 14);
      pBone(hndRx - c * 2.0, hndRy - s * 2.0, shZ, hndRx + c * 2.0, hndRy + s * 2.0, shZ, 0.55, 0.55, 225, 238, 255, cx, cy, 14);
    }
  }
  return drawNinja;
}
