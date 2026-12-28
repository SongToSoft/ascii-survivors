import { COS30, CLEN } from '../config.js';
import { terrain, fastSin } from '../world/terrain.js';

function hash2(ix, iy) {
	let h = (ix * 374761393 + iy * 668265263) | 0;
	h = (h ^ (h >> 13)) * 1274126177;
	return ((h ^ (h >> 16)) >>> 0) * 2.3283064e-10;
}

function waterNoise(x, y) {
	const ix = Math.floor(x),
		iy = Math.floor(y);
	const fx = x - ix,
		fy = y - iy;
	const u = fx * fx * (3 - 2 * fx);
	const v = fy * fy * (3 - 2 * fy);
	const a = hash2(ix, iy);
	const b = hash2(ix + 1, iy);
	const c = hash2(ix, iy + 1);
	const d = hash2(ix + 1, iy + 1);
	return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function drawGround(surface, CFG, pl, wind, tm, vTorch, aRip, activeTrails, stage = 1) {
	const { cPx, zoom, gW, gH, pBuf32 } = surface;
	const vLen = vTorch.length,
		rLen = aRip.length,
		tLen = activeTrails.length;
	const sc = cPx / zoom,
		iC = 0.5 / COS30,
		dwxX = sc * iC,
		dwyX = -sc * iC,
		dwxY = sc,
		dwyY = sc,
		sSx = -gW * 0.5 * sc,
		sSy = -gH * 0.5 * sc;
	let rWx = pl.x + (sSx * iC + sSy),
		rWy = pl.y + (sSy - sSx * iC);
	const wStepX = (dwxX * wind.x + dwyX * wind.y) * 0.025,
		wStepY = (dwxY * wind.x + dwyY * wind.y) * 0.025;
	let rWPh = (rWx * wind.x + rWy * wind.y) * 0.025 - tm * 2.1;

	const nt1x = tm * 0.42,
		nt1y = tm * 0.31;
	const nt2x = -tm * 0.36,
		nt2y = tm * 0.48;

	// Предрасчёт факелов
	const tX = new Float32Array(vLen);
	const tY = new Float32Array(vLen);
	const tI = new Float32Array(vLen);
	for (let ti = 0; ti < vLen; ti++) {
		tX[ti] = vTorch[ti].x;
		tY[ti] = vTorch[ti].y;
		tI[ti] = vTorch[ti].I;
	}

	// Предрасчёт кругов на воде (для этапов 1 и 2)
	const ripX = new Float32Array(rLen);
	const ripY = new Float32Array(rLen);
	const ripRad = new Float32Array(rLen);
	const ripMaxR = new Float32Array(rLen);
	const ripMax2 = new Float32Array(rLen);
	const ripAlpha = new Float32Array(rLen);
	for (let ri = 0; ri < rLen; ri++) {
		const rp = aRip[ri];
		const rad = rp.t * 42;
		const mr = rad + 4.5;
		ripX[ri] = rp.x;
		ripY[ri] = rp.y;
		ripRad[ri] = rad;
		ripMaxR[ri] = mr;
		ripMax2[ri] = rad < 76 ? mr * mr : -1;
		ripAlpha[ri] = 1 - rp.t / rp.m;
	}

	// Предрасчёт следов на земле и ледяных трещинок (для этапа 3)
	const trX = new Float32Array(tLen);
	const trY = new Float32Array(tLen);
	const trR = new Float32Array(tLen);
	const trR2 = new Float32Array(tLen);
	const trInvR2 = new Float32Array(tLen);
	const trAlpha = new Float32Array(tLen);
	for (let ti = 0; ti < tLen; ti++) {
		const tr = activeTrails[ti];
		const r2 = tr.r * tr.r;
		trX[ti] = tr.x;
		trY[ti] = tr.y;
		trR[ti] = tr.r;
		trR2[ti] = r2;
		trInvR2[ti] = 1 / r2;
		trAlpha[ti] = 1 - tr.t / tr.m;
	}

	const ultraDense = gW * gH > 180000;
	const fastSample = gW * gH > 58000;
	const stepMask = ultraDense ? 3 : 1;
	const amb = CFG.AMB;
	const isDesert = stage === 2;
	const isSnow = stage === 3;
	const waterThresh = isDesert ? -0.52 : -0.22;

	for (let gy = 0; gy < gH; gy++) {
		let wx = rWx,
			wy = rWy,
			wPh = rWPh,
			idx = gy * gW;

		let cachedTv = 0;
		let cachedLight = amb;

		for (let gx = 0; gx < gW; gx++) {
			let tv, light;
			if (!fastSample || (gx & stepMask) === 0) {
				tv = terrain(wx, wy);
				light = amb;
				for (let ti = 0; ti < vLen; ti++) {
					const dxT = wx - tX[ti];
					if (dxT > 190 || dxT < -190) continue;
					const dyT = wy - tY[ti];
					if (dyT > 190 || dyT < -190) continue;
					const d2 = dxT * dxT + dyT * dyT;
					if (d2 < 36000) light += tI[ti] / (1 + d2 * 0.00022);
				}
				cachedTv = tv;
				cachedLight = light;
			} else {
				tv = cachedTv;
				light = cachedLight;
			}

			let r, g, b, ci;
			if (isSnow && tv < waterThresh) {
				// Уровень 3: вся вода замёрзла в толстый голубовато-зеркальный лёд с трещинками под ногами
				const df = Math.min(1, (waterThresh - tv) * 2.8);
				const iceTex = waterNoise(wx * 0.065, wy * 0.065);
				const glaze = iceTex > 0.62 ? (iceTex - 0.62) * 1.8 : 0;

				// Ветвящиеся трещинки на льду от шагов игрока и врагов (постепенно затягиваются по мере уменьшения trAlpha)
				let crack = 0;
				for (let ti = 0; ti < tLen; ti++) {
					const mr = trR[ti];
					const dx = wx - trX[ti];
					if (dx > mr || dx < -mr) continue;
					const dy = wy - trY[ti];
					if (dy > mr || dy < -mr) continue;
					const d2 = dx * dx + dy * dy;
					if (d2 < trR2[ti]) {
						const radial = 1 - Math.sqrt(d2) / mr;
						const ang = Math.atan2(dy, dx);
						const seed = trX[ti] * 0.37 + trY[ti] * 0.53;
						// 5 тонких лучей-трещин с изломом от центра шага
						const spoke = Math.abs(Math.sin(ang * 2.5 + seed + radial * 2.4));
						if (spoke > 0.86) {
							const lineStrength = ((spoke - 0.86) / 0.14) * radial * trAlpha[ti];
							if (lineStrength > crack) crack = lineStrength;
						}
					}
				}

				r = (138 - df * 24 + glaze * 36 + crack * 115) * light;
				g = (196 - df * 20 + glaze * 32 + crack * 58) * light;
				b = (232 - df * 12 + glaze * 24 + crack * 24) * light;
				ci = crack > 0.25 ? 8 : glaze > 0.35 ? 5 : 4;
			} else if (isSnow) {
				// Уровень 3: заснеженная земля с мягкими сугробами, позёмкой и следами
				const ww = 0.5 + 0.5 * fastSin(wPh * 1.3 + (wx * wind.y - wy * wind.x) * 0.035);
				const drift = Math.sin(wx * 0.024 + wy * 0.016 + fastSin(wy * 0.014) * 1.5) * 0.5 + 0.5;
				const bx = ((wx + wind.x * ww * 1.6) * 0.58) | 0,
					by = ((wy + wind.y * ww * 1.6) * 0.58) | 0;
				let h = (bx * 374761393 + by * 668265263) | 0;
				h = (h ^ (h >> 13)) * 1274126177;
				const sparkle = ((h ^ (h >> 16)) >>> 0) * 2.3283064e-10 * 0.22;

				let trm = 0;
				for (let ti = 0; ti < tLen; ti++) {
					const mr = trR[ti];
					const dx = wx - trX[ti];
					if (dx > mr || dx < -mr) continue;
					const dy = wy - trY[ti];
					if (dy > mr || dy < -mr) continue;
					const d2 = dx * dx + dy * dy;
					if (d2 < trR2[ti]) {
						const f = trAlpha[ti] * (1 - d2 * trInvR2[ti]);
						if (f > trm) trm = f;
					}
				}

				const snowShade = (drift * 0.65 + ww * 0.35 + sparkle) * (1 - trm * 0.38);
				r = (196 + snowShade * 54 - trm * 28) * light;
				g = (214 + snowShade * 38 - trm * 16) * light;
				b = (236 + snowShade * 19 - trm * 4) * light;
				ci = sparkle > 0.16 ? 8 : ww > 0.72 ? 5 : 4;
			} else if (tv < waterThresh) {
				const df = Math.min(1, (waterThresh - tv) * (isDesert ? 4.8 : 3.2));
				const n1 = waterNoise(wx * 0.085 + nt1x, wy * 0.085 + nt1y);
				const n2 = fastSample ? n1 : waterNoise(wx * 0.19 + nt2x, wy * 0.19 + nt2y);
				const shimmer = (n1 * 0.65 + n2 * 0.35) * 2.0 - 1.0;
				const crest = shimmer > 0.34 ? (shimmer - 0.34) * 1.52 : 0;

				let rg = 0;
				for (let ri = 0; ri < rLen; ri++) {
					const max2 = ripMax2[ri];
					if (max2 < 0) continue;
					const mr = ripMaxR[ri];
					const dxR = wx - ripX[ri];
					if (dxR > mr || dxR < -mr) continue;
					const dyR = wy - ripY[ri];
					if (dyR > mr || dyR < -mr) continue;
					const d2 = dxR * dxR + dyR * dyR;
					if (d2 < max2) {
						const df2 = Math.abs(Math.sqrt(d2) - ripRad[ri]);
						if (df2 < 4.5) {
							const v = ripAlpha[ri] * (1 - df2 * 0.2222);
							if (v > rg) rg = v;
						}
					}
				}
				if (isDesert) {
					r = (42 - df * 10 + shimmer * 10 + crest * 26 + rg * 145) * light;
					g = (146 - df * 24 + shimmer * 16 + crest * 38 + rg * 175) * light;
					b = (162 - df * 20 + shimmer * 18 + crest * 42 + rg * 195) * light;
				} else {
					r = (38 - df * 12 + shimmer * 9 + crest * 24 + rg * 145) * light;
					g = (104 - df * 26 + shimmer * 15 + crest * 36 + rg * 175) * light;
					b = (166 - df * 24 + shimmer * 19 + crest * 44 + rg * 195) * light;
				}
				ci = rg > 0.22 ? (rg > 0.55 ? 8 : 5) : crest > 0.42 ? 5 : shimmer > -0.08 ? 4 : 3;
			} else if (isDesert && tv < -0.465) {
				const ww = 0.6 + 0.4 * fastSin(wPh);
				const oasisBlend = Math.max(0, Math.min(1, 1 - Math.abs((tv + 0.492) / 0.028)));
				r = (116 - oasisBlend * 48 + ww * 4) * light;
				g = (132 + oasisBlend * 28 + ww * 7) * light;
				b = (68 - oasisBlend * 12) * light;
				ci = 4;
			} else if (isDesert) {
				const ww = 0.5 + 0.5 * fastSin(wPh * 1.4 + (wx * wind.y - wy * wind.x) * 0.04);
				const dune = Math.sin(wx * 0.028 + wy * 0.018 + fastSin(wy * 0.015) * 1.6) * 0.5 + 0.5;
				const bx = ((wx + wind.x * ww * 1.8) * 0.62) | 0,
					by = ((wy + wind.y * ww * 1.8) * 0.62) | 0;
				let h = (bx * 374761393 + by * 668265263) | 0;
				h = (h ^ (h >> 13)) * 1274126177;
				const grain = ((h ^ (h >> 16)) >>> 0) * 2.3283064e-10 * 0.28;

				let trm = 0;
				for (let ti = 0; ti < tLen; ti++) {
					const mr = trR[ti];
					const dx = wx - trX[ti];
					if (dx > mr || dx < -mr) continue;
					const dy = wy - trY[ti];
					if (dy > mr || dy < -mr) continue;
					const d2 = dx * dx + dy * dy;
					if (d2 < trR2[ti]) {
						const f = trAlpha[ti] * (1 - d2 * trInvR2[ti]);
						if (f > trm) trm = f;
					}
				}

				const sandShade = (dune * 0.7 + ww * 0.3 + grain) * (1 - trm * 0.45);
				r = (176 + sandShade * 54) * light;
				g = (134 + sandShade * 44) * light;
				b = (74 + sandShade * 28) * light;
				ci = ww > 0.72 ? 2 : grain > 0.16 ? 1 : 0;
			} else if (tv < 0.06) {
				const gxI = (wx * 0.48) | 0,
					gyI = (wy * 0.48) | 0;
				let h = (gxI * 374761393 + gyI * 668265263) | 0;
				h = (h ^ (h >> 13)) * 1274126177;
				const gr = ((h ^ (h >> 16)) >>> 0) * 2.3283064e-10 * 0.35,
					bl = (tv + 0.22) * 3.5714;
				r = (88 + bl * 38 + gr * 28) * light;
				g = (72 + bl * 30 + gr * 22) * light;
				b = (52 + bl * 16 + gr * 14) * light;
				ci = gr > 0.22 ? 2 : 0;
			} else {
				const ww = 0.6 + 0.4 * fastSin(wPh),
					bx = ((wx + wind.x * ww * 1.4) * 0.54) | 0,
					by = ((wy + wind.y * ww * 1.4) * 0.54) | 0;
				let h = (bx * 374761393 + by * 668265263) | 0;
				h = (h ^ (h >> 13)) * 1274126177;
				const rnd = ((h ^ (h >> 16)) >>> 0) * 2.3283064e-10;
				let trm = 0;
				for (let ti = 0; ti < tLen; ti++) {
					const mr = trR[ti];
					const dx = wx - trX[ti];
					if (dx > mr || dx < -mr) continue;
					const dy = wy - trY[ti];
					if (dy > mr || dy < -mr) continue;
					const d2 = dx * dx + dy * dy;
					if (d2 < trR2[ti]) {
						const f = trAlpha[ti] * (1 - d2 * trInvR2[ti]);
						if (f > trm) trm = f;
					}
				}
				const edge = (tv - 0.06) * 8 > 1 ? 1 : (tv - 0.06) * 8;
				const bl = (rnd > 0.12 ? (rnd - 0.12) * 1.14 * (1 - trm * 0.65) : 0) * edge;
				r = (50 + bl * 46 + ww * 5) * light;
				g = (90 + bl * 86 + ww * 8) * light;
				b = (46 + bl * 34) * light;
				ci = (1 + bl * 6 + (light - amb) * 4) | 0;
			}
			const ir = r > 255 ? 255 : r < 0 ? 0 : r | 0;
			const ig = g > 255 ? 255 : g < 0 ? 0 : g | 0;
			const ib = b > 255 ? 255 : b < 0 ? 0 : b | 0;
			const ic = ci >= CLEN ? CLEN - 1 : ci < 0 ? 0 : ci;
			pBuf32[idx] = ir | (ig << 8) | (ib << 16) | (ic << 24);
			wx += dwxX;
			wy += dwyX;
			wPh += wStepX;
			idx++;
		}
		rWx += dwxY;
		rWy += dwyY;
		rWPh += wStepY;
	}
}
