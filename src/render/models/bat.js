export function createDrawBat(rasterizer, pl) {
  const {
    pCell,
    pBone
  } = rasterizer;

  function drawBat(e, cx, cy) {
    const ang = Math.atan2(pl.y - e.y, pl.x - e.x);
    const c = Math.cos(ang),
      s = Math.sin(ang);

    const atk = e.atkAnim || 0;
    const lunge = Math.sin(atk * Math.PI) * 3.2;
    const bx = e.x + c * lunge,
      by = e.y + s * lunge;

    // Фаза взмаха крыльев с запаздыванием кончиков
    const flapPhase = e.phase * 2.2;
    const flMid = Math.sin(flapPhase) * 3.6;
    const flTip = Math.sin(flapPhase - 0.55) * 6.8;
    const bz = 23.5 + Math.cos(flapPhase) * 1.8 - Math.sin(atk * Math.PI) * 2.4;

    // Анатомическое тело: брюшко -> пушистая грудная клетка -> голова с ушками и клыками
    pBone(bx - c * 2.6, by - s * 2.6, bz - 1.2, bx + c * 1.4, by + s * 1.4, bz + 0.5, 1.35, 2.05, 86, 54, 112, cx, cy, 12, true);
    // Голова и мордочка
    const hx = bx + c * 2.4,
      hy = by + s * 2.4,
      hz = bz + 1.2;
    pCell(hx, hy, hz, 1.75, 1.7, 104, 66, 134, cx, cy, 13);
    // Острые треугольные уши летучей мыши
    pBone(hx - s * 1.1, hy + c * 1.1, hz + 0.8, hx - s * 1.9 - c * 0.5, hy + c * 1.9 - s * 0.5, hz + 3.4, 0.75, 0.25, 118, 76, 150, cx, cy, 12);
    pBone(hx + s * 1.1, hy - c * 1.1, hz + 0.8, hx + s * 1.9 - c * 0.5, hy - c * 1.9 - s * 0.5, hz + 3.4, 0.75, 0.25, 118, 76, 150, cx, cy, 12);
    // Светящиеся глаза и белые клыки
    pCell(hx + c * 1.4 - s * 0.65, hy + s * 1.4 + c * 0.65, hz + 0.3, 0.45, 0.45, 255, 198, 74, cx, cy, 14);
    pCell(hx + c * 1.4 + s * 0.65, hy + s * 1.4 - c * 0.65, hz + 0.3, 0.45, 0.45, 255, 198, 74, cx, cy, 14);
    pCell(hx + c * 1.6 - s * 0.45, hy + s * 1.6 + c * 0.45, hz - 0.8, 0.35, 0.35, 245, 248, 255, cx, cy, 14);
    pCell(hx + c * 1.6 + s * 0.45, hy + s * 1.6 - c * 0.45, hz - 0.8, 0.35, 0.35, 245, 248, 255, cx, cy, 14);

    // Задние лапки
    pBone(bx - c * 2.4 - s * 1.0, by - s * 2.4 + c * 1.0, bz - 1.2, bx - c * 4.2 - s * 1.3, by - s * 4.2 + c * 1.3, bz - 2.4, 0.45, 0.35, 72, 46, 94, cx, cy, 10);
    pBone(bx - c * 2.4 + s * 1.0, by - s * 2.4 - c * 1.0, bz - 1.2, bx - c * 4.2 + s * 1.3, by - s * 4.2 - c * 1.3, bz - 2.4, 0.45, 0.35, 72, 46, 94, cx, cy, 10);

    // Отрисовка обоих суставчатых перепончатых крыльев (side = -1 левое, +1 правое)
    for (let side = -1; side <= 1; side += 2) {
      const rx = -s * side,
        ry = c * side;

      // 1. Плечо -> кистевой сгиб крыла (вынесен чуть вперёд)
      const shX = bx + c * 0.6 + rx * 1.6;
      const shY = by + s * 0.6 + ry * 1.6;
      const wrX = bx + c * 2.2 + rx * 6.8;
      const wrY = by + s * 2.2 + ry * 6.8;
      const wrZ = bz + 0.6 + flMid;

      // Костяной каркас плеча + коготь на сгибе крыла
      pBone(shX, shY, bz + 0.3, wrX, wrY, wrZ, 0.85, 0.65, 118, 74, 152, cx, cy, 12);
      pCell(wrX + c * 0.8, wrY + s * 0.8, wrZ + 0.3, 0.45, 0.45, 215, 205, 225, cx, cy, 13);

      // 2. Три луча пальцев крыла от кистевого сгиба к краям перепонки
      const tip1X = bx + c * 1.0 + rx * 14.5,
        tip1Y = by + s * 1.0 + ry * 14.5,
        tip1Z = bz + flTip;
      const tip2X = bx - c * 2.4 + rx * 12.2,
        tip2Y = by - s * 2.4 + ry * 12.2,
        tip2Z = bz - 0.8 + flTip * 0.78;
      const tip3X = bx - c * 4.6 + rx * 7.6,
        tip3Y = by - s * 4.6 + ry * 7.6,
        tip3Z = bz - 1.4 + flMid * 0.55;

      // Костяные спицы крыла
      pBone(wrX, wrY, wrZ, tip1X, tip1Y, tip1Z, 0.6, 0.25, 112, 70, 144, cx, cy, 11);
      pBone(wrX, wrY, wrZ, tip2X, tip2Y, tip2Z, 0.55, 0.25, 102, 62, 134, cx, cy, 10);
      pBone(wrX, wrY, wrZ, tip3X, tip3Y, tip3Z, 0.5, 0.25, 96, 58, 126, cx, cy, 10);

      // 3. Перепонка крыла, натянутая между корпусом, сгибом и лучами пальцев
      const mid12X = (tip1X + tip2X) * 0.5,
        mid12Y = (tip1Y + tip2Y) * 0.5,
        mid12Z = (tip1Z + tip2Z) * 0.5;
      const mid23X = (tip2X + tip3X) * 0.5,
        mid23Y = (tip2Y + tip3Y) * 0.5,
        mid23Z = (tip2Z + tip3Z) * 0.5;
      const bodyBackX = bx - c * 2.2 + rx * 1.5,
        bodyBackY = by - s * 2.2 + ry * 1.5;

      pBone((shX + wrX) * 0.5, (shY + wrY) * 0.5, (bz + wrZ) * 0.5, mid12X, mid12Y, mid12Z, 1.35, 0.85, 84, 44, 114, cx, cy, 8);
      pBone(bodyBackX, bodyBackY, bz - 0.6, mid23X, mid23Y, mid23Z, 1.45, 0.85, 78, 40, 106, cx, cy, 8);
      pBone(bodyBackX, bodyBackY, bz - 0.8, tip3X, tip3Y, tip3Z, 1.1, 0.65, 74, 38, 100, cx, cy, 7);
    }
  }
  return drawBat;
}
