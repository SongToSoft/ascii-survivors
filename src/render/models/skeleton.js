export function createDrawSkeleton(rasterizer, pl) {
  const {
    pCell: rawCell,
    pBone: rawBone
  } = rasterizer;

  function drawSkeleton(e, cx, cy, wat) {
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
    const lunge = Math.sin(atk * Math.PI) * 3.8;
    const sx = e.x + c * lunge,
      sy = e.y + s * lunge;

    // Уверенная тяжёлая поступь воина (~7.5 голов в рост)
    const st = Math.sin(e.phase) * 5.0;
    const lL = Math.max(0, Math.cos(e.phase)) * 2.5;
    const lR = Math.max(0, -Math.cos(e.phase)) * 2.5;
    const hipZ = 17.2 + sub;

    // Палитра с референса: древняя тёмная бронза/железо с позолотой, выбеленная кость и ледяные голубые глаза
    const armR = 76, armG = 72, armB = 58;
    const armHiR = 118, armHiG = 110, armHiB = 84;
    const gldR = 166, gldG = 148, gldB = 98;
    const boneR = 176, boneG = 178, boneB = 168;
    const boneShR = 128, boneShG = 132, boneShB = 124;
    const clthR = 88, clthG = 86, clthB = 76;

    // Костлявый таз под потрёпанным поясом
    pBone(sx - s * 2.1, sy + c * 2.1, hipZ, sx + s * 2.1, sy - c * 2.1, hipZ, 1.85, 1.85, boneShR, boneShG, boneShB, cx, cy, 11);

    // Левая нога: кость бедра с накладкой -> массивный наколенник -> тяжёлая голень -> сапог
    const hLx = sx - s * 2.4,
      hLy = sy + c * 2.4;
    const kLx = hLx + c * (st * 0.62 + 1.1),
      kLy = hLy + s * (st * 0.62 + 1.1);
    const fLx = hLx + c * st,
      fLy = hLy + s * st;
    pBone(hLx, hLy, hipZ, kLx, kLy, 9.6 + lL + sub, 1.55, 1.25, boneR, boneG, boneB, cx, cy, 11);
    pBone(hLx - s * 0.6, hLy + c * 0.6, hipZ - 0.8, kLx - s * 0.5, kLy + c * 0.5, 10.2 + lL + sub, 1.15, 1.05, armR, armG, armB, cx, cy, 12);
    pCell(kLx + c * 0.5, kLy + s * 0.5, 9.6 + lL + sub, 1.35, 1.35, armHiR, armHiG, armHiB, cx, cy, 13);
    pBone(kLx, kLy, 9.6 + lL + sub, fLx, fLy, 1.8 + lL * 0.55 + sub, 1.55, 1.35, armR, armG, armB, cx, cy, 12);
    pBone(fLx, fLy, 1.2 + lL * 0.55 + sub, fLx + c * 3.2, fLy + s * 3.2, 0.9 + lL * 0.55 + sub, 1.25, 0.9, 54, 52, 44, cx, cy, 12);

    // Правая нога
    const hRx = sx + s * 2.4,
      hRy = sy - c * 2.4;
    const kRx = hRx - c * (st * 0.62) + c * 1.1,
      kRy = hRy - s * (st * 0.62) + s * 1.1;
    const fRx = hRx - c * st,
      fRy = hRy - s * st;
    pBone(hRx, hRy, hipZ, kRx, kRy, 9.6 + lR + sub, 1.55, 1.25, boneR, boneG, boneB, cx, cy, 11);
    pBone(hRx + s * 0.6, hRy - c * 0.6, hipZ - 0.8, kRx + s * 0.5, kRy - c * 0.5, 10.2 + lR + sub, 1.15, 1.05, armR, armG, armB, cx, cy, 12);
    pCell(kRx + c * 0.5, kRy + s * 0.5, 9.6 + lR + sub, 1.35, 1.35, armHiR, armHiG, armHiB, cx, cy, 13);
    pBone(kRx, kRy, 9.6 + lR + sub, fRx, fRy, 1.8 + lR * 0.55 + sub, 1.55, 1.35, armR, armG, armB, cx, cy, 12);
    pBone(fRx, fRy, 1.2 + lR * 0.55 + sub, fRx + c * 3.2, fRy + s * 3.2, 0.9 + lR * 0.55 + sub, 1.25, 0.9, 54, 52, 44, cx, cy, 12);

    // Рваная набедренная повязка, боковые набедренники и широкий пояс с круглой пряжкой
    pBone(sx + c * 2.1, sy + s * 2.1, hipZ + 0.2, sx + c * 2.6, sy + s * 2.6, hipZ - 4.8, 1.55, 1.25, clthR, clthG, clthB, cx, cy, 11);
    pBone(sx - c * 1.8, sy - s * 1.8, hipZ + 0.2, sx - c * 2.4, sy - s * 2.4, hipZ - 5.2, 1.9, 1.65, clthR, clthG, clthB, cx, cy, 10);
    pBone(sx - s * 3.0, sy + c * 3.0, hipZ + 0.4, sx - s * 3.5 + c * 0.4, sy + c * 3.5 + s * 0.4, hipZ - 4.2, 1.2, 1.45, armR, armG, armB, cx, cy, 12);
    pBone(sx + s * 3.0, sy - c * 3.0, hipZ + 0.4, sx + s * 3.5 + c * 0.4, sy - c * 3.5 + s * 0.4, hipZ - 4.2, 1.2, 1.45, armR, armG, armB, cx, cy, 12);

    // Широкий кожаный пояс с круглой металлической пряжкой (как на референсе)
    pBone(sx, sy, hipZ + 0.1, sx, sy, hipZ + 1.8, 2.75, 2.7, 68, 62, 50, cx, cy, 11);
    pCell(sx + c * 2.65, sy + s * 2.65, hipZ + 0.95, 1.05, 1.0, gldR, gldG, gldB, cx, cy, 14);

    // Костлявый торс + резная древняя бронзово-железная кираса с узором
    const shZ = hipZ + 9.8;
    const topX = sx + c * (1.2 + lunge * 0.25),
      topY = sy + s * (1.2 + lunge * 0.25);
    // Узкая костлявая талия с рёбрами
    pBone(sx, sy, hipZ + 1.5, topX, topY, shZ, 2.25, 3.45, boneShR, boneShG, boneShB, cx, cy, 11);
    // Резная нагрудная броня с золотистыми узорами (как на референсе)
    pBone(sx + c * 0.3, sy + s * 0.3, hipZ + 3.6, topX + c * 0.5, topY + s * 0.5, shZ - 0.3, 2.65, 3.65, armR, armG, armB, cx, cy, 13);
    pCell(topX + c * 2.4 - s * 1.25, topY + s * 2.4 + c * 1.25, shZ - 2.6, 1.35, 1.35, gldR, gldG, gldB, cx, cy, 13);
    pCell(topX + c * 2.4 + s * 1.25, topY + s * 2.4 - c * 1.25, shZ - 2.6, 1.35, 1.35, gldR, gldG, gldB, cx, cy, 13);

    // Широкие угловатые прямоугольные наплечники с золотой окантовкой (как на референсе)
    for (let side = -1; side <= 1; side += 2) {
      const px = -s * side,
        py = c * side;
      const p1x = topX + px * 3.1,
        p1y = topY + py * 3.1;
      const p2x = topX + px * 5.6,
        p2y = topY + py * 5.6;
      pBone(p1x, p1y, shZ + 0.5, p2x, p2y, shZ - 0.8, 2.15, 1.95, armHiR, armHiG, armHiB, cx, cy, 13);
      pBone(p1x + c * 1.3, p1y + s * 1.3, shZ + 0.3, p2x + c * 1.3, p2y + s * 1.3, shZ - 1.0, 0.5, 0.5, gldR, gldG, gldB, cx, cy, 14);
    }

    // Костлявая шея, череп драугра со светящимися голубыми глазами и рогатый шлем с длинными рогами
    const neckZ = shZ + 0.1;
    const headZ = neckZ + 1.9;
    const hx = topX + c * 0.8,
      hy = topY + s * 0.8;
    pBone(topX + c * 0.3, topY + s * 0.3, neckZ, hx, hy, headZ, 1.15, 1.1, boneShR, boneShG, boneShB, cx, cy, 10);

    // Открытый череп и челюсть
    pBone(hx, hy, headZ, hx + c * 0.3, hy + s * 0.3, headZ + 4.2, 1.85, 1.75, boneR, boneG, boneB, cx, cy, 12);
    // Купол шлема с центральным бронзовым гребнем-наносником и боковыми пластинами
    pBone(hx - c * 0.2, hy - s * 0.2, headZ + 2.4, hx - c * 0.15, hy - s * 0.15, headZ + 4.8, 2.1, 1.85, armR, armG, armB, cx, cy, 13);
    pBone(hx + c * 1.95, hy + s * 1.95, headZ + 4.3, hx + c * 2.15, hy + s * 2.15, headZ + 0.8, 0.55, 0.4, gldR, gldG, gldB, cx, cy, 14);

    // Холодные светящиеся голубые глаза в тёмных глазницах (как на референсе)
    pCell(hx + c * 1.95 - s * 0.75, hy + s * 1.95 + c * 0.75, headZ + 2.7, 0.55, 0.55, 120, 224, 255, cx, cy, 14);
    pCell(hx + c * 1.95 + s * 0.75, hy + s * 1.95 - c * 0.75, headZ + 2.7, 0.55, 0.55, 120, 224, 255, cx, cy, 14);

    // Два длинных высоких изогнутых рога на шлеме (как на референсе)
    for (let side = -1; side <= 1; side += 2) {
      const rx = -s * side,
        ry = c * side;
      const r1x = hx + rx * 1.65,
        r1y = hy + ry * 1.65;
      const r2x = hx + rx * 2.9 - c * 0.4,
        r2y = hy + ry * 2.9 - s * 0.4;
      const r3x = hx + rx * 2.1 + c * 0.6,
        r3y = hy + ry * 2.1 + s * 0.6;
      pBone(r1x, r1y, headZ + 4.2, r2x, r2y, headZ + 7.6, 0.85, 0.55, 64, 60, 52, cx, cy, 13);
      pBone(r2x, r2y, headZ + 7.6, r3x, r3y, headZ + 11.4, 0.55, 0.2, 96, 90, 78, cx, cy, 14);
    }

    // Костлявые руки с массивными бронзовыми наручами и боевым топором в правой руке
    const aw = Math.sin(e.phase * 1.2) * 1.1;
    const chopSwing = Math.sin(atk * Math.PI);

    // Левая рука (костлявое плечо + длинный бронзовый наруч + костлявый кулак)
    const sLx = topX - s * 4.2,
      sLy = topY + c * 4.2;
    const eLx = sLx - c * 0.5 - s * 1.3,
      eLy = sLy - s * 0.5 + c * 1.3;
    const hLx2 = eLx + c * 2.4 - s * 0.5,
      hLy2 = eLy + s * 2.4 + c * 0.5;
    pBone(sLx, sLy, shZ - 1.0, eLx, eLy, shZ - 4.4 + aw * 0.4, 0.95, 0.85, boneR, boneG, boneB, cx, cy, 11);
    pBone(eLx, eLy, shZ - 4.4 + aw * 0.4, hLx2, hLy2, shZ - 7.4 + aw * 0.6, 1.35, 1.15, armHiR, armHiG, armHiB, cx, cy, 12);
    pCell(hLx2, hLy2, shZ - 7.7 + aw * 0.6, 0.95, 0.95, boneR, boneG, boneB, cx, cy, 13);

    // Правая рука с одноручным боевым топором (замах и рубящий удар при атаке)
    const sRx = topX + s * 4.2,
      sRy = topY - c * 4.2;
    const eRx = sRx + c * (0.8 + chopSwing * 2.4) + s * 1.3,
      eRy = sRy + s * (0.8 + chopSwing * 2.4) - c * 1.3;
    const hRx2 = eRx + c * (2.6 + chopSwing * 3.2),
      hRy2 = eRy + s * (2.6 + chopSwing * 3.2);
    const hRz2 = shZ - 6.8 + chopSwing * 3.8;
    pBone(sRx, sRy, shZ - 1.0, eRx, eRy, shZ - 4.2 + chopSwing * 1.8, 0.95, 0.85, boneR, boneG, boneB, cx, cy, 11);
    pBone(eRx, eRy, shZ - 4.2 + chopSwing * 1.8, hRx2, hRy2, hRz2, 1.35, 1.15, armHiR, armHiG, armHiB, cx, cy, 12);
    pCell(hRx2, hRy2, hRz2, 0.95, 0.95, boneR, boneG, boneB, cx, cy, 13);

    // Одноручный древний боевой топор с полулунным лезвием (как на референсе)
    const axeTopX = hRx2 + c * (3.5 + chopSwing * 4.5),
      axeTopY = hRy2 + s * (3.5 + chopSwing * 4.5),
      axeTopZ = hRz2 + 7.8 - chopSwing * 8.2;
    const axeBotX = hRx2 - c * 1.4,
      axeBotY = hRy2 - s * 1.4,
      axeBotZ = hRz2 - 2.6 + chopSwing * 2.2;
    pBone(axeBotX, axeBotY, axeBotZ, axeTopX, axeTopY, axeTopZ, 0.75, 0.8, 56, 52, 46, cx, cy, 11);
    // Полулунное лезвие топора вперёд и небольшой обух назад
    pBone(
axeTopX - c * 1.5, axeTopY - s * 1.5, axeTopZ - 1.2,
axeTopX + c * 4.4, axeTopY + s * 4.4, axeTopZ + 1.8,
1.25, 1.75, 78, 82, 88, cx, cy, 13
);
pBone(
axeTopX + c * 4.4, axeTopY + s * 4.4, axeTopZ + 3.2,
axeTopX + c * 4.6, axeTopY + s * 4.6, axeTopZ - 2.4,
0.55, 0.55, 198, 206, 218, cx, cy, 14
);
}
return drawSkeleton;
}