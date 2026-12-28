const BRANCHES = [
  { z: 18, dx: -11, dy: 6, dz: 31, c: [44, 112, 52], sc: [46, 94, 76] },
  { z: 20, dx: 11, dy: -5, dz: 33, c: [50, 124, 58], sc: [54, 106, 86] },
  { z: 24, dx: -6, dy: -10, dz: 39, c: [64, 148, 70], sc: [66, 122, 100] },
  { z: 27, dx: 6, dy: 8, dz: 43, c: [80, 174, 82], sc: [78, 138, 114] }
];

export function createDrawTree(rasterizer) {
  const {
    pBone
  } = rasterizer;

  function drawTree(tr, cx, cy, w, tm) {
    const {
      x,
      y,
      sc,
      sd,
      snow
    } = tr, bx = Math.sin(sd) * 4.2, by = Math.cos(sd) * 2.8;

    // Корни и ствол
    pBone(x - 3.8 * sc, y + 2 * sc, .5, x, y, 5 * sc, 1.4 * sc, 2.4 * sc, 96, 62, 36, cx, cy, 10, true);
    pBone(x + 3.8 * sc, y - 2 * sc, .5, x, y, 5 * sc, 1.4 * sc, 2.4 * sc, 96, 62, 36, cx, cy, 10, true);
    pBone(x, y, 1, x + bx, y + by, 30 * sc, 3.8 * sc, 1.8 * sc, 112, 74, 42, cx, cy, 11, true);

    // Небольшой сугроб у основания ствола
    if (snow) {
      pBone(x - 2.6 * sc, y + 1.4 * sc, 1.2 * sc, x + 2.6 * sc, y - 1.4 * sc, 1.6 * sc, 2.2 * sc, 2.0 * sc, 224, 236, 248, cx, cy, 8);
    }

    const sw = Math.sin(tm * 2.1 + x * .035 + y * .035) * .5 + .5,
      wx = w.x * sw * 2.3,
      wy = w.y * sw * 2.3;
    const leafReach = 5.8 * sc;

    for (let i = 0; i < 4; i++) {
      const b = BRANCHES[i],
        ratio = b.z * 0.0333333,
        bx0 = x + bx * ratio,
        by0 = y + by * ratio,
        bx1 = bx0 + b.dx * sc + wx * .8,
        by1 = by0 + b.dy * sc + wy * .8,
        bz1 = b.dz * sc;

      pBone(bx0, by0, b.z * sc, bx1, by1, bz1, 1.5 * sc, .8 * sc, 102, 66, 38, cx, cy, 10);

      // Полоска снега вдоль верхней стороны ветки
      if (snow) {
        pBone(bx0, by0, (b.z + 0.7) * sc, bx1, by1, bz1 + 0.6 * sc, 1.0 * sc, 0.55 * sc, 226, 238, 250, cx, cy, 8);
      }

      const leafCol = snow ? b.sc : b.c;
      const baseA = sd + i * 1.4;

      for (let l = 0; l < 5; l++) {
        const a = baseA + l * 1.2566;
        const lx1 = bx1 + Math.cos(a) * leafReach + wx * .4;
        const ly1 = by1 + Math.sin(a) * leafReach + wy * .4;
        const lz1 = bz1 + ((l & 1) ? -1.6 : 2.4) * sc;

        // Хвоя / листва
        pBone(
          bx1, by1, bz1,
          lx1, ly1, lz1,
          2.0 * sc, .8 * sc,
          leafCol[0], leafCol[1], leafCol[2],
          cx, cy, 8 + (l & 3)
        );

        // Снежная шапка поверх лап хвои
        if (snow) {
          pBone(
            bx1, by1, bz1 + 0.85 * sc,
            lx1, ly1, lz1 + 0.75 * sc,
            1.45 * sc, 0.55 * sc,
            234, 244, 255,
            cx, cy, 8 + (l & 3)
          );
        }
      }
    }
  }
  return drawTree;
}
