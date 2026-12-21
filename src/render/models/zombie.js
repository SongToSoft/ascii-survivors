export function createDrawZombie(rasterizer, pl) {
  const {
    pCell,
    pBone
  } = rasterizer;

  function drawZombie(e, cx, cy, wat) {
    const ang = Math.atan2(pl.y - e.y, pl.x - e.x),
      c = Math.cos(ang),
      s = Math.sin(ang),
      sub = wat ? -2.8 : 0;
    const atk = e.atkAnim || 0;
    const lunge = Math.sin(atk * Math.PI) * 3.4;
    const zx = e.x + c * lunge,
      zy = e.y + s * lunge;

    const st = Math.sin(e.phase) * 4.6,
      lL = Math.max(0, Math.cos(e.phase)) * 2.2,
      lR = Math.max(0, -Math.cos(e.phase)) * 2.2;

    // Левая нога в поношенных штанах + ботинок
    const hLx = zx - s * 2.4,
      hLy = zy + c * 2.4,
      kLx = hLx + c * (st * .6 + .8),
      kLy = hLy + s * (st * .6 + .8),
      fLx = hLx + c * st,
      fLy = hLy + s * st;
    pBone(hLx, hLy, 14.5 + sub, kLx, kLy, 8 + lL + sub, 1.9, 1.5, 58, 68, 86, cx, cy, 11, !wat);
    pBone(kLx, kLy, 8 + lL + sub, fLx, fLy, 2.2 + lL * .5 + sub, 1.5, 1.3, 52, 62, 78, cx, cy, 11);
    pCell(kLx + c * .7, kLy + s * .7, 8.2 + lL + sub, 1.2, 1.1, 88, 82, 70, cx, cy, 10);
    pBone(fLx, fLy, 1.4 + lL * .5 + sub, fLx + c * 3.1, fLy + s * 3.1, 1.1 + lL * .5 + sub, 1.3, 1.0, 54, 44, 38, cx, cy, 12);

    // Правая нога в штанах + ботинок
    const hRx = zx + s * 2.4,
      hRy = zy - c * 2.4,
      kRx = hRx - c * (st * .6) + c * .8,
      kRy = hRy - s * (st * .6) + s * .8,
      fRx = hRx - c * st,
      fRy = hRy - s * st;
    pBone(hRx, hRy, 14.5 + sub, kRx, kRy, 8 + lR + sub, 1.9, 1.5, 58, 68, 86, cx, cy, 11, !wat);
    pBone(kRx, kRy, 8 + lR + sub, fRx, fRy, 2.2 + lR * .5 + sub, 1.5, 1.3, 52, 62, 78, cx, cy, 11);
    pBone(fRx, fRy, 1.4 + lR * .5 + sub, fRx + c * 3.1, fRy + s * 3.1, 1.1 + lR * .5 + sub, 1.3, 1.0, 54, 44, 38, cx, cy, 12);

    // Полноценная одежда: таз, пояс с пряжкой, рубаха и поношенный жилет
    const topX = zx + c * (3.2 + lunge * 0.5),
      topY = zy + s * (3.2 + lunge * 0.5);

    pBone(zx, zy, 14.0 + sub, topX, topY, 24.5 + sub, 3.1, 3.8, 76, 96, 82, cx, cy, 12);
    pBone(zx - s * 2.4, zy + c * 2.4, 15.2 + sub, zx - s * 2.8 - c * .6, zy + c * 2.8 - s * .6, 11.8 + sub, 1.5, 1.6, 68, 86, 74, cx, cy, 10);
    pBone(zx + s * 2.4, zy - c * 2.4, 15.2 + sub, zx + s * 2.8 - c * .6, zy - c * 2.8 - s * .6, 11.8 + sub, 1.5, 1.6, 68, 86, 74, cx, cy, 10);

    // Кожаный пояс и медная пряжка
    pBone(zx + c * .5, zy + s * .5, 15.4 + sub, zx + c * .8, zy + s * .8, 16.8 + sub, 3.2, 3.2, 74, 52, 36, cx, cy, 11);
    pCell(zx + c * 3.4, zy + s * 3.4, 16.1 + sub, 1.1, 1.0, 176, 146, 74, cx, cy, 13);

    // Расстёгнутый коричневый жилет поверх рубахи
    pBone(zx + c * 1.1 - s * 2.2, zy + s * 1.1 + c * 2.2, 16.8 + sub, topX + c * 1.2 - s * 2.5, topY + s * 1.2 + c * 2.5, 24.2 + sub, 1.5, 1.8, 96, 68, 48, cx, cy, 12);
    pBone(zx + c * 1.1 + s * 2.2, zy + s * 1.1 - c * 2.2, 16.8 + sub, topX + c * 1.2 + s * 2.5, topY + s * 1.2 - c * 2.5, 24.2 + sub, 1.5, 1.8, 96, 68, 48, cx, cy, 12);
    pBone(zx - c * 1.4, zy - s * 1.4, 16.8 + sub, topX - c * 1.4, topY - s * 1.4, 24.2 + sub, 2.6, 3.2, 88, 62, 44, cx, cy, 11);

    // Воротник рубахи, шея и голова
    pBone(topX, topY, 24.2 + sub, topX + c * .4, topY + s * .4, 25.4 + sub, 2.6, 2.3, 94, 114, 98, cx, cy, 11);
    pBone(topX, topY, 25.0 + sub, topX + c * 1.2, topY + s * 1.2, 26.8 + sub, 1.5, 1.4, 98, 148, 94, cx, cy, 10);
    pBone(topX + c * 1.2, topY + s * 1.2, 26.8 + sub, topX + c * 2.2, topY + s * 2.2, 30.2 + sub, 2.3, 2.1, 118, 176, 112, cx, cy, 12);
    pCell(topX + c * 3.8 - s * .9, topY + s * 3.8 + c * .9, 28.8 + sub, .7, .7, 35, 45, 35, cx, cy, 8);
    pCell(topX + c * 3.8 + s * .9, topY + s * 3.8 - c * .9, 28.8 + sub, .7, .7, 35, 45, 35, cx, cy, 8);

    // Руки в рукавах рубахи + ударный выпад при атаке
    const aw = Math.sin(e.phase * 1.3) * 1.4;
    const strikeReach = lunge * 1.1;
    const strikeLift = Math.sin(atk * Math.PI) * 3.2;

    const sLx = topX - s * 4,
      sLy = topY + c * 4,
      eLx = sLx + c * (4.2 + strikeReach * 0.5) - s * .6,
      eLy = sLy + s * (4.2 + strikeReach * 0.5) + c * .6,
      hLx2 = eLx + c * (4.8 + strikeReach),
      hLy2 = eLy + s * (4.8 + strikeReach);
    pBone(sLx, sLy, 23.5 + sub, eLx, eLy, 21.2 + aw * .5 + strikeLift * 0.5 + sub, 1.6, 1.3, 76, 96, 82, cx, cy, 11);
    pBone(eLx, eLy, 21.2 + aw * .5 + strikeLift * 0.5 + sub, hLx2, hLy2, 19.8 + aw - strikeLift + sub, 1.1, .9, 114, 170, 108, cx, cy, 9);

    const sRx = topX + s * 4,
      sRy = topY - c * 4,
      eRx = sRx + c * (4.2 + strikeReach * 0.5) + s * .6,
      eRy = sRy + s * (4.2 + strikeReach * 0.5) - c * .6,
      hRx2 = eRx + c * (4.8 + strikeReach),
      hRy2 = eRy + s * (4.8 + strikeReach);
    pBone(sRx, sRy, 23.5 + sub, eRx, eRy, 21.2 - aw * .5 + strikeLift * 0.5 + sub, 1.6, 1.3, 76, 96, 82, cx, cy, 11);
    pBone(eRx, eRy, 21.2 - aw * .5 + strikeLift * 0.5 + sub, hRx2, hRy2, 19.8 - aw - strikeLift + sub, 1.1, .9, 114, 170, 108, cx, cy, 9);
  }
  return drawZombie;
}
