import {
  updateMovement
} from './movement.js';
import {
  updateEnemies
} from './enemies.js';
import {
  updateProgression
} from './progression.js';

/** Порядок систем совпадает с исходным игровым циклом. DOM и WebGL здесь не нужны. */
export function updateGame(state, world, input, effects, dt, wind) {
  const inWater = updateMovement(state, world, input, effects, dt);
  updateEnemies(state, world, effects, dt);
  updateProgression(state, dt);
  effects.updateRipples(dt);
  effects.updateTrails(dt);
  effects.updateParticles(dt, wind);
  return inWater;
}