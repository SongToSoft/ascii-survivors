export function createDrawKnight(rasterizer, pl) {
  const {
    pCell: rawCell,
    pBone: rawBone
  } = rasterizer;

  function drawKnight(cx, cy, w, tm, wat) {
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
      sw,
      fc,
      lvl
    } = pl;
    const c = Math.cos(fc),
      s = Math.sin(fc),
      sub = wat ? -2.8 : 0;

    // Уверенная тяжёлая поступь латного воина
    const st = Math.sin(wp) * 5.6;
    const lL = Math.max(0, Math.cos(wp)) * 2.9;
    const lR = Math.max(0, -Math.cos(wp)) * 2.9;
    const bob = Math.abs(Math.sin(wp)) * 0.45;

    // Палитра с референса: зелёная жабья кожа со светлым подбородком, оранжевые глаза, кованая сталь и бордовый шарф/пояс
    const frogR = 64, frogG = 136, frogB = 58;
    const frogHiR = 104, frogHiG = 178, frogHiB = 82;
    const jawR = 216, jawG = 222, jawB = 186;
    const eyeR = 236, eyeG = 112, eyeB = 34;
    const scfR = 136, scfG = 48, scfB = 38;
    const scfHiR = 168, scfHiG = 66, scfHiB = 52;
    const metDkR = 72, metDkG = 80, metDkB = 88;
    const metR = 126, metG = 138, metB = 148;
    const metHiR = 184, metHiG = 196, metHiB = 206;
    const brnzR = 156, brnzG = 128, brnzB = 72;
    const clthR = 158, clthG = 142, clthB = 108;

    const hipZ = 17.2 + sub + bob;

    // Бронированный таз
    pBone(x - s * 2.4, y + c * 2.4, hipZ, x + s * 2.4, y - c * 2.4, hipZ, 2.35, 2.35, metDkR, metDkG, metDkB, cx, cy, 12);

    // Ноги в тяжёлых поножах с бронзовыми наколенниками
    const hLx = x - s * 2.5,
      hLy = y + c * 2.5;
    const kLx = hLx + c * (st * 0.6 + 1.1),
      kLy = hLy + s * (st * 0.6 + 1.1),
      kLz = 9.6 + lL + sub;
    const fLx = hLx + c * st,
      fLy = hLy + s * st,
      fLz = 1.6 + lL * 0.55 + sub;
    pBone(hLx, hLy, hipZ, kLx, kLy, kLz, 2.35, 1.85, metDkR, metDkG, metDkB, cx, cy, 12);
    pCell(kLx + c * 0.6, kLy + s * 0.6, kLz, 1.55, 1.5, metHiR, metHiG, metHiB, cx, cy, 13);
    pCell(kLx + c * 1.4, kLy + s * 1.4, kLz, 0.75, 0.75, brnzR, brnzG, brnzB, cx, cy, 14);
    pBone(kLx, kLy, kLz, fLx, fLy, fLz, 1.85, 1.45, metR, metG, metB, cx, cy, 12);
    pBone(fLx, fLy, 1.1 + lL * 0.55 + sub, fLx + c * 3.2, fLy + s * 3.2, 0.85 + lL * 0.55 + sub, 1.35, 0.95, metDkR, metDkG, metDkB, cx, cy, 12);

    const hRx = x + s * 2.5,
      hRy = y - c * 2.5;
    const kRx = hRx - c * (st * 0.6) + c * 1.1,
      kRy = hRy - s * (st * 0.6) + s * 1.1,
      kRz = 9.6 + lR + sub;
    const fRx = hRx - c * st,
      fRy = hRy - s * st,
      fRz = 1.6 + lR * 0.55 + sub;
    pBone(hRx, hRy, hipZ, kRx, kRy, kRz, 2.35, 1.85, metDkR, metDkG, metDkB, cx, cy, 12);
    pCell(kRx + c * 0.6, kRy + s * 0.6, kRz, 1.55, 1.5, metHiR, metHiG, metHiB, cx, cy, 13);
    pCell(kRx + c * 1.4, kRy + s * 1.4, kRz, 0.75, 0.75, brnzR, brnzG, brnzB, cx, cy, 14);
    pBone(kRx, kRy, kRz, fRx, fRy, fRz, 1.85, 1.45, metR, metG, metB, cx, cy, 12);
    pBone(fRx, fRy, 1.1 + lR * 0.55 + sub, fRx + c * 3.2, fRy + s * 3.2, 0.85 + lR * 0.55 + sub, 1.35, 0.95, metDkR, metDkG, metDkB, cx, cy, 12);

    // Боковые стальные набедренные щитки (тассеты), бежевая рваная повязка и бордовый тканевый пояс
    pBone(x - s * 3.1, y + c * 3.1, hipZ + 0.5, x - s * 4.0 + c * 0.5, y + c * 4.0 + s * 0.5, hipZ - 5.2, 1.65, 2.05, metR, metG, metB, cx, cy, 13);
    pBone(x + s * 3.1, y - c * 3.1, hipZ + 0.5, x + s * 4.0 + c * 0.5, y - c * 4.0 + s * 0.5, hipZ - 5.2, 1.65, 2.05, metR, metG, metB, cx, cy, 13);
    // Бежевая набедренная повязка спереди
    pBone(x + c * 2.5, y + s * 2.5, hipZ + 0.3, x + c * 2.9, y + s * 2.9, hipZ - 5.4, 1.65, 1.45, clthR, clthG, clthB, cx, cy, 12);
    // Бордовый пояс с узлом спереди
    pBone(x, y, hipZ + 0.1, x + c * 0.15, y + s * 0.15, hipZ + 2.0, 2.95, 2.85, scfR, scfG, scfB, cx, cy, 13);
    pCell(x + c * 2.9, y + s * 2.9, hipZ + 1.0, 1.15, 1.05, scfHiR, scfHiG, scfHiB, cx, cy, 14);

    // Массивная кованая стальная кираса с центральным ребром жёсткости
    const shZ = hipZ + 9.8;
    pBone(x, y, hipZ + 1.6, x + c * 0.5, y + s * 0.5, shZ, 2.95, 4.15, metR, metG, metB, cx, cy, 13);
    // Выпуклая стальная грудная пластина с ярким бликом слева (как на референсе)
    pCell(x + c * 2.9 - s * 1.2, y + s * 2.9 + c * 1.2, shZ - 3.4, 2.25, 2.35, metHiR, metHiG, metHiB, cx, cy, 14);
    pCell(x + c * 2.9 + s * 1.2, y + s * 2.9 - c * 1.2, shZ - 3.4, 2.25, 2.35, metR, metG, metB, cx, cy, 13);
    pBone(x + c * 3.3, y + s * 3.3, hipZ + 2.4, x + c * 3.7, y + s * 3.7, shZ - 0.8, 0.55, 0.55, metHiR, metHiG, metHiB, cx, cy, 14);

    // Объёмный бордово-терракотовый шарф-воротник вокруг шеи (как на референсе)
    pBone(x + c * 0.4, y + s * 0.4, shZ - 0.5, x + c * 0.6, y + s * 0.6, shZ + 1.8, 3.25, 2.95, scfR, scfG, scfB, cx, cy, 13);
    pBone(x + c * 0.5, y + s * 0.5, shZ + 0.4, x + c * 0.7, y + s * 0.7, shZ + 1.2, 3.35, 3.15, scfHiR, scfHiG, scfHiB, cx, cy, 14);

    // Сегментированные остроконечные наплечники с рельефными пластинами (как на референсе)
    for (let side = -1; side <= 1; side += 2) {
      const rx = -s * side,
        ry = c * side;
      const p1x = x + c * 0.4 + rx * 3.5,
        p1y = y + s * 0.4 + ry * 3.5;
      const p2x = x + c * 0.4 + rx * 6.4,
        p2y = y + s * 0.4 + ry * 6.4;

      // Верхний гребень наплечника с острым внешним краем
      pBone(p1x, p1y, shZ + 0.8, p2x, p2y, shZ - 0.6, 2.45, 1.55, metHiR, metHiG, metHiB, cx, cy, 14);
      // Нижний сегмент-пластина наплечника
      pBone(p1x + rx * 0.6, p1y + ry * 0.6, shZ - 1.3, p2x + rx * 0.5, p2y + ry * 0.5, shZ - 2.4, 2.25, 1.95, metDkR, metDkG, metDkB, cx, cy, 13);
    }

    // Широкая зелёная голова жабьего рыцаря со светлым подбородком и выпуклыми оранжевыми глазами
    const headZ = shZ + 1.6;
    const hx = x + c * 0.85,
      hy = y + s * 0.85;

    // Нижняя светло-кремовая челюсть / подбородок жабы
    pBone(hx + c * 0.3 - s * 1.4, hy + s * 0.3 + c * 1.4, headZ + 0.9, hx + c * 0.3 + s * 1.4, hy + s * 0.3 - c * 1.4, headZ + 0.9, 1.85, 1.85, jawR, jawG, jawB, cx, cy, 13);
    pCell(hx + c * 1.5, hy + s * 1.5, headZ + 0.8, 1.75, 1.35, jawR, jawG, jawB, cx, cy, 13);

    // Верхняя широкая зелёная часть головы жабы
    pBone(hx - s * 1.2, hy + c * 1.2, headZ + 2.3, hx + s * 1.2, hy - c * 1.2, headZ + 2.3, 2.25, 2.25, frogR, frogG, frogB, cx, cy, 13);
    pCell(hx + c * 1.1, hy + s * 1.1, headZ + 2.2, 2.15, 1.65, frogHiR, frogHiG, frogHiB, cx, cy, 13);
    // Ноздри на морде жабы
    pCell(hx + c * 2.5 - s * 0.55, hy + s * 2.5 + c * 0.55, headZ + 2.3, 0.35, 0.35, 24, 52, 24, cx, cy, 14);
    pCell(hx + c * 2.5 + s * 0.55, hy + s * 2.5 - c * 0.55, headZ + 2.3, 0.35, 0.35, 24, 52, 24, cx, cy, 14);

    // Крупные выпуклые оранжево-янтарные глаза наверху головы с тёмными зрачками (как на референсе)
    for (let side = -1; side <= 1; side += 2) {
      const rx = -s * side,
        ry = c * side;
      const ex = hx + c * 0.6 + rx * 1.45;
      const ey = hy + s * 0.6 + ry * 1.45;
      const ez = headZ + 3.9;
      // Надбровный бугорок
      pCell(ex - c * 0.2, ey - s * 0.2, ez + 0.2, 1.15, 1.15, frogR, frogG, frogB, cx, cy, 13);
      // Оранжевая радужка глаза
      pCell(ex + c * 0.45, ey + s * 0.45, ez, 0.95, 0.95, eyeR, eyeG, eyeB, cx, cy, 14);
      // Тёмный зрачок
      pCell(ex + c * 0.85, ey + s * 0.85, ez + 0.05, 0.45, 0.45, 22, 18, 20, cx, cy, 14);
    }

    // Руки в шипастых стальных наручах и тёмных перчатках
    const lvlBonus = Math.min(10, Math.max(0, (lvl || 1) - 1));
    const swingAmp = 0.68 + lvlBonus * 0.065;
    const swAng = fc - 0.38 + Math.sin(sw * 5.2) * swingAmp;
    const sc = Math.cos(swAng),
      ss = Math.sin(swAng);

    // Левая рука с шипастым латным наручем (как на референсе)
    const sLx = x + c * 0.4 - s * 4.2,
      sLy = y + s * 0.4 + c * 4.2;
    const eLx = sLx - c * 0.4 - s * 1.6,
      eLy = sLy - s * 0.4 + c * 1.6;
    const hndLx = eLx + c * 2.2 - s * 0.4,
      hndLy = eLy + s * 2.2 + c * 0.4;
    pBone(sLx, sLy, shZ - 1.0, eLx, eLy, shZ - 4.8, 1.55, 1.35, metDkR, metDkG, metDkB, cx, cy, 12);
    pBone(eLx, eLy, shZ - 4.8, hndLx, hndLy, shZ - 7.4, 1.5, 1.25, metR, metG, metB, cx, cy, 13);
    // Шипы на наруче
    pBone(eLx - s * 0.8, eLy + c * 0.8, shZ - 5.2, eLx - s * 2.4 - c * 0.5, eLy + c * 2.4 - s * 0.5, shZ - 4.4, 0.65, 0.2, metHiR, metHiG, metHiB, cx, cy, 14);
    pCell(hndLx, hndLy, shZ - 7.7, 1.15, 1.15, 46, 38, 36, cx, cy, 13);

    // Правая рука, держащая длинный двуручный меч
    const sRx = x + c * 0.4 + s * 4.2,
      sRy = y + s * 0.4 - c * 4.2;
    const eRx = sRx + sc * 1.4 + s * 1.5,
      eRy = sRy + ss * 1.4 - c * 1.5;
    const hndRx = eRx + sc * 2.8,
      hndRy = eRy + ss * 2.8;
    const hndRz = shZ - 5.8 + Math.sin(sw * 5.2) * 1.4;
    pBone(sRx, sRy, shZ - 1.0, eRx, eRy, shZ - 4.4, 1.55, 1.35, metDkR, metDkG, metDkB, cx, cy, 12);
    pBone(eRx, eRy, shZ - 4.4, hndRx, hndRy, hndRz, 1.5, 1.25, metR, metG, metB, cx, cy, 13);
    pBone(eRx + s * 0.8, eRy - c * 0.8, shZ - 4.8, eRx + s * 2.4 - c * 0.5, eRy - c * 2.4 - s * 0.5, shZ - 4.0, 0.65, 0.2, metHiR, metHiG, metHiB, cx, cy, 14);
    pCell(hndRx, hndRy, hndRz, 1.15, 1.15, 46, 38, 36, cx, cy, 13);

    // Двуручный меч с бронзовой гардой и полированным стальным клинком
    const bladeLen = 28 + lvlBonus * 1.8;
    const hiltBackX = hndRx - sc * 3.8,
      hiltBackY = hndRy - ss * 3.8,
      hiltBackZ = hndRz - 0.8;
    const guardX = hndRx + sc * 2.2,
      guardY = hndRy + ss * 2.2,
      guardZ = hndRz + 0.5;
const tipX = guardX + sc * bladeLen,
tipY = guardY + ss * bladeLen,
tipZ = guardZ + 3.2;
// Рукоять и бронзовое навершие
pBone(hiltBackX, hiltBackY, hiltBackZ, guardX, guardY, guardZ, 0.75, 0.75, 62, 42, 34, cx, cy, 12);
pCell(hiltBackX, hiltBackY, hiltBackZ, 1.05, 1.05, brnzR, brnzG, brnzB, cx, cy, 14);
// Широкая бронзовая гарда
pBone(
guardX - ss * 4.2, guardY + sc * 4.2, guardZ - 0.3,
guardX + ss * 4.2, guardY - sc * 4.2, guardZ + 0.3,
0.85, 0.85, brnzR, brnzG, brnzB, cx, cy, 14
);
// Стальной клинок с ярким ребром
pBone(guardX, guardY, guardZ, tipX, tipY, tipZ, 1.35, 0.35, metHiR, metHiG, metHiB, cx, cy, 14);
pBone(guardX, guardY, guardZ - 0.2, tipX, tipY, tipZ - 0.2, 1.55, 0.45, metR, metG, metB, cx, cy, 13);
}
return drawKnight;
}