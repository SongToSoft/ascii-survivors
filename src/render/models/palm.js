export function createDrawPalm(rasterizer) {
  const {
    pShadow,
    pCell,
    pBone
  } = rasterizer;

  function drawPalm(o, cx, cy, wind, tm) {
    const {
      x,
      y,
      sc = 1,
      ph = 0,
      lean = 0.25
    } = o;

    pShadow(x, y, 13 * sc, 0.36, cx, cy);

    // Палитра пальмы: тёплый кольчатый ствол, золотисто-коричневые кокосы и сочные изумрудно-оливковые листья
    const trkDkR = 118, trkDkG = 82, trkDkB = 50;
    const trkHiR = 154, trkHiG = 112, trkHiB = 68;
    const nutR = 92, nutG = 58, nutB = 34;
    const lfDkR = 46, lfDkG = 118, lfDkB = 48;
    const lfR = 72, lfG = 156, lfB = 58;
    const lfHiR = 114, lfHiG = 188, lfHiB = 72;

    const sway = Math.sin(tm * 1.9 + ph) * 1.6 * sc;
    const leanX = Math.cos(ph) * 5.2 * lean * sc;
    const leanY = Math.sin(ph) * 5.2 * lean * sc;

    // 1. Изогнутый ствол пальмы из 4 сегментов с кольцами коры
    const hTotal = 34 * sc;
    let px0 = x,
      py0 = y,
      pz0 = 0;
    const segs = 4;
    for (let s = 1; s <= segs; s++) {
      const t = s / segs;
      const curve = t * t;
      const px1 = x + leanX * curve + (wind.x * 1.4 + sway) * curve;
      const py1 = y + leanY * curve + (wind.y * 1.4 + sway * 0.6) * curve;
      const pz1 = hTotal * t;
      const r0 = (1.85 - (s - 1) * 0.22) * sc;
      const r1 = (1.85 - s * 0.22) * sc;

      pBone(
        px0, py0, pz0, px1, py1, pz1,
        r0, r1,
        s % 2 === 0 ? trkHiR : trkDkR,
        s % 2 === 0 ? trkHiG : trkDkG,
        s % 2 === 0 ? trkHiB : trkDkB,
        cx, cy, 9
      );
      px0 = px1;
      py0 = py1;
      pz0 = pz1;
    }

    // 2. Гроздья кокосов под самой кроной
    pCell(px0 + 1.2 * sc, py0 - 0.8 * sc, pz0 - 1.4 * sc, 1.35 * sc, 1.35 * sc, nutR, nutG, nutB, cx, cy, 11);
    pCell(px0 - 1.1 * sc, py0 + 1.0 * sc, pz0 - 1.6 * sc, 1.35 * sc, 1.35 * sc, nutR, nutG, nutB, cx, cy, 11);
    pCell(px0 + 0.3 * sc, py0 + 1.3 * sc, pz0 - 1.2 * sc, 1.25 * sc, 1.25 * sc, nutR, nutG, nutB, cx, cy, 11);

    // 3. Пышная раскидистая крона из 7 дугообразных пальмовых ветвей
    const fronds = 7;
    for (let f = 0; f < fronds; f++) {
      const ang = ph + (f / fronds) * Math.PI * 2;
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      const flutter = Math.sin(tm * 3.2 + ph + f * 1.3) * 0.8 * sc;

      const reach = (11.5 + (f % 2) * 2.2) * sc;
      const midX = px0 + dx * (reach * 0.55) + wind.x * 0.9;
      const midY = py0 + dy * (reach * 0.55) + wind.y * 0.9;
      const midZ = pz0 + 3.2 * sc + flutter * 0.5;

      const tipX = px0 + dx * reach + wind.x * 1.8;
      const tipY = py0 + dy * reach + wind.y * 1.8;
      const tipZ = pz0 - 3.6 * sc + flutter;

      // Центральная жилка и широкие перистые листья ветви
      pBone(px0, py0, pz0, midX, midY, midZ, 1.3 * sc, 1.7 * sc, lfR, lfG, lfB, cx, cy, 12);
      pBone(midX, midY, midZ, tipX, tipY, tipZ, 1.65 * sc, 0.45 * sc, f % 2 === 0 ? lfHiR : lfDkR, f % 2 === 0 ? lfHiG : lfDkG, f % 2 === 0 ? lfHiB : lfDkB, cx, cy, 13);
    }
  }

  return drawPalm;
}
