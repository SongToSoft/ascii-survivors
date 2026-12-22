export function createDrawNinja(rasterizer, pl) {
  const {
    pCell: rawCell,
    pBone: rawBone
  } = rasterizer;

  function drawNinja(cx, cy, w, tm, wat) {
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
      sub = wat ? -2.6 : 0;

    // Реалистичная кинематика шага (~7.5 голов в рост)
    const st = Math.sin(wp) * 6.4;
    const lL = Math.max(0, Math.cos(wp)) * 3.4;
    const lR = Math.max(0, -Math.cos(wp)) * 3.4;
    const bob = Math.abs(Math.sin(wp)) * 0.55;
    const fl = Math.sin(tm * 4.2) * 0.55;

    // Оттенки светлой кожи, глянцевого чёрного костюма, багрово-красной ткани и чёрно-фиолетовых волос
    const skR = 248, skG = 208, skB = 184;
    const blkR = 26, blkG = 28, blkB = 34;
    const blkHiR = 54, blkHiG = 58, blkHiB = 68;
    const redR = 168, redG = 34, redB = 46;
    const redHiR = 206, redHiG = 52, redHiB = 64;
    const hairR = 24, hairG = 22, hairB = 34;

    const hipZ = 17.4 + sub + bob;

    // Таз и выраженные округлые бёдра в чёрных облегающих леггинсах
    pBone(x - s * 2.2, y + c * 2.2, hipZ, x + s * 2.2, y - c * 2.2, hipZ, 2.2, 2.2, blkR, blkG, blkB, cx, cy, 12);
    pCell(x - s * 2.5 - c * 0.3, y + c * 2.5 - s * 0.3, hipZ - 0.3, 2.15, 2.0, blkR, blkG, blkB, cx, cy, 12);
    pCell(x + s * 2.5 - c * 0.3, y - c * 2.5 - s * 0.3, hipZ - 0.3, 2.15, 2.0, blkR, blkG, blkB, cx, cy, 12);

    // Левая нога: чёрные леггинсы + высокие красные сапоги с чёрными ремешками
    const hLx = x - s * 2.4,
      hLy = y + c * 2.4;
    const kLx = hLx + c * (st * 0.62 + 1.1),
      kLy = hLy + s * (st * 0.62 + 1.1);
    const fLx = hLx + c * st,
      fLy = hLy + s * st;
    pBone(hLx, hLy, hipZ, kLx, kLy, 9.8 + lL + sub, 2.05, 1.35, blkR, blkG, blkB, cx, cy, 12);
    pCell(kLx + c * 0.45, kLy + s * 0.45, 9.8 + lL + sub, 1.2, 1.2, blkHiR, blkHiG, blkHiB, cx, cy, 13);
    // Голень: верхняя часть в чёрных леггинсах, ниже — высокий красный сапог
    const bootTopLx = (kLx + fLx) * 0.5,
      bootTopLy = (kLy + fLy) * 0.5,
      bootTopLz = 6.4 + lL * 0.8 + sub;
    pBone(kLx, kLy, 9.8 + lL + sub, bootTopLx, bootTopLy, bootTopLz, 1.3, 1.25, blkR, blkG, blkB, cx, cy, 11);
    pBone(bootTopLx, bootTopLy, bootTopLz, fLx, fLy, 1.8 + lL * 0.6 + sub, 1.35, 1.1, redR, redG, redB, cx, cy, 12);
    // Ремешок на голенище и красная сандалия-сапог с открытым носком
    pCell(bootTopLx, bootTopLy, bootTopLz - 0.3, 1.4, 1.4, blkR, blkG, blkB, cx, cy, 11);
    pBone(fLx, fLy, 1.2 + lL * 0.6 + sub, fLx + c * 2.3, fLy + s * 2.3, 0.95 + lL * 0.6 + sub, 1.2, 0.95, redHiR, redHiG, redHiB, cx, cy, 12);
    pBone(fLx + c * 2.3, fLy + s * 2.3, 0.9 + lL * 0.6 + sub, fLx + c * 3.1, fLy + s * 3.1, 0.75 + lL * 0.6 + sub, 0.9, 0.75, skR, skG, skB, cx, cy, 13);

    // Правая нога
    const hRx = x + s * 2.4,
      hRy = y - c * 2.4;
    const kRx = hRx - c * (st * 0.62) + c * 1.1,
      kRy = hRy - s * (st * 0.62) + s * 1.1;
    const fRx = hRx - c * st,
      fRy = hRy - s * st;
    pBone(hRx, hRy, hipZ, kRx, kRy, 9.8 + lR + sub, 2.05, 1.35, blkR, blkG, blkB, cx, cy, 12);
    pCell(kRx + c * 0.45, kRy + s * 0.45, 9.8 + lR + sub, 1.2, 1.2, blkHiR, blkHiG, blkHiB, cx, cy, 13);
    const bootTopRx = (kRx + fRx) * 0.5,
      bootTopRy = (kRy + fRy) * 0.5,
      bootTopRz = 6.4 + lR * 0.8 + sub;
    pBone(kRx, kRy, 9.8 + lR + sub, bootTopRx, bootTopRy, bootTopRz, 1.3, 1.25, blkR, blkG, blkB, cx, cy, 11);
    pBone(bootTopRx, bootTopRy, bootTopRz, fRx, fRy, 1.8 + lR * 0.6 + sub, 1.35, 1.1, redR, redG, redB, cx, cy, 12);
    pCell(bootTopRx, bootTopRy, bootTopRz - 0.3, 1.4, 1.4, blkR, blkG, blkB, cx, cy, 11);
    pBone(fRx, fRy, 1.2 + lR * 0.6 + sub, fRx + c * 2.3, fRy + s * 2.3, 0.95 + lR * 0.6 + sub, 1.2, 0.95, redHiR, redHiG, redHiB, cx, cy, 12);
    pBone(fRx + c * 2.3, fRy + s * 2.3, 0.9 + lR * 0.6 + sub, fRx + c * 3.1, fRy + s * 3.1, 0.75 + lR * 0.6 + sub, 0.9, 0.75, skR, skG, skB, cx, cy, 13);

    // Широкий багрово-красный пояс-оби на талии с плетёным верёвочным шнуром и свисающими спереди концами ленты
    const waistZ = hipZ + 0.6;
    pBone(x, y, waistZ, x + c * 0.15, y + s * 0.15, waistZ + 2.3, 2.45, 2.3, redR, redG, redB, cx, cy, 12);
    // Золотисто-коричневый верёвочный шнур поверх красного пояса
    pBone(x + c * 0.1, y + s * 0.1, waistZ + 1.3, x + c * 0.12, y + s * 0.12, waistZ + 1.9, 2.52, 2.5, 168, 126, 74, cx, cy, 13);
    // Узел и две свисающие спереди красные ленты пояса
    pCell(x + c * 2.4, y + s * 2.4, waistZ + 1.1, 0.95, 0.9, redHiR, redHiG, redHiB, cx, cy, 14);
    pBone(
      x + c * 2.4 - s * 0.6, y + s * 2.4 + c * 0.6, waistZ + 0.7,
      x + c * 2.8 - s * 0.9 + st * 0.1 * c, y + s * 2.8 + c * 0.9 + st * 0.1 * s, waistZ - 3.6,
      0.7, 0.85, redR, redG, redB, cx, cy, 12
    );
    pBone(
      x + c * 2.4 + s * 0.6, y + s * 2.4 - c * 0.6, waistZ + 0.7,
      x + c * 2.8 + s * 0.9 + st * 0.1 * c, y + s * 2.8 - c * 0.9 + st * 0.1 * s, waistZ - 3.8,
      0.7, 0.85, redHiR, redHiG, redHiB, cx, cy, 12
    );

    // Открытая полоска живота (светлая кожа от красного пояса до чёрного кроп-топа)
    const midriffZ0 = waistZ + 2.3;
    const midriffZ1 = midriffZ0 + 2.2;
    pBone(x + c * 0.15, y + s * 0.15, midriffZ0, x + c * 0.35, y + s * 0.35, midriffZ1, 2.22, 2.38, skR, skG, skB, cx, cy, 12);
    pCell(x + c * 2.2, y + s * 2.2, midriffZ0 + 0.9, 0.55, 0.55, 214, 168, 144, cx, cy, 10);

    // Чёрный кроп-топ с закрытой горловиной (американская пройма — открытые плечи)
    const shZ = hipZ + 10.4;
    pBone(x + c * 0.35, y + s * 0.35, midriffZ1, x + c * 0.65, y + s * 0.65, shZ, 2.45, 2.85, blkR, blkG, blkB, cx, cy, 12);
    // Сужающийся вверх воротник-стойка кроп-топа
    pBone(x + c * 0.65, y + s * 0.65, shZ - 0.2, x + c * 0.8, y + s * 0.8, shZ + 2.3, 1.85, 1.45, blkR, blkG, blkB, cx, cy, 13);

    // Выраженная грудь в облегающем чёрном топе с мягким глянцевым бликом (как на арте)
    const bustZ = midriffZ1 + 2.4;
    pCell(x + c * 2.2 - s * 1.3, y + s * 2.2 + c * 1.3, bustZ, 1.85, 1.75, blkR, blkG, blkB, cx, cy, 13);
    pCell(x + c * 2.2 + s * 1.3, y + s * 2.2 - c * 1.3, bustZ, 1.85, 1.75, blkR, blkG, blkB, cx, cy, 13);
    pBone(x + c * 2.5, y + s * 2.5, midriffZ1 + 0.8, x + c * 2.35, y + s * 2.35, bustZ + 1.3, 0.55, 0.55, 14, 16, 20, cx, cy, 9);
    pCell(x + c * 2.45 - s * 1.3, y + s * 2.45 + c * 1.3, bustZ + 0.45, 1.15, 1.1, blkHiR, blkHiG, blkHiB, cx, cy, 14);
    pCell(x + c * 2.45 + s * 1.3, y + s * 2.45 - c * 1.3, bustZ + 0.45, 1.15, 1.1, blkHiR, blkHiG, blkHiB, cx, cy, 14);

    // Две рукояти катан за спиной (торчат крест-накрест выше плеч)
    const backPlaneX = x - c * 2.2,
      backPlaneY = y - s * 2.2;
    pBone(backPlaneX - s * 1.2, backPlaneY + c * 1.2, shZ - 1.5, backPlaneX - s * 3.8 - c * 0.6, backPlaneY + c * 3.8 - s * 0.6, shZ + 3.6, 0.55, 0.55, 42, 44, 52, cx, cy, 12);
    pCell(backPlaneX - s * 3.9 - c * 0.6, backPlaneY + c * 3.9 - s * 0.6, shZ + 3.8, 0.7, 0.7, 198, 168, 92, cx, cy, 14);
    pBone(backPlaneX + s * 1.2, backPlaneY - c * 1.2, shZ - 1.5, backPlaneX + s * 3.8 - c * 0.6, backPlaneY - c * 3.8 - s * 0.6, shZ + 3.6, 0.55, 0.55, 42, 44, 52, cx, cy, 12);
    pCell(backPlaneX + s * 3.9 - c * 0.6, backPlaneY - c * 3.9 - s * 0.6, shZ + 3.8, 0.7, 0.7, 198, 168, 92, cx, cy, 14);

    // Открытое лицо, красные глаза и висячие серьги
    const headZ = shZ + 2.3;
    const hx = x + c * 0.95,
      hy = y + s * 0.95;
    pBone(hx, hy, headZ, hx, hy, headZ + 4.0, 1.9, 1.8, skR, skG, skB, cx, cy, 13);

    // Красные глаза
    pCell(hx + c * 1.85 - s * 0.75, hy + s * 1.85 + c * 0.75, headZ + 2.5, 0.55, 0.55, 224, 46, 62, cx, cy, 14);
    pCell(hx + c * 1.85 + s * 0.75, hy + s * 1.85 - c * 0.75, headZ + 2.5, 0.55, 0.55, 224, 46, 62, cx, cy, 14);

    // Короткие ушки и красные висячие серьги
    pBone(hx - s * 1.7, hy + c * 1.7, headZ + 2.3, hx - s * 2.4 - c * 0.8, hy + c * 2.4 - s * 0.8, headZ + 2.8, 0.5, 0.25, skR, skG, skB, cx, cy, 12);
    pBone(hx + s * 1.7, hy - c * 1.7, headZ + 2.3, hx + s * 2.4 - c * 0.8, hy - c * 2.4 - s * 0.8, headZ + 2.8, 0.5, 0.25, skR, skG, skB, cx, cy, 12);
    pCell(hx - s * 1.9, hy + c * 1.9, headZ + 1.2, 0.45, 0.45, redHiR, redHiG, redHiB, cx, cy, 14);
    pCell(hx + s * 1.9, hy - c * 1.9, headZ + 1.2, 0.45, 0.45, redHiR, redHiG, redHiB, cx, cy, 14);

    // Чёрно-фиолетовые волосы: плотный купол + ровная прямая чёлка до бровей + длинное полотно строго за спиной
    pBone(hx - c * 0.2, hy - s * 0.2, headZ + 3.2, hx - c * 0.15, hy - s * 0.15, headZ + 5.1, 2.2, 1.85, hairR, hairG, hairB, cx, cy, 13);
    // Ровная прямая чёлка на лбу
    pBone(hx + c * 1.55 - s * 1.15, hy + s * 1.55 + c * 1.15, headZ + 3.4, hx + c * 1.55 + s * 1.15, hy + s * 1.55 - c * 1.15, headZ + 3.4, 0.75, 0.75, hairR, hairG, hairB, cx, cy, 13);
    // Боковые обрамляющие пряди по бокам лица до ключиц
    pBone(hx + c * 0.4 - s * 1.75, hy + s * 0.4 + c * 1.75, headZ + 3.6, hx + c * 0.6 - s * 1.85, hy + s * 0.6 + c * 1.85, shZ + 0.2, 0.65, 0.45, hairR, hairG, hairB, cx, cy, 12);
    pBone(hx + c * 0.4 + s * 1.75, hy + s * 0.4 - c * 1.75, headZ + 3.6, hx + c * 0.6 + s * 1.85, hy + s * 0.6 - c * 1.85, shZ + 0.2, 0.65, 0.45, hairR, hairG, hairB, cx, cy, 12);

    // Длинное прямое полотно чёрных волос строго позади спины (не проходит сквозь грудь и тело)
    const backTopX = hx - c * 1.5,
      backTopY = hy - s * 1.5;
    const backMidX = x - c * 2.8,
      backMidY = y - s * 2.8;
    const backLowX = x - c * 3.2 + w.x * 0.75,
backLowY = y - s * 3.2 + w.y * 0.75;
pBone(backTopX, backTopY, headZ + 3.8, backMidX, backMidY, hipZ + 5.2, 2.2, 2.1, hairR, hairG, hairB, cx, cy, 12);
pBone(backMidX, backMidY, hipZ + 5.2, backLowX, backLowY, hipZ + 0.8 + fl * 0.25, 2.05, 1.65, hairR, hairG, hairB, cx, cy, 11);
// Открытые плечи + приспущенные объёмные красные рукава-доспехи + чёрные длинные перчатки с красными манжетами
const sLx = x + c * 0.65 - s * 3.2,
sLy = y + s * 0.65 + c * 3.2;
const eLx = sLx - c * 0.4 - s * 1.15,
eLy = sLy - s * 0.4 + c * 1.15;
const hndLx = eLx + c * 2.5 - s * 0.35,
hndLy = eLy + s * 2.5 + c * 0.35;
// Открытое плечо (светлая кожа) + объёмный красный самурайский налокотник/рукав ниже плеча
pBone(sLx, sLy, shZ - 0.3, (sLx + eLx) * 0.5, (sLy + eLy) * 0.5, shZ - 2.4, 1.1, 1.0, skR, skG, skB, cx, cy, 11);
pBone((sLx + eLx) * 0.5, (sLy + eLy) * 0.5, shZ - 2.2, eLx, eLy, shZ - 4.8, 1.75, 1.65, redR, redG, redB, cx, cy, 13);
pCell(eLx, eLy, shZ - 3.6, 1.7, 1.65, redHiR, redHiG, redHiB, cx, cy, 13);
// Чёрная перчатка и красный наруч на предплечье
pBone(eLx, eLy, shZ - 4.8, hndLx, hndLy, shZ - 6.8, 0.95, 0.8, blkR, blkG, blkB, cx, cy, 12);
pBone((eLx + hndLx) * 0.5, (eLy + hndLy) * 0.5, shZ - 5.6, hndLx, hndLy, shZ - 6.8, 1.05, 0.9, redR, redG, redB, cx, cy, 13);
// Правая бросковая рука в том же стиле
const throwAnim = pl.throwAnim || 0;
const thrSwing = Math.sin(throwAnim * Math.PI);
const sRx = x + c * 0.65 + s * 3.2,
sRy = y + s * 0.65 - c * 3.2;
const eRx = sRx + c * (1.0 + thrSwing * 1.9) + s * 1.0,
eRy = sRy + s * (1.0 + thrSwing * 1.9) - c * 1.0;
const hndRx = eRx + c * (2.4 + thrSwing * 3.1),
hndRy = eRy + s * (2.4 + thrSwing * 3.1);
pBone(sRx, sRy, shZ - 0.3, (sRx + eRx) * 0.5, (sRy + eRy) * 0.5, shZ - 2.3 + thrSwing * 0.7, 1.1, 1.0, skR, skG, skB, cx, cy, 11);
pBone((sRx + eRx) * 0.5, (sRy + eRy) * 0.5, shZ - 2.1 + thrSwing * 0.7, eRx, eRy, shZ - 4.6 + thrSwing * 1.4, 1.75, 1.65, redR, redG, redB, cx, cy, 13);
pCell(eRx, eRy, shZ - 3.4 + thrSwing * 1.1, 1.7, 1.65, redHiR, redHiG, redHiB, cx, cy, 13);
pBone(eRx, eRy, shZ - 4.6 + thrSwing * 1.4, hndRx, hndRy, shZ - 6.4 + thrSwing * 1.8, 0.95, 0.8, blkR, blkG, blkB, cx, cy, 12);
pBone((eRx + hndRx) * 0.5, (eRy + hndRy) * 0.5, shZ - 5.4 + thrSwing * 1.6, hndRx, hndRy, shZ - 6.4 + thrSwing * 1.8, 1.05, 0.9, redR, redG, redB, cx, cy, 13);
// Розовый сюрикен в пальцах перед броском
if (throwAnim < 0.35) {
const shZ0 = shZ - 6.1;
pBone(hndRx - s * 2.0, hndRy + c * 2.0, shZ0, hndRx + s * 2.0, hndRy - c * 2.0, shZ0, 0.55, 0.55, 255, 86, 168, cx, cy, 14);
pBone(hndRx - c * 2.0, hndRy - s * 2.0, shZ0, hndRx + c * 2.0, hndRy + s * 2.0, shZ0, 0.55, 0.55, 255, 86, 168, cx, cy, 14);
}
}
return drawNinja;
}