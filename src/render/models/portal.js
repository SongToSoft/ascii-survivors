export const PORTAL_POS = { x: -26, y: -26 };

export function createDrawPortal(rasterizer) {
  const {
    pShadow,
    pCell,
    pBone
  } = rasterizer;

  function drawPortal(cx, cy, wind, tm) {
    const px = PORTAL_POS.x,
      py = PORTAL_POS.y;

    // Ориентация арки лицом в сторону старта героя (0, 0)
    const nx = 0.7071,
      ny = 0.7071; // нормаль вперёд (к старту)
    const tx = -0.7071,
      ty = 0.7071; // вектор ширины арки (влево-вправо)

    pShadow(px, py, 24, 0.45, cx, cy);

    // Палитра древнего замшелого камня и бирюзово-фиолетовой магии портала
    const stnR = 78, stnG = 84, stnB = 96;
    const stnHiR = 108, stnHiG = 116, stnHiB = 130;
    const mshR = 56, mshG = 94, mshB = 64;
    const runeR = 96, runeG = 228, runeB = 255;

    // 1. Ступенчатый каменный постамент
    pBone(px - tx * 16, py - ty * 16, 1.5, px + tx * 16, py + ty * 16, 1.5, 4.2, 4.2, stnR, stnG, stnB, cx, cy, 9);
    pBone(px - tx * 13.5, py - ty * 13.5, 3.6, px + tx * 13.5, py + ty * 13.5, 3.6, 3.2, 3.2, stnHiR, stnHiG, stnHiB, cx, cy, 10);

    // 2. Две массивные каменные колонны слева и справа
    const halfSpan = 11.5;
    const colH = 34;
    for (let side = -1; side <= 1; side += 2) {
      const bx = px + tx * halfSpan * side;
      const by = py + ty * halfSpan * side;

      // База, ствол и капитель колонны
      pBone(bx, by, 4.0, bx, by, 8.5, 3.6, 3.1, stnHiR, stnHiG, stnHiB, cx, cy, 10);
      pBone(bx, by, 8.5, bx, by, colH, 2.85, 2.65, stnR, stnG, stnB, cx, cy, 10);
      pBone(bx, by, colH, bx, by, colH + 3.2, 3.1, 3.6, stnHiR, stnHiG, stnHiB, cx, cy, 11);

      // Пятна мха на камне
      pCell(bx - nx * 1.6, by - ny * 1.6, 12 + side * 3, 1.8, 1.6, mshR, mshG, mshB, cx, cy, 9);

      // Светящиеся голубые руны на лицевой стороне колонн
      const pulse = 0.72 + Math.sin(tm * 4.5 + side * 1.4) * 0.28;
      for (let r = 0; r < 3; r++) {
        const rz = 12 + r * 7.2;
        pCell(
          bx + nx * 2.4, by + ny * 2.4, rz,
          0.95, 1.2,
          Math.round(runeR * pulse), Math.round(runeG * pulse), Math.round(runeB * pulse),
          cx, cy, 14
        );
      }
    }

    // 3. Верхняя каменная перемычка (арка) с замковым рунным камнем
    const archZ = colH + 3.8;
    pBone(
      px - tx * (halfSpan + 2.8), py - ty * (halfSpan + 2.8), archZ,
      px + tx * (halfSpan + 2.8), py + ty * (halfSpan + 2.8), archZ,
      3.1, 3.1, stnHiR, stnHiG, stnHiB, cx, cy, 11
    );
    pBone(
      px - tx * (halfSpan - 1.5), py - ty * (halfSpan - 1.5), archZ + 2.6,
      px + tx * (halfSpan - 1.5), py + ty * (halfSpan - 1.5), archZ + 2.6,
      2.2, 2.2, stnR, stnG, stnB, cx, cy, 10
    );
    // Центральный рунный кристалл в замке арки
    const keyPulse = 0.78 + Math.sin(tm * 6.0) * 0.22;
    pCell(
      px + nx * 2.6, py + ny * 2.6, archZ + 0.5,
      1.85, 2.1,
      Math.round(120 * keyPulse), Math.round(235 * keyPulse), 255,
      cx, cy, 14
    );

    // 4. Энергетический вихрь внутри портала (вращающиеся спиральные лучи и сияющее ядро)
    const centerZ = 19.5;
    const rx = 8.4,
      rz = 13.2;

    // Внешняя мерцающая кромка энергии вдоль арки
    const ringSteps = 18;
    for (let i = 0; i < ringSteps; i++) {
      const a = (i / ringSteps) * Math.PI * 2 + tm * 1.4;
      const u = Math.cos(a) * rx;
      const v = Math.sin(a) * rz;
      const wx = px + tx * u + wind.x * 0.5;
      const wy = py + ty * u + wind.y * 0.5;
      const wz = centerZ + v;
      const flick = 0.7 + Math.sin(tm * 9 + i * 1.7) * 0.3;
      pCell(
        wx, wy, wz,
        1.75, 1.75,
        Math.round(74 * flick), Math.round(188 * flick), Math.round(255 * flick),
        cx, cy, 13
      );
    }

    // Вращающиеся спиральные рукава вихря
    const arms = 3;
    for (let arm = 0; arm < arms; arm++) {
      const baseA = tm * 3.1 + (arm * Math.PI * 2) / arms;
      for (let s = 1; s <= 4; s++) {
        const t = s / 4;
        const a = baseA + t * 1.15;
        const u = Math.cos(a) * (rx * 0.85 * t);
        const v = Math.sin(a) * (rz * 0.85 * t);
        const wx = px + tx * u + nx * 0.3;
        const wy = py + ty * u + ny * 0.3;
        const wz = centerZ + v;
        const rCol = Math.round(115 + (1 - t) * 95);
        const gCol = Math.round(165 + (1 - t) * 85);
        pCell(wx, wy, wz, 1.6 - t * 0.35, 1.6 - t * 0.35, rCol, gCol, 255, cx, cy, 14);
      }
    }

    // Яркое пульсирующее ядро в центре портала
    const corePulse = 2.4 + Math.sin(tm * 8.5) * 0.45;
    pCell(px + nx * 0.5, py + ny * 0.5, centerZ, corePulse * 1.25, corePulse * 1.45, 130, 215, 255, cx, cy, 13);
    pCell(px + nx * 0.7, py + ny * 0.7, centerZ, corePulse * 0.75, corePulse * 0.9, 232, 250, 255, cx, cy, 14);
  }

  return drawPortal;
}
