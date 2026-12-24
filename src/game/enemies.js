import { getEnemyContext } from './enemies/context.js';
import { collectNearbyProps } from './enemies/collisions.js';
import { updateRage } from './enemies/rage.js';
import { prepareMelee } from './enemies/melee-state.js';
import { updateNinja } from './enemies/ninja.js';
import { updateMage } from './enemies/mage.js';
import { updateBoomerangs } from './enemies/boomerangs.js';
import { updateLightning } from './enemies/lightning.js';
import { castFireballs } from './enemies/fireball-cast.js';
import { updateFireballs } from './enemies/fireballs.js';
import { updateFireWalls } from './enemies/fire-walls.js';
import { updateShurikens } from './enemies/shurikens.js';
import { spawnEnemies } from './enemies/spawning.js';
import { updateEnemyMovement } from './enemies/movement.js';
import { applyBoomerangHits } from './enemies/boomerang-hits.js';
import { applyMeleeHits } from './enemies/melee-hits.js';
import { updateEnemyAttack } from './enemies/attacks.js';
// Публичный API не изменён. Порядок фаз совпадает с исходным enemies.js.
export function updateEnemies(state, world, effects, dt) {
  const ctx = getEnemyContext(state, world, effects, dt);
  updateRage(ctx);
  collectNearbyProps(ctx);
  prepareMelee(ctx);
  updateNinja(ctx);
  updateMage(ctx);
  updateBoomerangs(ctx);
  updateLightning(ctx);
  castFireballs(ctx);
  updateFireballs(ctx);
  updateFireWalls(ctx);
  updateShurikens(ctx);
  spawnEnemies(ctx);
  for (let i = ctx.enemies.length - 1; i >= 0; i--) {
    const e = ctx.enemies[i];
    const motion = updateEnemyMovement(ctx, e, i);
    if (applyBoomerangHits(ctx, e, i)) continue;
    if (applyMeleeHits(ctx, e, i, motion)) continue;
    if (updateEnemyAttack(ctx, e, motion)) return;
  }
}
