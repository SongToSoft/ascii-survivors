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
    } = pl, c = Math.cos(fc), s = Math.sin(fc), sub = wat ? -2.8 : 0;
    const st = Math.sin(wp) * 4.2,
      fl = Math.sin(tm * 3.8) * 1.1;

    // Сапоги, выглядывающие из-под длинной мантии при шаге
    pBone(x - s * 2.2 + c * st, y + c * 2.2 + s * st, 1.5 + sub, x - s * 2.2 + c * (st + 2.8), y + c * 2.2 + s * (st + 2.8), 1.1 + sub, 1.4, 1.0, 74, 48, 34, cx, cy, 11, !wat);
    pBone(x + s * 2.2 - c * st, y - c * 2.2 - s * st, 1.5 + sub, x + s * 2.2 + c * (-st + 2.8), y - c * 2.2 + s * (-st + 2.8), 1.1 + sub, 1.4, 1.0, 74, 48, 34, cx, cy, 11, !wat);

    // Длинная расширенная книзу мантия архимага (сине-фиолетовая с золотой каймой)
    pBone(x, y, 2.2 + sub, x, y, 16.5 + sub, 5.4, 3.6, 54, 44, 128, cx, cy, 12, !wat);
    // Золотой узор по подолу мантии
    pBone(x - c * 0.4, y - s * 0.4, 2.4 + sub, x + c * 0.4, y + s * 0.4, 3.4 + sub, 5.5, 5.3, 238, 192, 68, cx, cy, 13);
    // Верхняя часть робы (торс и плечи)
    pBone(x, y, 16.5 + sub, x, y, 26.8 + sub, 3.5, 4.3, 66, 54, 152, cx, cy, 13);

    // Золотой кушак / пояс со свисающей лентой с рунами
    pBone(x, y, 16.0 + sub, x, y, 17.6 + sub, 3.7, 3.7, 232, 184, 62, cx, cy, 13);
    pBone(
      x + c * 3.4, y + s * 3.4, 16.2 + sub,
      x + c * 4.2 + w.x * 1.6, y + s * 4.2 + w.y * 1.6, 7.5 + sub,
      1.2, 1.0, 238, 192, 68, cx, cy, 12
    );

    // Накидка / мантилья на плечах
    pBone(x, y, 24.5 + sub, x, y, 27.2 + sub, 4.9, 3.4, 92, 52, 168, cx, cy, 13);
    pCell(x + c * 3.1, y + s * 3.1, 25.6 + sub, 1.1, 1.1, 255, 208, 76, cx, cy, 14);

    // Голова, густые брови и длинная седая борода мага, колышущаяся на ветру!
    pBone(x, y, 27.2 + sub, x, y, 32.6 + sub, 2.3, 2.1, 246, 206, 178, cx, cy, 13);
    // Глаза с магическим отблеском
    pCell(x + c * 2.0 - s * 0.85, y + s * 2.0 + c * 0.85, 30.8 + sub, 0.65, 0.65, 255, 178, 56, cx, cy, 14);
    pCell(x + c * 2.0 + s * 0.85, y + s * 2.0 - c * 0.85, 30.8 + sub, 0.65, 0.65, 255, 178, 56, cx, cy, 14);
    // Седые брови и усы
    pBone(x + c * 2.1 - s * 1.4, y + s * 2.1 + c * 1.4, 31.5 + sub, x + c * 2.1 + s * 1.4, y + s * 2.1 - c * 1.4, 31.5 + sub, 0.65, 0.65, 238, 242, 248, cx, cy, 13);
    pBone(x + c * 2.3 - s * 1.6, y + s * 2.3 + c * 1.6, 29.4 + sub, x + c * 2.3 + s * 1.6, y + s * 2.3 - c * 1.6, 29.4 + sub, 0.85, 0.85, 235, 240, 246, cx, cy, 13);

    // Длинная пышная седая борода до пояса
    const beardWindX = w.x * (2.6 + fl * 0.6);
    const beardWindY = w.y * (2.6 + fl * 0.6);
    pBone(
      x + c * 2.1, y + s * 2.1, 29.5 + sub,
      x + c * 3.4 + beardWindX * 0.5, y + s * 3.4 + beardWindY * 0.5, 21.5 + sub,
      2.2, 1.7, 232, 238, 246, cx, cy, 13
    );
    pBone(
      x + c * 3.4 + beardWindX * 0.5, y + s * 3.4 + beardWindY * 0.5, 21.5 + sub,
      x + c * 3.8 + beardWindX, y + s * 3.8 + beardWindY, 14.2 + sub,
      1.6, 0.6, 218, 226, 238, cx, cy, 12
    );

    // Длинные седые волосы сзади
    pBone(x - c * 1.8, y - s * 1.8, 31.5 + sub, x - c * 3.4 + w.x * 2.2, y - s * 3.4 + w.y * 2.2, 21.0 + sub, 2.2, 1.5, 224, 232, 242, cx, cy, 11);

    // Остроконечная шляпа волшебника с широкими полями и изогнутым кончиком
    pBone(x, y, 32.3 + sub, x, y, 33.3 + sub, 5.6, 5.4, 48, 38, 112, cx, cy, 12);
    pBone(x, y, 33.0 + sub, x, y, 33.7 + sub, 3.4, 3.3, 238, 192, 68, cx, cy, 13); // золотая лента на шляпе
    pBone(x, y, 33.5 + sub, x - c * 1.4, y - s * 1.4, 39.5 + sub, 3.1, 1.5, 58, 46, 134, cx, cy, 13);
    pBone(x - c * 1.4, y - s * 1.4, 39.5 + sub, x - c * 4.2 + w.x * 1.8, y - s * 4.2 + w.y * 1.8, 43.2 + sub + fl * 0.4, 1.4, 0.4, 68, 54, 152, cx, cy, 12);

    // Анимация поднятия рук/посоха при сотворении огненной стены
    const cast = pl.castAnim || 0;
    const lift = Math.sin(cast * Math.PI) * 4.2;

    // Левая рука с огненной сферой заклинания
    const sLx = x - s * 4.2,
      sLy = y + c * 4.2,
      hndLx = sLx + c * (3.6 + lift * 0.5) - s * 1.2,
      hndLy = sLy + s * (3.6 + lift * 0.5) + c * 1.2;
    pBone(sLx, sLy, 25.2 + sub, hndLx, hndLy, 21.8 + lift + sub, 1.8, 1.3, 66, 54, 152, cx, cy, 12);
    pCell(hndLx, hndLy, 21.8 + lift + sub, 1.1, 1.1, 246, 206, 178, cx, cy, 13);
    // Огонёк в левой ладони
    const orbPulse = 1.3 + Math.sin(tm * 14) * 0.35 + lift * 0.25;
    pCell(hndLx + c * 0.8, hndLy + s * 0.8, 23.6 + lift + sub, orbPulse, orbPulse, 255, 132, 36, cx, cy, 14);

    // Правая рука и древний посох с пылающим рубином на навершии
    const sRx = x + s * 4.2,
      sRy = y - c * 4.2,
      hndRx = sRx + c * 3.2 + s * 1.2,
      hndRy = sRy + s * 3.2 - c * 1.2;
    pBone(sRx, sRy, 25.2 + sub, hndRx, hndRy, 21.5 + lift * 0.8 + sub, 1.8, 1.3, 66, 54, 152, cx, cy, 12);
    pCell(hndRx, hndRy, 21.5 + lift * 0.8 + sub, 1.1, 1.1, 246, 206, 178, cx, cy, 13);

    const stX = hndRx + c * 1.8,
      stY = hndRy + s * 1.8,
      stTopZ = 36.5 + lift * 0.9 + sub;
    pBone(stX, stY, 1.0 + sub, stX, stY, stTopZ, 1.0, 0.85, 118, 76, 42, cx, cy, 11, !wat);
    // Золотая оправа и пылающий кристалл навершия
    pCell(stX, stY, stTopZ + 0.5, 1.6, 1.6, 238, 192, 68, cx, cy, 13);
    pCell(stX, stY, stTopZ + 2.2, 1.7 + Math.sin(tm * 12) * 0.3, 1.7, 255, 96, 28, cx, cy, 14);
  }
  return drawMage;
}
