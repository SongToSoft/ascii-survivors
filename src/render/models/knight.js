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
    const st = Math.sin(wp) * 5.8;
    const lL = Math.max(0, Math.cos(wp)) * 3.1;
    const lR = Math.max(0, -Math.cos(wp)) * 3.1;
    const bob = Math.abs(Math.sin(wp)) * 0.45;
    const fl = Math.sin(tm * 4.0) * 0.8;

    // Палитра с референса: жемчужно-белая сталь, тёплое золото, тёмно-коричневая кожа и тёмный поддоспешник
    const whtR = 232, whtG = 236, whtB = 244;
    const slvR = 196, slvG = 204, slvB = 218;
    const shdR = 158, shdG = 166, shdB = 182;
    const gldR = 228, gldG = 188, gldB = 82;
    const lthR = 104, lthG = 62, lthB = 42;
    const drkR = 34, drkG = 38, drkB = 46;

    const hipZ = 17.0 + sub + bob;

    // Таз в светлых латах
    pBone(x - s * 2.2, y + c * 2.2, hipZ, x + s * 2.2, y - c * 2.2, hipZ, 2.05, 2.05, slvR, slvG, slvB, cx, cy, 12);

    // Левая нога: белые поножи -> наколенник с золотой кромкой -> сабатон
    const hLx = x - s * 2.3,
      hLy = y + c * 2.3;
    const kLx = hLx + c * (st * 0.6 + 1.0),
      kLy = hLy + s * (st * 0.6 + 1.0);
    const fLx = hLx + c * st,
      fLy = hLy + s * st;
    pBone(hLx, hLy, hipZ, kLx, kLy, 9.6 + lL + sub, 1.9, 1.4, slvR, slvG, slvB, cx, cy, 12);
    pCell(kLx + c * 0.55, kLy + s * 0.55, 9.6 + lL + sub, 1.3, 1.3, whtR, whtG, whtB, cx, cy, 13);
    pBone(kLx, kLy, 9.6 + lL + sub, fLx, fLy, 1.9 + lL * 0.6 + sub, 1.4, 1.05, slvR, slvG, slvB, cx, cy, 12);
    pBone(fLx, fLy, 1.3 + lL * 0.6 + sub, fLx + c * 3.2, fLy + s * 3.2, 0.9 + lL * 0.6 + sub, 1.2, 0.85, shdR, shdG, shdB, cx, cy, 12);

    // Правая нога
    const hRx = x + s * 2.3,
      hRy = y - c * 2.3;
    const kRx = hRx - c * (st * 0.6) + c * 1.0,
      kRy = hRy - s * (st * 0.6) + s * 1.0;
    const fRx = hRx - c * st,
      fRy = hRy - s * st;
    pBone(hRx, hRy, hipZ, kRx, kRy, 9.6 + lR + sub, 1.9, 1.4, slvR, slvG, slvB, cx, cy, 12);
    pCell(kRx + c * 0.55, kRy + s * 0.55, 9.6 + lR + sub, 1.3, 1.3, whtR, whtG, whtB, cx, cy, 13);
    pBone(kRx, kRy, 9.6 + lR + sub, fRx, fRy, 1.9 + lR * 0.6 + sub, 1.4, 1.05, slvR, slvG, slvB, cx, cy, 12);
    pBone(fRx, fRy, 1.3 + lR * 0.6 + sub, fRx + c * 3.2, fRy + s * 3.2, 0.9 + lR * 0.6 + sub, 1.2, 0.85, shdR, shdG, shdB, cx, cy, 12);

    // Длинная белая сюрко-юбка с золотыми вертикальными кантами и разрезом спереди (как на референсе)
    // Задняя и боковые полы белой ткани
    pBone(x - c * 1.1, y - s * 1.1, hipZ + 0.2, x - c * 2.2 + w.x * 1.1, y - s * 2.2 + w.y * 1.1, 3.8 + sub, 2.9, 3.6, whtR, whtG, whtB, cx, cy, 12);
    pBone(x - s * 2.5, y + c * 2.5, hipZ + 0.2, kLx - s * 1.0, kLy + c * 1.0, 4.4 + sub, 1.9, 2.2, slvR, slvG, slvB, cx, cy, 12);
    pBone(x + s * 2.5, y - c * 2.5, hipZ + 0.2, kRx + s * 1.0, kRy - c * 1.0, 4.4 + sub, 1.9, 2.2, slvR, slvG, slvB, cx, cy, 12);
    // Золотые вертикальные полосы по краям переднего разреза юбки
    pBone(x + c * 1.8 - s * 1.45, y + s * 1.8 + c * 1.45, hipZ - 0.4, kLx + c * 0.7 - s * 1.1, kLy + s * 0.7 + c * 1.1, 4.6 + sub, 0.55, 0.55, gldR, gldG, gldB, cx, cy, 13);
    pBone(x + c * 1.8 + s * 1.45, y + s * 1.8 - c * 1.45, hipZ - 0.4, kRx + c * 0.7 + s * 1.1, kRy + s * 0.7 - c * 1.1, 4.6 + sub, 0.55, 0.55, gldR, gldG, gldB, cx, cy, 13);

    // Заострённый белый набрюшник с золотой каймой и двойной коричневый ремень с золотыми бляхами
    pBone(x + c * 2.2, y + s * 2.2, hipZ + 0.6, x + c * 2.7, y + s * 2.7, hipZ - 3.6, 1.75, 0.6, whtR, whtG, whtB, cx, cy, 13);
    pBone(x + c * 2.25, y + s * 2.25, hipZ + 0.6, x + c * 2.75, y + s * 2.75, hipZ - 3.7, 1.85, 0.65, gldR, gldG, gldB, cx, cy, 12);

    // Верхний коричневый ремень на талии с золотыми накладками
    pBone(x, y, hipZ + 0.2, x, y, hipZ + 1.5, 2.95, 2.95, lthR, lthG, lthB, cx, cy, 11);
    pCell(x + c * 2.85, y + s * 2.85, hipZ + 0.85, 1.0, 0.85, gldR, gldG, gldB, cx, cy, 14);
    // Нижний портупейный ремень наискось с золотой пряжкой
    pBone(x + s * 2.7, y - c * 2.7, hipZ - 0.2, x - s * 2.7 + c * 0.5, y + c * 2.7 + s * 0.5, hipZ - 1.9, 2.9, 2.85, lthR, lthG, lthB, cx, cy, 11);
    pCell(x + c * 2.8 + s * 0.7, y + s * 2.8 - c * 0.7, hipZ - 0.85, 0.9, 0.8, gldR, gldG, gldB, cx, cy, 14);

    // Белоснежная рельефная кираса с золотым медальоном совы в центре и золотым воротником
    const shZ = hipZ + 9.8;
    pBone(x, y, hipZ + 1.4, x + c * 0.4, y + s * 0.4, shZ, 2.85, 3.95, whtR, whtG, whtB, cx, cy, 13);
    // Центральный круглый медальон совы в золотом кольце на груди
    const medZ = hipZ + 5.6;
    pCell(x + c * 2.8, y + s * 2.8, medZ, 1.65, 1.65, gldR, gldG, gldB, cx, cy, 13);
    pCell(x + c * 2.95, y + s * 2.95, medZ, 1.25, 1.25, whtR, whtG, whtB, cx, cy, 14);
    // Золотые чеканные дуги на груди и высокий ребристый горжет с золотым кантом
    pBone(x + c * 2.1 - s * 2.4, y + s * 2.1 + c * 2.4, shZ - 1.4, x + c * 2.4 + s * 2.4, y + s * 2.4 - c * 2.4, shZ - 1.4, 0.6, 0.6, gldR, gldG, gldB, cx, cy, 13);
    pBone(x + c * 0.4, y + s * 0.4, shZ - 0.4, x + c * 0.5, y + s * 0.5, shZ + 0.7, 2.65, 2.1, whtR, whtG, whtB, cx, cy, 13);
    pBone(x + c * 0.45, y + s * 0.45, shZ + 0.5, x + c * 0.5, y + s * 0.5, shZ + 0.8, 2.15, 2.05, gldR, gldG, gldB, cx, cy, 14);

    // Скульптурные белые наплечники с совиными крыльями, золотой каймой и ниспадающими белыми драпировками
    for (let side = -1; side <= 1; side += 2) {
      const px = -s * side,
        py = c * side;
      const pBaseX = x + c * 0.3 + px * 4.3,
        pBaseY = y + s * 0.3 + py * 4.3;

      // Верхний рельефный купол наплечника (крыло совы)
      pCell(pBaseX, pBaseY, shZ - 0.1, 2.15, 1.85, whtR, whtG, whtB, cx, cy, 13);
      // Золотой рельефный контур крыла на наплечнике
      pCell(pBaseX + c * 0.5 + px * 0.4, pBaseY + s * 0.5 + py * 0.4, shZ - 0.4, 1.55, 1.35, gldR, gldG, gldB, cx, cy, 13);
      // Нижние перья наплечника
      pCell(pBaseX + px * 0.5, pBaseY + py * 0.5, shZ - 1.5, 1.85, 1.6, slvR, slvG, slvB, cx, cy, 12);
      // Короткая белая тканевая драпировка с золотой каймой, свисающая из-под наплечника
      pBone(
        pBaseX + px * 0.4, pBaseY + py * 0.4, shZ - 1.8,
        pBaseX + px * 0.9 - c * 0.6 + w.x * 0.7, pBaseY + py * 0.9 - s * 0.6 + w.y * 0.7, shZ - 4.8 + fl * 0.2,
        1.55, 1.75, whtR, whtG, whtB, cx, cy, 12
      );
      pCell(
        pBaseX + px * 0.9 - c * 0.6 + w.x * 0.7, pBaseY + py * 0.9 - s * 0.6 + w.y * 0.7, shZ - 4.9 + fl * 0.2,
        1.45, 0.55, gldR, gldG, gldB, cx, cy, 13
      );
    }

    // Тёмный подшлемник на шее и белый шлем с совиным забралом (клюв, прорези глаз, перья на щеках, без плюмажа)
    const neckZ = shZ + 0.6;
    const headZ = neckZ + 2.0;
    const hx = x + c * 0.7,
      hy = y + s * 0.7;
    pBone(x + c * 0.5, y + s * 0.5, neckZ, hx, hy, headZ, 1.45, 1.35, drkR, drkG, drkB, cx, cy, 10);

    // Купол белого бацинета с центральным гребнем и затылочным отворотом
    pBone(hx, hy, headZ + 0.4, hx, hy, headZ + 4.8, 2.25, 1.9, whtR, whtG, whtB, cx, cy, 14);
    pBone(hx - c * 0.6, hy - s * 0.6, headZ + 0.2, hx - c * 1.4, hy - s * 1.4, headZ + 2.4, 2.35, 2.15, slvR, slvG, slvB, cx, cy, 13);

    // Совиное забрало: заострённый «клюв»-переносица спереди и тёмные миндалевидные прорези глаз
    pBone(hx + c * 2.1, hy + s * 2.1, headZ + 3.4, hx + c * 2.55, hy + s * 2.55, headZ + 0.5, 0.95, 0.45, whtR, whtG, whtB, cx, cy, 14);
    pBone(hx + c * 2.0 - s * 1.25, hy + s * 2.0 + c * 1.25, headZ + 2.7, hx + c * 2.25 - s * 0.45, hy + s * 2.25 + c * 0.45, headZ + 2.3, 0.55, 0.5, drkR, drkG, drkB, cx, cy, 9);
    pBone(hx + c * 2.0 + s * 1.25, hy + s * 2.0 - c * 1.25, headZ + 2.7, hx + c * 2.25 + s * 0.45, hy + s * 2.25 - c * 0.45, headZ + 2.3, 0.55, 0.5, drkR, drkG, drkB, cx, cy, 9);
    // Рельефные перья-щёки забрала с обеих сторон
    pCell(hx + c * 1.4 - s * 1.55, hy + s * 1.4 + c * 1.55, headZ + 1.3, 1.15, 1.05, slvR, slvG, slvB, cx, cy, 13);
    pCell(hx + c * 1.4 + s * 1.55, hy + s * 1.4 - c * 1.55, headZ + 1.3, 1.15, 1.05, slvR, slvG, slvB, cx, cy, 13);

    // Левая рука: сегментированные бело-золотые латы, тёмный сгиб локтя и коричневые ножны с золотым устьем
    const sLx = x + c * 0.3 - s * 4.5,
      sLy = y + s * 0.3 + c * 4.5;
    const eLx = sLx - c * 0.5 - s * 1.5,
      eLy = sLy - s * 0.5 + c * 1.5;
    const hndLx = eLx + c * 2.8 - s * 0.5,
      hndLy = eLy + s * 2.8 + c * 0.5;
    pBone(sLx, sLy, shZ - 1.2, eLx, eLy, shZ - 4.6, 1.35, 1.15, whtR, whtG, whtB, cx, cy, 12);
    // Золотые полосы сегментов плеча и тёмный локоть
    pCell((sLx + eLx) * 0.5, (sLy + eLy) * 0.5, shZ - 2.9, 1.35, 1.35, gldR, gldG, gldB, cx, cy, 13);
    pCell(eLx, eLy, shZ - 4.6, 1.15, 1.15, drkR, drkG, drkB, cx, cy, 11);
    pBone(eLx, eLy, shZ - 4.6, hndLx, hndLy, shZ - 6.8, 1.15, 1.0, whtR, whtG, whtB, cx, cy, 13);
    pCell(hndLx, hndLy, shZ - 6.9, 1.1, 1.1, slvR, slvG, slvB, cx, cy, 13);

    // Коричневые ножны с золотым устьем у левого бедра (вместо синего щита)
    const scbTopX = hndLx + c * 0.8 - s * 0.4,
      scbTopY = hndLy + s * 0.8 + c * 0.4,
      scbTopZ = hipZ + 0.6;
    const scbEndX = x - c * 6.8 - s * 5.2,
      scbEndY = y - s * 6.8 + c * 5.2,
      scbEndZ = hipZ - 7.8;
pBone(scbTopX, scbTopY, scbTopZ, scbEndX, scbEndY, scbEndZ, 0.95, 0.55, lthR, lthG, lthB, cx, cy, 12);
// Золотое устье и наконечник ножен
pBone(scbTopX, scbTopY, scbTopZ, scbTopX - c * 1.4 - s * 0.8, scbTopY - s * 1.4 + c * 0.8, scbTopZ - 1.5, 1.15, 1.05, gldR, gldG, gldB, cx, cy, 14);
pCell(scbEndX, scbEndY, scbEndZ, 0.65, 0.65, gldR, gldG, gldB, cx, cy, 13);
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
// Правая рука в бело-золотых латах с длинным прямым мечом и золотой гардой
const sRx = x + c * 0.3 + s * 4.5,
sRy = y + s * 0.3 - c * 4.5;
const eRx = sRx + sc * 2.1 + s * 1.1,
eRy = sRy + ss * 2.1 - c * 1.1;
const hndRx = eRx + sc * 3.1,
hndRy = eRy + ss * 3.1;
pBone(sRx, sRy, shZ - 1.2, eRx, eRy, shZ - 4.4, 1.35, 1.15, whtR, whtG, whtB, cx, cy, 12);
pCell((sRx + eRx) * 0.5, (sRy + eRy) * 0.5, shZ - 2.8, 1.35, 1.35, gldR, gldG, gldB, cx, cy, 13);
pCell(eRx, eRy, shZ - 4.4, 1.15, 1.15, drkR, drkG, drkB, cx, cy, 11);
pBone(eRx, eRy, shZ - 4.4, hndRx, hndRy, shZ - 6.4, 1.15, 1.0, whtR, whtG, whtB, cx, cy, 13);
pCell(hndRx, hndRy, shZ - 6.4, 1.1, 1.1, slvR, slvG, slvB, cx, cy, 13);
const hiltZ = shZ - 6.6;
pCell(hndRx - sc * 2.2, hndRy - ss * 2.2, hiltZ - 0.3, 1.05, 1.05, gldR, gldG, gldB, cx, cy, 13);
pBone(hndRx - sc * 1.8, hndRy - ss * 1.8, hiltZ - 0.2, hndRx + sc * 2.2, hndRy + ss * 2.2, hiltZ + 0.4, 0.8, 0.8, lthR, lthG, lthB, cx, cy, 10);
const gX = hndRx + sc * 2.3,
gY = hndRy + ss * 2.3;
pBone(gX - ss * 3.8, gY + sc * 3.8, hiltZ + 0.4, gX + ss * 3.8, gY - sc * 3.8, hiltZ + 0.4, 0.85, 0.85, gldR, gldG, gldB, cx, cy, 13);
pBone(gX, gY, hiltZ + 0.5, hndRx + sc * bladeLen, hndRy + ss * bladeLen, hiltZ + 5.8, 1.45, 0.45, 244, 248, 255, cx, cy, 14);
// Дуга удара мечом (светло-золотистое сияние клинка)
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
Math.round(248 * lum), Math.round(224 * lum), Math.round(146 * lum),
cx, cy, ch
);
}
}
}
return drawKnight;
}