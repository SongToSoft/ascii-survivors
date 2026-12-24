export function createDrawMinotaur(rasterizer, pl) {
  const {
    pCell: rawCell,
    pBone: rawBone
  } = rasterizer;

  function drawMinotaur(e, cx, cy, wat) {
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

    const S = 2.0;

    const ang = Math.atan2(pl.y - e.y, pl.x - e.x);
    const c = Math.cos(ang),
      s = Math.sin(ang),
      sub = wat ? -4.2 * S : 0;

    const atk = e.atkAnim || 0;
    const lunge = Math.sin(atk * Math.PI) * 6.0 * S;
    const mx = e.x + c * lunge,
      my = e.y + s * lunge;

    const st = Math.sin(e.phase * 0.75) * 6.8 * S;
    const lL = Math.max(0, Math.cos(e.phase * 0.75)) * 3.2 * S;
    const lR = Math.max(0, -Math.cos(e.phase * 0.75)) * 3.2 * S;
    const hipZ = 24.5 * S + sub;

    // Палитра: ярко-фиолетовая шкура, тёмная воронёная сталь, полированная сталь, позолота и рунический фиолетовый блеск
    const furR = 112, furG = 42, furB = 186;
    const furHiR = 158, furHiG = 68, furHiB = 236;
    const skR = 136, skG = 56, skB = 208;
    const metDkR = 46, metDkG = 42, metDkB = 62;
    const metR = 76, metG = 72, metB = 98;
    const metHiR = 134, metHiG = 128, metHiB = 162;
    const gldR = 212, gldG = 172, gldB = 78;
    const hornR = 228, hornG = 212, hornB = 246;
    const bladeR = 168, bladeG = 176, bladeB = 198;
    const runeR = 224, runeG = 92, runeB = 255;

    // Массивный бронированный таз
    pBone(mx - s * 3.8 * S, my + c * 3.8 * S, hipZ, mx + s * 3.8 * S, my - c * 3.8 * S, hipZ, 3.3 * S, 3.3 * S, metDkR, metDkG, metDkB, cx, cy, 12);

    // Ноги минотавра в тяжёлых сегментированных латах с позолоченными заклёпками
    for (let side = -1; side <= 1; side += 2) {
      const rx = -s * side,
        ry = c * side;
      const legSt = st * side;
      const lift = side === -1 ? lL : lR;

      const hX = mx + rx * 4.1 * S,
        hY = my + ry * 4.1 * S;
      const kX = hX + c * (legSt * 0.62 + 2.2 * S),
        kY = hY + s * (legSt * 0.62 + 2.2 * S),
        kZ = 13.8 * S + lift + sub;
      const fX = hX + c * legSt,
        fY = hY + s * legSt,
        fZ = 2.6 * S + lift * 0.5 + sub;

      // Мощное фиолетовое бедро + внешняя латная набедренная пластина
      pBone(hX, hY, hipZ, kX, kY, kZ, 3.3 * S, 2.5 * S, furHiR, furHiG, furHiB, cx, cy, 12);
      pBone(
        hX + rx * 1.4 * S, hY + ry * 1.4 * S, hipZ - 1.2 * S,
        kX + rx * 1.2 * S, kY + ry * 1.2 * S, kZ + 1.5 * S,
        2.1 * S, 1.8 * S, metR, metG, metB, cx, cy, 13
      );

      // Многослойный наколенник с центральным шипом-заклёпкой
      pCell(kX + c * 1.1 * S, kY + s * 1.1 * S, kZ, 2.55 * S, 2.45 * S, metHiR, metHiG, metHiB, cx, cy, 13);
      pCell(kX + c * 2.2 * S, kY + s * 2.2 * S, kZ, 0.95 * S, 0.95 * S, gldR, gldG, gldB, cx, cy, 14);

      // Кованые поножи на голени и золотой обод у щиколотки
      pBone(kX, kY, kZ, fX, fY, fZ, 2.55 * S, 2.0 * S, metDkR, metDkG, metDkB, cx, cy, 12);
      pBone(kX + c * 0.8 * S, kY + s * 0.8 * S, kZ - 1.2 * S, fX + c * 0.7 * S, fY + s * 0.7 * S, fZ + 1.2 * S, 1.6 * S, 1.35 * S, metHiR, metHiG, metHiB, cx, cy, 13);
      pCell(fX + c * 0.4 * S, fY + s * 0.4 * S, fZ + 1.2 * S, 2.15 * S, 2.15 * S, gldR, gldG, gldB, cx, cy, 13);

      // Раздвоенные окованные копыта
      pBone(fX, fY, 1.5 * S + lift * 0.5 + sub, fX + c * 3.8 * S, fY + s * 3.8 * S, 1.1 * S + lift * 0.5 + sub, 2.0 * S, 1.5 * S, 36, 26, 48, cx, cy, 13);
    }

    // Тяжёлый боевой пояс с массивной позолоченной пряжкой и сегментированными тассетами (набедренными щитками)
    pBone(mx, my, hipZ - 0.4 * S, mx, my, hipZ + 3.2 * S, 4.7 * S, 4.5 * S, 44, 30, 62, cx, cy, 12);
    pCell(mx + c * 4.5 * S, my + s * 4.5 * S, hipZ + 1.4 * S, 2.1 * S, 1.65 * S, gldR, gldG, gldB, cx, cy, 14);
    pCell(mx + c * 4.7 * S, my + s * 4.7 * S, hipZ + 1.4 * S, 1.2 * S, 1.0 * S, runeR, runeG, runeB, cx, cy, 14);

    // Боковые стальные набедренные щитки с золотой окантовкой
    for (let side = -1; side <= 1; side += 2) {
      const rx = -s * side,
        ry = c * side;
      pBone(
        mx + rx * 4.4 * S, my + ry * 4.4 * S, hipZ + 0.5 * S,
        mx + rx * 5.6 * S, my + ry * 5.6 * S, hipZ - 7.5 * S,
        2.4 * S, 2.8 * S, metR, metG, metB, cx, cy, 13
      );
      pCell(mx + rx * 5.2 * S, my + ry * 5.2 * S, hipZ - 3.6 * S, 1.5 * S, 1.5 * S, gldR, gldG, gldB, cx, cy, 14);
    }
    // Передняя кольчужно-кожаная юбка с металлическими полосами
    for (let p = -1; p <= 1; p++) {
      const rx = -s * p * 1.65 * S,
        ry = c * p * 1.65 * S;
      pBone(
        mx + c * 4.0 * S + rx, my + s * 4.0 * S + ry, hipZ - 0.2 * S,
        mx + c * 4.8 * S + rx * 1.15, my + s * 4.8 * S + ry * 1.15, hipZ - 7.8 * S,
        1.25 * S, 0.75 * S, p === 0 ? metDkR : furR, p === 0 ? metDkG : furG, p === 0 ? metDkB : furB,
        cx, cy, 12
      );
    }

    // Мощный торс в сегментированной стальной кирасе поверх фиолетовой мускулатуры
    const shZ = hipZ + 14.5 * S;
    const topX = mx + c * (2.6 * S + lunge * 0.3),
      topY = my + s * (2.6 * S + lunge * 0.3);
    pBone(mx, my, hipZ + 2.4 * S, topX, topY, shZ, 4.4 * S, 6.7 * S, skR, skG, skB, cx, cy, 12);

    // Рельефные нагрудные латные пластины с позолоченной каймой и руническим сердцем
    pCell(topX + c * 4.4 * S - s * 2.7 * S, topY + s * 4.4 * S + c * 2.7 * S, shZ - 3.4 * S, 3.1 * S, 2.7 * S, metR, metG, metB, cx, cy, 13);
    pCell(topX + c * 4.4 * S + s * 2.7 * S, topY + s * 4.4 * S - c * 2.7 * S, shZ - 3.4 * S, 3.1 * S, 2.7 * S, metR, metG, metB, cx, cy, 13);
    pCell(topX + c * 4.7 * S - s * 2.7 * S, topY + s * 4.7 * S + c * 2.7 * S, shZ - 3.4 * S, 1.8 * S, 1.6 * S, metHiR, metHiG, metHiB, cx, cy, 14);
    pCell(topX + c * 4.7 * S + s * 2.7 * S, topY + s * 4.7 * S - c * 2.7 * S, shZ - 3.4 * S, 1.8 * S, 1.6 * S, metHiR, metHiG, metHiB, cx, cy, 14);

    // Брюшные сегменты кирасы (абдоминальные пластины)
    for (let seg = 0; seg < 3; seg++) {
      const sz = hipZ + (5.2 + seg * 2.3) * S;
      const fwd = (3.8 + seg * 0.25) * S;
      pBone(
        mx + c * fwd - s * 2.2 * S, my + s * fwd + c * 2.2 * S, sz,
        mx + c * fwd + s * 2.2 * S, my + s * fwd - c * 2.2 * S, sz,
        1.05 * S, 1.05 * S, seg === 1 ? metHiR : metDkR, seg === 1 ? metHiG : metDkG, seg === 1 ? metHiB : metDkB,
        cx, cy, 13
      );
    }

    // Спинная часть кирасы с хребтовыми шипами
    pBone(mx - c * 3.4 * S, my - s * 3.4 * S, hipZ + 4.0 * S, topX - c * 3.8 * S, topY - s * 3.8 * S, shZ - 1.0 * S, 3.6 * S, 4.8 * S, metDkR, metDkG, metDkB, cx, cy, 12);
    for (let sp = 0; sp < 3; sp++) {
      const spZ = hipZ + (6.5 + sp * 3.4) * S;
      pBone(
        topX - c * 4.2 * S, topY - s * 4.2 * S, spZ,
        topX - c * 6.5 * S, topY - s * 6.5 * S, spZ + 1.2 * S,
        0.9 * S, 0.25 * S, hornR, hornG, hornB, cx, cy, 13
      );
    }

    // Перекрёстные кожаные ремни кирасы с золотым центральным медальоном
    pBone(
      topX + c * 4.1 * S + s * 4.4 * S, topY + s * 4.1 * S - c * 4.4 * S, shZ - 0.5 * S,
      mx + c * 4.2 * S - s * 3.8 * S, my + s * 4.2 * S + c * 3.8 * S, hipZ + 3.4 * S,
      0.95 * S, 0.95 * S, 44, 30, 62, cx, cy, 13
    );
    pBone(
      topX + c * 4.1 * S - s * 4.4 * S, topY + s * 4.1 * S + c * 4.4 * S, shZ - 0.5 * S,
      mx + c * 4.2 * S + s * 3.8 * S, my + s * 4.2 * S - c * 3.8 * S, hipZ + 3.4 * S,
      0.95 * S, 0.95 * S, 44, 30, 62, cx, cy, 13
    );
    pCell(topX + c * 4.9 * S, topY + s * 4.9 * S, shZ - 5.4 * S, 1.8 * S, 1.8 * S, gldR, gldG, gldB, cx, cy, 14);
    pCell(topX + c * 5.1 * S, topY + s * 5.1 * S, shZ - 5.4 * S, 1.0 * S, 1.0 * S, runeR, runeG, runeB, cx, cy, 14);

    // РОГАТЫЕ НАПЛЕЧНИКИ НА ОБОИХ ПЛЕЧАХ (многослойная сталь, золотые заклёпки и изогнутые рога)
    for (let side = -1; side <= 1; side += 2) {
      const rx = -s * side,
        ry = c * side;
      const pBaseX = topX + c * 0.8 * S + rx * 6.4 * S;
      const pBaseY = topY + s * 0.8 * S + ry * 6.4 * S;

      // Верхний массивный купол наплечника + нижний сегмент-юбка
      pCell(pBaseX, pBaseY, shZ + 1.0 * S, 3.4 * S, 3.0 * S, metHiR, metHiG, metHiB, cx, cy, 14);
      pCell(pBaseX + rx * 1.1 * S, pBaseY + ry * 1.1 * S, shZ - 1.8 * S, 3.1 * S, 2.7 * S, metR, metG, metB, cx, cy, 13);
      // Золотой гребень и заклёпки наплечника
      pCell(pBaseX + c * 1.6 * S + rx * 0.8 * S, pBaseY + s * 1.6 * S + ry * 0.8 * S, shZ + 1.2 * S, 1.1 * S, 1.1 * S, gldR, gldG, gldB, cx, cy, 14);
      pCell(pBaseX - c * 1.6 * S + rx * 0.8 * S, pBaseY - s * 1.6 * S + ry * 0.8 * S, shZ + 1.2 * S, 1.1 * S, 1.1 * S, gldR, gldG, gldB, cx, cy, 14);

      // Два изогнутых рога на каждом наплечнике (верхний длинный и боковой шип)
      const h1BaseX = pBaseX + rx * 1.4 * S,
        h1BaseY = pBaseY + ry * 1.4 * S,
        h1BaseZ = shZ + 2.2 * S;
      const h1MidX = h1BaseX + rx * 3.6 * S + c * 0.6 * S,
        h1MidY = h1BaseY + ry * 3.6 * S + s * 0.6 * S,
        h1MidZ = shZ + 5.2 * S;
      const h1TipX = h1MidX + rx * 1.2 * S + c * 2.2 * S,
        h1TipY = h1MidY + ry * 1.2 * S + s * 2.2 * S,
        h1TipZ = shZ + 8.6 * S;
pBone(h1BaseX, h1BaseY, h1BaseZ, h1MidX, h1MidY, h1MidZ, 1.15 * S, 0.75 * S, metDkR, metDkG, metDkB, cx, cy, 13);
pBone(h1MidX, h1MidY, h1MidZ, h1TipX, h1TipY, h1TipZ, 0.75 * S, 0.22 * S, hornR, hornG, hornB, cx, cy, 14);
const h2BaseX = pBaseX + rx * 2.5 * S,
h2BaseY = pBaseY + ry * 2.5 * S,
h2BaseZ = shZ - 0.6 * S;
const h2TipX = h2BaseX + rx * 3.8 * S + c * 1.2 * S,
h2TipY = h2BaseY + ry * 3.8 * S + s * 1.2 * S,
h2TipZ = shZ + 1.6 * S;
pBone(h2BaseX, h2BaseY, h2BaseZ, h2TipX, h2TipY, h2TipZ, 0.9 * S, 0.2 * S, hornR, hornG, hornB, cx, cy, 14);
}
// Стальной ошейник-горжет, загривок, бычья голова в боевом налобнике и огромные рога
const headX = topX + c * 3.6 * S,
headY = topY + s * 3.6 * S,
headZ = shZ + 0.4 * S;
pBone(topX - c * 0.8 * S, topY - s * 0.8 * S, shZ + 1.8 * S, headX - c * 0.8 * S, headY - s * 0.8 * S, headZ + 3.6 * S, 4.4 * S, 3.4 * S, furR, furG, furB, cx, cy, 12);
// Стальной воротник вокруг шеи
pBone(topX + c * 1.4 * S, topY + s * 1.4 * S, shZ + 0.6 * S, headX + c * 0.4 * S, headY + s * 0.4 * S, headZ + 1.2 * S, 3.6 * S, 3.1 * S, metR, metG, metB, cx, cy, 13);
// Череп и бычья морда
pBone(headX - c * 0.6 * S, headY - s * 0.6 * S, headZ + 1.4 * S, headX + c * 2.8 * S, headY + s * 2.8 * S, headZ - 0.6 * S, 2.8 * S, 2.1 * S, furHiR, furHiG, furHiB, cx, cy, 13);
// Боевой стальной налобник с золотым гребнем
pBone(headX + c * 0.6 * S, headY + s * 0.6 * S, headZ + 2.6 * S, headX + c * 2.5 * S, headY + s * 2.5 * S, headZ + 1.2 * S, 2.1 * S, 1.4 * S, metHiR, metHiG, metHiB, cx, cy, 14);
pCell(headX + c * 2.2 * S, headY + s * 2.2 * S, headZ + 2.0 * S, 0.85 * S, 0.85 * S, gldR, gldG, gldB, cx, cy, 14);
// Борода, клыки и кольцо в носу
pBone(headX + c * 1.2 * S, headY + s * 1.2 * S, headZ - 1.2 * S, headX + c * 2.4 * S, headY + s * 2.4 * S, headZ - 3.6 * S, 1.4 * S, 0.7 * S, furR, furG, furB, cx, cy, 12);
pCell(headX + c * 3.3 * S, headY + s * 3.3 * S, headZ - 1.1 * S, 1.05 * S, 1.05 * S, gldR, gldG, gldB, cx, cy, 14);
// Пылающие ярко-фиолетовые глаза
pCell(headX + c * 1.9 * S - s * 1.25 * S, headY + s * 1.9 * S + c * 1.25 * S, headZ + 1.4 * S, 0.7 * S, 0.65 * S, 255, 110, 255, cx, cy, 14);
pCell(headX + c * 1.9 * S + s * 1.25 * S, headY + s * 1.9 * S - c * 1.25 * S, headZ + 1.4 * S, 0.7 * S, 0.65 * S, 255, 110, 255, cx, cy, 14);
// Два массивных изогнутых рога головы с золотыми кольцами у основания
for (let side = -1; side <= 1; side += 2) {
const rx = -s * side,
ry = c * side;
const r1x = headX + rx * 2.4 * S,
r1y = headY + ry * 2.4 * S,
r1z = headZ + 2.4 * S;
const r2x = headX + rx * 5.8 * S + c * 0.8 * S,
r2y = headY + ry * 5.8 * S + s * 0.8 * S,
r2z = headZ + 4.4 * S;
const r3x = headX + rx * 5.2 * S + c * 3.6 * S,
r3y = headY + ry * 5.2 * S + s * 3.6 * S,
r3z = headZ + 7.8 * S;
pCell(r1x + rx * 0.4 * S, r1y + ry * 0.4 * S, r1z + 0.3 * S, 1.55 * S, 1.55 * S, gldR, gldG, gldB, cx, cy, 14);
pBone(r1x, r1y, r1z, r2x, r2y, r2z, 1.45 * S, 1.0 * S, furHiR, furHiG, furHiB, cx, cy, 13);
pBone(r2x, r2y, r2z, r3x, r3y, r3z, 1.0 * S, 0.35 * S, hornR, hornG, hornB, cx, cy, 14);
}
// Левая рука с тяжёлым латным наручем и кованым кастетом
const chopSwing = Math.sin(atk * Math.PI);
const sLx = topX - s * 6.6 * S,
sLy = topY + c * 6.6 * S;
const eLx = sLx + c * 1.2 * S - s * 2.2 * S,
eLy = sLy + s * 1.2 * S + c * 2.2 * S;
const hLx2 = eLx + c * 3.8 * S + s * 0.8 * S,
hLy2 = eLy + s * 3.8 * S - c * 0.8 * S;
pBone(sLx, sLy, shZ - 1.8 * S, eLx, eLy, shZ - 6.8 * S, 2.4 * S, 2.0 * S, furHiR, furHiG, furHiB, cx, cy, 12);
// Латный наруч на левом предплечье
pBone(eLx, eLy, shZ - 6.8 * S, hLx2, hLy2, shZ - 9.2 * S, 2.15 * S, 1.95 * S, metR, metG, metB, cx, cy, 13);
pCell((eLx + hLx2) * 0.5, (eLy + hLy2) * 0.5, shZ - 8.0 * S, 2.2 * S, 2.2 * S, gldR, gldG, gldB, cx, cy, 14);
pCell(hLx2, hLy2, shZ - 9.4 * S, 1.9 * S, 1.9 * S, metHiR, metHiG, metHiB, cx, cy, 13);
// Правая рука в латном наруче с реалистичной боевой секирой
const sRx = topX + s * 6.6 * S,
sRy = topY - c * 6.6 * S;
const eRx = sRx + c * (1.4 + chopSwing * 3.4) * S + s * 2.2 * S,
eRy = sRy + s * (1.4 + chopSwing * 3.4) * S - c * 2.2 * S;
const hRx2 = eRx + c * (3.6 + chopSwing * 4.8) * S,
hRy2 = eRy + s * (3.6 + chopSwing * 4.8) * S;
const hRz2 = shZ - 8.6 * S + chopSwing * 5.2 * S;
pBone(sRx, sRy, shZ - 1.8 * S, eRx, eRy, shZ - 6.6 * S + chopSwing * 2.4 * S, 2.4 * S, 2.0 * S, furHiR, furHiG, furHiB, cx, cy, 12);
pBone(eRx, eRy, shZ - 6.6 * S + chopSwing * 2.4 * S, hRx2, hRy2, hRz2, 2.15 * S, 1.95 * S, metR, metG, metB, cx, cy, 13);
pCell(hRx2, hRy2, hRz2, 1.9 * S, 1.9 * S, metHiR, metHiG, metHiB, cx, cy, 13);
// --- РЕАЛИСТИЧНАЯ ДВУРУЧНАЯ БОЕВАЯ СЕКИРА ---
// Вектор оси древка секиры (вперёд и вверх в покое, вперёд и вниз при ударе)
const dirX = c * (0.58 + chopSwing * 0.38);
const dirY = s * (0.58 + chopSwing * 0.38);
const dirZ = 0.82 - chopSwing * 1.18;
const dLen = Math.hypot(dirX, dirY, dirZ) || 1;
const ux = dirX / dLen,
uy = dirY / dLen,
uz = dirZ / dLen;
// Точки вдоль древка: пятка с шипом -> перехват -> окованная голова секиры -> верхний пиковидный наконечник
const buttDist = -7.5 * S;
const headDist = 11.5 * S;
const tipDist = 16.5 * S;
const bx0 = hRx2 + ux * buttDist,
by0 = hRy2 + uy * buttDist,
bz0 = hRz2 + uz * buttDist;
const hx0 = hRx2 + ux * headDist,
hy0 = hRy2 + uy * headDist,
hz0 = hRz2 + uz * headDist;
const tx0 = hRx2 + ux * tipDist,
ty0 = hRy2 + uy * tipDist,
tz0 = hRz2 + uz * tipDist;
// 1. Деревянное древко из тёмного мореного дуба со стальными обручами и хвостовым шипом
pBone(bx0, by0, bz0, tx0, ty0, tz0, 0.85 * S, 0.95 * S, 78, 52, 38, cx, cy, 11);
pCell(bx0, by0, bz0, 1.25 * S, 1.25 * S, metHiR, metHiG, metHiB, cx, cy, 13);
pBone(bx0, by0, bz0, bx0 - ux * 2.6 * S, by0 - uy * 2.6 * S, bz0 - uz * 2.6 * S, 0.85 * S, 0.2 * S, bladeR, bladeG, bladeB, cx, cy, 14);
// Стальные кольца-обмотки на древке
pCell(hRx2 + ux * 4.5 * S, hRy2 + uy * 4.5 * S, hRz2 + uz * 4.5 * S, 1.15 * S, 1.15 * S, gldR, gldG, gldB, cx, cy, 13);
pCell(hRx2 + ux * 8.5 * S, hRy2 + uy * 8.5 * S, hRz2 + uz * 8.5 * S, 1.2 * S, 1.2 * S, metHiR, metHiG, metHiB, cx, cy, 13);
// 2. Кованая втулка, верхний пробивной шип и тяжёлый обух-противовес сзади
pCell(hx0, hy0, hz0, 1.85 * S, 1.85 * S, metDkR, metDkG, metDkB, cx, cy, 13);
pCell(hx0, hy0, hz0, 1.35 * S, 1.35 * S, gldR, gldG, gldB, cx, cy, 14);
// Верхний пробивной пиковидный наконечник
pBone(hx0 + ux * 1.5 * S, hy0 + uy * 1.5 * S, hz0 + uz * 1.5 * S, tx0, ty0, tz0, 1.1 * S, 0.18 * S, bladeR, bladeG, bladeB, cx, cy, 14);
// Задний кованый обух-молот
pBone(hx0, hy0, hz0, hx0 - c * 3.4 * S, hy0 - s * 3.4 * S, hz0 - 0.5 * S, 1.35 * S, 1.65 * S, metR, metG, metB, cx, cy, 13);
// 3. Широкое полулунное полотно секиры (шейка -> веерные рёбра жёсткости -> изогнутая режущая кромка)
const neckX = hx0 + c * 3.2 * S,
neckY = hy0 + s * 3.2 * S,
neckZ = hz0;
pBone(hx0, hy0, hz0, neckX, neckY, neckZ, 1.65 * S, 2.2 * S, metDkR, metDkG, metDkB, cx, cy, 13);
// Верхний, средний и нижний рога полулунного лезвия
const edgeTopX = hx0 + c * 6.8 * S + ux * 5.6 * S,
edgeTopY = hy0 + s * 6.8 * S + uy * 5.6 * S,
edgeTopZ = hz0 + uz * 5.6 * S;
const edgeMidX = hx0 + c * 8.4 * S,
edgeMidY = hy0 + s * 8.4 * S,
edgeMidZ = hz0;
const edgeBotX = hx0 + c * 6.8 * S - ux * 5.6 * S,
edgeBotY = hy0 + s * 6.8 * S - uy * 5.6 * S,
edgeBotZ = hz0 - uz * 5.6 * S;
// Стальное тело полотна секиры (3 веерных сегмента от шейки к кромке)
pBone(neckX, neckY, neckZ, edgeTopX, edgeTopY, edgeTopZ, 1.35 * S, 0.75 * S, bladeR, bladeG, bladeB, cx, cy, 13);
pBone(neckX, neckY, neckZ, edgeMidX, edgeMidY, edgeMidZ, 1.65 * S, 0.85 * S, bladeR, bladeG, bladeB, cx, cy, 13);
pBone(neckX, neckY, neckZ, edgeBotX, edgeBotY, edgeBotZ, 1.35 * S, 0.75 * S, bladeR, bladeG, bladeB, cx, cy, 13);
// Изогнутая остро заточенная режущая кромка с ярко-фиолетовым руническим свечением
pBone(edgeTopX, edgeTopY, edgeTopZ, edgeMidX, edgeMidY, edgeMidZ, 0.55 * S, 0.75 * S, runeR, runeG, runeB, cx, cy, 14);
pBone(edgeMidX, edgeMidY, edgeMidZ, edgeBotX, edgeBotY, edgeBotZ, 0.75 * S, 0.55 * S, runeR, runeG, runeB, cx, cy, 14);
// Полоска здоровья прямо над головой босса (рисуется поверх модели без вспышки ранения)
const barZ = headZ + 13.5 * S;
const barHalf = 19.0;
const bx = mx,
by = my;
const sx = 0.7071,
sy = -0.7071;
const hpRatio = Math.max(0, Math.min(1, e.hp / (e.maxHp || 1200)));
rawBone(
bx - sx * (barHalf + 0.8), by - sy * (barHalf + 0.8), barZ,
bx + sx * (barHalf + 0.8), by + sy * (barHalf + 0.8), barZ,
1.65, 1.65, 22, 16, 32, cx, cy, 12
);
if (hpRatio > 0.01) {
const fillEnd = -barHalf + barHalf * 2 * hpRatio;
rawBone(
bx - sx * barHalf, by - sy * barHalf, barZ + 0.4,
bx + sx * fillEnd, by + sy * fillEnd, barZ + 0.4,
1.15, 1.15, 214, 78, 255, cx, cy, 14
);
}
}
return drawMinotaur;
}