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
    } = pl, c = Math.cos(fc), s = Math.sin(fc), sub = wat ? -2.6 : 0;
    const st = Math.sin(wp) * 7.2,
      lL = Math.max(0, Math.cos(wp)) * 4.0,
      lR = Math.max(0, -Math.cos(wp)) * 4.0;

    // Широкие округлые бёдра и таз в сером костюме ниндзя
    pBone(x - s * 2.2, y + c * 2.2, 16.0 + sub, x + s * 2.2, y - c * 2.2, 16.0 + sub, 2.7, 2.7, 96, 102, 114, cx, cy, 12);
    pCell(x - s * 2.9 - c * 0.6, y + c * 2.9 - s * 0.6, 15.6 + sub, 2.5, 2.3, 104, 110, 122, cx, cy, 12);
    pCell(x + s * 2.9 - c * 0.6, y - c * 2.9 - s * 0.6, 15.6 + sub, 2.5, 2.3, 104, 110, 122, cx, cy, 12);

    // Стройные ноги: объёмное бедро -> узкое колено -> голень в серых обмотках и таби
    const hLx = x - s * 2.9,
      hLy = y + c * 2.9,
      kLx = hLx + c * (st * .68 + 1.2) + s * 0.4,
      kLy = hLy + s * (st * .68 + 1.2) - c * 0.4,
      fLx = hLx + c * st + s * 0.5,
      fLy = hLy + s * st - c * 0.5;
    pBone(hLx, hLy, 16.2 + sub, kLx, kLy, 9.5 + lL + sub, 2.3, 1.35, 102, 108, 120, cx, cy, 12, !wat);
    pBone(kLx, kLy, 9.5 + lL + sub, fLx, fLy, 2.0 + lL * .6 + sub, 1.35, 1.05, 74, 80, 90, cx, cy, 11);
    pCell((kLx + fLx) * .5, (kLy + fLy) * .5, 5.8 + lL * .8 + sub, 1.25, 1.25, 138, 146, 160, cx, cy, 13);
    pBone(fLx, fLy, 1.3 + lL * .6 + sub, fLx + c * 3.1, fLy + s * 3.1, 1.0 + lL * .6 + sub, 1.15, 0.85, 46, 50, 58, cx, cy, 12);

    const hRx = x + s * 2.9,
      hRy = y - c * 2.9,
      kRx = hRx - c * (st * .68) + c * 1.2 - s * 0.4,
      kRy = hRy - s * (st * .68) + s * 1.2 + c * 0.4,
      fRx = hRx - c * st - s * 0.5,
      fRy = hRy - s * st + c * 0.5;
    pBone(hRx, hRy, 16.2 + sub, kRx, kRy, 9.5 + lR + sub, 2.3, 1.35, 102, 108, 120, cx, cy, 12, !wat);
    pBone(kRx, kRy, 9.5 + lR + sub, fRx, fRy, 2.0 + lR * .6 + sub, 1.35, 1.05, 74, 80, 90, cx, cy, 11);
    pCell((kRx + fRx) * .5, (kRy + fRy) * .5, 5.8 + lR * .8 + sub, 1.25, 1.25, 138, 146, 160, cx, cy, 13);
    pBone(fRx, fRy, 1.3 + lR * .6 + sub, fRx + c * 3.1, fRy + s * 3.1, 1.0 + lR * .6 + sub, 1.15, 0.85, 46, 50, 58, cx, cy, 12);

    // Узкая талия с тёмно-серым поясом оби и лентами на ветру
    pBone(x, y, 16.8 + sub, x, y, 20.6 + sub, 2.35, 2.05, 86, 92, 104, cx, cy, 11);
    pBone(x, y, 17.6 + sub, x, y, 19.2 + sub, 2.45, 2.45, 48, 52, 60, cx, cy, 10);
    pCell(x + c * 2.3, y + s * 2.3, 18.4 + sub, 1.0, 0.9, 168, 178, 194, cx, cy, 14);
    const fl = Math.sin(tm * 5.4) * 1.4;
    pBone(x - c * 2.4, y - s * 2.4, 18.0 + sub, x - c * 7.5 + w.x * 3.6, y - s * 7.5 + w.y * 3.6, 11.2 + sub + fl, 1.05, 0.75, 128, 136, 150, cx, cy, 10);

    // Верхняя часть торса (расширение от узкой талии к плечам) + выраженная грудь
    pBone(x, y, 20.6 + sub, x, y, 26.8 + sub, 2.1, 3.4, 98, 104, 116, cx, cy, 12);
    // Выраженная грудь в облегающем сером топе ниндзя
    pCell(x + c * 2.3 - s * 1.45, y + s * 2.3 + c * 1.45, 24.0 + sub, 1.85, 1.75, 118, 126, 140, cx, cy, 13);
    pCell(x + c * 2.3 + s * 1.45, y + s * 2.3 - c * 1.45, 24.0 + sub, 1.85, 1.75, 118, 126, 140, cx, cy, 13);
    // Тёмно-серые лямки/окантовка на груди
    pBone(x + c * 1.9, y + s * 1.9, 20.8 + sub, x + c * 2.2, y + s * 2.2, 26.2 + sub, 0.85, 1.0, 54, 58, 66, cx, cy, 10);

    // Компактные округлые наплечники
    pCell(x - s * 4.0, y + c * 4.0, 26.2 + sub, 1.55, 1.45, 124, 132, 146, cx, cy, 13);
    pCell(x + s * 4.0, y - c * 4.0, 26.2 + sub, 1.55, 1.45, 124, 132, 146, cx, cy, 13);

    // Серый шарф ниндзя вокруг шеи и развевающийся хвост шарфа
    pBone(x, y, 26.6 + sub, x, y, 28.8 + sub, 2.4, 2.2, 134, 142, 156, cx, cy, 13);
    pBone(
      x - c * 2.2, y - s * 2.2, 27.8 + sub,
      x - c * 9.5 + w.x * (5.2 + fl), y - s * 9.5 + w.y * (5.2 + fl), 22.8 + sub + fl * 0.6,
      1.5, 0.85, 126, 134, 148, cx, cy, 12
    );

    // Голова: открытый верх лица, маска ТОЛЬКО на нижней половине (нос и рот), длинные эльфийские уши
    pBone(x, y, 29.0 + sub, x, y, 34.4 + sub, 2.15, 2.05, 252, 214, 188, cx, cy, 13);
    // Серая маска, закрывающая только нижнюю часть лица (подбородок, рот и переносицу)
    pBone(x + c * 0.35, y + s * 0.35, 29.0 + sub, x + c * 0.45, y + s * 0.45, 31.3 + sub, 2.22, 2.15, 68, 74, 84, cx, cy, 12);
    pCell(x + c * 1.95, y + s * 1.95, 31.3 + sub, 0.85, 0.85, 76, 82, 92, cx, cy, 12);

    // Открытые глаза, брови и лоб
    pCell(x + c * 2.05 - s * 0.85, y + s * 2.05 + c * 0.85, 32.4 + sub, 0.65, 0.65, 58, 226, 142, cx, cy, 14);
    pCell(x + c * 2.05 + s * 0.85, y + s * 2.05 - c * 0.85, 32.4 + sub, 0.65, 0.65, 58, 226, 142, cx, cy, 14);

    // Длинные заострённые эльфийские уши
    pBone(x - s * 2.0, y + c * 2.0, 32.2 + sub, x - s * 5.6 - c * 1.8, y + c * 5.6 - s * 1.8, 34.2 + sub, 0.85, 0.35, 252, 214, 188, cx, cy, 12);
    pBone(x + s * 2.0, y - c * 2.0, 32.2 + sub, x + s * 5.6 - c * 1.8, y - c * 5.6 - s * 1.8, 34.2 + sub, 0.85, 0.35, 252, 214, 188, cx, cy, 12);

    // Светлые волосы (чёлка на лбу + длинный высокий хвост на ветру)
    pBone(x + c * 0.6, y + s * 0.6, 33.6 + sub, x + c * 0.8, y + s * 0.8, 34.8 + sub, 2.25, 2.1, 246, 214, 96, cx, cy, 13);
    pBone(x - c * 0.7, y - s * 0.7, 34.2 + sub, x - c * 2.3, y - s * 2.3, 36.2 + sub, 1.95, 1.45, 246, 214, 96, cx, cy, 13);
    pBone(
      x - c * 2.3, y - s * 2.3, 36.0 + sub,
      x - c * 7.8 + w.x * 3.4, y - s * 7.8 + w.y * 3.4, 28.2 + sub + fl * 0.5,
      1.6, 0.7, 246, 214, 96, cx, cy, 12
    );

    // Изящная левая рука в сером рукаве и тёмной перчатке
    const sLx = x - s * 4.1,
      sLy = y + c * 4.1,
      eLx = sLx - c * 0.7 - s * 1.3,
      eLy = sLy - s * 0.7 + c * 1.3,
      hndLx = eLx + c * 3.1 - s * 0.5,
      hndLy = eLy + s * 3.1 + c * 0.5;
    pBone(sLx, sLy, 25.8 + sub, eLx, eLy, 21.8 + sub, 1.15, 0.95, 96, 102, 114, cx, cy, 11);
    pBone(eLx, eLy, 21.8 + sub, hndLx, hndLy, 20.0 + sub, 0.95, 0.85, 52, 56, 64, cx, cy, 12);

    // Правая бросковая рука с анимацией метания сюрикена
    const throwAnim = pl.throwAnim || 0;
    const thrSwing = Math.sin(throwAnim * Math.PI);
    const sRx = x + s * 4.1,
      sRy = y - c * 4.1,
      eRx = sRx + c * (1.2 + thrSwing * 2.2) + s * 1.1,
      eRy = sRy + s * (1.2 + thrSwing * 2.2) - c * 1.1,
      hndRx = eRx + c * (2.6 + thrSwing * 3.6),
      hndRy = eRy + s * (2.6 + thrSwing * 3.6);
    pBone(sRx, sRy, 25.8 + sub, eRx, eRy, 22.0 + thrSwing * 1.5 + sub, 1.15, 0.95, 96, 102, 114, cx, cy, 11);
    pBone(eRx, eRy, 22.0 + thrSwing * 1.5 + sub, hndRx, hndRy, 20.4 + thrSwing * 2.0 + sub, 0.95, 0.85, 52, 56, 64, cx, cy, 12);

    // Сюрикен в руке перед броском
    if (throwAnim < 0.35) {
      const shZ = 20.8 + sub;
      pBone(hndRx - s * 2.2, hndRy + c * 2.2, shZ, hndRx + s * 2.2, hndRy - c * 2.2, shZ, 0.6, 0.6, 225, 238, 255, cx, cy, 14);
      pBone(hndRx - c * 2.2, hndRy - s * 2.2, shZ, hndRx + c * 2.2, hndRy + s * 2.2, shZ, 0.6, 0.6, 225, 238, 255, cx, cy, 14);
    }
  }
  return drawNinja;
}
