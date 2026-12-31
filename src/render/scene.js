import { terrain } from '../world/terrain.js';
import { createRasterizer } from './rasterizer.js';
import { drawGround } from './ground.js';
import { createGrassRenderer } from './grass.js';
import { createDrawKnight } from './models/knight.js';
import { createDrawNinja } from './models/ninja.js';
import { createDrawMage } from './models/mage.js';
import { createDrawBarbarian } from './models/barbarian.js';
import { createDrawZombie } from './models/zombie.js';
import { createDrawBat } from './models/bat.js';
import { createDrawSkeleton } from './models/skeleton.js';
import { createDrawOgre } from './models/ogre.js';
import { createDrawDemoness } from './models/demoness.js';
import { createDrawMinotaur } from './models/minotaur.js';
import { createDrawAmunPriestess } from './models/amun-priestess.js';
import { createDrawPortal, PORTAL_POS } from './models/portal.js';
import { createDrawTree } from './models/tree.js';
import { createDrawBoulder } from './models/boulder.js';
import { createDrawPillar } from './models/pillar.js';
import { createDrawPalm } from './models/palm.js';
import { createDrawLichKnight } from './models/lich-knight.js';

/** CPU-отрисовка сцены. Не изменяет состояние игровой симуляции. */
export function createSceneRenderer(surface, CFG, state, world, effects) {
	const pl = state.player,
		{ enemies, gems, shurikens, fireWalls, fireballs = [], lightnings = [], boomerangs = [] } = state,
		{ props, torches } = world,
		{ parts, ripples, trails } = effects;
	const rasterizer = createRasterizer(surface),
		{ pShadow, pCell, pBone } = rasterizer;
	const drawTallGrass = createGrassRenderer(surface, CFG, rasterizer);
	const drawKnight = createDrawKnight(rasterizer, pl),
		drawNinja = createDrawNinja(rasterizer, pl),
		drawMage = createDrawMage(rasterizer, pl),
		drawBarbarian = createDrawBarbarian(rasterizer, pl),
		drawZombie = createDrawZombie(rasterizer, pl),
		drawBat = createDrawBat(rasterizer, pl),
		drawSkeleton = createDrawSkeleton(rasterizer, pl),
		drawOgre = createDrawOgre(rasterizer, pl),
		drawDemoness = createDrawDemoness(rasterizer, pl),
		drawMinotaur = createDrawMinotaur(rasterizer, pl),
		drawAmunPriestess = createDrawAmunPriestess(rasterizer, pl),
		drawPortal = createDrawPortal(rasterizer);
	const drawTree = createDrawTree(rasterizer),
		drawBoulder = createDrawBoulder(rasterizer),
		drawPillar = createDrawPillar(rasterizer),
		drawPalm = createDrawPalm(rasterizer);
	const drawLichKnight = createDrawLichKnight(rasterizer, pl);

	const vTorch = [];
	const aRip = [];
	const activeTrails = [];

	return function render(wind, tm, pWat) {
		const { canvas: cv, zoom, zBuf } = surface;
		zBuf.fill(-10000);
		const vRad = (Math.hypot(cv.width, cv.height) * 0.72) / zoom + 110;
		const vRad2 = vRad * vRad;
		const px = pl.x,
			py = pl.y;
		const stage = state.stage || 1;
		const isSnow = stage === 3;
		const waterThresh = stage === 2 ? -0.52 : -0.22;

		vTorch.length = 0;
		for (let i = 0; i < torches.length; i++) {
			const t = torches[i],
				dx = t.x - px,
				dy = t.y - py;
			if (dx * dx + dy * dy <= vRad2) vTorch.push(t);
		}

		aRip.length = 0;
		for (let i = 0; i < ripples.length; i++) {
			const r = ripples[i];
			if (!r.a) continue;
			const dx = r.x - px,
				dy = r.y - py;
			if (dx * dx + dy * dy <= vRad2) aRip.push(r);
		}

		activeTrails.length = 0;
		for (let i = 0; i < trails.length; i++) {
			const tr = trails[i];
			if (!tr.a) continue;
			const dx = tr.x - px,
				dy = tr.y - py;
			if (dx * dx + dy * dy <= vRad2) activeTrails.push(tr);
		}

		drawGround(surface, CFG, pl, wind, tm, vTorch, aRip, activeTrails, stage);
		if (stage === 1) {
			drawTallGrass(px, py, wind, tm, vTorch, activeTrails);
		}

		for (let i = 0; i < props.length; i++) {
			const o = props[i],
				dx = o.x - px,
				dy = o.y - py;
			if (dx * dx + dy * dy > vRad2) continue;
			if (o.t === 'pillar') {
				drawPillar(o, px, py);
			} else if (o.t === 'palm') {
				drawPalm(o, px, py, wind, tm);
			} else if (o.t === 'tree') {
				drawTree(o, px, py, wind, tm);
			} else {
				drawBoulder(o, px, py);
			}
		}
		for (let i = 0; i < vTorch.length; i++) {
			const t = vTorch[i];
			pBone(t.x, t.y, 0, t.x, t.y, 16, 1.6, 1.4, 108, 70, 42, px, py, 9, true);
			pBone(
				t.x,
				t.y,
				16.5,
				t.x + wind.x * 1.8,
				t.y + wind.y * 1.8,
				21 + Math.sin(tm * 16 + t.x) * 0.8,
				2,
				0.7,
				255,
				190,
				58,
				px,
				py,
				14
			);
		}

		const pdx = PORTAL_POS.x - px,
			pdy = PORTAL_POS.y - py;
		if (pdx * pdx + pdy * pdy <= vRad2) {
			drawPortal(px, py, wind, tm);
		}

		for (let i = 0; i < gems.length; i++) {
			const g = gems[i],
				dx = g.x - px,
				dy = g.y - py;
			if (dx * dx + dy * dy <= vRad2) {
				const bob = Math.sin(tm * 5 + g.x) * 1.5;
				pBone(g.x, g.y, 3.5 + bob, g.x, g.y, 7.5 + bob, 1.2, 1.2, 85, 240, 255, px, py, 12, true);
			}
		}

		// Отрисовка ледяных бумерангов вокруг героя
		for (let i = 0; i < boomerangs.length; i++) {
			const bm = boomerangs[i];
			const a1 = bm.spin,
				a2 = bm.spin + 1.85;
			const arm = 4.4;
			pBone(
				bm.x,
				bm.y,
				18.5,
				bm.x + Math.cos(a1) * arm,
				bm.y + Math.sin(a1) * arm,
				18.5,
				1.1,
				0.45,
				110,
				215,
				255,
				px,
				py,
				14
			);
			pBone(
				bm.x,
				bm.y,
				18.5,
				bm.x + Math.cos(a2) * arm,
				bm.y + Math.sin(a2) * arm,
				18.5,
				1.1,
				0.45,
				185,
				242,
				255,
				px,
				py,
				14
			);
			pCell(bm.x, bm.y, 18.8, 1.2, 1.2, 235, 250, 255, px, py, 14);
		}

		// Отрисовка летящих огненных шаров
		for (let i = 0; i < fireballs.length; i++) {
			const fb = fireballs[i];
			pBone(
				fb.x - fb.vx * 0.055,
				fb.y - fb.vy * 0.055,
				18.0,
				fb.x,
				fb.y,
				18.0,
				0.7,
				2.2,
				255,
				92,
				20,
				px,
				py,
				12
			);
			pCell(fb.x, fb.y, 18.2, 2.3, 2.3, 255, 138, 32, px, py, 13);
			pCell(fb.x, fb.y, 18.5, 1.3, 1.3, 255, 232, 92, px, py, 14);
		}

		// Отрисовка разрядов небесной молнии
		for (let i = 0; i < lightnings.length; i++) {
			const lt = lightnings[i];
			const segs = 6;
			let lx0 = lt.x,
				ly0 = lt.y,
				lz0 = 96;
			for (let k = 1; k <= segs; k++) {
				const t = k / segs;
				const jx = k === segs ? 0 : Math.sin(lt.seed + k * 7.3) * 5.5;
				const jy = k === segs ? 0 : Math.cos(lt.seed + k * 5.1) * 5.5;
				const lx1 = lt.x + jx,
					ly1 = lt.y + jy,
					lz1 = 96 * (1 - t);
				pBone(lx0, ly0, lz0, lx1, ly1, lz1, 1.4, 1.1, 150, 225, 255, px, py, 14);
				lx0 = lx1;
				ly0 = ly1;
				lz0 = lz1;
			}
			pCell(lt.x, lt.y, 1.5, 4.2, 4.2, 180, 238, 255, px, py, 14);
		}

		// Отрисовка огненных стен пироманта
		for (let w = 0; w < fireWalls.length; w++) {
			const fw = fireWalls[w];
			const fade = Math.min(1, fw.life * 2.2);
			const hScale = fw.heightScale || 1;
			const thickScale = (fw.thickness || 9.5) / 9.5;
			const cols = Math.max(7, Math.floor((fw.halfLen * 2) / 5.0));
			for (let k = 0; k <= cols; k++) {
				const u = (k / cols) * 2 - 1;
				const fx = fw.x + fw.px * u * fw.halfLen;
				const fy = fw.y + fw.py * u * fw.halfLen;
				const flicker = Math.sin(tm * 19 + k * 1.9 + fw.x * 0.2) * 0.5 + 0.5;
				const h = (15 + flicker * 11) * fade * hScale;
				const swayX = wind.x * (2.2 + flicker * 1.8);
				const swayY = wind.y * (2.2 + flicker * 1.8);

				pCell(fx, fy, 0.8, 3.2 * fade * thickScale, 3.2 * fade * thickScale, 190, 46, 18, px, py, 10);
				pBone(
					fx,
					fy,
					1.5,
					fx + swayX * 0.6,
					fy + swayY * 0.6,
					h * 0.65,
					2.7 * fade * thickScale,
					1.8 * fade * thickScale,
					255,
					96,
					22,
					px,
					py,
					13
				);
				pBone(
					fx + swayX * 0.6,
					fy + swayY * 0.6,
					h * 0.6,
					fx + swayX,
					fy + swayY,
					h,
					1.6 * fade * thickScale,
					0.4,
					255,
					222,
					74,
					px,
					py,
					14
				);
			}
		}

		for (let i = 0; i < enemies.length; i++) {
			const e = enemies[i],
				dx = e.x - px,
				dy = e.y - py;
			if (dx * dx + dy * dy > vRad2) continue;
			if (e.type === 'zombie') {
				const eWat = !isSnow && terrain(e.x, e.y) < waterThresh;
				if (!eWat) pShadow(e.x, e.y, 7.6, 0.44, px, py);
				drawZombie(e, px, py, eWat);
			} else if (e.type === 'skeleton') {
				const eWat = !isSnow && terrain(e.x, e.y) < waterThresh;
				if (!eWat) pShadow(e.x, e.y, 8.2, 0.46, px, py);
				drawSkeleton(e, px, py, eWat);
			} else if (e.type === 'ogre') {
				const eWat = !isSnow && terrain(e.x, e.y) < waterThresh;
				if (!eWat) pShadow(e.x, e.y, 11.2, 0.52, px, py);
				drawOgre(e, px, py, eWat);
			} else if (e.type === 'demoness') {
				pShadow(e.x, e.y, 9.6, 0.4, px, py);
				drawDemoness(e, px, py);
			} else if (e.type === 'minotaur') {
				const eWat = !isSnow && terrain(e.x, e.y) < waterThresh;
				if (!eWat) pShadow(e.x, e.y, 26.0, 0.58, px, py);
				drawMinotaur(e, px, py, eWat);
			} else if (e.type === 'amun_priestess') {
				const eWat = !isSnow && terrain(e.x, e.y) < waterThresh;
				if (!eWat) pShadow(e.x, e.y, 18.2, 0.52, px, py);
				drawAmunPriestess(e, px, py, eWat);
			} else if (e.type === 'lich_knight') {
				const eWat = !isSnow && terrain(e.x, e.y) < waterThresh;
				if (!eWat) pShadow(e.x, e.y, 26.0, 0.58, px, py);
				drawLichKnight(e, px, py, eWat);
			} else {
				pShadow(e.x, e.y, 6.2, 0.32, px, py);
				drawBat(e, px, py);
			}
		}

		// Единая круглая тень под активным героем (когда он не в воде; на льду тень рисуется)
		const heroInWater = !isSnow && pWat;
		if (!heroInWater) {
			const heroShadowRad =
				pl.hero === 'barbarian' ? 9.6 : pl.hero === 'knight' ? 9.2 : pl.hero === 'mage' ? 8.6 : 8.0;
			pShadow(px, py, heroShadowRad, 0.48, px, py);
		}

		if (pl.hero === 'ninja') {
			drawNinja(px, py, wind, tm, heroInWater);
		} else if (pl.hero === 'mage') {
			drawMage(px, py, wind, tm, heroInWater);
		} else if (pl.hero === 'barbarian') {
			drawBarbarian(px, py, wind, tm, heroInWater);
		} else {
			drawKnight(px, py, wind, tm, heroInWater);
		}
		// Отрисовка вращающихся розовых сюрикенов в полёте
		for (let i = 0; i < shurikens.length; i++) {
			const sh = shurikens[i];
			const sc = Math.cos(sh.spin) * 3.8,
				ss = Math.sin(sh.spin) * 3.8;
			pBone(
				sh.x - sh.vx * 0.035,
				sh.y - sh.vy * 0.035,
				20.5,
				sh.x,
				sh.y,
				20.5,
				0.4,
				1.1,
				255,
				118,
				186,
				px,
				py,
				8
			);
			pBone(sh.x - sc, sh.y - ss, 20.5, sh.x + sc, sh.y + ss, 20.5, 0.7, 0.7, 255, 86, 168, px, py, 14);
			pBone(sh.x + ss, sh.y - sc, 20.5, sh.x - ss, sh.y + sc, 20.5, 0.7, 0.7, 255, 86, 168, px, py, 14);
			pCell(sh.x, sh.y, 20.8, 1.1, 1.1, 255, 148, 204, px, py, 13);
		}
		for (let i = 0; i < parts.length; i++) {
			const p = parts[i];
			if (!p.a) continue;
			const dx = p.x - px,
				dy = p.y - py;
			if (dx * dx + dy * dy <= vRad2) pCell(p.x, p.y, p.z, 1, 1, p.r, p.g, p.b, px, py, p.ch, false);
		}
	};
}
