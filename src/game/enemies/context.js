// Буфер принадлежит состоянию игры, а не всему модулю: разные сессии изолированы.
const contexts = new WeakMap();
export function getEnemyContext(state, world, effects, dt) {
  let ctx = contexts.get(state);
  if (!ctx) {
    ctx = {
      nearbyProps: [],
      visibleEnemies: [],
      motion: {}
    };
    contexts.set(state, ctx);
  }
  const pl = state.player;
  ctx.state = state;
  ctx.world = world;
  ctx.effects = effects;
  ctx.dt = dt;
  ctx.pl = pl;
  ctx.enemies = state.enemies;
  ctx.gems = state.gems;
  ctx.shurikens = state.shurikens;
  ctx.fireWalls = state.fireWalls;
  ctx.fireballs = state.fireballs;
  ctx.lightnings = state.lightnings;
  ctx.boomerangs = state.boomerangs;
  ctx.addTrail = effects.addTrail;
  ctx.addRipple = effects.addRipple;
  ctx.spawnParts = effects.spawnParts;
  ctx.isNinja = pl.hero === 'ninja';
  ctx.isMage = pl.hero === 'mage';
  ctx.isBarbarian = pl.hero === 'barbarian';
  ctx.lvlBonus = Math.min(10, Math.max(0, (pl.lvl || 1) - 1));
  ctx.baseDmg = 10;
  return ctx;
}
