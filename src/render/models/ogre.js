export function createDrawOgre(rasterizer, pl) {
	const { pCell: rawCell, pBone: rawBone } = rasterizer;

	function drawOgre(e, cx, cy, wat) {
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
			sub = wat ? -3.4 : 0;

		const atk = e.atkAnim || 0;
		const lunge = Math.sin(atk * Math.PI) * 4.6;
		const ox = e.x + c * lunge,
			oy = e.y + s * lunge;

		const st = Math.sin(e.phase * 0.85) * 5.6;
		const lL = Math.max(0, Math.cos(e.phase * 0.85)) * 2.8;
		const lR = Math.max(0, -Math.cos(e.phase * 0.85)) * 2.8;
		const hairWave = Math.sin(e.phase * 1.4) * 1.6;
		const hipZ = 20.6 + sub;

		const isAnubis = e.stage === 2;
		const isTroll = e.stage === 3;

		// --- СНЕЖНЫЙ ТРОЛЛЬ / ТРЕТИЙ СКИН ОГРА ---
		if (isTroll) {
			const skin = [106, 137, 145];
			const skinHi = [137, 166, 171];
			const skinDark = [77, 105, 115];

			const leather = [75, 61, 52];
			const leatherHi = [113, 91, 70];

			const fur = [153, 164, 166];
			const furHi = [198, 205, 200];

			const horn = [137, 127, 106];
			const hornHi = [205, 195, 167];
			const hornTip = [239, 230, 205];

			const hair = [46, 60, 65];
			const metal = [78, 92, 103];
			const eye = [250, 193, 79];
			const mouth = [41, 48, 53];

			/*
			 * Локальные координаты:
			 * f — вперёд по направлению к игроку;
			 * q — в сторону левого плеча;
			 * z — высота с уже учтённым погружением.
			 *
			 * Используем существующие pBone / pCell:
			 * вспышка попадания и заморозка сохраняются.
			 */
			const bone = (
				f1, q1, z1,
				f2, q2, z2,
				r1, r2, color, ci = 12
			) => {
				pBone(
					ox + c * f1 - s * q1,
					oy + s * f1 + c * q1,
					z1,
					ox + c * f2 - s * q2,
					oy + s * f2 + c * q2,
					z2,
					r1, r2,
					color[0], color[1], color[2],
					cx, cy, ci
				);
			};

			const cell = (
				f, q, z,
				rx, ry, color, ci = 13
			) => {
				pCell(
					ox + c * f - s * q,
					oy + s * f + c * q,
					z,
					rx, ry,
					color[0], color[1], color[2],
					cx, cy, ci
				);
			};

			// Таз: исходные положение и размеры.
			bone(
				0, 2.8, hipZ,
				0, -2.8, hipZ,
				2.5, 2.5, leather, 11
			);

			// Ноги: те же суставы, радиусы и фазы шага.
			for (const side of [1, -1]) {
				const q = side * 3.1;
				const step = side * st;
				const lift = side === 1 ? lL : lR;

				const kneeF = step * 0.62 + 1.3;
				const kneeZ = 11.4 + lift + sub;

				const footF = step;
				const footZ = 2.0 + lift * 0.55 + sub;

				const ankleF = kneeF * 0.25 + footF * 0.75;
				const ankleZ = 4.2 + lift * 0.6 + sub;

				// Бедро, колено и голень.
				bone(
					0, q, hipZ,
					kneeF, q, kneeZ,
					2.55, 1.95, skin
				);
				cell(
					kneeF + 0.6, q, kneeZ,
					1.55, 1.5, skinHi, 12
				);
				bone(
					kneeF, q, kneeZ,
					footF, q, footZ,
					2.0, 1.45, skin, 11
				);

				// Кожаная обмотка и её свисающий край.
				cell(
					ankleF, q, ankleZ,
					1.85, 1.85, leatherHi
				);
				bone(
					ankleF, q + side * 1.4, ankleZ,
					ankleF, q + side * 1.9, ankleZ - 2.6,
					0.55, 0.65, leather
				);

				// Меховая кромка обмотки.
				bone(
					ankleF, q, ankleZ + 0.7,
					ankleF, q, ankleZ + 1.5,
					1.85, 1.65, fur
				);

				// Стопа: исходная длина и высота.
				bone(
					footF, q, 1.2 + lift * 0.55 + sub,
					footF + 3.8, q, 0.9 + lift * 0.55 + sub,
					1.5, 1.15, skinHi
				);
			}

			// Пояс.
			bone(
				0, 0, hipZ - 0.2,
				0, 0, hipZ + 2.6,
				3.65, 3.55, leather
			);

			// Две накладки и передние полосы повязки.
			for (const side of [1, -1]) {
				cell(
					3.4, side * 1.4, hipZ + 1.2,
					1.25, 1.25, leatherHi, 14
				);

				bone(
					3.1, side * 1.0, hipZ,
					3.6, side * 1.1, hipZ - 6.2,
					1.15, 1.1, leatherHi, 13
				);

				bone(
					0, side * 3.6, hipZ + 0.2,
					0, side * 4.2, hipZ - 5.2,
					1.4, 1.6, leather
				);

				// Неровная меховая отделка по бокам.
				bone(
					0.3, side * 3.7, hipZ - 1.0,
					0.5, side * 4.0, hipZ - 4.8,
					0.8, 0.45, fur
				);
			}

			// Костяная пряжка.
			cell(3.85, 0, hipZ + 1.2, 0.9, 1.1, hornHi, 14);

			// Торс: геометрия стандартного огра.
			const shZ = hipZ + 12.2;
			const topF = 1.2 + lunge * 0.25;

			bone(
				0, 0, hipZ + 2.2,
				topF, 0, shZ,
				3.4, 4.95, skin
			);

			cell(
				topF + 3.1, 1.9, shZ - 2.8,
				2.25, 2.0, skinHi
			);
			cell(
				topF + 3.1, -1.9, shZ - 2.8,
				2.25, 2.0, skinHi
			);
			cell(
				3.1, 0, hipZ + 5.6,
				1.45, 1.55, skinHi
			);

			// Мех на спине, не закрывающий грудь.
			// Покачивание использует уже существующую фазу волос.
			for (let m = -1; m <= 1; m += 0.5) {
				bone(
					topF - 2.0, m * 3.4, shZ - 0.4,
					-3.8, m * 3.8,
					hipZ + 3.0 + hairWave * 0.3,
					1.4, 0.55,
					m === 0 ? furHi : fur,
					11
				);
			}

			// Шея и основа головы — на прежних местах.
			const neckZ = shZ + 0.2;
			const headZ = neckZ + 1.8;
			const headF = topF + 1.1;

			bone(
				topF + 0.4, 0, neckZ,
				headF, 0, headZ,
				2.1, 1.95, skin, 11
			);
			bone(
				headF, 0, headZ,
				headF + 0.2, 0, headZ + 4.8,
				2.35, 2.2, skinHi, 13
			);

			// Выступающая челюсть и тёмная линия рта.
			cell(
				headF + 1.7, 0, headZ + 0.4,
				1.8, 1.2, skin
			);
			bone(
				headF + 2.65, -1.0, headZ + 0.7,
				headF + 2.65, 1.0, headZ + 0.7,
				0.25, 0.25, mouth, 14
			);

			// Характерный длинный нос тролля.
			bone(
				headF + 2.0, 0, headZ + 3.7,
				headF + 3.3, 0, headZ + 1.9,
				0.75, 0.95, skin, 14
			);
			cell(
				headF + 3.35, 0, headZ + 1.8,
				0.95, 0.7, skinHi, 14
			);

			for (const side of [1, -1]) {
				// Надбровные дуги.
				bone(
					headF + 2.0, side * 0.35, headZ + 3.8,
					headF + 2.0, side * 1.55, headZ + 3.5,
					0.5, 0.65, skinDark, 13
				);

				// Глаза остаются в исходных точках.
				cell(
					headF + 2.3, side * 0.9, headZ + 3.0,
					0.65, 0.55, eye, 14
				);

				// Заострённые уши.
				bone(
					headF - 0.1, side * 1.9, headZ + 2.7,
					headF - 0.8, side * 4.2, headZ + 3.7,
					0.9, 0.15, skin, 13
				);

				// Нижние клыки, направленные вверх.
				bone(
					headF + 2.3, side * 1.25, headZ + 0.2,
					headF + 2.8, side * 1.4, headZ + 2.0,
					0.42, 0.10, hornTip, 14
				);

				// Волосы на висках; макушка остаётся открытой.
				bone(
					headF - 0.6, side * 1.8, headZ + 4.5,
					headF - 0.9, side * 2.0, headZ + 0.3,
					0.7, 0.35, hair, 13
				);

				/*
				 * Рог из трёх сужающихся сегментов:
				 * сначала наружу, затем вверх и немного вперёд.
				 * Все точки привязаны к голове.
				 */
				bone(
					headF - 0.4, side * 1.6, headZ + 4.6,
					headF - 1.0, side * 3.6, headZ + 7.0,
					1.0, 0.8, horn, 13
				);
				bone(
					headF - 1.0, side * 3.6, headZ + 7.0,
					headF - 0.6, side * 4.5, headZ + 10.3,
					0.8, 0.48, hornHi, 13
				);
				bone(
					headF - 0.6, side * 4.5, headZ + 10.3,
					headF + 0.9, side * 3.9, headZ + 12.5,
					0.48, 0.10, hornTip, 14
				);
			}

			// Короткая борода вместо длинной гривы.
			for (let m = -1; m <= 1; m++) {
				bone(
					headF + 1.5, m * 0.7, headZ - 0.1,
					headF + 1.0, m * 0.5,
					headZ - 2.7 + Math.abs(m) * 0.6,
					0.65, 0.20, hair, 13
				);
			}

			const slam = Math.sin(atk * Math.PI);

			// Левая рука: исходные суставы и размеры.
			const leftShoulderF = topF;
			const leftShoulderQ = 5.2;
			const leftElbowF = leftShoulderF - 0.6;
			const leftElbowQ = leftShoulderQ + 1.8;
			const leftHandF = leftElbowF + 2.8;
			const leftHandQ = leftElbowQ + 0.5;

			bone(
				leftShoulderF, leftShoulderQ, shZ - 1.2,
				leftElbowF, leftElbowQ, shZ - 5.6,
				1.9, 1.6, skin
			);
			bone(
				leftElbowF, leftElbowQ, shZ - 5.6,
				leftHandF, leftHandQ, shZ - 9.4,
				1.65, 1.35, skinHi
			);
			cell(
				leftHandF - 0.6, leftHandQ, shZ - 8.6,
				1.65, 1.65, leatherHi
			);
			cell(
				leftHandF + 0.5, leftHandQ, shZ - 9.6,
				1.45, 1.45, skinHi, 14
			);

			// Меховая отделка левого наруча.
			cell(
				leftHandF - 1.0, leftHandQ, shZ - 7.8,
				1.7, 1.25, fur
			);

			// Правая рука: исходная анимация удара.
			const rightShoulderF = topF;
			const rightShoulderQ = -5.2;

			const rightElbowF =
				rightShoulderF + 1.2 + slam * 3.0;
			const rightElbowQ = rightShoulderQ - 1.6;
			const rightElbowZ = shZ - 5.2 + slam * 2.2;

			const rightHandF =
				rightElbowF + 3.2 + slam * 4.2;
			const rightHandQ = rightElbowQ;
			const rightHandZ = shZ - 8.2 + slam * 4.5;

			bone(
				rightShoulderF, rightShoulderQ, shZ - 1.2,
				rightElbowF, rightElbowQ, rightElbowZ,
				1.9, 1.6, skin
			);
			bone(
				rightElbowF, rightElbowQ, rightElbowZ,
				rightHandF, rightHandQ, rightHandZ,
				1.65, 1.35, skinHi
			);
			cell(
				rightHandF - 0.6, rightHandQ, rightHandZ + 0.6,
				1.65, 1.65, metal
			);
			cell(
				rightHandF + 0.6, rightHandQ, rightHandZ - 0.3,
				1.45, 1.45, skinHi, 14
			);

			// Костяная накладка следует за ударной рукой.
			bone(
				rightHandF - 1.0,
				rightHandQ - 1.2,
				rightHandZ + 0.8,
				rightHandF + 0.4,
				rightHandQ - 1.2,
				rightHandZ + 0.8,
				0.45, 0.3, hornHi, 14
			);

			// Не допускаем отрисовку стандартного скина поверх.
			return;
		}
		if (isAnubis) {
			// Палитра Анубиса (Уровень 2): чёрно-обсидиановая кожа, яркое египетское золото, лазурит и белый лён
			const skR = 36,
				skG = 34,
				skB = 42;
			const skHiR = 64,
				skHiG = 60,
				skBHi = 74;
			const gldR = 216,
				gldG = 176,
				gldB = 76;
			const gldHiR = 248,
				gldHiG = 214,
				gldBHi = 112;
			const lapR = 32,
				lapG = 78,
				lapB = 152;
			const linR = 232,
				linG = 224,
				linB = 204;

			// Таз
			pBone(
				ox - s * 2.8,
				oy + c * 2.8,
				hipZ,
				ox + s * 2.8,
				oy - c * 2.8,
				hipZ,
				2.5,
				2.5,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				11
			);

			// Левая и правая мощные ноги Анубиса с золотыми браслетами и сандалиями
			const hLx = ox - s * 3.1,
				hLy = oy + c * 3.1;
			const kLx = hLx + c * (st * 0.62 + 1.3),
				kLy = hLy + s * (st * 0.62 + 1.3);
			const fLx = hLx + c * st,
				fLy = hLy + s * st;
			const ankLx = kLx * 0.25 + fLx * 0.75,
				ankLy = kLy * 0.25 + fLy * 0.75,
				ankLz = 4.2 + lL * 0.6 + sub;

			pBone(hLx, hLy, hipZ, kLx, kLy, 11.4 + lL + sub, 2.55, 1.95, skR, skG, skB, cx, cy, 12);
			pCell(kLx + c * 0.6, kLy + s * 0.6, 11.4 + lL + sub, 1.55, 1.5, skHiR, skHiG, skBHi, cx, cy, 12);
			pBone(
				kLx,
				kLy,
				11.4 + lL + sub,
				fLx,
				fLy,
				2.0 + lL * 0.55 + sub,
				2.0,
				1.45,
				skR,
				skG,
				skB,
				cx,
				cy,
				11
			);
			pCell(ankLx, ankLy, ankLz, 1.9, 1.9, gldHiR, gldHiG, gldBHi, cx, cy, 13);
			pBone(
				fLx,
				fLy,
				1.2 + lL * 0.55 + sub,
				fLx + c * 3.8,
				fLy + s * 3.8,
				0.9 + lL * 0.55 + sub,
				1.5,
				1.15,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				12
			);

			const hRx = ox + s * 3.1,
				hRy = oy - c * 3.1;
			const kRx = hRx - c * (st * 0.62) + c * 1.3,
				kRy = hRy - s * (st * 0.62) + s * 1.3;
			const fRx = hRx - c * st,
				fRy = hRy - s * st;
			const ankRx = kRx * 0.25 + fRx * 0.75,
				ankRy = kRy * 0.25 + fRy * 0.75,
				ankRz = 4.2 + lR * 0.6 + sub;

			pBone(hRx, hRy, hipZ, kRx, kRy, 11.4 + lR + sub, 2.55, 1.95, skR, skG, skB, cx, cy, 12);
			pCell(kRx + c * 0.6, kRy + s * 0.6, 11.4 + lR + sub, 1.55, 1.5, skHiR, skHiG, skBHi, cx, cy, 12);
			pBone(
				kRx,
				kRy,
				11.4 + lR + sub,
				fRx,
				fRy,
				2.0 + lR * 0.55 + sub,
				2.0,
				1.45,
				skR,
				skG,
				skB,
				cx,
				cy,
				11
			);
			pCell(ankRx, ankRy, ankRz, 1.9, 1.9, gldHiR, gldHiG, gldBHi, cx, cy, 13);
			pBone(
				fRx,
				fRy,
				1.2 + lR * 0.55 + sub,
				fRx + c * 3.8,
				fRy + s * 3.8,
				0.9 + lR * 0.55 + sub,
				1.5,
				1.15,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				12
			);

			// Золотой пояс с лазуритовой пряжкой и белый египетский схенти (набедренная повязка)
			pBone(ox, oy, hipZ - 0.2, ox, oy, hipZ + 2.6, 3.7, 3.6, gldHiR, gldHiG, gldBHi, cx, cy, 13);
			pCell(ox + c * 3.5, oy + s * 3.5, hipZ + 1.2, 1.4, 1.4, lapR, lapG, lapB, cx, cy, 14);
			pBone(
				ox + c * 3.2,
				oy + s * 3.2,
				hipZ,
				ox + c * 3.7,
				oy + s * 3.7,
				hipZ - 6.4,
				1.45,
				1.25,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				13
			);
			pCell(ox + c * 3.6, oy + s * 3.6, hipZ - 3.2, 0.9, 1.8, lapR, lapG, lapB, cx, cy, 14);
			pBone(
				ox - s * 3.6,
				oy + c * 3.6,
				hipZ + 0.2,
				ox - s * 4.2,
				oy + c * 4.2,
				hipZ - 5.4,
				1.5,
				1.75,
				linR,
				linG,
				linB,
				cx,
				cy,
				12
			);
			pBone(
				ox + s * 3.6,
				oy - c * 3.6,
				hipZ + 0.2,
				ox + s * 4.2,
				oy - c * 4.2,
				hipZ - 5.4,
				1.5,
				1.75,
				linR,
				linG,
				linB,
				cx,
				cy,
				12
			);
			pBone(
				ox - c * 2.8,
				oy - s * 2.8,
				hipZ + 0.2,
				ox - c * 3.4,
				oy - s * 3.4,
				hipZ - 5.6,
				2.4,
				2.6,
				linR,
				linG,
				linB,
				cx,
				cy,
				11
			);

			// Мощный мускулистый торс Анубиса с широким золотым воротником-оплечьем (усехом)
			const shZ = hipZ + 12.2;
			const topX = ox + c * (1.2 + lunge * 0.25),
				topY = oy + s * (1.2 + lunge * 0.25);
			pBone(ox, oy, hipZ + 2.2, topX, topY, shZ, 3.4, 4.95, skR, skG, skB, cx, cy, 12);
			pCell(
				topX + c * 3.1 - s * 1.9,
				topY + s * 3.1 + c * 1.9,
				shZ - 2.8,
				2.25,
				2.0,
				skHiR,
				skHiG,
				skBHi,
				cx,
				cy,
				13
			);
			pCell(
				topX + c * 3.1 + s * 1.9,
				topY + s * 3.1 - c * 1.9,
				shZ - 2.8,
				2.25,
				2.0,
				skHiR,
				skHiG,
				skBHi,
				cx,
				cy,
				13
			);
			pCell(ox + c * 3.1, oy + s * 3.1, hipZ + 5.6, 1.45, 1.55, skHiR, skHiG, skBHi, cx, cy, 13);

			// Широкое золотое египетское ожерелье-воротник усех с бирюзово-лазуритовой полосой
			pBone(
				topX + c * 0.5,
				topY + s * 0.5,
				shZ - 2.2,
				topX + c * 0.8,
				topY + s * 0.8,
				shZ + 0.4,
				5.1,
				3.8,
				gldHiR,
				gldHiG,
				gldBHi,
				cx,
				cy,
				14
			);
			pBone(
				topX + c * 0.6,
				topY + s * 0.6,
				shZ - 1.3,
				topX + c * 0.8,
				topY + s * 0.8,
				shZ - 0.5,
				4.7,
				4.3,
				lapR,
				lapG,
				lapB,
				cx,
				cy,
				14
			);

			// Шея и голова шакала Анубиса
			const neckZ = shZ + 0.2;
			const headZ = neckZ + 1.8;
			const hx = topX + c * 1.2,
				hy = topY + s * 1.2;
			pBone(topX + c * 0.4, topY + s * 0.4, neckZ, hx, hy, headZ, 2.1, 1.95, skR, skG, skB, cx, cy, 11);
			pBone(
				hx,
				hy,
				headZ,
				hx + c * 0.3,
				hy + s * 0.3,
				headZ + 4.8,
				2.35,
				2.15,
				skHiR,
				skHiG,
				skBHi,
				cx,
				cy,
				13
			);
			pBone(
				hx + c * 1.2,
				hy + s * 1.2,
				headZ + 2.2,
				hx + c * 4.4,
				hy + s * 4.4,
				headZ + 1.4,
				1.65,
				1.05,
				skHiR,
				skHiG,
				skBHi,
				cx,
				cy,
				13
			);
			pCell(hx + c * 4.6, hy + s * 4.6, headZ + 1.7, 0.65, 0.65, 18, 18, 22, cx, cy, 14);
			pBone(
				hx + c * 2.2,
				hy + s * 2.2,
				headZ + 0.6,
				hx + c * 2.8,
				hy + s * 2.8,
				headZ - 2.6,
				0.75,
				0.45,
				gldHiR,
				gldHiG,
				gldBHi,
				cx,
				cy,
				14
			);

			// Пылающие янтарно-золотые глаза шакала
			pCell(
				hx + c * 2.4 - s * 0.95,
				hy + s * 2.4 + c * 0.95,
				headZ + 3.1,
				0.65,
				0.55,
				255,
				204,
				62,
				cx,
				cy,
				14
			);
			pCell(
				hx + c * 2.4 + s * 0.95,
				hy + s * 2.4 - c * 0.95,
				headZ + 3.1,
				0.65,
				0.55,
				255,
				204,
				62,
				cx,
				cy,
				14
			);

			// Головной убор немес (золото + лазурит) с крыльями, спускающимися на плечи
			pBone(
				hx - c * 0.4,
				hy - s * 0.4,
				headZ + 3.4,
				hx - c * 0.2,
				hy - s * 0.2,
				headZ + 5.6,
				2.85,
				2.55,
				gldHiR,
				gldHiG,
				gldBHi,
				cx,
				cy,
				13
			);
			pBone(
				hx - c * 0.5,
				hy - s * 0.5,
				headZ + 4.2,
				hx - c * 0.3,
				hy - s * 0.3,
				headZ + 5.0,
				2.95,
				2.85,
				lapR,
				lapG,
				lapB,
				cx,
				cy,
				13
			);
			pBone(
				hx + c * 0.4 - s * 2.2,
				hy + s * 0.4 + c * 2.2,
				headZ + 3.8,
				topX + c * 2.0 - s * 2.6,
				topY + s * 2.0 + c * 2.6,
				shZ - 2.4,
				1.35,
				1.0,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				13
			);
			pBone(
				hx + c * 0.4 + s * 2.2,
				hy + s * 0.4 - c * 2.2,
				headZ + 3.8,
				topX + c * 2.0 + s * 2.6,
				topY + s * 2.0 - c * 2.6,
				shZ - 2.4,
				1.35,
				1.0,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				13
			);

			// Два высоких стоячих остроконечных уха Анубиса с золотой внутренней гранью
			for (let side = -1; side <= 1; side += 2) {
				const rx = -s * side,
					ry = c * side;
				const e1x = hx - c * 0.2 + rx * 1.45,
					e1y = hy - s * 0.2 + ry * 1.45;
				const e2x = e1x + rx * 0.45,
					e2y = e1y + ry * 0.45;
				const e3x = e1x + rx * 0.2 + c * 0.4,
					e3y = e1y + ry * 0.2 + s * 0.4;
				pBone(e1x, e1y, headZ + 4.8, e2x, e2y, headZ + 9.6, 1.35, 0.95, skR, skG, skB, cx, cy, 13);
				pBone(
					e2x,
					e2y,
					headZ + 9.6,
					e3x,
					e3y,
					headZ + 14.4,
					0.95,
					0.25,
					gldHiR,
					gldHiG,
					gldBHi,
					cx,
					cy,
					14
				);
				pBone(
					e1x + c * 0.5,
					e1y + s * 0.5,
					headZ + 5.4,
					e2x + c * 0.5,
					e2y + s * 0.5,
					headZ + 9.8,
					0.65,
					0.4,
					gldR,
					gldG,
					gldB,
					cx,
					cy,
					14
				);
			}

			// Мощные руки Анубиса с золотыми браслетами (без щита)
			const slam = Math.sin(atk * Math.PI);

			// Левая рука с золотым браслетом
			const sLx = topX - s * 5.2,
				sLy = topY + c * 5.2;
			const eLx = sLx - c * 0.6 - s * 1.8,
				eLy = sLy - s * 0.6 + c * 1.8;
			const hLx2 = eLx + c * 2.8 - s * 0.5,
				hLy2 = eLy + s * 2.8 + c * 0.5;
			pBone(sLx, sLy, shZ - 1.2, eLx, eLy, shZ - 5.6, 1.9, 1.6, skR, skG, skB, cx, cy, 12);
			pBone(eLx, eLy, shZ - 5.6, hLx2, hLy2, shZ - 9.4, 1.65, 1.35, skHiR, skHiG, skBHi, cx, cy, 12);
			pCell(hLx2 - c * 0.6, hLy2 - s * 0.6, shZ - 8.6, 1.7, 1.7, gldHiR, gldHiG, gldBHi, cx, cy, 13);
			pCell(hLx2 + c * 0.5, hLy2 + s * 0.5, shZ - 9.6, 1.45, 1.45, skHiR, skHiG, skBHi, cx, cy, 14);

			// Правая ударная рука с золотым браслетом
			const sRx = topX + s * 5.2,
				sRy = topY - c * 5.2;
			const eRx = sRx + c * (1.2 + slam * 3.0) + s * 1.6,
				eRy = sRy + s * (1.2 + slam * 3.0) - c * 1.6;
			const hRx2 = eRx + c * (3.2 + slam * 4.2),
				hRy2 = eRy + s * (3.2 + slam * 4.2);
			const hRz2 = shZ - 8.2 + slam * 4.5;
			pBone(sRx, sRy, shZ - 1.2, eRx, eRy, shZ - 5.2 + slam * 2.2, 1.9, 1.6, skR, skG, skB, cx, cy, 12);
			pBone(
				eRx,
				eRy,
				shZ - 5.2 + slam * 2.2,
				hRx2,
				hRy2,
				hRz2,
				1.65,
				1.35,
				skHiR,
				skHiG,
				skBHi,
				cx,
				cy,
				12
			);
			pCell(hRx2 - c * 0.6, hRy2 - s * 0.6, hRz2 + 0.6, 1.7, 1.7, gldHiR, gldHiG, gldBHi, cx, cy, 13);
			pCell(hRx2 + c * 0.6, hRy2 + s * 0.6, hRz2 - 0.3, 1.45, 1.45, skHiR, skHiG, skBHi, cx, cy, 14);
			return;
		}
		// --- СТАНДАРТНЫЙ СКИН ОГРА (Уровень 1) ---
		const skR = 96,
			skG = 124,
			skB = 90;
		const skHiR = 122,
			skHiG = 152,
			skBHi = 112;
		const brR = 118,
			brG = 86,
			brB = 56;
		const brHiR = 158,
			brHiG = 118,
			brHiB = 76;
		const maneR = 132,
			maneG = 58,
			maneB = 42;
		const maneHiR = 166,
			maneHiG = 78,
			maneHiB = 54;
		pBone(
			ox - s * 2.8,
			oy + c * 2.8,
			hipZ,
			ox + s * 2.8,
			oy - c * 2.8,
			hipZ,
			2.5,
			2.5,
			brR,
			brG,
			brB,
			cx,
			cy,
			11
		);
		const hLx = ox - s * 3.1,
			hLy = oy + c * 3.1;
		const kLx = hLx + c * (st * 0.62 + 1.3),
			kLy = hLy + s * (st * 0.62 + 1.3);
		const fLx = hLx + c * st,
			fLy = hLy + s * st;
		const ankLx = kLx * 0.25 + fLx * 0.75,
			ankLy = kLy * 0.25 + fLy * 0.75,
			ankLz = 4.2 + lL * 0.6 + sub;
		pBone(hLx, hLy, hipZ, kLx, kLy, 11.4 + lL + sub, 2.55, 1.95, skR, skG, skB, cx, cy, 12);
		pCell(kLx + c * 0.6, kLy + s * 0.6, 11.4 + lL + sub, 1.55, 1.5, skHiR, skHiG, skBHi, cx, cy, 12);
		pBone(
			kLx,
			kLy,
			11.4 + lL + sub,
			fLx,
			fLy,
			2.0 + lL * 0.55 + sub,
			2.0,
			1.45,
			skR,
			skG,
			skB,
			cx,
			cy,
			11
		);
		pCell(ankLx, ankLy, ankLz, 1.85, 1.85, brHiR, brHiG, brHiB, cx, cy, 13);
		pBone(
			ankLx - s * 1.4,
			ankLy + c * 1.4,
			ankLz,
			ankLx - s * 1.9,
			ankLy + c * 1.9,
			ankLz - 2.6,
			0.55,
			0.65,
			brR,
			brG,
			brB,
			cx,
			cy,
			12
		);
		pBone(
			fLx,
			fLy,
			1.2 + lL * 0.55 + sub,
			fLx + c * 3.8,
			fLy + s * 3.8,
			0.9 + lL * 0.55 + sub,
			1.5,
			1.15,
			skHiR,
			skHiG,
			skBHi,
			cx,
			cy,
			12
		);
		const hRx = ox + s * 3.1,
			hRy = oy - c * 3.1;
		const kRx = hRx - c * (st * 0.62) + c * 1.3,
			kRy = hRy - s * (st * 0.62) + s * 1.3;
		const fRx = hRx - c * st,
			fRy = hRy - s * st;
		const ankRx = kRx * 0.25 + fRx * 0.75,
			ankRy = kRy * 0.25 + fRy * 0.75,
			ankRz = 4.2 + lR * 0.6 + sub;
		pBone(hRx, hRy, hipZ, kRx, kRy, 11.4 + lR + sub, 2.55, 1.95, skR, skG, skB, cx, cy, 12);
		pCell(kRx + c * 0.6, kRy + s * 0.6, 11.4 + lR + sub, 1.55, 1.5, skHiR, skHiG, skBHi, cx, cy, 12);
		pBone(
			kRx,
			kRy,
			11.4 + lR + sub,
			fRx,
			fRy,
			2.0 + lR * 0.55 + sub,
			2.0,
			1.45,
			skR,
			skG,
			skB,
			cx,
			cy,
			11
		);
		pCell(ankRx, ankRy, ankRz, 1.85, 1.85, brHiR, brHiG, brHiB, cx, cy, 13);
		pBone(
			ankRx + s * 1.4,
			ankRy - c * 1.4,
			ankRz,
			ankRx + s * 1.9,
			ankRy - c * 1.9,
			ankRz - 2.6,
			0.55,
			0.65,
			brR,
			brG,
			brB,
			cx,
			cy,
			12
		);
		pBone(
			fRx,
			fRy,
			1.2 + lR * 0.55 + sub,
			fRx + c * 3.8,
			fRy + s * 3.8,
			0.9 + lR * 0.55 + sub,
			1.5,
			1.15,
			skHiR,
			skHiG,
			skBHi,
			cx,
			cy,
			12
		);
		pBone(ox, oy, hipZ - 0.2, ox, oy, hipZ + 2.6, 3.65, 3.55, brR, brG, brB, cx, cy, 12);
		pCell(
			ox + c * 3.4 - s * 1.4,
			oy + s * 3.4 + c * 1.4,
			hipZ + 1.2,
			1.25,
			1.25,
			brHiR,
			brHiG,
			brHiB,
			cx,
			cy,
			14
		);
		pCell(
			ox + c * 3.4 + s * 1.4,
			oy + s * 3.4 - c * 1.4,
			hipZ + 1.2,
			1.25,
			1.25,
			brHiR,
			brHiG,
			brHiB,
			cx,
			cy,
			14
		);
		pBone(
			ox + c * 3.1 - s * 1.0,
			oy + s * 3.1 + c * 1.0,
			hipZ,
			ox + c * 3.6 - s * 1.1,
			oy + s * 3.6 + c * 1.1,
			hipZ - 6.2,
			1.15,
			1.1,
			brHiR,
			brHiG,
			brHiB,
			cx,
			cy,
			13
		);
		pBone(
			ox + c * 3.1 + s * 1.0,
			oy + s * 3.1 - c * 1.0,
			hipZ,
			ox + c * 3.6 + s * 1.1,
			oy + s * 3.6 - c * 1.1,
			hipZ - 6.2,
			1.15,
			1.1,
			brHiR,
			brHiG,
			brHiB,
			cx,
			cy,
			13
		);
		pBone(
			ox - s * 3.6,
			oy + c * 3.6,
			hipZ + 0.2,
			ox - s * 4.2,
			oy + c * 4.2,
			hipZ - 5.2,
			1.4,
			1.6,
			brR,
			brG,
			brB,
			cx,
			cy,
			12
		);
		pBone(
			ox + s * 3.6,
			oy - c * 3.6,
			hipZ + 0.2,
			ox + s * 4.2,
			oy - c * 4.2,
			hipZ - 5.2,
			1.4,
			1.6,
			brR,
			brG,
			brB,
			cx,
			cy,
			12
		);
		const shZ = hipZ + 12.2;
		const topX = ox + c * (1.2 + lunge * 0.25),
			topY = oy + s * (1.2 + lunge * 0.25);
		pBone(ox, oy, hipZ + 2.2, topX, topY, shZ, 3.4, 4.95, skR, skG, skB, cx, cy, 12);
		pCell(
			topX + c * 3.1 - s * 1.9,
			topY + s * 3.1 + c * 1.9,
			shZ - 2.8,
			2.25,
			2.0,
			skHiR,
			skHiG,
			skBHi,
			cx,
			cy,
			13
		);
		pCell(
			topX + c * 3.1 + s * 1.9,
			topY + s * 3.1 - c * 1.9,
			shZ - 2.8,
			2.25,
			2.0,
			skHiR,
			skHiG,
			skBHi,
			cx,
			cy,
			13
		);
		pCell(ox + c * 3.1, oy + s * 3.1, hipZ + 5.6, 1.45, 1.55, skHiR, skHiG, skBHi, cx, cy, 13);
		const neckZ = shZ + 0.2;
		const headZ = neckZ + 1.8;
		const hx = topX + c * 1.1,
			hy = topY + s * 1.1;
		pBone(topX + c * 0.4, topY + s * 0.4, neckZ, hx, hy, headZ, 2.1, 1.95, skR, skG, skB, cx, cy, 11);
		pBone(
			hx,
			hy,
			headZ,
			hx + c * 0.2,
			hy + s * 0.2,
			headZ + 4.8,
			2.35,
			2.2,
			skHiR,
			skHiG,
			skBHi,
			cx,
			cy,
			13
		);
		pCell(
			hx + c * 2.3 - s * 0.9,
			hy + s * 2.3 + c * 0.9,
			headZ + 3.0,
			0.65,
			0.55,
			255,
			68,
			28,
			cx,
			cy,
			14
		);
		pCell(
			hx + c * 2.3 + s * 0.9,
			hy + s * 2.3 - c * 0.9,
			headZ + 3.0,
			0.65,
			0.55,
			255,
			68,
			28,
			cx,
			cy,
			14
		);
		pBone(
			hx - c * 0.2,
			hy - s * 0.2,
			headZ + 3.8,
			hx - c * 0.1,
			hy - s * 0.1,
			headZ + 6.4,
			2.55,
			2.45,
			brR,
			brG,
			brB,
			cx,
			cy,
			13
		);
		pBone(
			hx + c * 0.6 - s * 2.1,
			hy + s * 0.6 + c * 2.1,
			headZ + 4.0,
			hx + c * 1.2 - s * 1.9,
			hy + s * 1.2 + c * 1.9,
			headZ + 0.8,
			0.7,
			0.55,
			brHiR,
			brHiG,
			brHiB,
			cx,
			cy,
			13
		);
		pBone(
			hx + c * 0.6 + s * 2.1,
			hy + s * 0.6 - c * 2.1,
			headZ + 4.0,
			hx + c * 1.2 + s * 1.9,
			hy + s * 1.2 - c * 1.9,
			headZ + 0.8,
			0.7,
			0.55,
			brHiR,
			brHiG,
			brHiB,
			cx,
			cy,
			13
		);
		pBone(
			hx + c * 0.4 - s * 0.8,
			hy + s * 0.4 + c * 0.8,
			headZ + 5.8,
			hx + c * 0.2 - s * 1.1,
			hy + s * 0.2 + c * 1.1,
			headZ + 14.5,
			1.25,
			1.15,
			brHiR,
			brHiG,
			brHiB,
			cx,
			cy,
			14
		);
		pBone(
			hx + c * 0.4 + s * 0.8,
			hy + s * 0.4 - c * 0.8,
			headZ + 5.8,
			hx + c * 0.2 + s * 1.1,
			hy + s * 0.2 - c * 1.1,
			headZ + 14.5,
			1.25,
			1.15,
			brHiR,
			brHiG,
			brHiB,
			cx,
			cy,
			14
		);
		pBone(
			hx - c * 1.3,
			hy - s * 1.3,
			headZ + 5.4,
			hx - c * 2.8,
			hy - s * 2.8,
			headZ + 11.8,
			1.35,
			1.0,
			brR,
			brG,
			brB,
			cx,
			cy,
			13
		);
		const maneTopX = hx - c * 1.6,
			maneTopY = hy - s * 1.6;
		for (let m = -1; m <= 1; m += 0.5) {
			const mEndX = ox - c * (8.5 + Math.abs(m) * 1.5) - s * m * 3.8;
			const mEndY = oy - s * (8.5 + Math.abs(m) * 1.5) + c * m * 3.8;
			const mEndZ = 9.5 + hairWave * (m === 0 ? 1 : -0.7) + sub;
			pBone(
				maneTopX - s * m * 1.4,
				maneTopY + c * m * 1.4,
				headZ + 4.2,
				mEndX,
				mEndY,
				mEndZ,
				1.85,
				0.85,
				m === 0 ? maneHiR : maneR,
				m === 0 ? maneHiG : maneG,
				m === 0 ? maneHiB : maneB,
				cx,
				cy,
				11
			);
		}
		const slam = Math.sin(atk * Math.PI);
		// Левая рука с бронзовым браслетом (без щита)
		const sLx = topX - s * 5.2,
			sLy = topY + c * 5.2;
		const eLx = sLx - c * 0.6 - s * 1.8,
			eLy = sLy - s * 0.6 + c * 1.8;
		const hLx2 = eLx + c * 2.8 - s * 0.5,
			hLy2 = eLy + s * 2.8 + c * 0.5;
		pBone(sLx, sLy, shZ - 1.2, eLx, eLy, shZ - 5.6, 1.9, 1.6, skR, skG, skB, cx, cy, 12);
		pBone(eLx, eLy, shZ - 5.6, hLx2, hLy2, shZ - 9.4, 1.65, 1.35, skHiR, skHiG, skBHi, cx, cy, 12);
		pCell(hLx2 - c * 0.6, hLy2 - s * 0.6, shZ - 8.6, 1.65, 1.65, brHiR, brHiG, brHiB, cx, cy, 13);
		pCell(hLx2 + c * 0.5, hLy2 + s * 0.5, shZ - 9.6, 1.45, 1.45, skHiR, skHiG, skBHi, cx, cy, 14);
		// Правая ударная рука с бронзовым наручем
		const sRx = topX + s * 5.2,
			sRy = topY - c * 5.2;
		const eRx = sRx + c * (1.2 + slam * 3.0) + s * 1.6,
			eRy = sRy + s * (1.2 + slam * 3.0) - c * 1.6;
		const hRx2 = eRx + c * (3.2 + slam * 4.2),
			hRy2 = eRy + s * (3.2 + slam * 4.2);
		const hRz2 = shZ - 8.2 + slam * 4.5;
		pBone(sRx, sRy, shZ - 1.2, eRx, eRy, shZ - 5.2 + slam * 2.2, 1.9, 1.6, skR, skG, skB, cx, cy, 12);
		pBone(
			eRx,
			eRy,
			shZ - 5.2 + slam * 2.2,
			hRx2,
			hRy2,
			hRz2,
			1.65,
			1.35,
			skHiR,
			skHiG,
			skBHi,
			cx,
			cy,
			12
		);
		pCell(hRx2 - c * 0.6, hRy2 - s * 0.6, hRz2 + 0.6, 1.65, 1.65, brHiR, brHiG, brHiB, cx, cy, 13);
		pCell(hRx2 + c * 0.6, hRy2 + s * 0.6, hRz2 - 0.3, 1.45, 1.45, skHiR, skHiG, skBHi, cx, cy, 14);
	}
	return drawOgre;
}
