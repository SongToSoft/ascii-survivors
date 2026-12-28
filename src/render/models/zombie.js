export function createDrawZombie(rasterizer, pl) {
	const { pCell: rawCell, pBone: rawBone } = rasterizer;

	function drawZombie(e, cx, cy, wat) {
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
			s = Math.sin(ang),
			sub = wat ? -3.0 : 0;

		const atk = e.atkAnim || 0;
		const lunge = Math.sin(atk * Math.PI) * 4.2;
		const zx = e.x + c * lunge,
			zy = e.y + s * lunge;

		const st = Math.sin(e.phase) * 5.2;
		const hipZ = 16.5 + sub;

		const isMummy = e.stage === 2;
		const isFrozenDead = e.stage === 3;

		if (isMummy) {
			// Палитра мумии (Уровень 2): состаренные льняные бинты, тёмные зазоры перевязи и золотисто-янтарные глаза
			const bndR = 214,
				bndG = 196,
				bndB = 152;
			const bndHiR = 236,
				bndHiG = 222,
				bndHiB = 182;
			const bndShR = 166,
				bndShG = 144,
				bndShB = 104;
			const gapR = 96,
				gapG = 78,
				gapB = 54;
			const eyeR = 255,
				eyeG = 198,
				eyeB = 54;

			// Таз в бинтах
			pBone(
				zx - s * 2.1,
				zy + c * 2.1,
				hipZ,
				zx + s * 2.1,
				zy - c * 2.1,
				hipZ,
				2.2,
				2.2,
				bndShR,
				bndShG,
				bndShB,
				cx,
				cy,
				12
			);

			// Забинтованные ноги с полосками перевязи
			const hLx = zx - s * 2.2,
				hLy = zy + c * 2.2;
			const kLx = hLx + c * (st * 0.6 + 1.0),
				kLy = hLy + s * (st * 0.6 + 1.0),
				kLz = 9.2 + sub;
			const fLx = hLx + c * st,
				fLy = hLy + s * st,
				fLz = 1.4 + sub;
			pBone(hLx, hLy, hipZ, kLx, kLy, kLz, 2.15, 1.75, bndR, bndG, bndB, cx, cy, 12);
			pCell(
				(hLx + kLx) * 0.5,
				(hLy + kLy) * 0.5,
				(hipZ + kLz) * 0.5,
				2.05,
				2.05,
				gapR,
				gapG,
				gapB,
				cx,
				cy,
				13
			);
			pBone(kLx, kLy, kLz, fLx, fLy, fLz, 1.75, 1.35, bndHiR, bndHiG, bndHiB, cx, cy, 12);
			pCell(
				(kLx + fLx) * 0.5,
				(kLy + fLy) * 0.5,
				(kLz + fLz) * 0.5,
				1.65,
				1.65,
				bndShR,
				bndShG,
				bndShB,
				cx,
				cy,
				13
			);
			pBone(
				fLx,
				fLy,
				1.0 + sub,
				fLx + c * 2.6,
				fLy + s * 2.6,
				0.8 + sub,
				1.25,
				0.95,
				bndShR,
				bndShG,
				bndShB,
				cx,
				cy,
				12
			);

			const hRx = zx + s * 2.2,
				hRy = zy - c * 2.2;
			const kRx = hRx - c * (st * 0.6) + c * 1.0,
				kRy = hRy - s * (st * 0.6) + s * 1.0,
				kRz = 9.2 + sub;
			const fRx = hRx - c * st,
				fRy = hRy - s * st,
				fRz = 1.4 + sub;
			pBone(hRx, hRy, hipZ, kRx, kRy, kRz, 2.15, 1.75, bndR, bndG, bndB, cx, cy, 12);
			pCell(
				(hRx + kRx) * 0.5,
				(hRy + kRy) * 0.5,
				(hipZ + kRz) * 0.5,
				2.05,
				2.05,
				gapR,
				gapG,
				gapB,
				cx,
				cy,
				13
			);
			pBone(kRx, kRy, kRz, fRx, fRy, fRz, 1.75, 1.35, bndHiR, bndHiG, bndHiB, cx, cy, 12);
			pCell(
				(kRx + fRx) * 0.5,
				(kRy + fRy) * 0.5,
				(kRz + fRz) * 0.5,
				1.65,
				1.65,
				bndShR,
				bndShG,
				bndShB,
				cx,
				cy,
				13
			);
			pBone(
				fRx,
				fRy,
				1.0 + sub,
				fRx + c * 2.6,
				fRy + s * 2.6,
				0.8 + sub,
				1.25,
				0.95,
				bndShR,
				bndShG,
				bndShB,
				cx,
				cy,
				12
			);

			// Сгорбленный торс мумии, обмотанный слоями бинтов
			const shZ = hipZ + 9.2;
			const topX = zx + c * (1.8 + lunge * 0.25),
				topY = zy + s * (1.8 + lunge * 0.25);
			pBone(zx, zy, hipZ, topX, topY, shZ, 2.75, 3.65, bndR, bndG, bndB, cx, cy, 12);

			// Поперечные витки бинтов и тёмные швы на торсе
			for (let b = 0; b < 3; b++) {
				const bt = 0.24 + b * 0.26;
				const bx = zx * (1 - bt) + topX * bt;
				const by = zy * (1 - bt) + topY * bt;
				const bz = hipZ * (1 - bt) + shZ * bt;
				const rad = 2.8 + bt * 0.85;
				pCell(
					bx + c * 0.4,
					by + s * 0.4,
					bz,
					rad,
					rad * 0.95,
					b === 1 ? gapR : bndHiR,
					b === 1 ? gapG : bndHiG,
					b === 1 ? gapB : bndHiB,
					cx,
					cy,
					13
				);
			}

			// Свисающий со спины обрывок бинта, покачивающийся при ходьбе
			const ragSway = Math.sin(e.phase * 1.4) * 1.6;
			pBone(
				topX - c * 2.6,
				topY - s * 2.6,
				shZ - 1.5,
				zx - c * 4.4 - s * ragSway,
				zy - s * 4.4 + c * ragSway,
				hipZ - 3.5,
				1.1,
				0.45,
				bndShR,
				bndShG,
				bndShB,
				cx,
				cy,
				11
			);

			// Забинтованная голова и прорезь со светящимися янтарными глазами
			const headZ = shZ + 1.4;
			const headX = topX + c * 1.4,
				headY = topY + s * 1.4;
			pBone(
				headX,
				headY,
				headZ,
				headX + c * 0.4,
				headY + s * 0.4,
				headZ + 3.4,
				2.05,
				1.9,
				bndHiR,
				bndHiG,
				bndHiB,
				cx,
				cy,
				13
			);
			pCell(headX + c * 1.85, headY + s * 1.85, headZ + 2.15, 1.15, 0.65, gapR, gapG, gapB, cx, cy, 13);
			pCell(
				headX + c * 2.05 - s * 0.72,
				headY + s * 2.05 + c * 0.72,
				headZ + 2.15,
				0.45,
				0.45,
				eyeR,
				eyeG,
				eyeB,
				cx,
				cy,
				14
			);
			pCell(
				headX + c * 2.05 + s * 0.72,
				headY + s * 2.05 - c * 0.72,
				headZ + 2.15,
				0.45,
				0.45,
				eyeR,
				eyeG,
				eyeB,
				cx,
				cy,
				14
			);

			// Вытянутые вперёд забинтованные руки с болтающимися концами бинтов
			const reachLift = Math.sin(atk * Math.PI) * 3.2;

			const sLx = topX - s * 3.6,
				sLy = topY + c * 3.6;
			const eLx = sLx + c * (2.6 + lunge * 0.35),
				eLy = sLy + s * (2.6 + lunge * 0.35);
			const hLx2 = eLx + c * (3.0 + lunge * 0.4),
				hLy2 = eLy + s * (3.0 + lunge * 0.4);
			const armLz = shZ - 2.0 + reachLift;
			pBone(
				sLx,
				sLy,
				shZ - 0.8,
				eLx,
				eLy,
				shZ - 1.5 + reachLift * 0.5,
				1.35,
				1.15,
				bndR,
				bndG,
				bndB,
				cx,
				cy,
				12
			);
			pBone(
				eLx,
				eLy,
				shZ - 1.5 + reachLift * 0.5,
				hLx2,
				hLy2,
				armLz,
				1.15,
				0.95,
				bndHiR,
				bndHiG,
				bndHiB,
				cx,
				cy,
				12
			);
			pBone(
				eLx,
				eLy,
				shZ - 1.8,
				eLx - c * 0.6,
				eLy - s * 0.6,
				shZ - 6.4 + ragSway * 0.5,
				0.6,
				0.25,
				bndShR,
				bndShG,
				bndShB,
				cx,
				cy,
				11
			);

			const sRx = topX + s * 3.6,
				sRy = topY - c * 3.6;
			const eRx = sRx + c * (2.6 + lunge * 0.35),
				eRy = sRy + s * (2.6 + lunge * 0.35);
			const hRx2 = eRx + c * (3.0 + lunge * 0.4),
				hRy2 = eRy + s * (3.0 + lunge * 0.4);
			const armRz = shZ - 2.2 + reachLift;
			pBone(
				sRx,
				sRy,
				shZ - 0.8,
				eRx,
				eRy,
				shZ - 1.7 + reachLift * 0.5,
				1.35,
				1.15,
				bndR,
				bndG,
				bndB,
				cx,
				cy,
				12
			);
			pBone(
				eRx,
				eRy,
				shZ - 1.7 + reachLift * 0.5,
				hRx2,
				hRy2,
				armRz,
				1.15,
				0.95,
				bndHiR,
				bndHiG,
				bndHiB,
				cx,
				cy,
				12
			);
			pBone(
				hRx2,
				hRy2,
				armRz,
				hRx2 - c * 0.5,
				hRy2 - s * 0.5,
				armRz - 4.2 - ragSway * 0.5,
				0.55,
				0.25,
				bndShR,
				bndShG,
				bndShB,
				cx,
				cy,
				11
			);
			return;
		}

		// --- ПАЛИТРА: Уровень 3 (замёрзший мертвец во льду) vs Уровень 1 (обычный зомби) ---
		const pantsR = isFrozenDead ? 44 : 54;
		const pantsG = isFrozenDead ? 68 : 62;
		const pantsB = isFrozenDead ? 98 : 78;

		const shinR = isFrozenDead ? 58 : 46;
		const shinG = isFrozenDead ? 88 : 52;
		const shinB = isFrozenDead ? 124 : 66;

		const bootR = isFrozenDead ? 36 : 52;
		const bootG = isFrozenDead ? 52 : 42;
		const bootB = isFrozenDead ? 76 : 36;

		const coatR = isFrozenDead ? 52 : 78;
		const coatG = isFrozenDead ? 82 : 94;
		const coatB = isFrozenDead ? 116 : 72;

		const skinR = isFrozenDead ? 142 : 114;
		const skinG = isFrozenDead ? 182 : 152;
		const skinB = isFrozenDead ? 214 : 96;

		const handR = isFrozenDead ? 126 : 104;
		const handG = isFrozenDead ? 168 : 140;
		const handB = isFrozenDead ? 204 : 88;

		const eyeR = isFrozenDead ? 90 : 240;
		const eyeG = isFrozenDead ? 235 : 62;
		const eyeB = isFrozenDead ? 255 : 52;

		// Таз
		pBone(
			zx - s * 2.1,
			zy + c * 2.1,
			hipZ,
			zx + s * 2.1,
			zy - c * 2.1,
			hipZ,
			2.2,
			2.2,
			pantsR,
			pantsG,
			pantsB,
			cx,
			cy,
			12
		);

		// Ноги
		const hLx = zx - s * 2.2,
			hLy = zy + c * 2.2;
		const kLx = hLx + c * (st * 0.6 + 1.0),
			kLy = hLy + s * (st * 0.6 + 1.0),
			kLz = 9.2 + sub;
		const fLx = hLx + c * st,
			fLy = hLy + s * st,
			fLz = 1.4 + sub;
		pBone(hLx, hLy, hipZ, kLx, kLy, kLz, 2.1, 1.7, pantsR, pantsG, pantsB, cx, cy, 12);
		pBone(kLx, kLy, kLz, fLx, fLy, fLz, 1.7, 1.3, shinR, shinG, shinB, cx, cy, 12);
		pBone(
			fLx,
			fLy,
			1.0 + sub,
			fLx + c * 2.6,
			fLy + s * 2.6,
			0.8 + sub,
			1.2,
			0.9,
			bootR,
			bootG,
			bootB,
			cx,
			cy,
			12
		);

		const hRx = zx + s * 2.2,
			hRy = zy - c * 2.2;
		const kRx = hRx - c * (st * 0.6) + c * 1.0,
			kRy = hRy - s * (st * 0.6) + s * 1.0,
			kRz = 9.2 + sub;
		const fRx = hRx - c * st,
			fRy = hRy - s * st,
			fRz = 1.4 + sub;
		pBone(hRx, hRy, hipZ, kRx, kRy, kRz, 2.1, 1.7, pantsR, pantsG, pantsB, cx, cy, 12);
		pBone(kRx, kRy, kRz, fRx, fRy, fRz, 1.7, 1.3, shinR, shinG, shinB, cx, cy, 12);
		pBone(
			fRx,
			fRy,
			1.0 + sub,
			fRx + c * 2.6,
			fRy + s * 2.6,
			0.8 + sub,
			1.2,
			0.9,
			bootR,
			bootG,
			bootB,
			cx,
			cy,
			12
		);

		// Сгорбленный торс
		const shZ = hipZ + 9.2;
		const topX = zx + c * (1.8 + lunge * 0.25),
			topY = zy + s * (1.8 + lunge * 0.25);
		pBone(zx, zy, hipZ, topX, topY, shZ, 2.7, 3.6, coatR, coatG, coatB, cx, cy, 12);

		// Голова и светящиеся глаза
		const headZ = shZ + 1.4;
		const headX = topX + c * 1.4,
			headY = topY + s * 1.4;
		pBone(
			headX,
			headY,
			headZ,
			headX + c * 0.4,
			headY + s * 0.4,
			headZ + 3.4,
			2.0,
			1.85,
			skinR,
			skinG,
			skinB,
			cx,
			cy,
			13
		);
		pCell(
			headX + c * 2.0 - s * 0.75,
			headY + s * 2.0 + c * 0.75,
			headZ + 2.2,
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
			headX + c * 2.0 + s * 0.75,
			headY + s * 2.0 - c * 0.75,
			headZ + 2.2,
			0.48,
			0.48,
			eyeR,
			eyeG,
			eyeB,
			cx,
			cy,
			14
		);

		// Вытянутые вперёд руки
		const reachLift = Math.sin(atk * Math.PI) * 3.2;
		const sLx = topX - s * 3.6,
			sLy = topY + c * 3.6;
		const eLx = sLx + c * (2.6 + lunge * 0.35),
			eLy = sLy + s * (2.6 + lunge * 0.35);
		const hLx2 = eLx + c * (3.0 + lunge * 0.4),
			hLy2 = eLy + s * (3.0 + lunge * 0.4);
		pBone(
			sLx,
			sLy,
			shZ - 0.8,
			eLx,
			eLy,
			shZ - 1.5 + reachLift * 0.5,
			1.3,
			1.1,
			skinR,
			skinG,
			skinB,
			cx,
			cy,
			12
		);
		pBone(
			eLx,
			eLy,
			shZ - 1.5 + reachLift * 0.5,
			hLx2,
			hLy2,
			shZ - 2.0 + reachLift,
			1.1,
			0.9,
			handR,
			handG,
			handB,
			cx,
			cy,
			12
		);
		const sRx = topX + s * 3.6,
			sRy = topY - c * 3.6;
		const eRx = sRx + c * (2.6 + lunge * 0.35),
			eRy = sRy + s * (2.6 + lunge * 0.35);
		const hRx2 = eRx + c * (3.0 + lunge * 0.4),
			hRy2 = eRy + s * (3.0 + lunge * 0.4);
		pBone(
			sRx,
			sRy,
			shZ - 0.8,
			eRx,
			eRy,
			shZ - 1.7 + reachLift * 0.5,
			1.3,
			1.1,
			skinR,
			skinG,
			skinB,
			cx,
			cy,
			12
		);
		pBone(
			eRx,
			eRy,
			shZ - 1.7 + reachLift * 0.5,
			hRx2,
			hRy2,
			shZ - 2.2 + reachLift,
			1.1,
			0.9,
			handR,
			handG,
			handB,
			cx,
			cy,
			12
		);
		// Куски льда и острые ледяные наросты на теле (Уровень 3)
		if (isFrozenDead) {
			// Массивная ледяная глыба на левом плече
			pCell(sLx - s * 0.6, sLy + c * 0.6, shZ + 0.6, 2.1, 1.9, 165, 222, 252, cx, cy, 13);
			pBone(
				sLx - s * 0.4,
				sLy + c * 0.4,
				shZ + 1.0,
				sLx - s * 2.5 - c * 0.8,
				sLy + c * 2.5 - s * 0.8,
				shZ + 5.2,
				1.4,
				0.25,
				215,
				244,
				255,
				cx,
				cy,
				14
			);
			// Кристаллы льда, торчащие из спины
			pBone(
				topX - c * 1.8,
				topY - s * 1.8,
				shZ - 1.2,
				topX - c * 4.8 - s * 1.1,
				topY - s * 4.8 + c * 1.1,
				shZ + 3.6,
				1.5,
				0.2,
				180,
				230,
				255,
				cx,
				cy,
				14
			);
			pBone(
				topX - c * 1.6 + s * 1.2,
				topY - s * 1.6 - c * 1.2,
				shZ - 2.5,
				topX - c * 4.0 + s * 2.4,
				topY - s * 4.0 - c * 2.4,
				shZ + 1.2,
				1.2,
				0.2,
				224,
				246,
				255,
				cx,
				cy,
				14
			);
			// Ледяная корка и сосулька на правом предплечье
			pCell(eRx, eRy, shZ - 1.6 + reachLift * 0.5, 1.6, 1.5, 175, 228, 255, cx, cy, 13);
			pBone(
				eRx + c * 0.6,
				eRy + s * 0.6,
				shZ - 2.0 + reachLift * 0.5,
				eRx + c * 0.4 + s * 0.8,
				eRy + s * 0.4 - c * 0.8,
				shZ - 5.8 + reachLift * 0.5,
				0.85,
				0.15,
				218,
				245,
				255,
				cx,
				cy,
				14
			);
			// Кусок льда на колене и иней на макушке
			pCell(kLx, kLy, kLz + 0.3, 2.2, 2.0, 172, 226, 254, cx, cy, 13);
			pCell(headX + c * 0.2, headY + s * 0.2, headZ + 3.5, 1.75, 1.65, 228, 248, 255, cx, cy, 14);
		}
	}
	return drawZombie;
}
