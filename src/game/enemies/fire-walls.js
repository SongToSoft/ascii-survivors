export function updateFireWalls(ctx) {
  const {
    dt,
    fireWalls,
    spawnParts
  } = ctx;
  // Обновление огненных стен
  for (let w = fireWalls.length - 1; w >= 0; w--) {
    const fw = fireWalls[w];
    fw.life -= dt;
    if (fw.life <= 0) {
      fireWalls.splice(w, 1);
      continue;
    }
    fw.sparkT -= dt;
    if (fw.sparkT <= 0) {
      fw.sparkT = 0.12;
      const off = (Math.random() * 2 - 1) * fw.halfLen;
      spawnParts(fw.x + fw.px * off, fw.y + fw.py * off, 18 * (fw.heightScale || 1), 2, 255, 168, 48, 12);
    }
  }
}
