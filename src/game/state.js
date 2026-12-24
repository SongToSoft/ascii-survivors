const createPlayer = (hero = 'knight') => ({
  hero,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  spd: hero === 'ninja' ? 124 : (hero === 'mage' ? 102 : (hero === 'barbarian' ? 114 : 108)),
  hp: hero === 'knight' ? 140 : (hero === 'barbarian' ? 125 : 100),
  maxHp: hero === 'knight' ? 140 : (hero === 'barbarian' ? 125 : 100),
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
  castAnim: 0,
  // Таймеры уникальных способностей героев
  rageCycleT: 0,
  rageActiveT: hero === 'barbarian' ? 10.0 : 0,
  // Универсальные защитные и атакующие перки
  regen: 0,
  dmgBlock: 0,
  boomerangLvl: 0,
  boomerangPhase: 0,
  lightningLvl: 0,
  lightningT: 0,
  fireballLvl: 0,
  fireballT: 0
});

/** Единственное место создания изменяемого состояния игровой сессии. */
export function createGameState() {
  return {
    player: createPlayer('knight'),
    enemies: [],
    gems: [],
    shurikens: [],
    fireWalls: [],
    fireballs: [],
    lightnings: [],
    boomerangs: [],
    spawnTimer: 0,
    pendingLevelUps: 0,
    nextBossLvl: 5,
    stageCleared: false,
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
  state.fireballs.length = 0;
  state.lightnings.length = 0;
  state.boomerangs.length = 0;
  state.spawnTimer = 0;
  state.pendingLevelUps = 0;
  state.nextBossLvl = 5;
  state.lastTrailX = 99999;
  state.lastTrailY = 99999;
}
