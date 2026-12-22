export function createDrawZombie(rasterizer, pl) {
  const {
    pCell: rawCell,
    pBone: rawBone
  } = rasterizer;

  function drawZombie(e, cx, cy, wat) {
    const hurt = e.hurtT > 0;
    const frozen = e.freezeT > 0;
    const pCell = (wx, wy, wz, rx, ry, r, g, b, cx0, cy0, ci, sh = false) => {
      if (hurt) {
        r = Math.min(255, r * 0.45 + 175);
        g = Math.min(255, g * 0.45 + 175);
        b = Math.min(255, b * 0.45 + 175);
      } else if (frozen) {
        r = r * 0.35 + 65;
        g = Math.min(255, g * 0.55 + 135);
        b = Math.min(255, b * 0.55 + 185);
      }
      rawCell(wx, wy, wz, rx, ry, r, g, b, cx0, cy0, ci, sh);
    };
    const pBone = (x1, y1, z1, x2, y2, z2, r1, r2, r, g, b, cx0, cy0, ci, sh = false) => {
      if (hurt) {
        r = Math.min(255, r * 0.45 + 175);
        g = Math.min(255, g * 0.45 + 175);
        b = Math.min(255, b * 0.45 + 175);
      } else if (frozen) {
        r = r * 0.35 + 65;
        g = Math.min(255, g * 0.55 + 135);
        b = Math.min(255, b * 0.55 + 185);
      }
      rawBone(x1, y1, z1, x2, y2, z2, r1, r2, r, g, b, cx0, cy0, ci, sh);
    };

    const ang = Math.atan2(pl.y - e.y, pl.x - e.x);
    const c = Math.cos(ang),
      s = Math.sin(ang),
      sub = wat ? -2.8 : 0;

    const atk = e.atkAnim || 0;
    const lunge = Math.sin(atk * Math.PI) * 3.2;
    const zx = e.x + c * lunge,
      zy = e.y + s * lunge;

    // Плавный шаг без подпрыгивания корпуса (одна ступня всегда опирается на землю)
    const st = Math.sin(e.phase) * 4.4;
    const lL = Math.max(0, Math.cos(e.phase)) * 2.1;
    const lR = Math.max(0, -Math.cos(e.phase)) * 2.1;
    const hipZ = 16.2 + sub;

    // Таз в поношенных штанах
    pBone(zx - s * 2.0, zy + c * 2.0, hipZ, zx + s * 2.0, zy - c * 2.0, hipZ, 1.85, 1.85, 56, 66, 84, cx, cy, 11);

    // Левая нога: бедро -> колено -> голень -> стопа
    const hLx = zx - s * 2.2,
      hLy = zy + c * 2.2;
    const kLx = hLx + c * (st * 0.62 + 0.9),
      kLy = hLy + s * (st * 0.62 + 0.9);
    const fLx = hLx + c * st,
      fLy = hLy + s * st;
    pBone(hLx, hLy, hipZ, kLx, kLy, 9.1 + lL + sub, 1.65, 1.25, 58, 68, 86, cx, cy, 11);
    pCell(kLx + c * 0.4, kLy + s * 0.4, 9.1 + lL + sub, 0.95, 0.9, 86, 80, 68, cx, cy, 10);
    pBone(kLx, kLy, 9.1 + lL + sub, fLx, fLy, 1.7 + lL * 0.5 + sub, 1.25, 0.95, 52, 62, 78, cx, cy, 11);
    pBone(fLx, fLy, 1.1 + lL * 0.5 + sub, fLx + c * 2.9, fLy + s * 2.9, 0.85 + lL * 0.5 + sub, 1.05, 0.8, 52, 42, 36, cx, cy, 12);

    // Правая нога (штанина порвана ниже колена, видна бледно-зелёная голень)
    const hRx = zx + s * 2.2,
      hRy = zy - c * 2.2;
    const kRx = hRx - c * (st * 0.62) + c * 0.9,
      kRy = hRy - s * (st * 0.62) + s * 0.9;
    const fRx = hRx - c * st,
      fRy = hRy - s * st;
    pBone(hRx, hRy, hipZ, kRx, kRy, 9.1 + lR + sub, 1.65, 1.25, 58, 68, 86, cx, cy, 11);
    pBone(kRx, kRy, 9.1 + lR + sub, (kRx + fRx) * 0.5, (kRy + fRy) * 0.5, 5.4 + lR * 0.7 + sub, 1.25, 1.05, 52, 62, 78, cx, cy, 11);
    pBone((kRx + fRx) * 0.5, (kRy + fRy) * 0.5, 5.4 + lR * 0.7 + sub, fRx, fRy, 1.7 + lR * 0.5 + sub, 0.95, 0.85, 102, 152, 98, cx, cy, 10);
    pBone(fRx, fRy, 1.1 + lR * 0.5 + sub, fRx + c * 2.9, fRy + s * 2.9, 0.85 + lR * 0.5 + sub, 1.05, 0.8, 52, 42, 36, cx, cy, 12);

    // Сгорбленный торс и аккуратная поношенная одежда по фигуре
    const shZ = hipZ + 9.2;
    const sway = Math.sin(e.phase) * 0.35;
    const topX = zx + c * (2.3 + lunge * 0.35) - s * sway;
    const topY = zy + s * (2.3 + lunge * 0.35) + c * sway;

    // Основа рубахи
    pBone(zx, zy, hipZ + 0.4, topX, topY, shZ, 2.45, 3.3, 76, 98, 82, cx, cy, 12);

    // Аккуратные короткие полы рубахи, прилегающие к бёдрам
    pBone(zx - s * 2.1, zy + c * 2.1, hipZ + 0.4, zx - s * 2.3 - c * 0.3, zy + c * 2.3 - s * 0.3, hipZ - 2.1, 0.95, 1.05, 68, 88, 74, cx, cy, 10);
    pBone(zx + s * 2.1, zy - c * 2.1, hipZ + 0.4, zx + s * 2.3 - c * 0.3, zy - c * 2.3 - s * 0.3, hipZ - 1.8, 0.95, 0.9, 68, 88, 74, cx, cy, 10);

    // Тонкий кожаный ремень и небольшая пряжка
    pBone(zx + c * 0.2, zy + s * 0.2, hipZ + 0.3, zx + c * 0.35, zy + s * 0.35, hipZ + 1.4, 2.55, 2.55, 72, 50, 34, cx, cy, 11);
    pCell(zx + c * 2.6, zy + s * 2.6, hipZ + 0.85, 0.75, 0.7, 168, 138, 68, cx, cy, 13);

    // Прилегающий поношенный жилет
    pBone(zx + c * 0.6 - s * 1.75, zy + s * 0.6 + c * 1.75, hipZ + 1.5, topX + c * 0.8 - s * 2.0, topY + s * 0.8 + c * 2.0, shZ - 0.2, 1.05, 1.25, 96, 68, 48, cx, cy, 12);
    pBone(zx + c * 0.6 + s * 1.75, zy + s * 0.6 - c * 1.75, hipZ + 1.5, topX + c * 0.8 + s * 2.0, topY + s * 0.8 - c * 2.0, shZ - 0.2, 1.05, 1.25, 96, 68, 48, cx, cy, 12);
    pBone(zx - c * 1.0, zy - s * 1.0, hipZ + 1.5, topX - c * 1.0, topY - s * 1.0, shZ - 0.2, 2.1, 2.75, 86, 60, 42, cx, cy, 11);

    // Воротник, шея и голова зомби
    const neckZ = shZ + 0.1;
    const headZ = neckZ + 1.7;
    const hx = topX + c * 1.35,
      hy = topY + s * 1.35;
    pBone(topX, topY, shZ - 0.2, topX + c * 0.35, topY + s * 0.35, shZ + 0.55, 2.05, 1.85, 92, 112, 96, cx, cy, 11);
    pBone(topX + c * 0.35, topY + s * 0.35, neckZ, hx, hy, headZ, 1.25, 1.2, 98, 148, 94, cx, cy, 10);
    pBone(hx, hy, headZ, hx + c * 0.45, hy + s * 0.45, headZ + 4.3, 1.95, 1.8, 116, 174, 110, cx, cy, 12);

    // Впалые тёмные глазницы и растрёпанные пряди волос
    pCell(hx + c * 2.0 - s * 0.75, hy + s * 2.0 + c * 0.75, headZ + 2.6, 0.55, 0.55, 32, 42, 34, cx, cy, 8);
    pCell(hx + c * 2.0 + s * 0.75, hy + s * 2.0 - c * 0.75, headZ + 2.6, 0.55, 0.55, 32, 42, 34, cx, cy, 8);
    pBone(hx - c * 0.55, hy - s * 0.55, headZ + 3.9, hx - c * 1.6, hy - s * 1.6, headZ + 2.1, 1.65, 1.1, 52, 56, 54, cx, cy, 10);
    pBone(hx + c * 0.3 - s * 1.1, hy + s * 0.3 + c * 1.1, headZ + 4.2, hx + c * 1.0 - s * 1.5, hy + s * 1.0 + c * 1.5, headZ + 3.0, 0.65, 0.4, 52, 56, 54, cx, cy, 9);

    // Руки в рукавах рубахи + ударный выпад при атаке
    const aw = Math.sin(e.phase * 1.3) * 1.2;
    const strikeReach = lunge * 1.1;
    const strikeLift = Math.sin(atk * Math.PI) * 3.1;

    const sLx = topX - s * 3.5,
      sLy = topY + c * 3.5;
    const eLx = sLx + c * (3.6 + strikeReach * 0.5) - s * 0.45,
      eLy = sLy + s * (3.6 + strikeReach * 0.5) + c * 0.45;
    const hLx2 = eLx + c * (4.1 + strikeReach),
      hLy2 = eLy + s * (4.1 + strikeReach);
    pBone(sLx, sLy, shZ - 0.6, eLx, eLy, shZ - 2.5 + aw * 0.5 + strikeLift * 0.5, 1.3, 1.0, 76, 98, 82, cx, cy, 11);
    pBone(eLx, eLy, shZ - 2.5 + aw * 0.5 + strikeLift * 0.5, hLx2, hLy2, shZ - 3.7 + aw - strikeLift, 0.95, 0.75, 112, 168, 106, cx, cy, 9);
    pCell(hLx2 + c * 0.65, hLy2 + s * 0.65, shZ - 3.8 + aw - strikeLift, 0.7, 0.7, 134, 188, 126, cx, cy, 12);

    const sRx = topX + s * 3.5,
      sRy = topY - c * 3.5;
    const eRx = sRx + c * (3.6 + strikeReach * 0.5) + s * 0.45,
      eRy = sRy + s * (3.6 + strikeReach * 0.5) - c * 0.45;
    const hRx2 = eRx + c * (4.1 + strikeReach),
      hRy2 = eRy + s * (4.1 + strikeReach);
    pBone(sRx, sRy, shZ - 0.6, eRx, eRy, shZ - 2.5 - aw * 0.5 + strikeLift * 0.5, 1.3, 1.0, 76, 98, 82, cx, cy, 11);
    pBone(eRx, eRy, shZ - 2.5 - aw * 0.5 + strikeLift * 0.5, hRx2, hRy2, shZ - 3.7 - aw - strikeLift, 0.95, 0.75, 112, 168, 106, cx, cy, 9);
    pCell(hRx2 + c * 0.65, hRy2 + s * 0.65, shZ - 3.8 - aw - strikeLift, 0.7, 0.7, 134, 188, 126, cx, cy, 12);
  }
  return drawZombie;
}
