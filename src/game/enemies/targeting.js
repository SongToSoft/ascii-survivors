// Порядок обхода и строгое сравнение сохранены: при равном расстоянии выигрывает первый.
export function findNearestEnemy(enemies, x, y, maxDistanceSquared) {
  let nearest = null;
  let bestD2 = maxDistanceSquared;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    const dx = e.x - x,
      dy = e.y - y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestD2) {
      bestD2 = d2;
      nearest = e;
    }
  }
  return nearest;
}
