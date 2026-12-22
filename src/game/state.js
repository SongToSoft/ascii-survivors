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
  fc: 0.7854, // Поворот лицом на выход из портала (к точке 0, 0)
  rng: 48,
  inv: 0,
  ripT: 0,
  throwT: 0,
  throwAnim: 0,
  castT: 0,
  castAnim: 0,
  portalSpawnT: 0,
  regen: 0,
  dmgBlock: 0,
  boomerangLvl: 0,
  boomerangPhase: 0,
  lightningLvl: 0,
  lightningT: 0,
  fireballLvl: 0,
  fireballT: 0
});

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
    lastTrailX: 99999,
    lastTrailY: 99999
  };
}

export function resetProgress(state, hero = state.player.hero) {
  const fresh = createPlayer(hero);
  fresh.x = -26;
  fresh.y = -26;
  fresh.inv = 1.0;
  fresh.portalSpawnT = 0.72;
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
  state.lastTrailX = 99999;
  state.lastTrailY = 99999;
}
