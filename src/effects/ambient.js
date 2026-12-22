import {
  PORTAL_POS
} from '../render/models/portal.js';

/** Эмиссия листьев вынесена из рисования. Частота намеренно сохранена как в v19: на кадр. */
export function emitAmbient(world, player, effects, surface) {
  const {
    canvas,
    zoom
  } = surface;
  const radius = Math.hypot(canvas.width, canvas.height) * .75 / zoom + 140;
  for (const tree of world.props) {
    if (tree.t === 'tree' && Math.hypot(tree.x - player.x, tree.y - player.y) <= radius && Math.random() < .015)
      effects.spawnParts(tree.x, tree.y, 32 * tree.sc, 1, 68, 158, 72, 7);
  }

  // Магические искры, вылетающие из стартового портала
  const pdx = PORTAL_POS.x - player.x,
    pdy = PORTAL_POS.y - player.y;
  const isSpawning = (player.portalSpawnT || 0) > 0;
  if (pdx * pdx + pdy * pdy < 160000 && (isSpawning || Math.random() < 0.38)) {
    const count = isSpawning ? 3 : 1;
    for (let i = 0; i < count; i++) {
      const off = (Math.random() * 2 - 1) * 7.5;
      const z0 = 9 + Math.random() * 21;
      effects.spawnParts(
        PORTAL_POS.x - 0.7071 * off + (Math.random() - 0.5) * 3,
        PORTAL_POS.y + 0.7071 * off + (Math.random() - 0.5) * 3,
        z0, 1, 110, 228, 255, 14
      );
    }
  }
}
