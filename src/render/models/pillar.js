export function createDrawPillar(rasterizer) {
  const {
    pShadow,
    pCell,
    pBone
  } = rasterizer;

  function drawPillar(o, cx, cy) {
    const {
      x,
      y,
      w = 9,
      h = 34,
      broken = false
    } = o;

    pShadow(x, y, w * 1.45, 0.46, cx, cy);

    // Палитра выветренного золотистого песчаника (светлая грань, базовая и теневая)
    const baseR = 194, baseG = 152, baseB = 92;
    const hiR = 228, hiG = 188, hiB = 122;
    const shR = 142, shG = 104, shB = 58;
    const runeR = 116, runeG = 196, runeB = 188;

    const hw = w * 0.5;

    // 1. Ступенчатый прямоугольный постамент (2 яруса)
    pBone(x - hw - 1.8, y - hw - 1.8, 1.4, x + hw + 1.8, y + hw + 1.8, 1.4, 2.4, 2.4, shR, shG, shB, cx, cy, 9);
    pBone(x - hw - 1.8, y + hw + 1.8, 1.4, x + hw + 1.8, y - hw - 1.8, 1.4, 2.4, 2.4, baseR, baseG, baseB, cx, cy, 10);
    pBone(x - hw - 0.8, y - hw - 0.8, 3.6, x + hw + 0.8, y + hw + 0.8, 3.6, 1.9, 1.9, hiR, hiG, hiB, cx, cy, 10);

    // 2. Четыре угловых ребра прямоугольной колонны (формируют чёткий квадратный профиль в изометрии)
    const topZ = broken ? h * 0.68 : h;
    const corners = [
      { dx: -hw, dy: -hw, r: hiR, g: hiG, b: hiB, ci: 11 }, // задний-верхний светлый угол
      { dx:  hw, dy: -hw, r: hiR, g: hiG, b: hiB, ci: 11 }, // правый светлый угол
      { dx: -hw, dy:  hw, r: baseR, g: baseG, b: baseB, ci: 10 }, // левый базовый угол
      { dx:  hw, dy:  hw, r: shR, g: shG, b: shB, ci: 9 }   // передний-нижний теневой угол
    ];

    for (let i = 0; i < corners.length; i++) {
      const c0 = corners[i];
      const zEnd = broken && i === 3 ? topZ - 4.5 : (broken && i === 2 ? topZ - 2.0 : topZ);
      pBone(
        x + c0.dx, y + c0.dy, 4.0,
        x + c0.dx, y + c0.dy, zEnd,
        1.75, 1.65,
        c0.r, c0.g, c0.b,
        cx, cy, c0.ci
      );
    }

    // Центральное заполнение ствола и горизонтальные швы каменных блоков
    pBone(x, y, 4.0, x, y, topZ - 1.0, hw * 0.92, hw * 0.88, baseR, baseG, baseB, cx, cy, 10);
    for (let z = 10; z < topZ - 3; z += 7.5) {
      pCell(x + hw * 0.65, y, z, 1.1, 1.1, shR, shG, shB, cx, cy, 11);
      pCell(x, y + hw * 0.65, z, 1.1, 1.1, shR, shG, shB, cx, cy, 11);
      // Выветренные бирюзовые иероглифы на блоках
      pCell(x + hw * 0.72, y + hw * 0.2, z + 3.2, 0.75, 0.85, runeR, runeG, runeB, cx, cy, 13);
    }

    // 3. Верхняя прямоугольная капитель (если колонна целая) или скол камня (если разрушена)
    if (!broken) {
      pBone(x - hw - 1.1, y - hw - 1.1, topZ + 1.0, x + hw + 1.1, y + hw + 1.1, topZ + 1.0, 2.0, 2.0, hiR, hiG, hiB, cx, cy, 11);
      pBone(x - hw - 1.1, y + hw + 1.1, topZ + 1.0, x + hw + 1.1, y - hw - 1.1, topZ + 1.0, 2.0, 2.0, baseR, baseG, baseB, cx, cy, 11);
      pCell(x, y, topZ + 2.6, hw * 1.1, hw * 1.1, hiR, hiG, hiB, cx, cy, 12);
    } else {
      pCell(x - hw * 0.3, y - hw * 0.3, topZ + 1.2, 2.1, 2.1, hiR, hiG, hiB, cx, cy, 11);
    }
  }

  return drawPillar;
}