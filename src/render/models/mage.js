export function createDrawMage(rasterizer, pl) {
  const {
    pCell: rawCell,
    pBone: rawBone
  } = rasterizer;

  function drawMage(cx, cy, w, tm, wat) {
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
      sub = wat ? -2.8 : 0;

    // Реалистичная анатомия ног и шага (бедро -> колено -> голень -> кожаный сапог)
    const st = Math.sin(wp) * 5.2;
    const lL = Math.max(0, Math.cos(wp)) * 2.8;
    const lR = Math.max(0, -Math.cos(wp)) * 2.8;
    const bob = Math.abs(Math.sin(wp)) * 0.45;
    const fl = Math.sin(tm * 3.8) * 1.1;

    // Левая нога
    const hLx = x - s * 2.3,
      hLy = y + c * 2.3;
    const kLx = hLx + c * (st * 0.6 + 1.0),
      kLy = hLy + s * (st * 0.6 + 1.0);
    const fLx = hLx + c * st,
      fLy = hLy + s * st;
    pBone(hLx, hLy, 16.8 + sub + bob, kLx, kLy, 9.4 + lL + sub, 1.9, 1.45, 58, 52, 76, cx, cy, 11, !wat);
    pBone(kLx, kLy, 9.4 + lL + sub, fLx, fLy, 1.8 + lL * 0.55 + sub, 1.45, 1.15, 76, 52, 36, cx, cy, 11);
    pBone(fLx, fLy, 1.2 + lL * 0.55 + sub, fLx + c * 3.2, fLy + s * 3.2, 0.9 + lL * 0.55 + sub, 1.25, 0.9, 68, 46, 32, cx, cy, 12);

    // Правая нога
    const hRx = x + s * 2.3,
      hRy = y - c * 2.3;
    const kRx = hRx - c * (st * 0.6) + c * 1.0,
      kRy = hRy - s * (st * 0.6) + s * 1.0;
    const fRx = hRx - c * st,
      fRy = hRy - s * st;
    pBone(hRx, hRy, 16.8 + sub + bob, kRx, kRy, 9.4 + lR + sub, 1.9, 1.45, 58, 52, 76, cx, cy, 11, !wat);
    pBone(kRx, kRy, 9.4 + lR + sub, fRx, fRy, 1.8 + lR * 0.55 + sub, 1.45, 1.15, 76, 52, 36, cx, cy, 11);
    pBone(fRx, fRy, 1.2 + lR * 0.55 + sub, fRx + c * 3.2, fRy + s * 3.2, 0.9 + lR * 0.55 + sub, 1.25, 0.9, 68, 46, 32, cx, cy, 12);

    // Многослойная мантия с разрезом спереди (полы плаща обтекают ноги при ходьбе, а не образуют сплошной цилиндр)
    const waistZ = 17.2 + sub + bob;
    // Задняя и боковые полы мантии
    pBone(x - c * 1.2, y - s * 1.2, waistZ, x - c * 2.6 + w.x * 1.6, y - s * 2.6 + w.y * 1.6, 3.2 + sub, 3.1, 4.1, 52, 44, 118, cx, cy, 11);
    pBone(x - s * 2.6, y + c * 2.6, waistZ, kLx - s * 1.1, kLy + c * 1.1, 4.0 + sub, 2.0, 2.3, 60, 50, 134, cx, cy, 12);
    pBone(x + s * 2.6, y - c * 2.6, waistZ, kRx + s * 1.1, kRy - c * 1.1, 4.0 + sub, 2.0, 2.3, 60, 50, 134, cx, cy, 12);
    // Золотая кайма по краю левой и правой пол мантии
    pBone(x + c * 1.8 - s * 1.6, y + s * 1.8 + c * 1.6, waistZ - 0.5, kLx + c * 0.6 - s * 1.2, kLy + s * 0.6 + c * 1.2, 4.2 + sub, 0.55, 0.55, 232, 186, 66, cx, cy, 13);
    pBone(x + c * 1.8 + s * 1.6, y + s * 1.8 - c * 1.6, waistZ - 0.5, kRx + c * 0.6 + s * 1.2, kRy + s * 0.6 - c * 1.2, 4.2 + sub, 0.55, 0.55, 232, 186, 66, cx, cy, 13);

    // Торс с реалистичными мужскими пропорциями (талия -> грудная клетка -> плечи)
    const shZ = waistZ + 9.6;
    pBone(x, y, waistZ, x + c * 0.5, y + s * 0.5, shZ, 3.0, 3.9, 64, 54, 144, cx, cy, 13);

    // Кожаный ремень с золотой пряжкой и свисающей рунической лентой
    pBone(x, y, waistZ - 0.2, x, y, waistZ + 1.4, 3.25, 3.2, 92, 60, 38, cx, cy, 11);
    pCell(x + c * 3.1, y + s * 3.1, waistZ + 0.6, 1.0, 0.9, 238, 192, 68, cx, cy, 14);
    pBone(
      x + c * 2.8 - s * 1.1, y + s * 2.8 + c * 1.1, waistZ,
      x + c * 3.6 - s * 1.1 + w.x * 1.5, y + s * 3.6 + c * 1.1 + w.y * 1.5, waistZ - 7.8,
      0.95, 0.85, 224, 178, 60, cx, cy, 12
    );

    // Накидка-пелерина на плечах и воротник
    pBone(x + c * 0.4, y + s * 0.4, shZ - 2.4, x + c * 0.6, y + s * 0.6, shZ + 0.3, 4.3, 3.0, 86, 50, 158, cx, cy, 13);
    pCell(x + c * 2.8, y + s * 2.8, shZ - 1.2, 0.95, 0.95, 248, 202, 74, cx, cy, 14);

    // Выраженная шея и голова с естественными пропорциями
    const neckZ = shZ + 0.3;
    const headZ = neckZ + 2.1;
    const hx = x + c * 0.8,
      hy = y + s * 0.8;
    pBone(x + c * 0.6, y + s * 0.6, neckZ, hx, hy, headZ, 1.5, 1.45, 236, 196, 168, cx, cy, 11);
    pBone(hx, hy, headZ, hx, hy, headZ + 4.8, 2.05, 1.95, 244, 204, 176, cx, cy, 13);

    // Глаза и густые седые брови
    pCell(hx + c * 1.85 - s * 0.78, hy + s * 1.85 + c * 0.78, headZ + 3.1, 0.55, 0.55, 255, 182, 62, cx, cy, 14);
    pCell(hx + c * 1.85 + s * 0.78, hy + s * 1.85 - c * 0.78, headZ + 3.1, 0.55, 0.55, 255, 182, 62, cx, cy, 14);
    pBone(hx + c * 1.95 - s * 1.3, hy + s * 1.95 + c * 1.3, headZ + 3.7, hx + c * 1.95 + s * 1.3, hy + s * 1.95 - c * 1.3, headZ + 3.7, 0.55, 0.55, 236, 240, 248, cx, cy, 13);

    // Седые усы и длинная многопрядная борода (колышется на ветру)
    pBone(hx + c * 2.05 - s * 1.4, hy + s * 2.05 + c * 1.4, headZ + 1.8, hx + c * 2.05 + s * 1.4, hy + s * 2.05 - c * 1.4, headZ + 1.8, 0.75, 0.75, 234, 238, 246, cx, cy, 13);
    const bwX = w.x * (2.2 + fl * 0.5),
      bwY = w.y * (2.2 + fl * 0.5);
    pBone(
      hx + c * 1.9, hy + s * 1.9, headZ + 1.7,
      hx + c * 2.9 + bwX * 0.5, hy + s * 2.9 + bwY * 0.5, waistZ + 2.5,
      1.95, 1.45, 230, 236, 244, cx, cy, 13
    );
    pBone(
      hx + c * 2.9 + bwX * 0.5, hy + s * 2.9 + bwY * 0.5, waistZ + 2.5,
      hx + c * 3.2 + bwX, hy + s * 3.2 + bwY, waistZ - 3.6,
      1.35, 0.45, 214, 222, 234, cx, cy, 12
    );

    // Седые волосы сзади
    pBone(hx - c * 1.6, hy - s * 1.6, headZ + 3.4, hx - c * 3.0 + w.x * 2.0, hy - s * 3.0 + w.y * 2.0, waistZ + 2.2, 2.0, 1.35, 220, 228, 238, cx, cy, 11);

    // Пропорциональная остроконечная шляпа волшебника
    const hatZ = headZ + 4.4;
    pBone(hx, hy, hatZ, hx, hy, hatZ + 0.8, 4.6, 4.4, 48, 38, 112, cx, cy, 12);
    pBone(hx, hy, hatZ + 0.6, hx, hy, hatZ + 1.3, 2.8, 2.7, 238, 192, 68, cx, cy, 13);
    pBone(hx, hy, hatZ + 1.1, hx - c * 1.1, hy - s * 1.1, hatZ + 6.2, 2.55, 1.25, 58, 46, 134, cx, cy, 13);
    pBone(hx - c * 1.1, hy - s * 1.1, hatZ + 6.2, hx - c * 3.4 + w.x * 1.5, hy - s * 3.4 + w.y * 1.5, hatZ + 9.4 + fl * 0.35, 1.15, 0.35, 68, 54, 152, cx, cy, 12);

    // Артикулированные руки (плечо -> локоть -> кисть) и анимация призыва огненной стены
    const cast = pl.castAnim || 0;
    const lift = Math.sin(cast * Math.PI) * 4.0;

    // Левая рука со сферой пламени
    const sLx = x + c * 0.5 - s * 4.0,
      sLy = y + s * 0.5 + c * 4.0;
    const eLx = sLx + c * 1.2 - s * 1.3,
      eLy = sLy + s * 1.2 + c * 1.3;
    const hndLx = eLx + c * (2.8 + lift * 0.45) - s * 0.4,
      hndLy = eLy + s * (2.8 + lift * 0.45) + c * 0.4;
    pBone(sLx, sLy, shZ - 0.6, eLx, eLy, shZ - 4.4 + lift * 0.4, 1.55, 1.75, 64, 54, 144, cx, cy, 12);
    pBone(eLx, eLy, shZ - 4.4 + lift * 0.4, hndLx, hndLy, shZ - 3.6 + lift, 1.75, 1.2, 76, 56, 158, cx, cy, 12);
    pCell(hndLx, hndLy, shZ - 3.6 + lift, 1.0, 1.0, 244, 204, 176, cx, cy, 13);

    const orbPulse = 1.2 + Math.sin(tm * 14) * 0.3 + lift * 0.22;
    pCell(hndLx + c * 0.7, hndLy + s * 0.7, shZ - 1.8 + lift, orbPulse, orbPulse, 255, 132, 36, cx, cy, 14);

    // Правая рука с древним посохом
    const sRx = x + c * 0.5 + s * 4.0,
      sRy = y + s * 0.5 - c * 4.0;
    const eRx = sRx + c * 1.0 + s * 1.3,
      eRy = sRy + s * 1.0 - c * 1.3;
    const hndRx = eRx + c * 2.5 + s * 0.3,
      hndRy = eRy + s * 2.5 - c * 0.3;
    pBone(sRx, sRy, shZ - 0.6, eRx, eRy, shZ - 4.4 + lift * 0.3, 1.55, 1.75, 64, 54, 144, cx, cy, 12);
    pBone(eRx, eRy, shZ - 4.4 + lift * 0.3, hndRx, hndRy, shZ - 3.8 + lift * 0.75, 1.75, 1.2, 76, 56, 158, cx, cy, 12);
    pCell(hndRx, hndRy, shZ - 3.8 + lift * 0.75, 1.0, 1.0, 244, 204, 176, cx, cy, 13);

    const stX = hndRx + c * 1.5,
      stY = hndRy + s * 1.5;
    const stTopZ = shZ + 9.2 + lift * 0.85;
    pBone(stX, stY, 0.8 + sub, stX, stY, stTopZ, 0.95, 0.8, 118, 76, 42, cx, cy, 11, !wat);
    pCell(stX, stY, stTopZ + 0.5, 1.45, 1.45, 238, 192, 68, cx, cy, 13);
    pCell(stX, stY, stTopZ + 2.0, 1.55 + Math.sin(tm * 12) * 0.25, 1.55, 255, 96, 28, cx, cy, 14);
  }
  return drawMage;
}
