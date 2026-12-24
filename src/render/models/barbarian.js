export function createDrawBarbarian(rasterizer, pl) {
  const {
    pCell: rawCell,
    pBone: rawBone
  } = rasterizer;

  function drawBarbarian(cx, cy, w, tm, wat) {
    const flash = pl.inv > 0 && Math.floor(pl.inv * 24) % 2 === 1;
    const rage = (pl.rageActiveT || 0) > 0;
    const ragePulse = rage ? 0.5 + 0.5 * Math.sin(tm * 18) : 0;
    const tintR = r => (flash ? Math.min(255, r * 0.45 + 195) : (rage ? Math.min(255, r * 0.72 + 105 + ragePulse * 35) : r));
    const tintG = g => (flash ? g * 0.25 : (rage ? g * 0.42 : g));
    const tintB = b => (flash ? b * 0.25 : (rage ? b * 0.35 : b));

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
      sub = wat ? -3.0 : 0;

    // Высокий статный рост (длинные ноги, ~7.5 голов)
    const st = Math.sin(wp) * 6.8;
    const lL = Math.max(0, Math.cos(wp)) * 3.6;
    const lR = Math.max(0, -Math.cos(wp)) * 3.6;
    const bob = Math.abs(Math.sin(wp)) * 0.55;

    const hipZ = 19.2 + sub + bob;

    // Таз в кожаных набедренниках
    pBone(x - s * 2.4, y + c * 2.4, hipZ, x + s * 2.4, y - c * 2.4, hipZ, 2.25, 2.25, 92, 56, 34, cx, cy, 12);

    // Левая нога: красная кожа бедра -> кожаный наколенник -> голень -> меховой сапог
    const hLx = x - s * 2.6,
      hLy = y + c * 2.6;
    const kLx = hLx + c * (st * 0.62 + 1.1),
      kLy = hLy + s * (st * 0.62 + 1.1);
    const fLx = hLx + c * st,
      fLy = hLy + s * st;
    pBone(hLx, hLy, hipZ, kLx, kLy, 10.8 + lL + sub, 2.1, 1.45, 214, 58, 52, cx, cy, 12);
    pCell(kLx + c * 0.5, kLy + s * 0.5, 10.8 + lL + sub, 1.3, 1.3, 118, 72, 42, cx, cy, 13);
    pBone(kLx, kLy, 10.8 + lL + sub, fLx, fLy, 2.0 + lL * 0.6 + sub, 1.45, 1.1, 86, 52, 32, cx, cy, 11);
    pBone((kLx + fLx) * 0.5, (kLy + fLy) * 0.5, 6.2 + lL * 0.8 + sub, (kLx + fLx) * 0.5, (kLy + fLy) * 0.5, 8.2 + lL * 0.85 + sub, 1.5, 1.55, 138, 124, 108, cx, cy, 12);
    pBone(fLx, fLy, 1.3 + lL * 0.6 + sub, fLx + c * 3.3, fLy + s * 3.3, 0.9 + lL * 0.6 + sub, 1.25, 0.85, 64, 38, 24, cx, cy, 12);

    // Правая нога
    const hRx = x + s * 2.6,
      hRy = y - c * 2.6;
    const kRx = hRx - c * (st * 0.62) + c * 1.1,
      kRy = hRy - s * (st * 0.62) + s * 1.1;
    const fRx = hRx - c * st,
      fRy = hRy - s * st;
    pBone(hRx, hRy, hipZ, kRx, kRy, 10.8 + lR + sub, 2.1, 1.45, 214, 58, 52, cx, cy, 12);
    pCell(kRx + c * 0.5, kRy + s * 0.5, 10.8 + lR + sub, 1.3, 1.3, 118, 72, 42, cx, cy, 13);
    pBone(kRx, kRy, 10.8 + lR + sub, fRx, fRy, 2.0 + lR * 0.6 + sub, 1.45, 1.1, 86, 52, 32, cx, cy, 11);
    pBone((kRx + fRx) * 0.5, (kRy + fRy) * 0.5, 6.2 + lR * 0.8 + sub, (kRx + fRx) * 0.5, (kRy + fRy) * 0.5, 8.2 + lR * 0.85 + sub, 1.5, 1.55, 138, 124, 108, cx, cy, 12);
    pBone(fRx, fRy, 1.3 + lR * 0.6 + sub, fRx + c * 3.3, fRy + s * 3.3, 0.9 + lR * 0.6 + sub, 1.25, 0.85, 64, 38, 24, cx, cy, 12);

    // Кожаные набедренные щитки и широкий боевой пояс с бронзовой бляхой
    pBone(x - s * 3.1, y + c * 3.1, hipZ + 0.5, x - s * 3.6 + c * 0.5, y + c * 3.6 + s * 0.5, hipZ - 4.4, 1.5, 1.75, 104, 62, 36, cx, cy, 12);
    pBone(x + s * 3.1, y - c * 3.1, hipZ + 0.5, x + s * 3.6 + c * 0.5, y - c * 3.6 + s * 0.5, hipZ - 4.4, 1.5, 1.75, 104, 62, 36, cx, cy, 12);
    pBone(x + c * 2.2, y + s * 2.2, hipZ + 0.4, x + c * 2.8, y + s * 2.8, hipZ - 4.6, 1.65, 1.4, 92, 54, 32, cx, cy, 11);
    pBone(x - c * 2.2, y - s * 2.2, hipZ + 0.4, x - c * 2.8, y - s * 2.8, hipZ - 4.6, 1.75, 1.5, 92, 54, 32, cx, cy, 11);

    pBone(x, y, hipZ - 0.1, x, y, hipZ + 1.8, 2.85, 2.75, 68, 40, 24, cx, cy, 10);
    pCell(x + c * 2.7, y + s * 2.7, hipZ + 0.85, 1.15, 1.0, 218, 168, 68, cx, cy, 14);

    // Открытый мускулистый живот с красной кожей (узкая талия от пояса до нагрудника)
    const shZ = hipZ + 11.2;
    const chestBottomZ = hipZ + 6.3;
    pBone(x, y, hipZ + 1.6, x + c * 0.25, y + s * 0.25, chestBottomZ, 2.45, 2.65, 214, 58, 52, cx, cy, 12);
    pCell(x + c * 2.25, y + s * 2.25, hipZ + 3.2, 0.65, 0.65, 178, 42, 38, cx, cy, 10);
    pBone(x + c * 2.05 - s * 0.8, y + s * 2.05 + c * 0.8, hipZ + 2.4, x + c * 2.2 - s * 0.85, y + s * 2.2 + c * 0.85, chestBottomZ - 0.4, 0.8, 0.85, 226, 68, 60, cx, cy, 13);
    pBone(x + c * 2.05 + s * 0.8, y + s * 2.05 - c * 0.8, hipZ + 2.4, x + c * 2.2 + s * 0.85, y + s * 2.2 - c * 0.85, chestBottomZ - 0.4, 0.8, 0.85, 226, 68, 60, cx, cy, 13);

    // Укороченный кожаный нагрудник + выраженная форма груди
    pBone(x + c * 0.25, y + s * 0.25, chestBottomZ, x + c * 0.4, y + s * 0.4, shZ, 2.85, 3.85, 104, 60, 36, cx, cy, 12);
    pBone(x + c * 0.25, y + s * 0.25, chestBottomZ - 0.1, x + c * 0.3, y + s * 0.3, chestBottomZ + 0.65, 2.95, 3.05, 196, 148, 62, cx, cy, 13);

    const bustZ = chestBottomZ + 2.1;
    pCell(x + c * 2.55 - s * 1.55, y + s * 2.55 + c * 1.55, bustZ, 2.15, 2.05, 136, 82, 48, cx, cy, 13);
    pCell(x + c * 2.55 + s * 1.55, y + s * 2.55 - c * 1.55, bustZ, 2.15, 2.05, 136, 82, 48, cx, cy, 13);
    pBone(x + c * 2.85, y + s * 2.85, chestBottomZ + 0.6, x + c * 2.65, y + s * 2.65, bustZ + 1.6, 0.65, 0.65, 64, 36, 22, cx, cy, 9);
    pCell(x + c * 2.75 - s * 1.55, y + s * 2.75 + c * 1.55, bustZ + 0.6, 1.35, 1.3, 158, 98, 58, cx, cy, 14);
    pCell(x + c * 2.75 + s * 1.55, y + s * 2.75 - c * 1.55, bustZ + 0.6, 1.35, 1.3, 158, 98, 58, cx, cy, 14);

    pBone(x + c * 2.4 - s * 1.9, y + s * 2.4 + c * 1.9, shZ - 0.5, x + c * 2.4 - s * 1.5, y + s * 2.4 + c * 1.5, bustZ + 1.1, 0.55, 0.55, 72, 42, 26, cx, cy, 11);
    pBone(x + c * 2.4 + s * 1.9, y + s * 2.4 - c * 1.9, shZ - 0.5, x + c * 2.4 + s * 1.5, y + s * 2.4 - c * 1.5, bustZ + 1.1, 0.55, 0.55, 72, 42, 26, cx, cy, 11);

    // Кожаные наплечники с меховой опушкой
    pCell(x + c * 0.3 - s * 4.3, y + s * 0.3 + c * 4.3, shZ - 0.2, 1.9, 1.7, 136, 122, 106, cx, cy, 12);
    pCell(x + c * 0.3 - s * 4.5, y + s * 0.3 + c * 4.5, shZ - 1.5, 1.75, 1.55, 108, 64, 38, cx, cy, 13);
    pCell(x + c * 0.3 + s * 4.3, y + s * 0.3 - c * 4.3, shZ - 0.2, 1.9, 1.7, 136, 122, 106, cx, cy, 12);
    pCell(x + c * 0.3 + s * 4.5, y + s * 0.3 - c * 4.5, shZ - 1.5, 1.75, 1.55, 108, 64, 38, cx, cy, 13);

    // Шея и голова с красной кожей (череп ниже макушки, чтобы при движении не просвечивал сквозь волосы)
    const neckZ = shZ + 0.3;
    const headZ = neckZ + 2.4;
    const hx = x + c * 0.7,
      hy = y + s * 0.7;
    pBone(x + c * 0.5, y + s * 0.5, neckZ, hx, hy, headZ, 1.4, 1.3, 214, 58, 52, cx, cy, 11);
    pBone(hx, hy, headZ, hx, hy, headZ + 3.8, 2.0, 1.85, 224, 64, 58, cx, cy, 13);

    // Ярко-янтарные глаза на красном лице
    pCell(hx + c * 1.9 - s * 0.8, hy + s * 1.9 + c * 0.8, headZ + 2.7, 0.55, 0.55, 255, 214, 68, cx, cy, 14);
    pCell(hx + c * 1.9 + s * 0.8, hy + s * 1.9 - c * 0.8, headZ + 2.7, 0.55, 0.55, 255, 214, 68, cx, cy, 14);

    // Плотный купол коротких чёрных волос без просветов черепа при движении
    pBone(hx - c * 0.25, hy - s * 0.25, headZ + 3.3, hx - c * 0.2, hy - s * 0.2, headZ + 5.2, 2.35, 1.95, 24, 26, 32, cx, cy, 12);
    // Косая короткая чёлка спереди на лбу
    pBone(hx + c * 0.7 - s * 0.8, hy + s * 0.7 + c * 0.8, headZ + 4.4, hx + c * 1.85 + s * 0.45, hy + s * 1.85 - c * 0.45, headZ + 3.4, 1.25, 0.7, 22, 24, 30, cx, cy, 11);
    // Плотный затылок и короткие боковые пряди до шеи
    pBone(hx - c * 0.9, hy - s * 0.9, headZ + 4.0, hx - c * 1.8, hy - s * 1.8, neckZ + 0.5, 2.25, 1.65, 22, 24, 30, cx, cy, 11);
    pBone(hx - c * 0.7 - s * 1.65, hy - s * 0.7 + c * 1.65, headZ + 3.7, hx - c * 1.4 - s * 1.95, hy - s * 1.4 + c * 1.95, neckZ + 0.9, 1.15, 0.7, 26, 28, 34, cx, cy, 10);
    pBone(hx - c * 0.7 + s * 1.65, hy - s * 0.7 - c * 1.65, headZ + 3.7, hx - c * 1.4 + s * 1.95, hy - s * 1.4 - c * 1.95, neckZ + 0.9, 1.15, 0.7, 26, 28, 34, cx, cy, 10);

    // Костяные рога, растущие прямо из лобно-височной части головы
    const hL1x = hx + c * 0.45 - s * 1.65,
      hL1y = hy + s * 0.45 + c * 1.65;
    const hL2x = hx + c * 0.95 - s * 4.2,
      hL2y = hy + s * 0.95 + c * 4.2;
    const hL3x = hx + c * 2.5 - s * 3.4,
      hL3y = hy + s * 2.5 + c * 3.4;
    pCell(hL1x, hL1y, headZ + 3.7, 1.05, 1.05, 168, 42, 38, cx, cy, 12);
    pBone(hL1x, hL1y, headZ + 3.8, hL2x, hL2y, headZ + 6.4, 0.95, 0.65, 198, 184, 158, cx, cy, 13);
    pBone(hL2x, hL2y, headZ + 6.4, hL3x, hL3y, headZ + 9.6, 0.65, 0.25, 234, 224, 200, cx, cy, 14);

    const hR1x = hx + c * 0.45 + s * 1.65,
      hR1y = hy + s * 0.45 - c * 1.65;
    const hR2x = hx + c * 0.95 + s * 4.2,
      hR2y = hy + s * 0.95 - c * 4.2;
    const hR3x = hx + c * 2.5 + s * 3.4,
      hR3y = hy + s * 2.5 - c * 3.4;
    pCell(hR1x, hR1y, headZ + 3.7, 1.05, 1.05, 168, 42, 38, cx, cy, 12);
    pBone(hR1x, hR1y, headZ + 3.8, hR2x, hR2y, headZ + 6.4, 0.95, 0.65, 198, 184, 158, cx, cy, 13);
    pBone(hR2x, hR2y, headZ + 6.4, hR3x, hR3y, headZ + 9.6, 0.65, 0.25, 234, 224, 200, cx, cy, 14);

    // Круговое вращение детализированной двуручной боевой секирой (360°)
    const lvlBonus = Math.min(10, Math.max(0, (pl.lvl || 1) - 1));
    const axeLen = 29 + lvlBonus * 1.5;
    const spinSpeed = 3.4 + lvlBonus * 0.28;
    const axeA = pl.sw * spinSpeed;
    const ac = Math.cos(axeA),
      as = Math.sin(axeA);

    const sLx = x + c * 0.3 - s * 4.3,
      sLy = y + s * 0.3 + c * 4.3;
    const sRx = x + c * 0.3 + s * 4.3,
      sRy = y + s * 0.3 - c * 4.3;

    const grip1X = x + ac * 6.5,
      grip1Y = y + as * 6.5;
    const grip2X = x + ac * 10.5,
      grip2Y = y + as * 10.5;
    const gripZ = shZ - 4.8;

    pBone(sLx, sLy, shZ - 0.6, (sLx + grip1X) * 0.5 - as * 1.5, (sLy + grip1Y) * 0.5 + ac * 1.5, shZ - 3.2, 1.3, 1.1, 214, 58, 52, cx, cy, 11);
    pBone((sLx + grip1X) * 0.5 - as * 1.5, (sLy + grip1Y) * 0.5 + ac * 1.5, shZ - 3.2, grip1X, grip1Y, gripZ, 1.15, 1.0, 96, 56, 32, cx, cy, 12);

    pBone(sRx, sRy, shZ - 0.6, (sRx + grip2X) * 0.5 + as * 1.5, (sRy + grip2Y) * 0.5 - ac * 1.5, shZ - 3.0, 1.3, 1.1, 214, 58, 52, cx, cy, 11);
pBone((sRx + grip2X) * 0.5 + as * 1.5, (sRy + grip2Y) * 0.5 - ac * 1.5, shZ - 3.0, grip2X, grip2Y, gripZ + 0.4, 1.15, 1.0, 96, 56, 32, cx, cy, 12);
// Древко двуручной секиры с бронзовым навершием на пятке и кованым обухом
const buttX = x + ac * 2.5,
buttY = y + as * 2.5,
buttZ = gripZ - 0.6;
const headAxeX = x + ac * (axeLen - 2.2),
headAxeY = y + as * (axeLen - 2.2),
headAxeZ = gripZ + 2.2;
pCell(buttX, buttY, buttZ, 1.25, 1.25, 212, 166, 68, cx, cy, 13);
pBone(buttX, buttY, buttZ, headAxeX + ac * 3.8, headAxeY + as * 3.8, headAxeZ + 0.4, 0.9, 0.95, 112, 68, 38, cx, cy, 11);
// Кованая бронзово-стальная втулка (обух) и верхний колющий шип секиры
pBone(headAxeX - ac * 1.6, headAxeY - as * 1.6, headAxeZ - 0.2, headAxeX + ac * 1.8, headAxeY + as * 1.8, headAxeZ + 0.2, 1.75, 1.65, 148, 116, 62, cx, cy, 13);
pBone(headAxeX + ac * 1.8, headAxeY + as * 1.8, headAxeZ + 0.2, headAxeX + ac * 5.2, headAxeY + as * 5.2, headAxeZ + 0.6, 1.05, 0.3, 224, 232, 246, cx, cy, 14);
// Два раздельных полулунных лезвия по обе стороны от древка (с узкой шейкой и широкой дугой кромки)
const wingReach = 6.8 + lvlBonus * 0.35;
for (let side = -1; side <= 1; side += 2) {
const px = -as * side,
py = ac * side;
const zSign = side * 0.9;
// Узкая стальная шейка лезвия от обуха
const neckAx = headAxeX + px * 2.6,
neckAy = headAxeY + py * 2.6,
neckAz = headAxeZ + zSign * 0.35;
pBone(headAxeX, headAxeY, headAxeZ, neckAx, neckAy, neckAz, 1.45, 1.15, 152, 164, 182, cx, cy, 12);
// Расширяющаяся дуга полотна топора (передний и задний рог полумесяца)
const tipFrontX = headAxeX + ac * 3.2 + px * wingReach,
tipFrontY = headAxeY + as * 3.2 + py * wingReach,
tipFrontZ = headAxeZ + zSign * 1.05;
const tipBackX = headAxeX - ac * 3.0 + px * (wingReach - 0.4),
tipBackY = headAxeY - as * 3.0 + py * (wingReach - 0.4),
tipBackZ = headAxeZ + zSign * 0.95;
// Тело стального полотна
pBone(neckAx, neckAy, neckAz, tipFrontX - ac * 0.8, tipFrontY - as * 0.8, tipFrontZ, 1.15, 0.75, 174, 186, 204, cx, cy, 13);
pBone(neckAx, neckAy, neckAz, tipBackX + ac * 0.8, tipBackY + as * 0.8, tipBackZ, 1.15, 0.75, 174, 186, 204, cx, cy, 13);
// Острая заточенная кромка полумесяца (от заднего рога через центр к переднему рогу)
const midEdgeX = headAxeX + ac * 0.2 + px * (wingReach + 0.9),
midEdgeY = headAxeY + as * 0.2 + py * (wingReach + 0.9),
midEdgeZ = headAxeZ + zSign * 1.0;
pBone(tipBackX, tipBackY, tipBackZ, midEdgeX, midEdgeY, midEdgeZ, 0.45, 0.65, 244, 248, 255, cx, cy, 14);
pBone(midEdgeX, midEdgeY, midEdgeZ, tipFrontX, tipFrontY, tipFrontZ, 0.65, 0.45, 244, 248, 255, cx, cy, 14);
}
// Огненно-алый вихревой след кругового удара секирой
const trailSteps = 8;
for (let i = 1; i <= trailSteps; i++) {
const t = i / trailSteps;
const fade = 1 - t;
const prevA = axeA - t * 1.35;
const pc = Math.cos(prevA),
ps = Math.sin(prevA);
const rIn = axeLen - 8.5,
rOut = axeLen + 1.8;
const zArc = headAxeZ - t * 1.1;
const ch = fade > 0.55 ? 12 : (fade > 0.3 ? 9 : 6);
rawBone(
x + pc * rIn, y + ps * rIn, zArc,
x + pc * rOut, y + ps * rOut, zArc + 0.6,
1.25 * fade + 0.25, 0.45 * fade + 0.2,
Math.round(245 * (0.4 + fade * 0.6)),
Math.round(88 * (0.3 + fade * 0.7)),
Math.round(46 * (0.3 + fade * 0.7)),
cx, cy, ch
);
}
}
return drawBarbarian;
}