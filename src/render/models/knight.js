export function createDrawKnight(rasterizer, pl) {
  const {
    pCell: rawCell,
    pBone: rawBone
  } = rasterizer;

  function drawKnight(cx, cy, w, tm, wat) {
    // Частое красное мигание всего персонажа при получении урона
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

    // Реалистичная анатомия шага и пропорции тела (7.5 голов в рост)
    const st = Math.sin(wp) * 6.0;
    const lL = Math.max(0, Math.cos(wp)) * 3.2;
    const lR = Math.max(0, -Math.cos(wp)) * 3.2;
    const bob = Math.abs(Math.sin(wp)) * 0.5;
    const fl = Math.sin(tm * 4.2) * 1.1;

    const hipZ = 17.0 + sub + bob;

    // Таз в кольчужно-латной юбке
    pBone(x - s * 2.3, y + c * 2.3, hipZ, x + s * 2.3, y - c * 2.3, hipZ, 2.15, 2.15, 96, 106, 124, cx, cy, 11);

    // Левая нога: набедренник -> наколенник -> поножа -> сабатон
    const hLx = x - s * 2.5,
      hLy = y + c * 2.5;
    const kLx = hLx + c * (st * 0.62 + 1.1),
      kLy = hLy + s * (st * 0.62 + 1.1);
    const fLx = hLx + c * st,
      fLy = hLy + s * st;
    pBone(hLx, hLy, hipZ, kLx, kLy, 9.6 + lL + sub, 2.0, 1.45, 118, 130, 152, cx, cy, 12, !wat);
    pCell(kLx + c * 0.6, kLy + s * 0.6, 9.6 + lL + sub, 1.35, 1.35, 205, 216, 238, cx, cy, 13);
    pBone(kLx, kLy, 9.6 + lL + sub, fLx, fLy, 1.9 + lL * 0.6 + sub, 1.45, 1.1, 102, 114, 136, cx, cy, 12);
    pBone(fLx, fLy, 1.3 + lL * 0.6 + sub, fLx + c * 3.3, fLy + s * 3.3, 0.9 + lL * 0.6 + sub, 1.25, 0.85, 82, 92, 112, cx, cy, 12);

    // Правая нога
    const hRx = x + s * 2.5,
      hRy = y - c * 2.5;
    const kRx = hRx - c * (st * 0.62) + c * 1.1,
      kRy = hRy - s * (st * 0.62) + s * 1.1;
    const fRx = hRx - c * st,
      fRy = hRy - s * st;
    pBone(hRx, hRy, hipZ, kRx, kRy, 9.6 + lR + sub, 2.0, 1.45, 118, 130, 152, cx, cy, 12, !wat);
    pCell(kRx + c * 0.6, kRy + s * 0.6, 9.6 + lR + sub, 1.35, 1.35, 205, 216, 238, cx, cy, 13);
    pBone(kRx, kRy, 9.6 + lR + sub, fRx, fRy, 1.9 + lR * 0.6 + sub, 1.45, 1.1, 102, 114, 136, cx, cy, 12);
    pBone(fRx, fRy, 1.3 + lR * 0.6 + sub, fRx + c * 3.3, fRy + s * 3.3, 0.9 + lR * 0.6 + sub, 1.25, 0.85, 82, 92, 112, cx, cy, 12);

    // Боковые набедренные щитки (тассеты) и кожаный пояс с золотой пряжкой
    pBone(x - s * 3.4, y + c * 3.4, hipZ + 0.6, x - s * 4.0 + c * 0.6, y + c * 4.0 + s * 0.6, hipZ - 3.6, 1.45, 1.75, 158, 172, 196, cx, cy, 12);
    pBone(x + s * 3.4, y - c * 3.4, hipZ + 0.6, x + s * 4.0 + c * 0.6, y - c * 4.0 + s * 0.6, hipZ - 3.6, 1.45, 1.75, 158, 172, 196, cx, cy, 12);
    pBone(x, y, hipZ - 0.2, x, y, hipZ + 1.4, 3.1, 3.1, 108, 68, 40, cx, cy, 10);
    pCell(x + c * 3.0, y + s * 3.0, hipZ + 0.6, 1.15, 1.0, 244, 206, 84, cx, cy, 14);

    // Развевающийся алый плащ с золотой каймой
    const shZ = hipZ + 9.8;
    for (let sd = -1; sd <= 1; sd += 0.33) {
      const bx = x - c * 7.2 - s * sd * 4.8 + w.x * (4.0 + fl);
      const by = y - s * 7.2 + c * sd * 4.8 + w.y * (4.0 + fl);
      pBone(x - c * 2.2 - s * sd * 3.0, y - s * 2.2 + c * sd * 3.0, shZ - 0.8, bx, by, 7.8 + sub, 1.15, 1.45, 204, 42, 50, cx, cy, 9);
      pCell(bx, by, 7.3 + sub, 0.95, 0.95, 238, 198, 82, cx, cy, 12);
    }

    // Реалистичная латная кираса: узкая талия -> широкая грудная клетка -> горжет
    pBone(x, y, hipZ + 1.2, x + c * 0.4, y + s * 0.4, shZ, 2.95, 4.1, 176, 190, 214, cx, cy, 13);
    // Рельефное ребро жёсткости и золотой герб на груди
    pBone(x + c * 2.4, y + s * 2.4, hipZ + 3.6, x + c * 2.9, y + s * 2.9, shZ - 1.6, 1.1, 1.5, 236, 198, 82, cx, cy, 14);
    // Золотой ворот-горжет
    pBone(x + c * 0.4, y + s * 0.4, shZ - 0.3, x + c * 0.5, y + s * 0.5, shZ + 0.6, 2.75, 2.15, 232, 194, 80, cx, cy, 13);

    // Пропорциональные наплечники с золотой окантовкой
    pCell(x + c * 0.3 - s * 4.5, y + s * 0.3 + c * 4.5, shZ - 0.3, 2.1, 1.8, 198, 210, 234, cx, cy, 13);
    pCell(x + c * 0.3 - s * 4.8, y + s * 0.3 + c * 4.8, shZ - 1.8, 1.75, 1.5, 232, 194, 80, cx, cy, 12);
    pCell(x + c * 0.3 + s * 4.5, y + s * 0.3 - c * 4.5, shZ - 0.3, 2.1, 1.8, 198, 210, 234, cx, cy, 13);
    pCell(x + c * 0.3 + s * 4.8, y + s * 0.3 - c * 4.8, shZ - 1.8, 1.75, 1.5, 232, 194, 80, cx, cy, 12);

    // Выраженная шея и пропорциональный рыцарский шлем с забралом и плюмажем
    const neckZ = shZ + 0.5;
    const headZ = neckZ + 2.2;
    const hx = x + c * 0.7,
      hy = y + s * 0.7;
    pBone(x + c * 0.5, y + s * 0.5, neckZ, hx, hy, headZ, 1.5, 1.4, 126, 136, 154, cx, cy, 10);
    pBone(hx, hy, headZ, hx, hy, headZ + 4.5, 2.2, 1.95, 214, 224, 242, cx, cy, 14);
    // Щель забрала
    pBone(hx + c * 2.0 - s * 1.2, hy + s * 2.0 + c * 1.2, headZ + 2.3, hx + c * 2.0 + s * 1.2, hy + s * 2.0 - c * 1.2, headZ + 2.3, 0.55, 0.55, 38, 44, 56, cx, cy, 8);
    // Алый плюмаж на гребне шлема
    pBone(hx - c * 0.5, hy - s * 0.5, headZ + 4.7, hx - c * 5.2 + w.x * 2.1, hy - s * 5.2 + w.y * 2.1, headZ + 5.7 + fl * 0.3, 1.35, 0.65, 240, 52, 60, cx, cy, 10);

    // Левая рука с налокотником, наручем и рыцарским щитом
    const sLx = x + c * 0.3 - s * 4.6,
      sLy = y + s * 0.3 + c * 4.6;
    const eLx = sLx - c * 0.4 - s * 1.4,
      eLy = sLy - s * 0.4 + c * 1.4;
    const hndLx = eLx + c * 3.1 - s * 0.6,
      hndLy = eLy + s * 3.1 + c * 0.6;
    pBone(sLx, sLy, shZ - 0.7, eLx, eLy, shZ - 4.5, 1.35, 1.15, 146, 160, 182, cx, cy, 11);
    pCell(eLx, eLy, shZ - 4.5, 1.2, 1.2, 196, 208, 230, cx, cy, 13);
    pBone(eLx, eLy, shZ - 4.5, hndLx, hndLy, shZ - 6.8, 1.15, 1.05, 166, 180, 202, cx, cy, 12);
    pCell(hndLx, hndLy, shZ - 6.9, 1.15, 1.15, 208, 218, 238, cx, cy, 13);

    const shX = hndLx + c * 1.4 - s * 0.7,
      shY = hndLy + s * 1.4 + c * 0.7;
    pBone(shX, shY, hipZ - 2.6, shX, shY, shZ - 1.8, 1.45, 3.5, 72, 136, 226, cx, cy, 12);
    pBone(shX + c * 1.15, shY + s * 1.15, hipZ - 0.8, shX + c * 1.15, shY + s * 1.15, shZ - 3.4, 0.6, 0.6, 244, 206, 86, cx, cy, 14);
    pBone(shX + c * 1.15 - s * 1.8, shY + s * 1.15 + c * 1.8, hipZ + 2.6, shX + c * 1.15 + s * 1.8, shY + s * 1.15 - c * 1.8, hipZ + 2.6, 0.6, 0.6, 244, 206, 86, cx, cy, 14);

    // Прогрессия уровня рыцаря: большая амплитуда замаха и удлинённый клинок
    const lvlBonus = Math.min(10, Math.max(0, (pl.lvl || 1) - 1));
    const swingAmp = 0.68 + lvlBonus * 0.065;
    const bladeLen = 28 + lvlBonus * 1.4;

    const swPhase = pl.sw * 5.2,
      swSin = Math.sin(swPhase),
      swVel = Math.cos(swPhase),
      swA = fc - 0.38 + swSin * swingAmp,
      sc = Math.cos(swA),
      ss = Math.sin(swA);

    // Правая рука с двуручным мечом
    const sRx = x + c * 0.3 + s * 4.6,
      sRy = y + s * 0.3 - c * 4.6;
    const eRx = sRx + sc * 2.1 + s * 1.1,
      eRy = sRy + ss * 2.1 - c * 1.1;
    const hndRx = eRx + sc * 3.1,
      hndRy = eRy + ss * 3.1;
    pBone(sRx, sRy, shZ - 0.7, eRx, eRy, shZ - 4.3, 1.35, 1.15, 146, 160, 182, cx, cy, 11);
    pCell(eRx, eRy, shZ - 4.3, 1.2, 1.2, 196, 208, 230, cx, cy, 13);
    pBone(eRx, eRy, shZ - 4.3, hndRx, hndRy, shZ - 6.4, 1.15, 1.05, 166, 180, 202, cx, cy, 12);
    pCell(hndRx, hndRy, shZ - 6.4, 1.15, 1.15, 208, 218, 238, cx, cy, 13);

    const hiltZ = shZ - 6.6;
    pCell(hndRx - sc * 2.2, hndRy - ss * 2.2, hiltZ - 0.3, 1.05, 1.05, 238, 198, 82, cx, cy, 13);
    pBone(hndRx - sc * 1.8, hndRy - ss * 1.8, hiltZ - 0.2, hndRx + sc * 2.2, hndRy + ss * 2.2, hiltZ + 0.4, 0.8, 0.8, 135, 82, 48, cx, cy, 10);
    const gX = hndRx + sc * 2.3,
      gY = hndRy + ss * 2.3;
    pBone(gX - ss * 3.6, gY + sc * 3.6, hiltZ + 0.4, gX + ss * 3.6, gY - sc * 3.6, hiltZ + 0.4, 0.8, 0.8, 242, 202, 84, cx, cy, 13);
    pBone(gX, gY, hiltZ + 0.5, hndRx + sc * bladeLen, hndRy + ss * bladeLen, hiltZ + 5.8, 1.45, 0.45, 246, 250, 255, cx, cy, 14);

    // Дуга удара мечом при активном взмахе вперёд
    if (swVel > 0.15) {
      const arcSteps = 7 + Math.floor(lvlBonus * 0.4);
      const trailSpan = (0.85 + lvlBonus * 0.08) * swVel;
      for (let i = 1; i <= arcSteps; i++) {
        const t = i / arcSteps;
        const fade = (1 - t) * swVel;
        const prevA = swA - t * trailSpan;
        const pc = Math.cos(prevA),
          ps = Math.sin(prevA);
        const rIn = 13 + t * 5,
          rOut = (bladeLen + 1.5) - t * 2.5;
        const zArc = hiltZ + 3.8 - t * 1.6;
        const lum = 0.35 + fade * 0.65;
        const ch = fade > 0.55 ? 13 : (fade > 0.3 ? 10 : 6);
        rawBone(
          hndRx + pc * rIn, hndRy + ps * rIn, zArc,
          hndRx + pc * rOut, hndRy + ps * rOut, zArc + 1.1,
          1.2 * fade + 0.3, 0.45 * fade + 0.2,
          Math.round(130 * lum), Math.round(215 * lum), Math.round(255 * lum),
          cx, cy, ch
        );
      }
    }
  }
  return drawKnight;
}
