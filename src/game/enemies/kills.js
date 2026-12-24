// Удаление выполняется немедленно: порядок обновления и индексы сохраняются.
export function killEnemy(ctx, index, particleHeight = 16) {
  const {
    enemies,
    gems,
    spawnParts
  } = ctx;
  const e = enemies[index];
  if (e.isBoss) {
    spawnParts(e.x, e.y, 24, 36, 216, 72, 255, 14);
    for (let g = 0; g < 15; g++) {
      const ga = (g / 15) * 6.28;
      gems.push({
        x: e.x + Math.cos(ga) * 14,
        y: e.y + Math.sin(ga) * 14
      });
    }
  } else {
    spawnParts(e.x, e.y, particleHeight, 14, 220, 42, 42, 13);
    gems.push({
      x: e.x,
      y: e.y
    });
  }
  enemies.splice(index, 1);
  registerKill(ctx, !!e.isBoss);
}

function registerKill(ctx, wasBoss) {
  const {
    pl,
    state,
    isNinja,
    spawnParts
  } = ctx;
  pl.kl++;
  if (isNinja && pl.hp > 0 && pl.hp < pl.maxHp) {
    pl.hp = Math.min(pl.maxHp, pl.hp + 1);
    spawnParts(pl.x, pl.y, 20, 3, 235, 36, 68, 14);
  }
  if (wasBoss) {
    state.stageCleared = true;
  }
}
