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

    // Атлетичные пропорции и естественный шаг (~7.5 голов в рост)
    const st = Math.sin(wp) * 5.8;
    const lL = Math.max(0, Math.cos(wp)) * 3.1;
    const lR = Math.max(0, -Math.cos(wp)) * 3.1;
    const bob = Math.abs(Math.sin(wp)) * 0.45;

    // Палитра с референса: белоснежный костюм, мятно-бирюзовые волосы с двумя рожками-пучками, серо-голубые ботинки и красный шест с золотом
    const skR = 244, skG = 204, skB = 178;
    const hairR = 114, hairG = 218, hairB = 178;
    const hairHiR = 148, hairHiG = 238, hairHiB = 202;
    const whtR = 236, whtG = 240, whtB = 248;
    const whtShR = 204, whtShG = 212, whtShB = 228;
    const wrpR = 222, wrpG = 228, wrpB = 238;
    const botR = 152, botG = 166, botB = 180;
    const stfR = 198, stfG = 66, stfB = 34;
    const capR = 46, capG = 42, capB = 38;
    const gldR = 216, gldG = 184, gldB = 64;

    const hipZ = 17.4 + sub + bob;

    // Таз в свободных белых штанах
    pBone(x - s * 2.2, y + c * 2.2, hipZ, x + s * 2.2, y - c * 2.2, hipZ, 2.25, 2.25, whtR, whtG, whtB, cx, cy, 12);

    // Левая нога: широкие белые штаны -> белые обмотки-бинты на голени -> серо-голубой ботинок
    const hLx = x - s * 2.3,
      hLy = y + c * 2.3;
    const kLx = hLx + c * (st * 0.6 + 1.0),
      kLy = hLy + s * (st * 0.6 + 1.0),
      kLz = 9.8 + lL + sub;
    const fLx = hLx + c * st,
      fLy = hLy + s * st,
      fLz = 1.5 + lL * 0.55 + sub;

    const kneeLowLx = kLx * 0.72 + fLx * 0.28,
      kneeLowLy = kLy * 0.72 + fLy * 0.28,
      kneeLowLz = kLz * 0.72 + fLz * 0.28;
    const bootTopLx = kLx * 0.28 + fLx * 0.72,
      bootTopLy = kLy * 0.28 + fLy * 0.72,
      bootTopLz = kLz * 0.28 + fLz * 0.72;

    pBone(hLx, hLy, hipZ, kLx, kLy, kLz, 2.35, 2.1, whtR, whtG, whtB, cx, cy, 12);
    pBone(kLx, kLy, kLz, kneeLowLx, kneeLowLy, kneeLowLz, 2.05, 1.55, whtShR, whtShG, whtShB, cx, cy, 12);
    pBone(kneeLowLx, kneeLowLy, kneeLowLz, bootTopLx, bootTopLy, bootTopLz, 1.15, 1.05, wrpR, wrpG, wrpB, cx, cy, 11);
    pBone(bootTopLx, bootTopLy, bootTopLz, fLx, fLy, fLz, 1.35, 1.2, botR, botG, botB, cx, cy, 12);
    pBone(fLx, fLy, 1.1 + lL * 0.55 + sub, fLx + c * 3.1, fLy + s * 3.1, 0.8 + lL * 0.55 + sub, 1.25, 0.9, botR, botG, botB, cx, cy, 12);

    // Правая нога
    const hRx = x + s * 2.3,
      hRy = y - c * 2.3;
    const kRx = hRx - c * (st * 0.6) + c * 1.0,
      kRy = hRy - s * (st * 0.6) + s * 1.0,
      kRz = 9.8 + lR + sub;
    const fRx = hRx - c * st,
      fRy = hRy - s * st,
      fRz = 1.5 + lR * 0.55 + sub;

    const kneeLowRx = kRx * 0.72 + fRx * 0.28,
      kneeLowRy = kRy * 0.72 + fRy * 0.28,
      kneeLowRz = kRz * 0.72 + fRz * 0.28;
    const bootTopRx = kRx * 0.28 + fRx * 0.72,
      bootTopRy = kRy * 0.28 + fRy * 0.72,
      bootTopRz = kRz * 0.28 + fRz * 0.72;

    pBone(hRx, hRy, hipZ, kRx, kRy, kRz, 2.35, 2.1, whtR, whtG, whtB, cx, cy, 12);
    pBone(kRx, kRy, kRz, kneeLowRx, kneeLowRy, kneeLowRz, 2.05, 1.55, whtShR, whtShG, whtShB, cx, cy, 12);
    pBone(kneeLowRx, kneeLowRy, kneeLowRz, bootTopRx, bootTopRy, bootTopRz, 1.15, 1.05, wrpR, wrpG, wrpB, cx, cy, 11);
    pBone(bootTopRx, bootTopRy, bootTopRz, fRx, fRy, fRz, 1.35, 1.2, botR, botG, botB, cx, cy, 12);
    pBone(fRx, fRy, 1.1 + lR * 0.55 + sub, fRx + c * 3.1, fRy + s * 3.1, 0.8 + lR * 0.55 + sub, 1.25, 0.9, botR, botG, botB, cx, cy, 12);

    // Закруглённый подол белой туники спереди и сзади + складки на поясе
    pBone(x + c * 1.8, y + s * 1.8, hipZ + 0.6, x + c * 2.2, y + s * 2.2, hipZ - 3.4, 2.25, 0.85, whtR, whtG, whtB, cx, cy, 13);
    pBone(x - c * 1.8, y - s * 1.8, hipZ + 0.6, x - c * 2.2, y - s * 2.2, hipZ - 3.4, 2.25, 0.85, whtShR, whtShG, whtShB, cx, cy, 12);

    // Торс в свободной белоснежной тунике со складками на талии и широким высоким воротом-хомутом
    const shZ = hipZ + 9.8;
    pBone(x, y, hipZ + 0.5, x + c * 0.4, y + s * 0.4, shZ, 2.75, 3.85, whtR, whtG, whtB, cx, cy, 13);
    pBone(x, y, hipZ + 0.6, x + c * 0.15, y + s * 0.15, hipZ + 2.2, 2.85, 2.8, whtShR, whtShG, whtShB, cx, cy, 12);
    pBone(x + c * 0.4, y + s * 0.4, shZ - 0.5, x + c * 0.6, y + s * 0.6, shZ + 1.6, 2.95, 2.55, whtR, whtG, whtB, cx, cy, 13);
    pBone(x + c * 0.45, y + s * 0.45, shZ + 0.4, x + c * 0.55, y + s * 0.55, shZ + 1.0, 3.0, 2.85, whtShR, whtShG, whtShB, cx, cy, 12);

    // Голова и бирюзовые глаза (верх черепа ниже линии волос, чтобы при движении не было проплешин)
    const headZ = shZ + 1.7;
    const hx = x + c * 0.75,
      hy = y + s * 0.75;
    pBone(hx, hy, headZ, hx, hy, headZ + 3.2, 1.88, 1.75, skR, skG, skB, cx, cy, 13);
    pCell(hx + c * 1.82 - s * 0.72, hy + s * 1.82 + c * 0.72, headZ + 2.35, 0.52, 0.52, 54, 178, 148, cx, cy, 14);
    pCell(hx + c * 1.82 + s * 0.72, hy + s * 1.82 - c * 0.72, headZ + 2.35, 0.52, 0.52, 54, 178, 148, cx, cy, 14);

    // Густая монолитная шапка мятно-бирюзовых волос без проплешин + два перевязанных рожка-пучка на макушке
    pBone(hx - c * 0.35, hy - s * 0.35, headZ + 2.6, hx - c * 0.25, hy - s * 0.25, headZ + 5.1, 2.48, 2.08, hairR, hairG, hairB, cx, cy, 13);
    // Плотный затылочный слой волос до шеи, полностью закрывающий заднюю часть головы
    pBone(hx - c * 1.15, hy - s * 1.15, headZ + 3.9, hx - c * 1.65, hy - s * 1.65, headZ + 0.6, 2.3, 1.95, hairR, hairG, hairB, cx, cy, 12);

    // Острые растрёпанные пряди по бокам и сзади головы
    pBone(hx - s * 1.4, hy + c * 1.4, headZ + 3.6, hx - s * 3.5 - c * 0.6, hy + c * 3.5 - s * 0.6, headZ + 4.4, 1.25, 0.35, hairHiR, hairHiG, hairHiB, cx, cy, 13);
    pBone(hx + s * 1.4, hy - c * 1.4, headZ + 3.6, hx + s * 3.5 - c * 0.6, hy - c * 3.5 - s * 0.6, headZ + 4.4, 1.25, 0.35, hairHiR, hairHiG, hairHiB, cx, cy, 13);
    pBone(hx - s * 1.35, hy + c * 1.35, headZ + 2.8, hx - s * 3.2 - c * 0.9, hy + c * 3.2 - s * 0.9, headZ + 1.9, 1.15, 0.35, hairR, hairG, hairB, cx, cy, 12);
    pBone(hx + s * 1.35, hy - c * 1.35, headZ + 2.8, hx + s * 3.2 - c * 0.9, hy - c * 3.2 - s * 0.9, headZ + 1.9, 1.15, 0.35, hairR, hairG, hairB, cx, cy, 12);
    pBone(hx - c * 1.3, hy - s * 1.3, headZ + 3.5, hx - c * 3.1, hy - s * 3.1, headZ + 2.4, 1.75, 0.65, hairR, hairG, hairB, cx, cy, 11);

    // Пышная рваная чёлка на лбу (перекрывает линию роста волос спереди)
    pBone(hx + c * 1.35 - s * 1.25, hy + s * 1.35 + c * 1.25, headZ + 3.35, hx + c * 1.35 + s * 1.25, hy + s * 1.35 - c * 1.25, headZ + 3.35, 0.95, 0.95, hairR, hairG, hairB, cx, cy, 13);
    pBone(hx + c * 0.8 - s * 0.6, hy + s * 0.8 + c * 0.6, headZ + 4.2, hx + c * 1.95 - s * 0.8, hy + s * 1.95 + c * 0.8, headZ + 2.8, 0.8, 0.25, hairHiR, hairHiG, hairHiB, cx, cy, 13);
    pBone(hx + c * 0.8 + s * 0.6, hy + s * 0.8 - c * 0.6, headZ + 4.2, hx + c * 1.95 + s * 0.8, hy + s * 1.95 - c * 0.8, headZ + 2.8, 0.8, 0.25, hairHiR, hairHiG, hairHiB, cx, cy, 13);

    // Два перевязанных бирюзовых рожка-пучка на макушке
    pBone(hx - s * 1.0, hy + c * 1.0, headZ + 4.6, hx - s * 2.1 - c * 0.3, hy + c * 2.1 - s * 0.3, headZ + 7.4, 0.9, 0.55, hairHiR, hairHiG, hairHiB, cx, cy, 14);
    pCell(hx - s * 1.5 - c * 0.15, hy + c * 1.5 - s * 0.15, headZ + 5.9, 0.85, 0.85, 72, 168, 134, cx, cy, 14);
    pBone(hx + s * 1.0, hy - c * 1.0, headZ + 4.6, hx + s * 2.1 - c * 0.3, hy - c * 2.1 - s * 0.3, headZ + 7.4, 0.9, 0.55, hairHiR, hairHiG, hairHiB, cx, cy, 14);
    pCell(hx + s * 1.5 - c * 0.15, hy - c * 1.5 - s * 0.15, headZ + 5.9, 0.85, 0.85, 72, 168, 134, cx, cy, 14);

    // Руки в широких белых рукавах до локтя, забинтованные предплечья и красный боевой шест с золотыми наконечниками
    const cast = pl.castAnim || 0;
    const lift = Math.sin(cast * Math.PI) * 3.8;

    const sRx = x + c * 0.4 + s * 3.8,
      sRy = y + s * 0.4 - c * 3.8;
    const eRx = sRx + c * 0.6 + s * 1.5,
      eRy = sRy + s * 0.6 - c * 1.5;
    const hndRx = eRx + c * (2.4 + lift * 0.6) + s * 0.2,
      hndRy = eRy + s * (2.4 + lift * 0.6) - c * 0.2;
    const hndRz = shZ - 6.6 + lift * 1.1;
    pBone(sRx, sRy, shZ - 0.7, eRx, eRy, shZ - 4.4 + lift * 0.4, 1.85, 1.95, whtR, whtG, whtB, cx, cy, 12);
    pBone(eRx, eRy, shZ - 4.4 + lift * 0.4, hndRx, hndRy, hndRz, 1.05, 0.9, wrpR, wrpG, wrpB, cx, cy, 12);
    pCell(hndRx, hndRy, hndRz, 1.0, 1.0, skR, skG, skB, cx, cy, 13);

    const sLx = x + c * 0.4 - s * 3.8,
      sLy = y + s * 0.4 + c * 3.8;
    const eLx = sLx + c * 0.5 - s * 1.5,
      eLy = sLy + s * 0.5 + c * 1.5;
    const hndLx = eLx + c * 2.1 - s * 0.4,
      hndLy = eLy + s * 2.1 + c * 0.4;
    const hndLz = shZ - 6.8 + lift * 0.7;
    pBone(sLx, sLy, shZ - 0.7, eLx, eLy, shZ - 4.4 + lift * 0.3, 1.85, 1.95, whtR, whtG, whtB, cx, cy, 12);
    pBone(eLx, eLy, shZ - 4.4 + lift * 0.3, hndLx, hndLy, hndLz, 1.05, 0.9, wrpR, wrpG, wrpB, cx, cy, 12);
    pCell(hndLx, hndLy, hndLz, 1.0, 1.0, skR, skG, skB, cx, cy, 13);

    const stBotX = hndLx + c * 3.2 - s * 0.6,
      stBotY = hndLy + s * 3.2 + c * 0.6,
      stBotZ = 2.2 + lift * 0.8 + sub;
    const stTopX = hndLx - c * 3.6 - s * 1.4,
      stTopY = hndLy - s * 3.6 + c * 1.4,
      stTopZ = shZ + 8.8 + lift * 0.9;
    pBone(stBotX, stBotY, stBotZ, stTopX, stTopY, stTopZ, 0.9, 0.9, stfR, stfG, stfB, cx, cy, 12);

pBone(stBotX, stBotY, stBotZ, stBotX - c * 1.1 - s * 0.1, stBotY - s * 1.1 + c * 0.1, stBotZ + 2.4, 1.0, 1.0, capR, capG, capB, cx, cy, 13);
pCell(stBotX, stBotY, stBotZ - 0.3, 1.15, 1.15, gldR, gldG, gldB, cx, cy, 14);
pBone(stTopX, stTopY, stTopZ, stTopX + c * 1.1 + s * 0.1, stTopY + s * 1.1 - c * 0.1, stTopZ - 2.4, 1.0, 1.0, capR, capG, capB, cx, cy, 13);
pCell(stTopX, stTopY, stTopZ + 0.3, 1.15, 1.15, gldR, gldG, gldB, cx, cy, 14);
}
return drawMage;
}