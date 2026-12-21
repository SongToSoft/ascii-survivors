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
}
