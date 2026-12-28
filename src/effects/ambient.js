import { PORTAL_POS } from '../render/models/portal.js';

/** Эмиссия атмосферных частиц: листья в лесу (этап 1), песчаная позёмка в пустыне (этап 2), снегопад (этап 3) и искры портала. */
export function emitAmbient(world, player, effects, surface, stage = 1) {
	const { canvas, zoom } = surface;
	const radius = (Math.hypot(canvas.width, canvas.height) * 0.75) / zoom + 140;

	if (stage === 2) {
		// Ветер разносит песчинки по пустыне
		const sandCount = 6;
		for (let i = 0; i < sandCount; i++) {
			const sx = player.x + (Math.random() - 0.5) * radius * 1.4;
			const sy = player.y + (Math.random() - 0.5) * radius * 1.4;
			const sz = 1.5 + Math.random() * 14;
			effects.spawnParts(sx, sy, sz, 1, 228, 186, 114, 1);
		}
	} else if (stage === 3) {
		// Медленный снегопад на Уровне 3
		const snowCount = 3;
		for (let i = 0; i < snowCount; i++) {
			const sx = player.x + (Math.random() - 0.5) * radius * 1.5;
			const sy = player.y + (Math.random() - 0.5) * radius * 1.5;
			const sz = 36 + Math.random() * 24;
			effects.spawnParts(sx, sy, sz, 1, 238, 247, 255, 14, true);
		}
	} else {
		// Падающие листья с деревьев на Уровне 1
		for (const tree of world.props) {
			if (
				tree.t === 'tree' &&
				Math.hypot(tree.x - player.x, tree.y - player.y) <= radius &&
				Math.random() < 0.015
			)
				effects.spawnParts(tree.x, tree.y, 32 * tree.sc, 1, 68, 158, 72, 7);
		}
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
				z0,
				1,
				110,
				228,
				255,
				14
			);
		}
	}
}
