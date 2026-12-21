export function createDrawBoulder(rasterizer) {
  const {
    pCell,
    pBone
  } = rasterizer;

  function drawBoulder(b, cx, cy) {
    for (let i = 0; i < b.lumps.length; i++) {
      const l = b.lumps[i],
        lx = b.x + l.dx,
        ly = b.y + l.dy;
      const ang = i * 2.05 + l.rx * 0.17;
      const dirX = Math.cos(ang),
        dirY = Math.sin(ang);

      // Тёмная каменистая крошка / уступ у основания
      pCell(
        lx - dirX * l.rx * 0.28,
        ly - dirY * l.ry * 0.28,
        0.7,
        l.rx * 1.08,
        l.ry * 1.04,
        l.r * 0.58,
        l.g * 0.58,
        l.b * 0.62,
        cx, cy, 9, true
      );

      // Основной скошенный скальный массив
      const topX = lx + dirX * l.rx * 0.34,
        topY = ly + dirY * l.ry * 0.34;
      pBone(
        lx, ly, 1.0,
        topX, topY, l.h,
        l.rx * 0.96, l.rx * 0.28,
        l.r, l.g, l.b,
        cx, cy, 11, false
      );

      // Боковое скальное ребро / выступ (создаёт сложную ломаную грань)
      const sideX = lx - dirY * l.rx * 0.42,
        sideY = ly + dirX * l.ry * 0.42;
      pBone(
        sideX, sideY, 0.9,
        sideX + dirX * l.rx * 0.18, sideY + dirY * l.ry * 0.18, l.h * 0.62,
        l.rx * 0.56, l.rx * 0.18,
        l.r * 0.78, l.g * 0.8, l.b * 0.84,
        cx, cy, 10, false
      );

      // Светлый острый гребень или пятно мха на вершине
      if (l.moss) {
        pCell(topX, topY, l.h * 0.88, l.rx * 0.44, l.ry * 0.42, 62, 124, 54, cx, cy, 8, false);
      } else {
        pCell(topX + dirX * 0.8, topY + dirY * 0.8, l.h * 0.92, l.rx * 0.32, l.ry * 0.3, Math.min(255, l.r * 1.24), Math.min(255, l.g * 1.24), Math.min(255, l.b * 1.26), cx, cy, 13, false);
      }
    }
  }
  return drawBoulder;
}
