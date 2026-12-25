export function createDrawBoulder(rasterizer) {
  const {
    pShadow,
    pCell,
    pBone
  } = rasterizer;

  function drawBoulder(b, cx, cy) {
    // 1. Сначала рисуем общую мягкую тень на земле строго под всем скоплением валунов
    let maxSpan = 6 * (b.sc || 1);
    for (let i = 0; i < b.lumps.length; i++) {
      const l = b.lumps[i];
      const reach = Math.hypot(l.dx, l.dy) + Math.max(l.rx, l.ry);
      if (reach > maxSpan) maxSpan = reach;
    }
    pShadow(b.x, b.y, maxSpan * 1.08, 0.42, cx, cy);

    // 2. Затем рисуем округлые массивные валуны поверх тени (без параметра sh = true, чтобы тень не перекрывала соседние камни)
    for (let i = 0; i < b.lumps.length; i++) {
      const l = b.lumps[i],
        lx = b.x + l.dx,
        ly = b.y + l.dy;
      const ang = i * 2.05 + l.rx * 0.17;
      const dirX = Math.cos(ang),
        dirY = Math.sin(ang);

      // Тёмное основание валуна у самой земли
      pCell(
        lx, ly, 0.9,
        l.rx * 1.05, l.ry * 1.02,
        l.r * 0.62, l.g * 0.64, l.b * 0.68,
        cx, cy, 9, false
      );

      // Основное округлое тело валуна (плавный переход от широкого низа к округлой вершине вместо острого конуса)
      const topX = lx + dirX * l.rx * 0.14,
        topY = ly + dirY * l.ry * 0.14;
      pBone(
        lx, ly, 1.2,
        topX, topY, l.h * 0.85,
        l.rx * 1.02, l.rx * 0.68,
        l.r, l.g, l.b,
        cx, cy, 11, false
      );

      // Округлый купол-верхушка валуна
      pCell(
        topX, topY, l.h * 0.85,
        l.rx * 0.72, l.ry * 0.68,
        Math.min(255, l.r * 1.12), Math.min(255, l.g * 1.12), Math.min(255, l.b * 1.14),
        cx, cy, 12, false
      );

      // Мягкий блик или шапка лесного мха сверху
      if (l.moss) {
        pCell(
          topX - dirX * 0.4, topY - dirY * 0.4, l.h * 0.95,
          l.rx * 0.56, l.ry * 0.52,
          64, 128, 56,
          cx, cy, 8, false
        );
      } else {
        pCell(
          topX - 0.5, topY - 0.5, l.h * 0.96,
          l.rx * 0.42, l.ry * 0.38,
          Math.min(255, l.r * 1.25), Math.min(255, l.g * 1.25), Math.min(255, l.b * 1.28),
          cx, cy, 13, false
        );
      }
    }
  }
  return drawBoulder;
}
