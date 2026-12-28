export function createDrawBoulder(rasterizer) {
  const {
    pShadow,
    pCell,
    pBone
  } = rasterizer;

  function drawBoulder(b, cx, cy) {
    const isSnow = Boolean(b.snow);

    // 1. Сначала рисуем общую мягкую тень на земле строго под всем скоплением валунов
    let maxSpan = 6 * (b.sc || 1);
    for (let i = 0; i < b.lumps.length; i++) {
      const l = b.lumps[i];
      const reach = Math.hypot(l.dx, l.dy) + Math.max(l.rx, l.ry);
      if (reach > maxSpan) maxSpan = reach;
    }
    pShadow(b.x, b.y, maxSpan * 1.08, 0.42, cx, cy);

    // 2. Затем рисуем округлые массивные валуны поверх тени
    for (let i = 0; i < b.lumps.length; i++) {
      const l = b.lumps[i],
        lx = b.x + l.dx,
        ly = b.y + l.dy;
      const lumpSnow = isSnow || Boolean(l.snow);
      const ang = i * 2.05 + l.rx * 0.17;
      const dirX = Math.cos(ang),
        dirY = Math.sin(ang);

      // Тёмное основание валуна у самой земли (на снегу чуть холоднее и светлее)
      const baseMul = lumpSnow ? 0.72 : 0.62;
      pCell(
        lx, ly, 0.9,
        l.rx * 1.05, l.ry * 1.02,
        l.r * baseMul, l.g * (baseMul + 0.03), Math.min(255, l.b * (baseMul + 0.08)),
        cx, cy, 9, false
      );

      // Небольшой сугроб у подножия заснеженного камня
      if (lumpSnow) {
        pCell(
          lx - dirX * l.rx * 0.18, ly - dirY * l.ry * 0.18, 1.05,
          l.rx * 1.08, l.ry * 1.04,
          216, 230, 246,
          cx, cy, 8, false
        );
      }

      // Основное округлое тело валуна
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

      // Снежная шапка, лесной мох или блик сверху
      if (lumpSnow) {
        // Основной сугроб на макушке камня
        pCell(
          topX - dirX * 0.25, topY - dirY * 0.25, l.h * 0.93,
          l.rx * 0.66, l.ry * 0.62,
          232, 243, 255,
          cx, cy, 10, false
        );
        // Небольшой сползающий язык снега на бок валуна и яркий блик на макушке
        pBone(
          topX, topY, l.h * 0.94,
          lx + dirX * l.rx * 0.45, ly + dirY * l.ry * 0.45, l.h * 0.62,
          l.rx * 0.46, l.rx * 0.28,
          224, 237, 252,
          cx, cy, 10, false
        );
        pCell(
          topX - 0.35, topY - 0.35, l.h * 1.0,
          l.rx * 0.38, l.ry * 0.34,
          246, 251, 255,
          cx, cy, 13, false
        );
      } else if (l.moss) {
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
