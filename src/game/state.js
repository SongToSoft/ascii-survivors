const createPlayer = (hero = 'knight') => ({
  hero,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  spd: hero === 'ninja' ? 124 : (hero === 'mage' ? 102 : (hero === 'barbarian' ? 114 : 108)),
  hp: hero === 'barbarian' ? 125 : 100,
  maxHp: hero === 'barbarian' ? 125 : 100,
  lvl: 1,
  xp: 0,
  nxp: 10,
  kl: 0,
  wp: 0,
  sw: 0,
  fc: 0,
  rng: 48,
  inv: 0,
  ripT: 0,
  throwT: 0,
  throwAnim: 0,
  castT: 0,
  castAnim: 0
});

/** Единственное место создания изменяемого состояния игровой сессии. */
export function createGameState() {
  return {
    player: createPlayer('knight'),
    enemies: [],
    gems: [],
    shurikens: [],
    fireWalls: [],
    spawnTimer: 0,
    lastTrailX: 99999,
    lastTrailY: 99999
  };
}

/** Сбрасывает прогресс и возвращает героя в стартовую точку (0, 0). */
export function resetProgress(state, hero = state.player.hero) {
  const fresh = createPlayer(hero);
  Object.assign(state.player, fresh);
  state.enemies.length = 0;
  state.gems.length = 0;
  state.shurikens.length = 0;
  state.fireWalls.length = 0;
  state.lastTrailX = 99999;
  state.lastTrailY = 99999;
}
