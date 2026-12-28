export function createDrawAmunPriestess(rasterizer, pl) {
  const {
    pCell: rawCell,
    pBone: rawBone
  } = rasterizer;

  function drawAmunPriestess(e, cx, cy, wat) {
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

    // Масштаб на 30% меньше минотавра (2.0 * 0.7 = 1.4)
    const S = 1.4;

    const ang = Math.atan2(pl.y - e.y, pl.x - e.x);
    const c = Math.cos(ang),
      s = Math.sin(ang),
      sub = wat ? -3.2 * S : 0;

    const atk = e.atkAnim || 0;
    const lunge = Math.sin(atk * Math.PI) * 5.2 * S;
    const px = e.x + c * lunge,
      py = e.y + s * lunge;

    const st = Math.sin(e.phase * 0.95) * 6.0 * S;
    const lL = Math.max(0, Math.cos(e.phase * 0.95)) * 3.0 * S;
    const lR = Math.max(0, -Math.cos(e.phase * 0.95)) * 3.0 * S;
    const sway = Math.sin(e.phase * 1.3) * 1.4 * S;
    const hipZ = 21.0 * S + sub;

    // Палитра: смугло-бронзовая кожа, глянцевый чёрный сплошной купальник и ботфорты, золото, тёмно-оливковые волосы
    const skR = 166, skG = 118, skB = 96;
    const skHiR = 198, skHiG = 148, skBHi = 122;
    const blkR = 22, blkG = 20, blkB = 22;
    const blkHiR = 54, blkHiG = 50, blkBHi = 56;
    const gldR = 218, gldG = 178, gldB = 82;
    const gldHiR = 246, gldHiG = 212, gldBHi = 114;
    const hairR = 44, hairG = 42, hairB = 34;
    const capeR = 32, capeG = 30, capeB = 26;
    const capeInR = 186, capeInG = 164, capeInB = 132;

    // Нижняя часть сплошного чёрного купальника на бёдрах с золотой V-образной окантовкой
    pBone(px - s * 2.5 * S, py + c * 2.5 * S, hipZ, px + s * 2.5 * S, py - c * 2.5 * S, hipZ, 2.3 * S, 2.3 * S, blkR, blkG, blkB, cx, cy, 12);
    pCell(px + c * 2.3 * S, py + s * 2.3 * S, hipZ - 1.3 * S, 1.55 * S, 1.75 * S, blkR, blkG, blkB, cx, cy, 13);
    pBone(
      px + c * 2.2 * S - s * 1.7 * S, py + s * 2.2 * S + c * 1.7 * S, hipZ + 0.5 * S,
      px + c * 2.4 * S, py + s * 2.4 * S, hipZ - 2.3 * S,
      0.55 * S, 0.45 * S, gldR, gldG, gldB, cx, cy, 14
    );
    pBone(
      px + c * 2.2 * S + s * 1.7 * S, py + s * 2.2 * S - c * 1.7 * S, hipZ + 0.5 * S,
      px + c * 2.4 * S, py + s * 2.4 * S, hipZ - 2.3 * S,
      0.55 * S, 0.45 * S, gldR, gldG, gldB, cx, cy, 14
    );

    // Стройные ноги: открытые смуглые бёдра + высокие чёрные ботфорты выше колена с золотой каймой и каблуками
    for (let side = -1; side <= 1; side += 2) {
      const rx = -s * side,
        ry = c * side;
      const legSt = st * side;
      const lift = side === -1 ? lL : lR;

      const hX = px + rx * 2.7 * S,
        hY = py + ry * 2.7 * S;
      const kX = hX + c * (legSt * 0.6 + 1.1 * S),
        kY = hY + s * (legSt * 0.6 + 1.1 * S),
        kZ = 11.4 * S + lift + sub;
      const fX = hX + c * legSt,
        fY = hY + s * legSt,
        fZ = 2.0 * S + lift * 0.55 + sub;

      const bootTopX = hX * 0.38 + kX * 0.62;
      const bootTopY = hY * 0.38 + kY * 0.62;
      const bootTopZ = hipZ * 0.38 + kZ * 0.62;
      pBone(hX, hY, hipZ, bootTopX, bootTopY, bootTopZ, 2.35 * S, 2.05 * S, skHiR, skHiG, skBHi, cx, cy, 12);

      // Золотой отворот ботфорта выше колена
      pCell(bootTopX, bootTopY, bootTopZ + 0.3 * S, 2.1 * S, 2.05 * S, gldHiR, gldHiG, gldBHi, cx, cy, 14);

      // Глянцевый чёрный ботфорт от колена до стопы
      pBone(bootTopX, bootTopY, bootTopZ, kX, kY, kZ, 1.95 * S, 1.55 * S, blkR, blkG, blkB, cx, cy, 12);
      pCell(kX + c * 0.5 * S, kY + s * 0.5 * S, kZ, 1.45 * S, 1.4 * S, blkHiR, blkHiG, blkBHi, cx, cy, 13);
      pBone(kX, kY, kZ, fX, fY, fZ, 1.5 * S, 1.05 * S, blkR, blkG, blkB, cx, cy, 12);
      pCell(
        kX * 0.55 + fX * 0.45 + rx * 0.8 * S,
        kY * 0.55 + fY * 0.45 + ry * 0.8 * S,
        kZ * 0.55 + fZ * 0.45,
        0.75 * S, 1.1 * S, gldR, gldG, gldB, cx, cy, 13
      );
      pBone(fX - c * 0.5 * S, fY - s * 0.5 * S, 2.2 * S + lift * 0.5 + sub, fX - c * 0.6 * S, fY - s * 0.6 * S, 0.5 * S + lift * 0.5 + sub, 0.55 * S, 0.45 * S, gldR, gldG, gldB, cx, cy, 13);
      pBone(fX, fY, 1.4 * S + lift * 0.5 + sub, fX + c * 2.8 * S, fY + s * 2.8 * S, 0.7 * S + lift * 0.5 + sub, 1.15 * S, 0.8 * S, blkR, blkG, blkB, cx, cy, 12);
    }

    // Длинный чёрный плащ со светлой подкладкой за спиной и тонкий хвост с золотым наконечником
    const shZ = hipZ + 11.4 * S;
    const topX = px + c * (0.8 * S + lunge * 0.2),
      topY = py + s * (0.8 * S + lunge * 0.2);

    pBone(
      topX - c * 2.2 * S, topY - s * 2.2 * S, shZ - 0.5 * S,
      px - c * 6.8 * S + sway * 0.7, py - s * 6.8 * S - sway * 0.7, 2.8 * S + sub,
      3.6 * S, 6.2 * S, capeR, capeG, capeB, cx, cy, 10
    );
    pBone(
      topX - c * 1.9 * S, topY - s * 1.9 * S, shZ - 1.5 * S,
      px - c * 6.0 * S + sway * 0.6, py - s * 6.0 * S - sway * 0.6, 3.4 * S + sub,
      2.8 * S, 5.2 * S, capeInR, capeInG, capeInB, cx, cy, 9
    );

    const tailMidX = px - c * 4.5 * S - s * 4.2 * S,
      tailMidY = py - s * 4.5 * S + c * 4.2 * S,
      tailMidZ = hipZ - 4.5 * S;
    const tailTipX = px - c * 2.2 * S - s * 7.5 * S + sway,
      tailTipY = py - s * 2.2 * S + c * 7.5 * S - sway,
      tailTipZ = 4.2 * S + sub;
    pBone(px - c * 2.0 * S, py - s * 2.0 * S, hipZ - 0.5 * S, tailMidX, tailMidY, tailMidZ, 0.55 * S, 0.45 * S, blkR, blkG, blkB, cx, cy, 11);
    pBone(tailMidX, tailMidY, tailMidZ, tailTipX, tailTipY, tailTipZ, 0.45 * S, 0.35 * S, blkR, blkG, blkB, cx, cy, 11);
    pCell(tailTipX, tailTipY, tailTipZ, 0.85 * S, 0.85 * S, gldHiR, gldHiG, gldBHi, cx, cy, 14);

    // Сплошной чёрный купальник-боди на торсе (полностью закрывает талию, живот и грудь)
    pBone(px, py, hipZ + 0.4 * S, topX, topY, shZ - 1.2 * S, 2.3 * S, 3.3 * S, blkR, blkG, blkB, cx, cy, 13);
    // Глянцевый блик на ткани купальника по центру и тонкий золотой поясок на талии
    pBone(px + c * 1.2 * S, py + s * 1.2 * S, hipZ + 1.5 * S, topX + c * 1.3 * S, topY + s * 1.3 * S, shZ - 2.2 * S, 1.55 * S, 2.1 * S, blkHiR, blkHiG, blkBHi, cx, cy, 13);
    pBone(px + c * 0.2 * S, py + s * 0.2 * S, hipZ + 2.4 * S, px + c * 0.25 * S, py + s * 0.25 * S, hipZ + 3.2 * S, 2.38 * S, 2.38 * S, gldR, gldG, gldB, cx, cy, 14);

    // Грудь, обтянутая сплошным чёрным купальником с золотой окантовкой выреза
    const bustZ = hipZ + 7.8 * S;
    pCell(topX + c * 2.3 * S - s * 1.45 * S, topY + s * 2.3 * S + c * 1.45 * S, bustZ, 2.05 * S, 1.95 * S, blkR, blkG, blkB, cx, cy, 13);
    pCell(topX + c * 2.3 * S + s * 1.45 * S, topY + s * 2.3 * S - c * 1.45 * S, bustZ, 2.05 * S, 1.95 * S, blkR, blkG, blkB, cx, cy, 13);
    // Глянцевые блики на груди и открытая смуглая верхняя часть груди/ключиц
    pCell(topX + c * 2.6 * S - s * 1.45 * S, topY + s * 2.6 * S + c * 1.45 * S, bustZ + 0.2 * S, 1.15 * S, 1.1 * S, blkHiR, blkHiG, blkBHi, cx, cy, 14);
    pCell(topX + c * 2.6 * S + s * 1.45 * S, topY + s * 2.6 * S - c * 1.45 * S, bustZ + 0.2 * S, 1.15 * S, 1.1 * S, blkHiR, blkHiG, blkBHi, cx, cy, 14);
    pBone(topX + c * 0.5 * S, topY + s * 0.5 * S, shZ - 1.4 * S, topX + c * 0.6 * S, topY + s * 0.6 * S, shZ + 0.2 * S, 2.85 * S, 3.25 * S, skHiR, skHiG, skBHi, cx, cy, 12);
    // Золотая центральная перемычка и бретели купальника к воротнику
    pCell(topX + c * 2.55 * S, topY + s * 2.55 * S, bustZ + 0.3 * S, 0.65 * S, 0.95 * S, gldHiR, gldHiG, gldBHi, cx, cy, 14);
    pBone(
      topX + c * 2.2 * S - s * 1.4 * S, topY + s * 2.2 * S + c * 1.4 * S, bustZ + 1.2 * S,
      topX + c * 1.4 * S - s * 1.8 * S, topY + s * 1.4 * S + c * 1.8 * S, shZ - 0.6 * S,
      0.5 * S, 0.5 * S, blkR, blkG, blkB, cx, cy, 13
    );
    pBone(
      topX + c * 2.2 * S + s * 1.4 * S, topY + s * 2.2 * S - c * 1.4 * S, bustZ + 1.2 * S,
      topX + c * 1.4 * S + s * 1.8 * S, topY + s * 1.4 * S - c * 1.8 * S, shZ - 0.6 * S,
      0.5 * S, 0.5 * S, blkR, blkG, blkB, cx, cy, 13
    );

    // Широкий египетский золотой воротник-оплечье с чёрными полосами (усех)
    pBone(topX + c * 0.4 * S, topY + s * 0.4 * S, shZ - 1.0 * S, topX + c * 0.6 * S, topY + s * 0.6 * S, shZ + 1.4 * S, 3.65 * S, 2.55 * S, gldHiR, gldHiG, gldBHi, cx, cy, 14);
    pBone(topX + c * 0.5 * S, topY + s * 0.5 * S, shZ - 0.2 * S, topX + c * 0.6 * S, topY + s * 0.6 * S, shZ + 0.5 * S, 3.35 * S, 3.15 * S, blkR, blkG, blkB, cx, cy, 13);

    // Голова, золотая диадема с подвеской, длинные тёмные волосы и высокие уши Анубиса
    const neckZ = shZ + 0.8 * S;
    const headZ = neckZ + 1.8 * S;
    const hx = topX + c * 0.9 * S,
      hy = topY + s * 0.9 * S;
    pBone(topX + c * 0.5 * S, topY + s * 0.5 * S, neckZ, hx, hy, headZ, 1.25 * S, 1.15 * S, skR, skG, skB, cx, cy, 11);
    pBone(hx, hy, headZ, hx + c * 0.2 * S, hy + s * 0.2 * S, headZ + 3.5 * S, 1.95 * S, 1.8 * S, skHiR, skHiG, skBHi, cx, cy, 13);

    // Золотая диадема на лбу и янтарно-золотые глаза
    pCell(hx + c * 1.95 * S, hy + s * 1.95 * S, headZ + 3.1 * S, 0.85 * S, 0.65 * S, gldHiR, gldHiG, gldBHi, cx, cy, 14);
    pCell(hx + c * 1.9 * S - s * 0.75 * S, hy + s * 1.9 * S + c * 0.75 * S, headZ + 2.35 * S, 0.5 * S, 0.5 * S, 248, 176, 56, cx, cy, 14);
    pCell(hx + c * 1.9 * S + s * 0.75 * S, hy + s * 1.9 * S - c * 0.75 * S, headZ + 2.35 * S, 0.5 * S, 0.5 * S, 248, 176, 56, cx, cy, 14);

// Густые тёмно-оливковые волосы (купол головы, чёлка и длинные пряди до пояса)
pBone(hx - c * 0.35 * S, hy - s * 0.35 * S, headZ + 2.8 * S, hx - c * 0.25 * S, hy - s * 0.25 * S, headZ + 5.2 * S, 2.55 * S, 2.15 * S, hairR, hairG, hairB, cx, cy, 13);
pBone(hx + c * 1.35 * S - s * 1.2 * S, hy + s * 1.35 * S + c * 1.2 * S, headZ + 3.4 * S, hx + c * 1.35 * S + s * 1.2 * S, hy + s * 1.35 * S - c * 1.2 * S, headZ + 3.4 * S, 0.9 * S, 0.9 * S, hairR, hairG, hairB, cx, cy, 13);
pBone(hx - c * 1.2 * S - s * 1.6 * S, hy - s * 1.2 * S + c * 1.6 * S, headZ + 3.6 * S, px - c * 2.2 * S - s * 2.4 * S, py - s * 2.2 * S + c * 2.4 * S, hipZ + 2.5 * S, 1.5 * S, 1.1 * S, hairR, hairG, hairB, cx, cy, 12);
pBone(hx - c * 1.2 * S + s * 1.6 * S, hy - s * 1.2 * S - c * 1.6 * S, headZ + 3.6 * S, px - c * 2.2 * S + s * 2.4 * S, py - s * 2.2 * S - c * 2.4 * S, hipZ + 2.5 * S, 1.5 * S, 1.1 * S, hairR, hairG, hairB, cx, cy, 12);
// Два высоких стоячих уха Анубиса с золотыми полосками
for (let side = -1; side <= 1; side += 2) {
const rx = -s * side,
ry = c * side;
const eBaseX = hx - c * 0.2 * S + rx * 1.3 * S,
eBaseY = hy - s * 0.2 * S + ry * 1.3 * S,
eBaseZ = headZ + 4.4 * S;
const eMidX = eBaseX + rx * 0.4 * S,
eMidY = eBaseY + ry * 0.4 * S,
eMidZ = headZ + 8.6 * S;
const eTipX = eBaseX + rx * 0.15 * S + c * 0.3 * S,
eTipY = eBaseY + ry * 0.15 * S + s * 0.3 * S,
eTipZ = headZ + 12.6 * S;
pBone(eBaseX, eBaseY, eBaseZ, eMidX, eMidY, eMidZ, 1.15 * S, 0.85 * S, blkR, blkG, blkB, cx, cy, 13);
pBone(eMidX, eMidY, eMidZ, eTipX, eTipY, eTipZ, 0.85 * S, 0.22 * S, gldHiR, gldHiG, gldBHi, cx, cy, 14);
pBone(
eBaseX + c * 0.45 * S, eBaseY + s * 0.45 * S, eBaseZ + 0.6 * S,
eMidX + c * 0.45 * S, eMidY + s * 0.45 * S, eMidZ + 0.4 * S,
0.55 * S, 0.35 * S, gldR, gldG, gldB, cx, cy, 14
);
}
// Левая рука в длинной чёрной перчатке с золотым браслетом
const castSwing = Math.sin(atk * Math.PI);
const sLx = topX - s * 3.5 * S,
sLy = topY + c * 3.5 * S;
const eLx = sLx - c * 0.4 * S - s * 1.5 * S,
eLy = sLy - s * 0.4 * S + c * 1.5 * S;
const hLx2 = eLx + c * 1.8 * S - s * 0.6 * S,
hLy2 = eLy + s * 1.8 * S + c * 0.6 * S;
pBone(sLx, sLy, shZ - 1.0 * S, eLx, eLy, shZ - 4.8 * S, 1.05 * S, 0.85 * S, skR, skG, skB, cx, cy, 11);
pBone(eLx, eLy, shZ - 4.8 * S, hLx2, hLy2, shZ - 2.6 * S, 0.85 * S, 0.72 * S, blkR, blkG, blkB, cx, cy, 13);
pCell(hLx2, hLy2, shZ - 2.4 * S, 0.9 * S, 0.9 * S, gldHiR, gldHiG, gldBHi, cx, cy, 14);
// Правая рука с золотыми браслетами и длинным египетским посохом с навершием Анубиса
const sRx = topX + s * 3.5 * S,
sRy = topY - c * 3.5 * S;
const eRx = sRx + c * (0.8 + castSwing * 1.8) * S + s * 1.5 * S,
eRy = sRy + s * (0.8 + castSwing * 1.8) * S - c * 1.5 * S;
const hRx2 = eRx + c * (2.2 + castSwing * 2.4) * S,
hRy2 = eRy + s * (2.2 + castSwing * 2.4) * S;
const hRz2 = shZ - 5.2 * S + castSwing * 3.8 * S;
pBone(sRx, sRy, shZ - 1.0 * S, eRx, eRy, shZ - 4.8 * S + castSwing * 1.6 * S, 1.05 * S, 0.85 * S, skR, skG, skB, cx, cy, 11);
pBone(eRx, eRy, shZ - 4.8 * S + castSwing * 1.6 * S, hRx2, hRy2, hRz2, 0.85 * S, 0.72 * S, skHiR, skHiG, skBHi, cx, cy, 12);
pCell(hRx2, hRy2, hRz2, 1.0 * S, 1.0 * S, gldHiR, gldHiG, gldBHi, cx, cy, 14);
// Длинный золотой посох с головой шакала (Анубиса) на вершине
const stBotX = hRx2 - c * 2.4 * S + s * 0.5 * S,
stBotY = hRy2 - s * 2.4 * S - c * 0.5 * S,
stBotZ = 1.2 * S + sub;
const stTopX = hRx2 + c * (3.6 + castSwing * 3.5) * S - s * 0.5 * S,
stTopY = hRy2 + s * (3.6 + castSwing * 3.5) * S + c * 0.5 * S,
stTopZ = headZ + 8.5 * S + castSwing * 2.0 * S;
pBone(stBotX, stBotY, stBotZ, stTopX, stTopY, stTopZ, 0.65 * S, 0.75 * S, gldR, gldG, gldB, cx, cy, 13);
pBone(stBotX, stBotY, stBotZ, stBotX - c * 0.8 * S, stBotY - s * 0.8 * S, 0.2 * S + sub, 0.85 * S, 0.2 * S, gldHiR, gldHiG, gldBHi, cx, cy, 14);
pCell(stTopX, stTopY, stTopZ, 1.65 * S, 1.65 * S, gldHiR, gldHiG, gldBHi, cx, cy, 14);
pBone(stTopX, stTopY, stTopZ + 0.5 * S, stTopX + c * 2.2 * S, stTopY + s * 2.2 * S, stTopZ - 0.2 * S, 1.15 * S, 0.55 * S, gldHiR, gldHiG, gldBHi, cx, cy, 14);
pBone(stTopX, stTopY, stTopZ + 1.0 * S, stTopX - c * 0.4 * S, stTopY - s * 0.4 * S, stTopZ + 3.4 * S, 0.75 * S, 0.2 * S, blkR, blkG, blkB, cx, cy, 14);
// Полоска здоровья прямо над головой босса (рисуется поверх модели без вспышки ранения)
const barZ = headZ + 14.5 * S;
const barHalf = 18.0;
const bx = px,
by = py;
const sx = 0.7071,
sy = -0.7071;
const hpRatio = Math.max(0, Math.min(1, e.hp / (e.maxHp || 1500)));
rawBone(
bx - sx * (barHalf + 0.8), by - sy * (barHalf + 0.8), barZ,
bx + sx * (barHalf + 0.8), by + sy * (barHalf + 0.8), barZ,
1.65, 1.65, 28, 22, 14, cx, cy, 12
);
if (hpRatio > 0.01) {
const fillEnd = -barHalf + barHalf * 2 * hpRatio;
rawBone(
bx - sx * barHalf, by - sy * barHalf, barZ + 0.4,
bx + sx * fillEnd, by + sy * fillEnd, barZ + 0.4,
1.15, 1.15, 245, 192, 66, cx, cy, 14
);
}
}
return drawAmunPriestess;
}