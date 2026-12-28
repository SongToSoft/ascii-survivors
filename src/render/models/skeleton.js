export function createDrawSkeleton(rasterizer, pl) {
	const { pCell: rawCell, pBone: rawBone } = rasterizer;

	function drawSkeleton(e, cx, cy, wat) {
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
			sub = wat ? -2.8 : 0;

		const atk = e.atkAnim || 0;
		const lunge = Math.sin(atk * Math.PI) * 3.8;
		const sx = e.x + c * lunge,
			sy = e.y + s * lunge;

		const st = Math.sin(e.phase) * 5.0;
		const lL = Math.max(0, Math.cos(e.phase)) * 2.5;
		const lR = Math.max(0, -Math.cos(e.phase)) * 2.5;
		const hipZ = 17.2 + sub;

		const isDesert = e.stage === 2;
		const isViking = e.stage === 3;

		if (isDesert) {
			// Палитра египетского скелета-стража (Уровень 2): золото, лазурит, бирюза, светлый лён и песочно-выбеленная кость
			const gldR = 216,
				gldG = 176,
				gldB = 76;
			const gldHiR = 248,
				gldHiG = 214,
				gldBHi = 112;
			const gldDkR = 156,
				gldDkG = 122,
				gldDkB = 48;
			const lapR = 34,
				lapG = 78,
				lapB = 148;
			const trqR = 54,
				trqG = 186,
				trqB = 174;
			const boneR = 204,
				boneG = 194,
				boneB = 172;
			const boneShR = 154,
				boneShG = 144,
				boneShB = 124;
			const linR = 232,
				linG = 224,
				linB = 204;

			// Костлявый таз
			pBone(
				sx - s * 2.1,
				sy + c * 2.1,
				hipZ,
				sx + s * 2.1,
				sy - c * 2.1,
				hipZ,
				1.85,
				1.85,
				boneShR,
				boneShG,
				boneShB,
				cx,
				cy,
				11
			);

			// Левая и правая ноги с золотыми набедренными пластинами, наколенниками и поножами
			const hLx = sx - s * 2.4,
				hLy = sy + c * 2.4;
			const kLx = hLx + c * (st * 0.62 + 1.1),
				kLy = hLy + s * (st * 0.62 + 1.1);
			const fLx = hLx + c * st,
				fLy = hLy + s * st;
			pBone(hLx, hLy, hipZ, kLx, kLy, 9.6 + lL + sub, 1.55, 1.25, boneR, boneG, boneB, cx, cy, 11);
			pBone(
				hLx - s * 0.6,
				hLy + c * 0.6,
				hipZ - 0.8,
				kLx - s * 0.5,
				kLy + c * 0.5,
				10.2 + lL + sub,
				1.15,
				1.05,
				gldDkR,
				gldDkG,
				gldDkB,
				cx,
				cy,
				12
			);
			pCell(
				kLx + c * 0.5,
				kLy + s * 0.5,
				9.6 + lL + sub,
				1.35,
				1.35,
				gldHiR,
				gldHiG,
				gldBHi,
				cx,
				cy,
				13
			);
			pBone(
				kLx,
				kLy,
				9.6 + lL + sub,
				fLx,
				fLy,
				1.8 + lL * 0.55 + sub,
				1.55,
				1.35,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				12
			);
			pBone(
				fLx,
				fLy,
				1.2 + lL * 0.55 + sub,
				fLx + c * 3.2,
				fLy + s * 3.2,
				0.9 + lL * 0.55 + sub,
				1.25,
				0.9,
				gldDkR,
				gldDkG,
				gldDkB,
				cx,
				cy,
				12
			);

			const hRx = sx + s * 2.4,
				hRy = sy - c * 2.4;
			const kRx = hRx - c * (st * 0.62) + c * 1.1,
				kRy = hRy - s * (st * 0.62) + s * 1.1;
			const fRx = hRx - c * st,
				fRy = hRy - s * st;
			pBone(hRx, hRy, hipZ, kRx, kRy, 9.6 + lR + sub, 1.55, 1.25, boneR, boneG, boneB, cx, cy, 11);
			pBone(
				hRx + s * 0.6,
				hRy - c * 0.6,
				hipZ - 0.8,
				kRx + s * 0.5,
				kRy - c * 0.5,
				10.2 + lR + sub,
				1.15,
				1.05,
				gldDkR,
				gldDkG,
				gldDkB,
				cx,
				cy,
				12
			);
			pCell(
				kRx + c * 0.5,
				kRy + s * 0.5,
				9.6 + lR + sub,
				1.35,
				1.35,
				gldHiR,
				gldHiG,
				gldBHi,
				cx,
				cy,
				13
			);
			pBone(
				kRx,
				kRy,
				9.6 + lR + sub,
				fRx,
				fRy,
				1.8 + lR * 0.55 + sub,
				1.55,
				1.35,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				12
			);
			pBone(
				fRx,
				fRy,
				1.2 + lR * 0.55 + sub,
				fRx + c * 3.2,
				fRy + s * 3.2,
				0.9 + lR * 0.55 + sub,
				1.25,
				0.9,
				gldDkR,
				gldDkG,
				gldDkB,
				cx,
				cy,
				12
			);

			// Египетский схенти (белый плиссированный набедренник) с центральной золотой царской подвеской
			pBone(
				sx + c * 2.1,
				sy + s * 2.1,
				hipZ + 0.2,
				sx + c * 2.6,
				sy + s * 2.6,
				hipZ - 4.8,
				1.65,
				1.35,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				12
			);
			pCell(sx + c * 2.65, sy + s * 2.65, hipZ - 2.4, 0.85, 1.4, lapR, lapG, lapB, cx, cy, 13);
			pBone(
				sx - c * 1.8,
				sy - s * 1.8,
				hipZ + 0.2,
				sx - c * 2.4,
				sy - s * 2.4,
				hipZ - 5.2,
				1.95,
				1.7,
				linR,
				linG,
				linB,
				cx,
				cy,
				10
			);
			pBone(
				sx - s * 3.0,
				sy + c * 3.0,
				hipZ + 0.4,
				sx - s * 3.5 + c * 0.4,
				sy + c * 3.5 + s * 0.4,
				hipZ - 4.2,
				1.3,
				1.55,
				linR,
				linG,
				linB,
				cx,
				cy,
				11
			);
			pBone(
				sx + s * 3.0,
				sy - c * 3.0,
				hipZ + 0.4,
				sx + s * 3.5 + c * 0.4,
				sy - c * 3.5 + s * 0.4,
				hipZ - 4.2,
				1.3,
				1.55,
				linR,
				linG,
				linB,
				cx,
				cy,
				11
			);

			// Золотой пояс с лазуритовой пряжкой
			pBone(sx, sy, hipZ + 0.1, sx, sy, hipZ + 1.8, 2.8, 2.75, gldR, gldG, gldB, cx, cy, 13);
			pCell(sx + c * 2.7, sy + s * 2.7, hipZ + 0.95, 1.1, 1.05, trqR, trqG, trqB, cx, cy, 14);

			// Костлявый торс + золотой египетский нагрудник и широкий воротник-оплечье (усех)
			const shZ = hipZ + 9.8;
			const topX = sx + c * (1.2 + lunge * 0.25),
				topY = sy + s * (1.2 + lunge * 0.25);
			pBone(sx, sy, hipZ + 1.5, topX, topY, shZ, 2.25, 3.45, boneShR, boneShG, boneShB, cx, cy, 11);
			pBone(
				sx + c * 0.3,
				sy + s * 0.3,
				hipZ + 3.6,
				topX + c * 0.5,
				topY + s * 0.5,
				shZ - 0.3,
				2.65,
				3.7,
				gldDkR,
				gldDkG,
				gldDkB,
				cx,
				cy,
				13
			);
			// Широкое египетское ожерелье-воротник усех с полосами лазурита и бирюзы
			pBone(
				topX + c * 0.4,
				topY + s * 0.4,
				shZ - 2.4,
				topX + c * 0.6,
				topY + s * 0.6,
				shZ - 0.1,
				3.9,
				3.2,
				gldHiR,
				gldHiG,
				gldBHi,
				cx,
				cy,
				14
			);
			pCell(
				topX + c * 2.6 - s * 1.3,
				topY + s * 2.6 + c * 1.3,
				shZ - 2.2,
				1.2,
				1.2,
				trqR,
				trqG,
				trqB,
				cx,
				cy,
				14
			);
			pCell(
				topX + c * 2.6 + s * 1.3,
				topY + s * 2.6 - c * 1.3,
				shZ - 2.2,
				1.2,
				1.2,
				trqR,
				trqG,
				trqB,
				cx,
				cy,
				14
			);
			pCell(topX + c * 2.8, topY + s * 2.8, shZ - 3.6, 1.15, 1.15, lapR, lapG, lapB, cx, cy, 14);

			// Золотые изогнутые наплечники-крылья
			for (let side = -1; side <= 1; side += 2) {
				const px = -s * side,
					py = c * side;
				const p1x = topX + px * 3.1,
					p1y = topY + py * 3.1;
				const p2x = topX + px * 5.6,
					p2y = topY + py * 5.6;
				pBone(
					p1x,
					p1y,
					shZ + 0.5,
					p2x,
					p2y,
					shZ - 0.8,
					2.15,
					1.95,
					gldHiR,
					gldHiG,
					gldBHi,
					cx,
					cy,
					13
				);
				pBone(
					p1x + c * 1.3,
					p1y + s * 1.3,
					shZ + 0.3,
					p2x + c * 1.3,
					p2y + s * 1.3,
					shZ - 1.0,
					0.55,
					0.55,
					lapR,
					lapG,
					lapB,
					cx,
					cy,
					14
				);
			}

			// Шея, череп и царский головной убор фараона (немес) с золотым змеем-уреем
			const neckZ = shZ + 0.1;
			const headZ = neckZ + 1.9;
			const hx = topX + c * 0.8,
				hy = topY + s * 0.8;
			pBone(
				topX + c * 0.3,
				topY + s * 0.3,
				neckZ,
				hx,
				hy,
				headZ,
				1.15,
				1.1,
				boneShR,
				boneShG,
				boneShB,
				cx,
				cy,
				10
			);

			// Череп
			pBone(
				hx,
				hy,
				headZ,
				hx + c * 0.3,
				hy + s * 0.3,
				headZ + 4.2,
				1.85,
				1.75,
				boneR,
				boneG,
				boneB,
				cx,
				cy,
				12
			);
			// Купол полосатого немеса (золото + лазурит) и спускающиеся на грудь крылья головного убора
			pBone(
				hx - c * 0.3,
				hy - s * 0.3,
				headZ + 2.6,
				hx - c * 0.2,
				hy - s * 0.2,
				headZ + 5.2,
				2.45,
				2.1,
				gldHiR,
				gldHiG,
				gldBHi,
				cx,
				cy,
				13
			);
			pBone(
				hx - c * 0.4,
				hy - s * 0.4,
				headZ + 3.6,
				hx - c * 0.3,
				hy - s * 0.3,
				headZ + 4.4,
				2.55,
				2.45,
				lapR,
				lapG,
				lapB,
				cx,
				cy,
				13
			);
			// Боковые крылья немеса, свисающие по бокам лица до ключиц
			pBone(
				hx + c * 0.4 - s * 1.8,
				hy + s * 0.4 + c * 1.8,
				headZ + 3.6,
				topX + c * 1.5 - s * 2.1,
				topY + s * 1.5 + c * 2.1,
				shZ - 1.2,
				1.15,
				0.85,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				13
			);
			pBone(
				hx + c * 0.4 + s * 1.8,
				hy + s * 0.4 - c * 1.8,
				headZ + 3.6,
				topX + c * 1.5 + s * 2.1,
				topY + s * 1.5 - c * 2.1,
				shZ - 1.2,
				1.15,
				0.85,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				13
			);
			// Золотой змей-урей на лбу
			pBone(
				hx + c * 1.95,
				hy + s * 1.95,
				headZ + 4.2,
				hx + c * 2.25,
				hy + s * 2.25,
				headZ + 6.4,
				0.65,
				0.35,
				gldHiR,
				gldHiG,
				gldBHi,
				cx,
				cy,
				14
			);

			// Пылающие янтарно-золотые глаза в глазницах
			pCell(
				hx + c * 1.95 - s * 0.75,
				hy + s * 1.95 + c * 0.75,
				headZ + 2.7,
				0.55,
				0.55,
				255,
				204,
				62,
				cx,
				cy,
				14
			);
			pCell(
				hx + c * 1.95 + s * 0.75,
				hy + s * 1.95 - c * 0.75,
				headZ + 2.7,
				0.55,
				0.55,
				255,
				204,
				62,
				cx,
				cy,
				14
			);

			// Костлявые руки с золотыми наручами и египетским серповидным клинком (хопешем)
			const aw = Math.sin(e.phase * 1.2) * 1.1;
			const chopSwing = Math.sin(atk * Math.PI);

			// Левая рука с золотым наручем
			const sLx = topX - s * 4.2,
				sLy = topY + c * 4.2;
			const eLx = sLx - c * 0.5 - s * 1.3,
				eLy = sLy - s * 0.5 + c * 1.3;
			const hLx2 = eLx + c * 2.4 - s * 0.5,
				hLy2 = eLy + s * 2.4 + c * 0.5;
			pBone(
				sLx,
				sLy,
				shZ - 1.0,
				eLx,
				eLy,
				shZ - 4.4 + aw * 0.4,
				0.95,
				0.85,
				boneR,
				boneG,
				boneB,
				cx,
				cy,
				11
			);
			pBone(
				eLx,
				eLy,
				shZ - 4.4 + aw * 0.4,
				hLx2,
				hLy2,
				shZ - 7.4 + aw * 0.6,
				1.35,
				1.15,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				12
			);
			pCell(hLx2, hLy2, shZ - 7.7 + aw * 0.6, 0.95, 0.95, boneR, boneG, boneB, cx, cy, 13);

			// Правая рука с египетским хопешем
			const sRx = topX + s * 4.2,
				sRy = topY - c * 4.2;
			const eRx = sRx + c * (0.8 + chopSwing * 2.4) + s * 1.3,
				eRy = sRy + s * (0.8 + chopSwing * 2.4) - c * 1.3;
			const hRx2 = eRx + c * (2.6 + chopSwing * 3.2),
				hRy2 = eRy + s * (2.6 + chopSwing * 3.2);
			const hRz2 = shZ - 6.8 + chopSwing * 3.8;
			pBone(
				sRx,
				sRy,
				shZ - 1.0,
				eRx,
				eRy,
				shZ - 4.2 + chopSwing * 1.8,
				0.95,
				0.85,
				boneR,
				boneG,
				boneB,
				cx,
				cy,
				11
			);
			pBone(
				eRx,
				eRy,
				shZ - 4.2 + chopSwing * 1.8,
				hRx2,
				hRy2,
				hRz2,
				1.35,
				1.15,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				12
			);
			pCell(hRx2, hRy2, hRz2, 0.95, 0.95, boneR, boneG, boneB, cx, cy, 13);

			// Египетский серповидный меч хопеш (золотая рукоять + изогнутый бронзово-золотой клинок)
			const khMidX = hRx2 + c * (2.2 + chopSwing * 2.8),
				khMidY = hRy2 + s * (2.2 + chopSwing * 2.8),
				khMidZ = hRz2 + 4.4 - chopSwing * 4.2;
			const khTipX = hRx2 + c * (5.2 + chopSwing * 5.6),
				khTipY = hRy2 + s * (5.2 + chopSwing * 5.6),
				khTipZ = hRz2 + 8.6 - chopSwing * 9.0;
			pBone(
				hRx2 - c * 1.2,
				hRy2 - s * 1.2,
				hRz2 - 2.2,
				khMidX,
				khMidY,
				khMidZ,
				0.75,
				0.95,
				gldHiR,
				gldHiG,
				gldBHi,
				cx,
				cy,
				12
			);
			pBone(khMidX, khMidY, khMidZ, khTipX, khTipY, khTipZ, 1.15, 0.35, 232, 198, 96, cx, cy, 14);
			return;
		}
		if (isViking) {
			// Палитра сурового северного скелета-викинга (Уровень 3): ледяная сталь, волчий мех, морозная кость и руны
			const stlR = 72,
				stlG = 94,
				stlB = 122;
			const stlHiR = 148,
				stlHiG = 186,
				stlHiB = 224;
			const furR = 54,
				furG = 66,
				furB = 84;
			const furHiR = 184,
				furHiG = 204,
				furHiB = 226;
			const lthR = 46,
				lthG = 58,
				lthB = 76;
			const boneR = 194,
				boneG = 212,
				boneB = 228;
			const boneShR = 136,
				boneShG = 156,
				boneShB = 178;
			const runeR = 76,
				runeG = 228,
				runeB = 255;
			// Таз
			pBone(
				sx - s * 2.1,
				sy + c * 2.1,
				hipZ,
				sx + s * 2.1,
				sy - c * 2.1,
				hipZ,
				1.9,
				1.9,
				boneShR,
				boneShG,
				boneShB,
				cx,
				cy,
				11
			);
			// Ноги в меховых поножах и тяжёлых северных сапогах
			const hLx = sx - s * 2.4,
				hLy = sy + c * 2.4;
			const kLx = hLx + c * (st * 0.62 + 1.1),
				kLy = hLy + s * (st * 0.62 + 1.1);
			const fLx = hLx + c * st,
				fLy = hLy + s * st;
			pBone(hLx, hLy, hipZ, kLx, kLy, 9.6 + lL + sub, 1.6, 1.3, boneR, boneG, boneB, cx, cy, 11);
			pCell(
				kLx + c * 0.5,
				kLy + s * 0.5,
				9.6 + lL + sub,
				1.45,
				1.45,
				stlHiR,
				stlHiG,
				stlHiB,
				cx,
				cy,
				13
			);
			// Меховой отворот сапога
			pCell(kLx, kLy, 8.6 + lL + sub, 1.85, 1.85, furHiR, furHiG, furHiB, cx, cy, 13);
			pBone(
				kLx,
				kLy,
				8.6 + lL + sub,
				fLx,
				fLy,
				1.8 + lL * 0.55 + sub,
				1.65,
				1.45,
				furR,
				furG,
				furB,
				cx,
				cy,
				12
			);
			pBone(
				fLx,
				fLy,
				1.2 + lL * 0.55 + sub,
				fLx + c * 3.3,
				fLy + s * 3.3,
				0.9 + lL * 0.55 + sub,
				1.35,
				0.95,
				36,
				44,
				58,
				cx,
				cy,
				12
			);
			const hRx = sx + s * 2.4,
				hRy = sy - c * 2.4;
			const kRx = hRx - c * (st * 0.62) + c * 1.1,
				kRy = hRy - s * (st * 0.62) + s * 1.1;
			const fRx = hRx - c * st,
				fRy = hRy - s * st;
			pBone(hRx, hRy, hipZ, kRx, kRy, 9.6 + lR + sub, 1.6, 1.3, boneR, boneG, boneB, cx, cy, 11);
			pCell(
				kRx + c * 0.5,
				kRy + s * 0.5,
				9.6 + lR + sub,
				1.45,
				1.45,
				stlHiR,
				stlHiG,
				stlHiB,
				cx,
				cy,
				13
			);
			pCell(kRx, kRy, 8.6 + lR + sub, 1.85, 1.85, furHiR, furHiG, furHiB, cx, cy, 13);
			pBone(
				kRx,
				kRy,
				8.6 + lR + sub,
				fRx,
				fRy,
				1.8 + lR * 0.55 + sub,
				1.65,
				1.45,
				furR,
				furG,
				furB,
				cx,
				cy,
				12
			);
			pBone(
				fRx,
				fRy,
				1.2 + lR * 0.55 + sub,
				fRx + c * 3.3,
				fRy + s * 3.3,
				0.9 + lR * 0.55 + sub,
				1.35,
				0.95,
				36,
				44,
				58,
				cx,
				cy,
				12
			);
			// Тёмно-синий боевой килт викинга и пояс со стальной бляхой
			pBone(
				sx + c * 2.1,
				sy + s * 2.1,
				hipZ + 0.2,
				sx + c * 2.6,
				sy + s * 2.6,
				hipZ - 4.8,
				1.65,
				1.35,
				lthR,
				lthG,
				lthB,
				cx,
				cy,
				11
			);
			pBone(
				sx - c * 1.8,
				sy - s * 1.8,
				hipZ + 0.2,
				sx - c * 2.4,
				sy - s * 2.4,
				hipZ - 5.2,
				2.0,
				1.75,
				lthR,
				lthG,
				lthB,
				cx,
				cy,
				10
			);
			pBone(
				sx - s * 3.0,
				sy + c * 3.0,
				hipZ + 0.4,
				sx - s * 3.5 + c * 0.4,
				sy + c * 3.5 + s * 0.4,
				hipZ - 4.2,
				1.3,
				1.55,
				furR,
				furG,
				furB,
				cx,
				cy,
				12
			);
			pBone(
				sx + s * 3.0,
				sy - c * 3.0,
				hipZ + 0.4,
				sx + s * 3.5 + c * 0.4,
				sy - c * 3.5 + s * 0.4,
				hipZ - 4.2,
				1.3,
				1.55,
				furR,
				furG,
				furB,
				cx,
				cy,
				12
			);
			pBone(sx, sy, hipZ + 0.1, sx, sy, hipZ + 1.8, 2.85, 2.8, 42, 50, 64, cx, cy, 11);
			pCell(sx + c * 2.7, sy + s * 2.7, hipZ + 0.95, 1.15, 1.1, stlHiR, stlHiG, stlHiB, cx, cy, 14);
			// Костлявый торс в тёмной кольчуге и широкой меховой накидке викинга
			const shZ = hipZ + 9.8;
			const topX = sx + c * (1.2 + lunge * 0.25),
				topY = sy + s * (1.2 + lunge * 0.25);
			pBone(sx, sy, hipZ + 1.5, topX, topY, shZ, 2.35, 3.65, boneShR, boneShG, boneShB, cx, cy, 11);
			pBone(
				sx + c * 0.3,
				sy + s * 0.3,
				hipZ + 3.6,
				topX + c * 0.5,
				topY + s * 0.5,
				shZ - 0.3,
				2.75,
				3.85,
				stlR,
				stlG,
				stlB,
				cx,
				cy,
				13
			);
			// Тяжёлый меховой плащ за спиной, развевающийся на ветру
			const cloakSway = Math.sin(e.phase * 1.1) * 1.5;
			pBone(
				topX - c * 2.4,
				topY - s * 2.4,
				shZ - 0.4,
				sx - c * 4.4 - s * cloakSway,
				sy - s * 4.4 + c * cloakSway,
				hipZ - 4.8,
				3.9,
				4.6,
				furR,
				furG,
				furB,
				cx,
				cy,
				11
			);
			// Светлый заснеженный ворот из волчьего меха на плечах
			pBone(
				topX - c * 0.4,
				topY - s * 0.4,
				shZ - 1.2,
				topX - c * 0.2,
				topY - s * 0.2,
				shZ + 0.7,
				4.4,
				3.8,
				furHiR,
				furHiG,
				furHiB,
				cx,
				cy,
				13
			);
			// Массивные меховые и стальные наплечники викинга
			for (let side = -1; side <= 1; side += 2) {
				const px = -s * side,
					py = c * side;
				const p1x = topX + px * 3.1,
					p1y = topY + py * 3.1;
				const p2x = topX + px * 5.9,
					p2y = topY + py * 5.9;
				pBone(
					p1x,
					p1y,
					shZ + 0.6,
					p2x,
					p2y,
					shZ - 0.8,
					2.35,
					2.1,
					furHiR,
					furHiG,
					furHiB,
					cx,
					cy,
					13
				);
				pCell(p2x, p2y, shZ - 0.3, 1.55, 1.55, stlHiR, stlHiG, stlHiB, cx, cy, 14);
			}
			// Шея, череп с густой седой бородой и рогатый шлем викинга
			const neckZ = shZ + 0.1;
			const headZ = neckZ + 1.9;
			const hx = topX + c * 0.8,
				hy = topY + s * 0.8;
			pBone(
				topX + c * 0.3,
				topY + s * 0.3,
				neckZ,
				hx,
				hy,
				headZ,
				1.2,
				1.15,
				boneShR,
				boneShG,
				boneShB,
				cx,
				cy,
				10
			);
			// Череп
			pBone(
				hx,
				hy,
				headZ,
				hx + c * 0.3,
				hy + s * 0.3,
				headZ + 4.2,
				1.9,
				1.8,
				boneR,
				boneG,
				boneB,
				cx,
				cy,
				12
			);
			// Густая седая борода и усы, спадающие на грудь
			pBone(
				hx + c * 1.55,
				hy + s * 1.55,
				headZ + 0.9,
				topX + c * 2.55,
				topY + s * 2.55,
				shZ - 3.6,
				1.65,
				0.95,
				214,
				226,
				238,
				cx,
				cy,
				13
			);
			pBone(
				hx + c * 1.75 - s * 0.7,
				hy + s * 1.75 + c * 0.7,
				headZ + 1.2,
				topX + c * 2.3 - s * 1.2,
				topY + s * 2.3 + c * 1.2,
				shZ - 2.6,
				0.9,
				0.45,
				188,
				204,
				222,
				cx,
				cy,
				13
			);
			pBone(
				hx + c * 1.75 + s * 0.7,
				hy + s * 1.75 - c * 0.7,
				headZ + 1.2,
				topX + c * 2.3 + s * 1.2,
				topY + s * 2.3 - c * 1.2,
				shZ - 2.6,
				0.9,
				0.45,
				188,
				204,
				222,
				cx,
				cy,
				13
			);
			// Стальной полусферический шлем викинга с ободом и наносником
			pBone(
				hx - c * 0.2,
				hy - s * 0.2,
				headZ + 2.5,
				hx - c * 0.1,
				hy - s * 0.1,
				headZ + 5.2,
				2.25,
				1.85,
				stlR,
				stlG,
				stlB,
				cx,
				cy,
				13
			);
			pBone(
				hx - c * 0.2,
				hy - s * 0.2,
				headZ + 2.5,
				hx - c * 0.2,
				hy - s * 0.2,
				headZ + 3.2,
				2.38,
				2.38,
				stlHiR,
				stlHiG,
				stlHiB,
				cx,
				cy,
				14
			);
			pBone(
				hx + c * 2.0,
				hy + s * 2.0,
				headZ + 4.2,
				hx + c * 2.15,
				hy + s * 2.15,
				headZ + 1.4,
				0.55,
				0.4,
				stlHiR,
				stlHiG,
				stlHiB,
				cx,
				cy,
				14
			);
			// Ледяные светящиеся глаза
			pCell(
				hx + c * 1.95 - s * 0.75,
				hy + s * 1.95 + c * 0.75,
				headZ + 2.7,
				0.55,
				0.55,
				runeR,
				runeG,
				runeB,
				cx,
				cy,
				14
			);
			pCell(
				hx + c * 1.95 + s * 0.75,
				hy + s * 1.95 - c * 0.75,
				headZ + 2.7,
				0.55,
				0.55,
				runeR,
				runeG,
				runeB,
				cx,
				cy,
				14
			);
			// Широкие рога викинга (светлая кость + тёмные острия)
			for (let side = -1; side <= 1; side += 2) {
				const rx = -s * side,
					ry = c * side;
				const r1x = hx + rx * 1.85,
					r1y = hy + ry * 1.85;
				const r2x = hx + rx * 3.8 - c * 0.2,
					r2y = hy + ry * 3.8 - s * 0.2;
				const r3x = hx + rx * 3.2 + c * 0.9,
					r3y = hy + ry * 3.2 + s * 0.9;
				pBone(r1x, r1y, headZ + 3.6, r2x, r2y, headZ + 6.4, 1.05, 0.68, 224, 232, 240, cx, cy, 13);
				pBone(r2x, r2y, headZ + 6.4, r3x, r3y, headZ + 10.6, 0.68, 0.22, 62, 76, 96, cx, cy, 14);
			}
			// Руки: слева — круглый рунический щит викинга, справа — тяжёлый ледяной топор
			const aw = Math.sin(e.phase * 1.2) * 1.1;
			const chopSwing = Math.sin(atk * Math.PI);
			// Левая рука + круглый щит викинга с ледяным умбоном
			const sLx = topX - s * 4.3,
				sLy = topY + c * 4.3;
			const eLx = sLx - c * 0.4 - s * 1.4,
				eLy = sLy - s * 0.4 + c * 1.4;
			const hLx2 = eLx + c * 2.5 - s * 0.4,
				hLy2 = eLy + s * 2.5 + c * 0.4;
			const hLz2 = shZ - 6.8 + aw * 0.5;
			pBone(
				sLx,
				sLy,
				shZ - 1.0,
				eLx,
				eLy,
				shZ - 4.4 + aw * 0.4,
				1.0,
				0.9,
				boneR,
				boneG,
				boneB,
				cx,
				cy,
				11
			);
			pBone(
				eLx,
				eLy,
				shZ - 4.4 + aw * 0.4,
				hLx2,
				hLy2,
				hLz2,
				1.4,
				1.2,
				furHiR,
				furHiG,
				furHiB,
				cx,
				cy,
				12
			);
			const shdX = hLx2 - s * 1.3 + c * 0.9,
				shdY = hLy2 + c * 1.3 + s * 0.9,
				shdZ = hLz2 + 0.8;
			// Деревянно-стальной диск щита и центральный умбон
			pCell(shdX, shdY, shdZ, 3.8, 3.8, 52, 74, 102, cx, cy, 12);
			pCell(shdX - s * 0.35, shdY + c * 0.35, shdZ, 3.1, 3.1, stlHiR, stlHiG, stlHiB, cx, cy, 13);
			pCell(shdX - s * 0.65, shdY + c * 0.65, shdZ, 1.25, 1.25, runeR, runeG, runeB, cx, cy, 14);
			// Правая рука + тяжёлый ледяной топор викинга
			const sRx = topX + s * 4.3,
				sRy = topY - c * 4.3;
			const eRx = sRx + c * (0.8 + chopSwing * 2.4) + s * 1.3,
				eRy = sRy + s * (0.8 + chopSwing * 2.4) - c * 1.3;
			const hRx2 = eRx + c * (2.6 + chopSwing * 3.2),
				hRy2 = eRy + s * (2.6 + chopSwing * 3.2);
			const hRz2 = shZ - 6.8 + chopSwing * 3.8;
			pBone(
				sRx,
				sRy,
				shZ - 1.0,
				eRx,
				eRy,
				shZ - 4.2 + chopSwing * 1.8,
				1.0,
				0.9,
				boneR,
				boneG,
				boneB,
				cx,
				cy,
				11
			);
			pBone(
				eRx,
				eRy,
				shZ - 4.2 + chopSwing * 1.8,
				hRx2,
				hRy2,
				hRz2,
				1.4,
				1.2,
				furHiR,
				furHiG,
				furHiB,
				cx,
				cy,
				12
			);
			pCell(hRx2, hRy2, hRz2, 0.95, 0.95, boneR, boneG, boneB, cx, cy, 13);
			// Древко и массивное ледяное лезвие секиры викинга
			const axeTopX = hRx2 + c * (3.6 + chopSwing * 4.6),
				axeTopY = hRy2 + s * (3.6 + chopSwing * 4.6),
				axeTopZ = hRz2 + 8.2 - chopSwing * 8.6;
			const axeBotX = hRx2 - c * 1.5,
				axeBotY = hRy2 - s * 1.5,
				axeBotZ = hRz2 - 2.8 + chopSwing * 2.2;
			pBone(axeBotX, axeBotY, axeBotZ, axeTopX, axeTopY, axeTopZ, 0.8, 0.85, 48, 62, 82, cx, cy, 11);
			pBone(
				axeTopX - c * 1.6,
				axeTopY - s * 1.6,
				axeTopZ - 1.4,
				axeTopX + c * 4.8,
				axeTopY + s * 4.8,
				axeTopZ + 2.0,
				1.35,
				1.9,
				stlR,
				stlG,
				stlB,
				cx,
				cy,
				13
			);
			pBone(
				axeTopX + c * 4.8,
				axeTopY + s * 4.8,
				axeTopZ + 3.6,
				axeTopX + c * 5.0,
				axeTopY + s * 5.0,
				axeTopZ - 2.8,
				0.65,
				0.65,
				175,
				236,
				255,
				cx,
				cy,
				14
			);
			return;
		}
		// --- СТАНДАРТНЫЙ СКИН СКЕЛЕТА-ДРАУГРА (Уровень 1) ---
		const armR = 76,
			armG = 72,
			armB = 58;
		const armHiR = 118,
			armHiG = 110,
			armHiB = 84;
		const gldR = 166,
			gldG = 148,
			gldB = 98;
		const boneR = 176,
			boneG = 178,
			boneB = 168;
		const boneShR = 128,
			boneShG = 132,
			boneShB = 124;
		const clthR = 88,
			clthG = 86,
			clthB = 76;
		// Костлявый таз
		pBone(
			sx - s * 2.1,
			sy + c * 2.1,
			hipZ,
			sx + s * 2.1,
			sy - c * 2.1,
			hipZ,
			1.85,
			1.85,
			boneShR,
			boneShG,
			boneShB,
			cx,
			cy,
			11
		);
		// Левая и правая ноги в ржавых поножах и наколенниках
		const hLx = sx - s * 2.4,
			hLy = sy + c * 2.4;
		const kLx = hLx + c * (st * 0.62 + 1.1),
			kLy = hLy + s * (st * 0.62 + 1.1);
		const fLx = hLx + c * st,
			fLy = hLy + s * st;
		pBone(hLx, hLy, hipZ, kLx, kLy, 9.6 + lL + sub, 1.55, 1.25, boneR, boneG, boneB, cx, cy, 11);
		pBone(
			hLx - s * 0.6,
			hLy + c * 0.6,
			hipZ - 0.8,
			kLx - s * 0.5,
			kLy + c * 0.5,
			10.2 + lL + sub,
			1.15,
			1.05,
			armR,
			armG,
			armB,
			cx,
			cy,
			12
		);
		pCell(kLx + c * 0.5, kLy + s * 0.5, 9.6 + lL + sub, 1.35, 1.35, armHiR, armHiG, armHiB, cx, cy, 13);
		pBone(
			kLx,
			kLy,
			9.6 + lL + sub,
			fLx,
			fLy,
			1.8 + lL * 0.55 + sub,
			1.55,
			1.35,
			armR,
			armG,
			armB,
			cx,
			cy,
			12
		);
		pBone(
			fLx,
			fLy,
			1.2 + lL * 0.55 + sub,
			fLx + c * 3.2,
			fLy + s * 3.2,
			0.9 + lL * 0.55 + sub,
			1.25,
			0.9,
			54,
			52,
			44,
			cx,
			cy,
			12
		);
		const hRx = sx + s * 2.4,
			hRy = sy - c * 2.4;
		const kRx = hRx - c * (st * 0.62) + c * 1.1,
			kRy = hRy - s * (st * 0.62) + s * 1.1;
		const fRx = hRx - c * st,
			fRy = hRy - s * st;
		pBone(hRx, hRy, hipZ, kRx, kRy, 9.6 + lR + sub, 1.55, 1.25, boneR, boneG, boneB, cx, cy, 11);
		pBone(
			hRx + s * 0.6,
			hRy - c * 0.6,
			hipZ - 0.8,
			kRx + s * 0.5,
			kRy - c * 0.5,
			10.2 + lR + sub,
			1.15,
			1.05,
			armR,
			armG,
			armB,
			cx,
			cy,
			12
		);
		pCell(kRx + c * 0.5, kRy + s * 0.5, 9.6 + lR + sub, 1.35, 1.35, armHiR, armHiG, armHiB, cx, cy, 13);
		pBone(
			kRx,
			kRy,
			9.6 + lR + sub,
			fRx,
			fRy,
			1.8 + lR * 0.55 + sub,
			1.55,
			1.35,
			armR,
			armG,
			armB,
			cx,
			cy,
			12
		);
		pBone(
			fRx,
			fRy,
			1.2 + lR * 0.55 + sub,
			fRx + c * 3.2,
			fRy + s * 3.2,
			0.9 + lR * 0.55 + sub,
			1.25,
			0.9,
			54,
			52,
			44,
			cx,
			cy,
			12
		);
		// Боевая юбка-набедренник с металлическими пластинами и пояс с бронзовой пряжкой
		pBone(
			sx + c * 2.1,
			sy + s * 2.1,
			hipZ + 0.2,
			sx + c * 2.6,
			sy + s * 2.6,
			hipZ - 4.8,
			1.55,
			1.25,
			clthR,
			clthG,
			clthB,
			cx,
			cy,
			11
		);
		pBone(
			sx - c * 1.8,
			sy - s * 1.8,
			hipZ + 0.2,
			sx - c * 2.4,
			sy - s * 2.4,
			hipZ - 5.2,
			1.9,
			1.65,
			clthR,
			clthG,
			clthB,
			cx,
			cy,
			10
		);
		pBone(
			sx - s * 3.0,
			sy + c * 3.0,
			hipZ + 0.4,
			sx - s * 3.5 + c * 0.4,
			sy + c * 3.5 + s * 0.4,
			hipZ - 4.2,
			1.2,
			1.45,
			armR,
			armG,
			armB,
			cx,
			cy,
			12
		);
		pBone(
			sx + s * 3.0,
			sy - c * 3.0,
			hipZ + 0.4,
			sx + s * 3.5 + c * 0.4,
			sy - c * 3.5 + s * 0.4,
			hipZ - 4.2,
			1.2,
			1.45,
			armR,
			armG,
			armB,
			cx,
			cy,
			12
		);
		pBone(sx, sy, hipZ + 0.1, sx, sy, hipZ + 1.8, 2.75, 2.7, 68, 62, 50, cx, cy, 11);
		pCell(sx + c * 2.65, sy + s * 2.65, hipZ + 0.95, 1.05, 1.0, gldR, gldG, gldB, cx, cy, 14);
		// Костлявый торс + древняя чешуйчатая кираса с бронзовыми заклёпками
		const shZ = hipZ + 9.8;
		const topX = sx + c * (1.2 + lunge * 0.25),
			topY = sy + s * (1.2 + lunge * 0.25);
		pBone(sx, sy, hipZ + 1.5, topX, topY, shZ, 2.25, 3.45, boneShR, boneShG, boneShB, cx, cy, 11);
		pBone(
			sx + c * 0.3,
			sy + s * 0.3,
			hipZ + 3.6,
			topX + c * 0.5,
			topY + s * 0.5,
			shZ - 0.3,
			2.65,
			3.65,
			armR,
			armG,
			armB,
			cx,
			cy,
			13
		);
		pCell(
			topX + c * 2.4 - s * 1.25,
			topY + s * 2.4 + c * 1.25,
			shZ - 2.6,
			1.35,
			1.35,
			gldR,
			gldG,
			gldB,
			cx,
			cy,
			13
		);
		pCell(
			topX + c * 2.4 + s * 1.25,
			topY + s * 2.4 - c * 1.25,
			shZ - 2.6,
			1.35,
			1.35,
			gldR,
			gldG,
			gldB,
			cx,
			cy,
			13
		);
		// Массивные наплечники с бронзовой окантовкой
		for (let side = -1; side <= 1; side += 2) {
			const px = -s * side,
				py = c * side;
			const p1x = topX + px * 3.1,
				p1y = topY + py * 3.1;
			const p2x = topX + px * 5.6,
				p2y = topY + py * 5.6;
			pBone(p1x, p1y, shZ + 0.5, p2x, p2y, shZ - 0.8, 2.15, 1.95, armHiR, armHiG, armHiB, cx, cy, 13);
			pBone(
				p1x + c * 1.3,
				p1y + s * 1.3,
				shZ + 0.3,
				p2x + c * 1.3,
				p2y + s * 1.3,
				shZ - 1.0,
				0.5,
				0.5,
				gldR,
				gldG,
				gldB,
				cx,
				cy,
				14
			);
		}
		// Шея, череп и рогатый нордический шлем с наносником
		const neckZ = shZ + 0.1;
		const headZ = neckZ + 1.9;
		const hx = topX + c * 0.8,
			hy = topY + s * 0.8;
		pBone(
			topX + c * 0.3,
			topY + s * 0.3,
			neckZ,
			hx,
			hy,
			headZ,
			1.15,
			1.1,
			boneShR,
			boneShG,
			boneShB,
			cx,
			cy,
			10
		);
		// Череп
		pBone(
			hx,
			hy,
			headZ,
			hx + c * 0.3,
			hy + s * 0.3,
			headZ + 4.2,
			1.85,
			1.75,
			boneR,
			boneG,
			boneB,
			cx,
			cy,
			12
		);
		// Купол шлема и наносник
		pBone(
			hx - c * 0.2,
			hy - s * 0.2,
			headZ + 2.4,
			hx - c * 0.15,
			hy - s * 0.15,
			headZ + 4.8,
			2.1,
			1.85,
			armR,
			armG,
			armB,
			cx,
			cy,
			13
		);
		pBone(
			hx + c * 1.95,
			hy + s * 1.95,
			headZ + 4.3,
			hx + c * 2.15,
			hy + s * 2.15,
			headZ + 0.8,
			0.55,
			0.4,
			gldR,
			gldG,
			gldB,
			cx,
			cy,
			14
		);
		// Ледяные светящиеся глаза в глазницах
		pCell(
			hx + c * 1.95 - s * 0.75,
			hy + s * 1.95 + c * 0.75,
			headZ + 2.7,
			0.55,
			0.55,
			120,
			224,
			255,
			cx,
			cy,
			14
		);
		pCell(
			hx + c * 1.95 + s * 0.75,
			hy + s * 1.95 - c * 0.75,
			headZ + 2.7,
			0.55,
			0.55,
			120,
			224,
			255,
			cx,
			cy,
			14
		);
		// Изогнутые рога шлема
		for (let side = -1; side <= 1; side += 2) {
			const rx = -s * side,
				ry = c * side;
			const r1x = hx + rx * 1.65,
				r1y = hy + ry * 1.65;
			const r2x = hx + rx * 2.9 - c * 0.4,
				r2y = hy + ry * 2.9 - s * 0.4;
			const r3x = hx + rx * 2.1 + c * 0.6,
				r3y = hy + ry * 2.1 + s * 0.6;
			pBone(r1x, r1y, headZ + 4.2, r2x, r2y, headZ + 7.6, 0.85, 0.55, 64, 60, 52, cx, cy, 13);
			pBone(r2x, r2y, headZ + 7.6, r3x, r3y, headZ + 11.4, 0.55, 0.2, 96, 90, 78, cx, cy, 14);
		}
		// Костлявые руки с наручами и секирой драугра в правой руке
		const aw = Math.sin(e.phase * 1.2) * 1.1;
		const chopSwing = Math.sin(atk * Math.PI);
		// Левая рука с наручем
		const sLx = topX - s * 4.2,
			sLy = topY + c * 4.2;
		const eLx = sLx - c * 0.5 - s * 1.3,
			eLy = sLy - s * 0.5 + c * 1.3;
		const hLx2 = eLx + c * 2.4 - s * 0.5,
			hLy2 = eLy + s * 2.4 + c * 0.5;
		pBone(
			sLx,
			sLy,
			shZ - 1.0,
			eLx,
			eLy,
			shZ - 4.4 + aw * 0.4,
			0.95,
			0.85,
			boneR,
			boneG,
			boneB,
			cx,
			cy,
			11
		);
		pBone(
			eLx,
			eLy,
			shZ - 4.4 + aw * 0.4,
			hLx2,
			hLy2,
			shZ - 7.4 + aw * 0.6,
			1.35,
			1.15,
			armHiR,
			armHiG,
			armHiB,
			cx,
			cy,
			12
		);
		pCell(hLx2, hLy2, shZ - 7.7 + aw * 0.6, 0.95, 0.95, boneR, boneG, boneB, cx, cy, 13);
		// Правая рука с секирой (замахивается и рубит при ударе)
		const sRx = topX + s * 4.2,
			sRy = topY - c * 4.2;
		const eRx = sRx + c * (0.8 + chopSwing * 2.4) + s * 1.3,
			eRy = sRy + s * (0.8 + chopSwing * 2.4) - c * 1.3;
		const hRx2 = eRx + c * (2.6 + chopSwing * 3.2),
			hRy2 = eRy + s * (2.6 + chopSwing * 3.2);
		const hRz2 = shZ - 6.8 + chopSwing * 3.8;
		pBone(
			sRx,
			sRy,
			shZ - 1.0,
			eRx,
			eRy,
			shZ - 4.2 + chopSwing * 1.8,
			0.95,
			0.85,
			boneR,
			boneG,
			boneB,
			cx,
			cy,
			11
		);
		pBone(
			eRx,
			eRy,
			shZ - 4.2 + chopSwing * 1.8,
			hRx2,
			hRy2,
			hRz2,
			1.35,
			1.15,
			armHiR,
			armHiG,
			armHiB,
			cx,
			cy,
			12
		);
		pCell(hRx2, hRy2, hRz2, 0.95, 0.95, boneR, boneG, boneB, cx, cy, 13);
		// Древняя боевая секира драугра (древко + изогнутый топор)
		const axeTopX = hRx2 + c * (3.5 + chopSwing * 4.5),
			axeTopY = hRy2 + s * (3.5 + chopSwing * 4.5),
			axeTopZ = hRz2 + 7.8 - chopSwing * 8.2;
		const axeBotX = hRx2 - c * 1.4,
			axeBotY = hRy2 - s * 1.4,
			axeBotZ = hRz2 - 2.6 + chopSwing * 2.2;
		pBone(axeBotX, axeBotY, axeBotZ, axeTopX, axeTopY, axeTopZ, 0.75, 0.8, 56, 52, 46, cx, cy, 11);
		pBone(
			axeTopX - c * 1.5,
			axeTopY - s * 1.5,
			axeTopZ - 1.2,
			axeTopX + c * 4.4,
			axeTopY + s * 4.4,
			axeTopZ + 1.8,
			1.25,
			1.75,
			78,
			82,
			88,
			cx,
			cy,
			13
		);
		pBone(
			axeTopX + c * 4.4,
			axeTopY + s * 4.4,
			axeTopZ + 3.2,
			axeTopX + c * 4.6,
			axeTopY + s * 4.6,
			axeTopZ - 2.4,
			0.55,
			0.55,
			198,
			206,
			218,
			cx,
			cy,
			14
		);
	}
	return drawSkeleton;
}
