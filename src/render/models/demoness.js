export function createDrawDemoness(rasterizer, pl) {
	const { pCell: rawCell, pBone: rawBone } = rasterizer;

	function drawDemoness(e, cx, cy) {
		const hurt = e.hurtT > 0;
		const frozen = e.freezeT > 0;
		const pCell = (wx, wy, wz, rx, ry, r, g, b, cx0, cy0, ci, sh = false) => {
			if (hurt) {
				r = Math.min(255, r * 0.45 + 175);
				g = Math.min(255, g * 0.45 + 175);
				b = Math.min(255, b * 0.45 + 175);
			} else if (frozen) {
				r = r * 0.35 + 65;
				g = Math.min(255, g * 0.55 + 135);
				b = Math.min(255, b * 0.55 + 185);
			}
			rawCell(wx, wy, wz, rx, ry, r, g, b, cx0, cy0, ci, sh);
		};
		const pBone = (x1, y1, z1, x2, y2, z2, r1, r2, r, g, b, cx0, cy0, ci, sh = false) => {
			if (hurt) {
				r = Math.min(255, r * 0.45 + 175);
				g = Math.min(255, g * 0.45 + 175);
				b = Math.min(255, b * 0.45 + 175);
			} else if (frozen) {
				r = r * 0.35 + 65;
				g = Math.min(255, g * 0.55 + 135);
				b = Math.min(255, b * 0.55 + 185);
			}
			rawBone(x1, y1, z1, x2, y2, z2, r1, r2, r, g, b, cx0, cy0, ci, sh);
		};

		const ang = Math.atan2(pl.y - e.y, pl.x - e.x);
		const c = Math.cos(ang),
			s = Math.sin(ang);

		const atk = e.atkAnim || 0;
		const lunge = Math.sin(atk * Math.PI) * 4.4;
		const dx0 = e.x + c * lunge,
			dy0 = e.y + s * lunge;

		// Плавное парение и взмахи крыльев
		const wingPhase = e.phase * 1.15;
		const flapMid = Math.sin(wingPhase) * 3.8;
		const flapTip = Math.sin(wingPhase - 0.5) * 6.5;
		const hover = Math.cos(wingPhase) * 1.1;
		const st = Math.sin(e.phase * 0.9) * 3.2;
		const hipZ = 19.8 + hover;

		const isDesert = e.stage === 2;
		const isNight = e.stage === 3;

		// Палитра: Уровень 3 (ночь/зима) — тёмно-синяя кожа с фиолетовыми вставками, Уровень 2 — изумрудная, Уровень 1 — алая
		const skR = isNight ? 36 : (isDesert ? 74 : 208);
		const skG = isNight ? 58 : (isDesert ? 168 : 46);
		const skB = isNight ? 124 : (isDesert ? 78 : 38);

		const skHiR = isNight ? 58 : (isDesert ? 112 : 236);
		const skHiG = isNight ? 88 : (isDesert ? 204 : 72);
		const skBHi = isNight ? 168 : (isDesert ? 104 : 56);

		const blkR = isNight ? 48 : (isDesert ? 34 : 30);
		const blkG = isNight ? 24 : (isDesert ? 52 : 32);
		const blkB = isNight ? 82 : (isDesert ? 38 : 38);

		const blkHiR = isNight ? 88 : (isDesert ? 56 : 54);
		const blkHiG = isNight ? 44 : (isDesert ? 82 : 58);
		const blkBHi = isNight ? 142 : (isDesert ? 58 : 68);

		const gldR = isNight ? 176 : 216;
		const gldG = isNight ? 118 : 176;
		const gldB = isNight ? 245 : 78;

		const gldHiR = isNight ? 214 : 242;
		const gldHiG = isNight ? 164 : 204;
		const gldHiB = isNight ? 255 : 102;

		const hairR = isNight ? 24 : (isDesert ? 36 : 28);
		const hairG = isNight ? 20 : (isDesert ? 48 : 30);
		const hairB = isNight ? 54 : (isDesert ? 32 : 36);

		const wngR = isNight ? 44 : (isDesert ? 64 : 178);
		const wngG = isNight ? 66 : (isDesert ? 176 : 32);
		const wngB = isNight ? 148 : (isDesert ? 72 : 28);

		const wngEdgeR = isNight ? 122 : wngR;
		const wngEdgeG = isNight ? 58 : wngG;
		const wngEdgeB = isNight ? 188 : wngB;

		const wngDarkR = isNight ? 22 : (isDesert ? 26 : 64);
		const wngDarkG = isNight ? 28 : (isDesert ? 84 : 22);
		const wngDarkB = isNight ? 68 : (isDesert ? 36 : 26);

		const eyeR = isNight ? 210 : 255;
		const eyeG = isNight ? 110 : 196;
		const eyeB = isNight ? 255 : 68;

		// Таз
		pBone(
			dx0 - s * 2.2,
			dy0 + c * 2.2,
			hipZ,
			dx0 + s * 2.2,
			dy0 - c * 2.2,
			hipZ,
			2.05,
			2.05,
			blkR,
			blkG,
			blkB,
			cx,
			cy,
			12
		);

		// Ноги демонессы: длинные ноги с 3 кольцами-браслетами на голенях и тёмными копытцами
		for (let side = -1; side <= 1; side += 2) {
			const rx = -s * side,
				ry = c * side;
			const legSt = st * side;
			const hX = dx0 + rx * 2.3,
				hY = dy0 + ry * 2.3;
			const kX = hX + c * (legSt * 0.5 + 1.1),
				kY = hY + s * (legSt * 0.5 + 1.1),
				kZ = 11.2 + hover * 0.7;
			const fX = hX + c * (legSt - 0.5),
				fY = hY + s * (legSt - 0.5),
				fZ = 3.2 + hover * 0.4;

			pBone(hX, hY, hipZ, kX, kY, kZ, 1.9, 1.3, skR, skG, skB, cx, cy, 12);
			pBone(kX, kY, kZ, fX, fY, fZ, 1.25, 0.85, skHiR, skHiG, skBHi, cx, cy, 12);

			for (let b = 1; b <= 3; b++) {
				const bt = b * 0.24;
				const bx = kX * (1 - bt) + fX * bt;
				const by = kY * (1 - bt) + fY * bt;
				const bz = kZ * (1 - bt) + fZ * bt;
				pCell(bx, by, bz, 1.25 - b * 0.08, 1.25 - b * 0.08, gldR, gldG, gldB, cx, cy, 14);
			}

			pBone(
				fX,
				fY,
				fZ,
				fX + c * 1.6,
				fY + s * 1.6,
				1.1 + hover * 0.2,
				0.9,
				0.65,
				isNight ? 24 : 28,
				isNight ? 22 : 36,
				isNight ? 48 : 28,
				cx,
				cy,
				13
			);
		}

		// Длинная юбка-шлейф с открытым разрезом спереди и узорами по низу
		pBone(
			dx0 - c * 1.2,
			dy0 - s * 1.2,
			hipZ,
			dx0 - c * 4.2,
			dy0 - s * 4.2,
			2.4 + hover * 0.3,
			3.2,
			5.2,
			blkR,
			blkG,
			blkB,
			cx,
			cy,
			11
		);
		pBone(
			dx0 - s * 2.6,
			dy0 + c * 2.6,
			hipZ,
			dx0 - s * 4.4 - c * 1.8,
			dy0 + c * 4.4 - s * 1.8,
			2.6 + hover * 0.3,
			1.8,
			2.6,
			blkHiR,
			blkHiG,
			blkBHi,
			cx,
			cy,
			12
		);
		pBone(
			dx0 + s * 2.6,
			dy0 - c * 2.6,
			hipZ,
			dx0 + s * 4.4 - c * 1.8,
			dy0 - c * 4.4 - s * 1.8,
			2.6 + hover * 0.3,
			1.8,
			2.6,
			blkHiR,
			blkHiG,
			blkBHi,
			cx,
			cy,
			12
		);
		pCell(
			dx0 - s * 4.1 - c * 1.5,
			dy0 + c * 4.1 - s * 1.5,
			3.8 + hover * 0.3,
			1.3,
			1.3,
			gldR,
			gldG,
			gldB,
			cx,
			cy,
			13
		);
		pCell(
			dx0 + s * 4.1 - c * 1.5,
			dy0 - c * 4.1 - s * 1.5,
			3.8 + hover * 0.3,
			1.3,
			1.3,
			gldR,
			gldG,
			gldB,
			cx,
			cy,
			13
		);
		pBone(
			dx0 + c * 2.1,
			dy0 + s * 2.1,
			hipZ - 0.5,
			dx0 + c * 2.3,
			dy0 + s * 2.3,
			hipZ - 5.4,
			1.75,
			0.45,
			blkR,
			blkG,
			blkB,
			cx,
			cy,
			12
		);
		pBone(
			dx0 + c * 2.3 - s * 1.8,
			dy0 + s * 2.3 + c * 1.8,
			hipZ - 1.2,
			dx0 + c * 2.4 + s * 1.4,
			dy0 + s * 2.4 - c * 1.4,
			hipZ - 5.6,
			0.38,
			0.38,
			gldR,
			gldG,
			gldB,
			cx,
			cy,
			14
		);

		// Массивный пояс-броня на бёдрах
		pBone(
			dx0 + c * 0.4,
			dy0 + s * 0.4,
			hipZ - 0.4,
			dx0 + c * 0.5,
			dy0 + s * 0.5,
			hipZ + 1.8,
			2.85,
			2.75,
			gldR,
			gldG,
			gldB,
			cx,
			cy,
			14
		);
		pCell(dx0 + c * 2.8, dy0 + s * 2.8, hipZ + 0.5, 1.45, 1.25, gldHiR, gldHiG, gldHiB, cx, cy, 14);

		// Талия, грудь, открытый жилет-корсет и ожерелье с медальоном
		const shZ = hipZ + 10.6;
		const topX = dx0 + c * (0.7 + lunge * 0.2),
			topY = dy0 + s * (0.7 + lunge * 0.2);
		pBone(dx0, dy0, hipZ + 1.6, topX, topY, shZ, 2.15, 3.15, skR, skG, skB, cx, cy, 12);

		const bustZ = hipZ + 7.4;
		pCell(
			topX + c * 2.1 - s * 1.3,
			topY + s * 2.1 + c * 1.3,
			bustZ,
			1.75,
			1.65,
			skHiR,
			skHiG,
			skBHi,
			cx,
			cy,
			13
		);
		pCell(
			topX + c * 2.1 + s * 1.3,
			topY + s * 2.1 - c * 1.3,
			bustZ,
			1.75,
			1.65,
			skHiR,
			skHiG,
			skBHi,
			cx,
			cy,
			13
		);

		pBone(
			dx0 + c * 1.3 - s * 1.9,
			dy0 + s * 1.3 + c * 1.9,
			hipZ + 1.8,
			topX + c * 1.5 - s * 2.2,
			topY + s * 1.5 + c * 2.2,
			shZ - 0.2,
			0.85,
			1.05,
			blkR,
			blkG,
			blkB,
			cx,
			cy,
			13
		);
		pBone(
			dx0 + c * 1.3 + s * 1.9,
			dy0 + s * 1.3 - c * 1.9,
			hipZ + 1.8,
			topX + c * 1.5 + s * 2.2,
			topY + s * 1.5 - c * 2.2,
			shZ - 0.2,
			0.85,
			1.05,
			blkR,
			blkG,
			blkB,
			cx,
			cy,
			13
		);

		const neckZ = shZ + 0.1;
		const headZ = neckZ + 2.1;
		const hx = topX + c * 0.85,
			hy = topY + s * 0.85;
		pBone(topX + c * 0.4, topY + s * 0.4, neckZ, hx, hy, headZ, 1.25, 1.15, skR, skG, skB, cx, cy, 11);
		pBone(
			topX + c * 0.4,
			topY + s * 0.4,
			neckZ + 0.3,
			topX + c * 0.5,
			topY + s * 0.5,
			neckZ + 1.2,
			1.55,
			1.5,
			gldR,
			gldG,
			gldB,
			cx,
			cy,
			14
		);
		pCell(topX + c * 2.1, topY + s * 2.1, shZ - 1.2, 0.85, 0.85, gldHiR, gldHiG, gldHiB, cx, cy, 14);

		// Голова, диадема на лбу, пышные волосы и высокие рога
		pBone(hx, hy, headZ, hx + c * 0.2, hy + s * 0.2, headZ + 3.4, 1.85, 1.72, skR, skG, skB, cx, cy, 13);
		pCell(hx + c * 1.85, hy + s * 1.85, headZ + 3.1, 0.9, 0.65, gldHiR, gldHiG, gldHiB, cx, cy, 14);
		pCell(
			hx + c * 1.85 - s * 0.72,
			hy + s * 1.85 + c * 0.72,
			headZ + 2.3,
			0.48,
			0.48,
			eyeR,
			eyeG,
			eyeB,
			cx,
			cy,
			14
		);
		pCell(
			hx + c * 1.85 + s * 0.72,
			hy + s * 1.85 - c * 0.72,
			headZ + 2.3,
			0.48,
			0.48,
			eyeR,
			eyeG,
			eyeB,
			cx,
			cy,
			14
		);

		pBone(
			hx - c * 0.35,
			hy - s * 0.35,
			headZ + 2.7,
			hx - c * 0.25,
			hy - s * 0.25,
			headZ + 5.0,
			2.55,
			2.15,
			hairR,
			hairG,
			hairB,
			cx,
			cy,
			12
		);
		pBone(
			hx - c * 1.3 - s * 1.5,
			hy - s * 1.3 + c * 1.5,
			headZ + 3.8,
			dx0 - c * 2.6 - s * 2.5,
			dy0 - s * 2.6 + c * 2.5,
			hipZ + 4.5,
			1.85,
			1.45,
			hairR,
			hairG,
			hairB,
			cx,
			cy,
			11
		);
		pBone(
			hx - c * 1.3 + s * 1.5,
			hy - s * 1.3 - c * 1.5,
			headZ + 3.8,
			dx0 - c * 2.6 + s * 2.5,
			dy0 - s * 2.6 - c * 2.5,
			hipZ + 4.5,
			1.85,
			1.45,
			hairR,
			hairG,
			hairB,
			cx,
			cy,
			11
		);

		// Два высоких изогнутых рога
		for (let side = -1; side <= 1; side += 2) {
			const rx = -s * side,
				ry = c * side;
			const r1x = hx + c * 0.4 + rx * 1.4,
				r1y = hy + s * 0.4 + ry * 1.4;
			const r2x = hx + c * 0.1 + rx * 2.8,
				r2y = hy + s * 0.1 + ry * 2.8;
			const r3x = hx + c * 0.7 + rx * 2.0,
				r3y = hy + s * 0.7 + ry * 2.0;
			pBone(
				r1x,
				r1y,
				headZ + 3.8,
				r2x,
				r2y,
				headZ + 7.6,
				0.95,
				0.65,
				isNight ? 32 : (isDesert ? 28 : 58),
				isNight ? 36 : (isDesert ? 64 : 24),
				isNight ? 88 : (isDesert ? 32 : 26),
				cx,
				cy,
				13
			);
			pBone(
				r2x,
				r2y,
				headZ + 7.6,
				r3x,
				r3y,
				headZ + 11.8,
				0.65,
				0.2,
				isNight ? 186 : (isDesert ? 168 : 232),
				isNight ? 112 : (isDesert ? 236 : 118),
				isNight ? 255 : (isDesert ? 86 : 44),
				cx,
				cy,
				14
			);
		}

		// --- КРЫЛЬЯ ДЕМОНЕССЫ ---
		const wBaseX = topX - c * 1.2,
			wBaseY = topY - s * 1.2,
			wBaseZ = shZ - 1.2;
		if (isDesert) {
			// Уровень 2: 3 пары небольших изящных зелёных крыльев (6 крыльев веером)
			const pairs = [
				{ zOff: 2.2, span: 10.5, zLift: 7.5, phaseOff: 0.0, scale: 0.95 },
				{ zOff: -0.6, span: 11.8, zLift: 2.2, phaseOff: -0.65, scale: 1.0 },
				{ zOff: -3.4, span: 9.2, zLift: -3.2, phaseOff: -1.3, scale: 0.85 },
			];
			for (let p = 0; p < pairs.length; p++) {
				const pr = pairs[p];
				const pFlapMid = Math.sin(wingPhase + pr.phaseOff) * 2.6;
				const pFlapTip = Math.sin(wingPhase + pr.phaseOff - 0.5) * 4.4;
				const bz = wBaseZ + pr.zOff;
				for (let side = -1; side <= 1; side += 2) {
					const rx = -s * side,
						ry = c * side;
					const jX = wBaseX - c * 1.1 + rx * (pr.span * 0.48),
						jY = wBaseY - s * 1.1 + ry * (pr.span * 0.48),
						jZ = bz + pr.zLift * 0.7 + pFlapMid * 0.7;
					const tipOutX = wBaseX - c * 1.8 + rx * pr.span,
						tipOutY = wBaseY - s * 1.8 + ry * pr.span,
						tipOutZ = bz + pr.zLift * 0.25 - 1.4 + pFlapTip;
					const tipInX = wBaseX - c * 1.5 + rx * (pr.span * 0.55),
						tipInY = wBaseY - s * 1.5 + ry * (pr.span * 0.55),
						tipInZ = bz + pr.zLift * 0.15 - 2.6 + pFlapMid * 0.5;
					pBone(
						wBaseX,
						wBaseY,
						bz,
						jX,
						jY,
						jZ,
						0.75 * pr.scale,
						0.55 * pr.scale,
						wngDarkR,
						wngDarkG,
						wngDarkB,
						cx,
						cy,
						12
					);
					pBone(
						jX,
						jY,
						jZ,
						tipOutX,
						tipOutY,
						tipOutZ,
						0.6 * pr.scale,
						0.2 * pr.scale,
						wngDarkR,
						wngDarkG,
						wngDarkB,
						cx,
						cy,
						12
					);
					pBone(
						jX,
						jY,
						jZ,
						tipInX,
						tipInY,
						tipInZ,
						0.5 * pr.scale,
						0.2 * pr.scale,
						wngDarkR,
						wngDarkG,
						wngDarkB,
						cx,
						cy,
						11
					);
					const mX = (wBaseX + jX + tipInX) / 3,
						mY = (wBaseY + jY + tipInY) / 3,
						mZ = (bz + jZ + tipInZ) / 3;
					pBone(
						wBaseX,
						wBaseY,
						bz - 0.8,
						tipInX,
						tipInY,
						tipInZ + 0.8,
						1.45 * pr.scale,
						0.95 * pr.scale,
						wngR,
						wngG,
						wngB,
						cx,
						cy,
						9
					);
					pBone(
						mX,
						mY,
						mZ,
						(tipInX + tipOutX) * 0.5,
						(tipInY + tipOutY) * 0.5,
						(tipInZ + tipOutZ) * 0.5 + 1.1,
						1.55 * pr.scale,
						0.85 * pr.scale,
						skHiR,
						skHiG,
						skBHi,
						cx,
						cy,
						10
					);
				}
			}
		} else {
			// Уровень 1 (алые) и Уровень 3 (тёмно-синие с фиолетовыми внешними перепонками): 2 больших крыла
			for (let side = -1; side <= 1; side += 2) {
				const rx = -s * side,
					ry = c * side;
				const j1X = wBaseX - c * 1.5 + rx * 8.5,
					j1Y = wBaseY - s * 1.5 + ry * 8.5,
					j1Z = wBaseZ + 11.5 + flapMid * 0.7;
				const tipOuterX = wBaseX - c * 2.5 + rx * 18.5,
					tipOuterY = wBaseY - s * 2.5 + ry * 18.5,
					tipOuterZ = wBaseZ - 3.5 + flapTip;
				const tipMidX = wBaseX - c * 2.2 + rx * 13.5,
					tipMidY = wBaseY - s * 2.2 + ry * 13.5,
					tipMidZ = wBaseZ - 5.5 + flapTip * 0.75;
				const tipInX = wBaseX - c * 1.8 + rx * 8.2,
					tipInY = wBaseY - s * 1.8 + ry * 8.2,
					tipInZ = wBaseZ - 4.8 + flapMid * 0.5;
				pBone(
					wBaseX,
					wBaseY,
					wBaseZ,
					j1X,
					j1Y,
					j1Z,
					1.05,
					0.85,
					wngDarkR,
					wngDarkG,
					wngDarkB,
					cx,
					cy,
					12
				);
				pBone(
					j1X,
					j1Y,
					j1Z,
					j1X + c * 1.8 - rx * 1.2,
					j1Y + s * 1.8 - ry * 1.2,
					j1Z + 2.2,
					0.65,
					0.25,
					isNight ? 168 : 42,
					isNight ? 96 : 20,
					isNight ? 245 : 22,
					cx,
					cy,
					13
				);
				pBone(
					j1X,
					j1Y,
					j1Z,
					tipOuterX,
					tipOuterY,
					tipOuterZ,
					0.85,
					0.25,
					wngDarkR,
					wngDarkG,
					wngDarkB,
					cx,
					cy,
					12
				);
				pBone(
					j1X,
					j1Y,
					j1Z,
					tipMidX,
					tipMidY,
					tipMidZ,
					0.65,
					0.25,
					wngDarkR,
					wngDarkG,
					wngDarkB,
					cx,
					cy,
					11
				);
				pBone(
					j1X,
					j1Y,
					j1Z,
					tipInX,
					tipInY,
					tipInZ,
					0.65,
					0.25,
					wngDarkR,
					wngDarkG,
					wngDarkB,
					cx,
					cy,
					11
				);
				const midWingX = (wBaseX + j1X + tipMidX) / 3,
					midWingY = (wBaseY + j1Y + tipMidY) / 3,
					midWingZ = (wBaseZ + j1Z + tipMidZ) / 3;
				pBone(
					wBaseX,
					wBaseY,
					wBaseZ - 1.5,
					(tipInX + tipMidX) * 0.5,
					(tipInY + tipMidY) * 0.5,
					(tipInZ + tipMidZ) * 0.5 + 1.5,
					2.2,
					1.6,
					wngR,
					wngG,
					wngB,
					cx,
					cy,
					9
				);
				pBone(
					midWingX,
					midWingY,
					midWingZ,
					(tipMidX + tipOuterX) * 0.5,
					(tipMidY + tipOuterY) * 0.5,
					(tipMidZ + tipOuterZ) * 0.5 + 2.0,
					2.4,
					1.3,
					wngEdgeR,
					wngEdgeG,
					wngEdgeB,
					cx,
					cy,
					9
				);
			}
		}
		// Изящные руки с браслетами и когтями (выпад когтями при атаке)
		const clawSwing = Math.sin(atk * Math.PI);
		const sLx = topX - s * 3.3,
			sLy = topY + c * 3.3;
		const eLx = sLx - c * 0.4 - s * 1.4,
			eLy = sLy - s * 0.4 + c * 1.4;
		const hLx2 = eLx + c * 2.2 + s * 0.4,
			hLy2 = eLy + s * 2.2 - c * 0.4;
		pBone(sLx, sLy, shZ - 0.8, eLx, eLy, shZ - 4.4, 1.05, 0.85, skR, skG, skB, cx, cy, 11);
		pCell(
			(sLx + eLx) * 0.5 - s * 0.3,
			(sLy + eLy) * 0.5 + c * 0.3,
			shZ - 2.4,
			0.85,
			0.85,
			gldR,
			gldG,
			gldB,
			cx,
			cy,
			13
		);
		pBone(eLx, eLy, shZ - 4.4, hLx2, hLy2, shZ - 6.8, 0.85, 0.72, skHiR, skHiG, skBHi, cx, cy, 12);
		pCell(hLx2 - c * 0.5, hLy2 - s * 0.5, shZ - 6.3, 1.05, 1.05, gldR, gldG, gldB, cx, cy, 14);
		const sRx = topX + s * 3.3,
			sRy = topY - c * 3.3;
		const eRx = sRx + c * (0.8 + clawSwing * 2.4) + s * 1.2,
			eRy = sRy + s * (0.8 + clawSwing * 2.4) - c * 1.2;
		const hRx2 = eRx + c * (2.2 + clawSwing * 3.4),
			hRy2 = eRy + s * (2.2 + clawSwing * 3.4);
		const hRz2 = shZ - 6.2 + clawSwing * 3.2;
		pBone(
			sRx,
			sRy,
			shZ - 0.8,
			eRx,
			eRy,
			shZ - 4.2 + clawSwing * 1.6,
			1.05,
			0.85,
			skR,
			skG,
			skB,
			cx,
			cy,
			11
		);
		pBone(
			eRx,
			eRy,
			shZ - 4.2 + clawSwing * 1.6,
			hRx2,
			hRy2,
			hRz2,
			0.85,
			0.72,
			skHiR,
			skHiG,
			skBHi,
			cx,
			cy,
			12
		);
		pCell(hRx2 - c * 0.5, hRy2 - s * 0.5, hRz2 - 0.3, 1.05, 1.05, gldR, gldG, gldB, cx, cy, 14);
		pBone(
			hRx2,
			hRy2,
			hRz2,
			hRx2 + c * 2.1,
			hRy2 + s * 2.1,
			hRz2 - 0.6,
			0.45,
			0.15,
			isNight ? 186 : 24,
			isNight ? 112 : 34,
			isNight ? 255 : 24,
			cx,
			cy,
			14
		);
	}
	return drawDemoness;
}