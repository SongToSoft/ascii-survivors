export function createDrawLichKnight(rasterizer, pl) {
    const {
        pCell: rawCell,
        pBone: rawBone
    } = rasterizer;

    function drawLichKnight(e, cx, cy, wat) {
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

        // Немного меньше минотавра (у минотавра S = 2.0)
        const S = 1.65;

        const ang = Math.atan2(pl.y - e.y, pl.x - e.x);
        const c = Math.cos(ang),
            s = Math.sin(ang),
            sub = wat ? -4.0 * S : 0;

        const atk = e.atkAnim || 0;
        const lunge = Math.sin(atk * Math.PI) * 5.8 * S;
        const mx = e.x + c * lunge,
            my = e.y + s * lunge;

        const st = Math.sin(e.phase * 0.85) * 6.4 * S;
        const lL = Math.max(0, Math.cos(e.phase * 0.85)) * 3.0 * S;
        const lR = Math.max(0, -Math.cos(e.phase * 0.85)) * 3.0 * S;
        const hipZ = 25.0 * S + sub;

        // Палитра по референсу: глубокая синяя сталь, ярко-голубые ледяные грани, бирюзово-белые блики и тёмное древко
        const armDkR = 16, armDkG = 42, armDkB = 98;
        const armR = 26, armG = 86, armB = 178;
        const armHiR = 64, armHiG = 176, armHiB = 248;
        const edgeR = 168, edgeG = 238, edgeB = 255;
        const visorR = 12, visorG = 24, visorB = 48;
        const shaftR = 22, shaftG = 34, shaftB = 56;
        const cloakR = 24, cloakG = 74, cloakB = 124;

        // Бронированный таз
        pBone(mx - s * 3.3 * S, my + c * 3.3 * S, hipZ, mx + s * 3.3 * S, my - c * 3.3 * S, hipZ, 2.8 * S, 2.8 * S, armDkR, armDkG, armDkB, cx, cy, 12);

        // Ноги в стройных сегментированных латах с острыми наколенниками
        for (let side = -1; side <= 1; side += 2) {
            const rx = -s * side,
                ry = c * side;
            const legSt = st * side;
            const lift = side === -1 ? lL : lR;

            const hX = mx + rx * 3.4 * S,
                hY = my + ry * 3.4 * S;
            const kX = hX + c * (legSt * 0.62 + 2.0 * S),
                kY = hY + s * (legSt * 0.62 + 2.0 * S),
                kZ = 14.0 * S + lift + sub;
            const fX = hX + c * legSt,
                fY = hY + s * legSt,
                fZ = 2.4 * S + lift * 0.5 + sub;

            // Латное бедро с ледяным кантом
            pBone(hX, hY, hipZ, kX, kY, kZ, 2.75 * S, 2.05 * S, armR, armG, armB, cx, cy, 12);
            pBone(
                hX + rx * 1.1 * S, hY + ry * 1.1 * S, hipZ - 1.0 * S,
                kX + rx * 0.9 * S, kY + ry * 0.9 * S, kZ + 1.4 * S,
                1.65 * S, 1.35 * S, armHiR, armHiG, armHiB, cx, cy, 13
            );

            // Заострённый рыцарский наколенник
            pCell(kX + c * 1.0 * S, kY + s * 1.0 * S, kZ, 2.1 * S, 2.0 * S, armHiR, armHiG, armHiB, cx, cy, 13);
            pBone(
                kX + c * 1.2 * S, kY + s * 1.2 * S, kZ - 0.8 * S,
                kX + c * 2.2 * S, kY + s * 2.2 * S, kZ + 1.8 * S,
                0.95 * S, 0.25 * S, edgeR, edgeG, edgeB, cx, cy, 14
            );

            // Поножи и сегментированные сабатоны (латные сапоги)
            pBone(kX, kY, kZ, fX, fY, fZ, 2.1 * S, 1.55 * S, armDkR, armDkG, armDkB, cx, cy, 12);
            pBone(kX + c * 0.7 * S, kY + s * 0.7 * S, kZ - 1.0 * S, fX + c * 0.6 * S, fY + s * 0.6 * S, fZ + 1.0 * S, 1.35 * S, 1.05 * S, armHiR, armHiG, armHiB, cx, cy, 13);
            pBone(fX, fY, 1.4 * S + lift * 0.5 + sub, fX + c * 3.6 * S, fY + s * 3.6 * S, 1.0 * S + lift * 0.5 + sub, 1.65 * S, 1.15 * S, armR, armG, armB, cx, cy, 13);
            pCell(fX + c * 2.2 * S, fY + s * 2.2 * S, 1.4 * S + lift * 0.5 + sub, 1.1 * S, 0.9 * S, edgeR, edgeG, edgeB, cx, cy, 14);
        }

        // Острый центральный щиток пояса и рельефные тассеты (набедренные латы)
        pBone(mx, my, hipZ - 0.3 * S, mx, my, hipZ + 2.8 * S, 3.9 * S, 3.7 * S, armDkR, armDkG, armDkB, cx, cy, 12);
        // Центральный острый клиновидный щиток спереди (как на референсе)
        pBone(
            mx + c * 3.8 * S, my + s * 3.8 * S, hipZ + 2.4 * S,
            mx + c * 4.4 * S, my + s * 4.4 * S, hipZ - 6.8 * S,
            1.75 * S, 0.35 * S, armHiR, armHiG, armHiB, cx, cy, 14
        );
        pBone(
            mx + c * 4.1 * S, my + s * 4.1 * S, hipZ + 1.8 * S,
            mx + c * 4.5 * S, my + s * 4.5 * S, hipZ - 5.8 * S,
            0.85 * S, 0.2 * S, edgeR, edgeG, edgeB, cx, cy, 14
        );

        // Боковые объёмные набедренные латные щитки
        for (let side = -1; side <= 1; side += 2) {
            const rx = -s * side,
                ry = c * side;
            pBone(
                mx + rx * 3.6 * S + c * 0.8 * S, my + ry * 3.6 * S + s * 0.8 * S, hipZ + 0.8 * S,
                mx + rx * 5.2 * S + c * 0.6 * S, my + ry * 5.2 * S + s * 0.6 * S, hipZ - 6.6 * S,
                2.2 * S, 2.6 * S, armR, armG, armB, cx, cy, 13
            );
            pCell(mx + rx * 4.7 * S + c * 1.1 * S, my + ry * 4.7 * S + s * 1.1 * S, hipZ - 2.8 * S, 1.5 * S, 1.5 * S, edgeR, edgeG, edgeB, cx, cy, 14);
        }

        // Атлетичный рыцарский торс в рельефной ледяной кирасе
        const shZ = hipZ + 14.2 * S;
        const topX = mx + c * (2.0 * S + lunge * 0.3),
            topY = my + s * (2.0 * S + lunge * 0.3);
        pBone(mx, my, hipZ + 2.2 * S, topX, topY, shZ, 3.6 * S, 5.6 * S, armDkR, armDkG, armDkB, cx, cy, 12);

        // Рельефные нагрудные пластины и светящийся ледяной гребень в центре груди
        pCell(topX + c * 3.7 * S - s * 2.2 * S, topY + s * 3.7 * S + c * 2.2 * S, shZ - 3.0 * S, 2.6 * S, 2.3 * S, armR, armG, armB, cx, cy, 13);
        pCell(topX + c * 3.7 * S + s * 2.2 * S, topY + s * 3.7 * S - c * 2.2 * S, shZ - 3.0 * S, 2.6 * S, 2.3 * S, armR, armG, armB, cx, cy, 13);
        pCell(topX + c * 4.0 * S - s * 2.2 * S, topY + s * 4.0 * S + c * 2.2 * S, shZ - 3.0 * S, 1.5 * S, 1.4 * S, armHiR, armHiG, armHiB, cx, cy, 14);
        pCell(topX + c * 4.0 * S + s * 2.2 * S, topY + s * 4.0 * S - c * 2.2 * S, shZ - 3.0 * S, 1.5 * S, 1.4 * S, armHiR, armHiG, armHiB, cx, cy, 14);
        pCell(topX + c * 4.4 * S, topY + s * 4.4 * S, shZ - 2.6 * S, 1.35 * S, 1.65 * S, edgeR, edgeG, edgeB, cx, cy, 14);

        // Сегментированные брюшные пластины
        for (let seg = 0; seg < 3; seg++) {
            const sz = hipZ + (5.0 + seg * 2.2) * S;
            const fwd = (3.3 + seg * 0.25) * S;
            pBone(
                mx + c * fwd - s * 1.9 * S, my + s * fwd + c * 1.9 * S, sz,
                mx + c * fwd + s * 1.9 * S, my + s * fwd - c * 1.9 * S, sz,
                0.95 * S, 0.95 * S, seg === 1 ? edgeR : armHiR, seg === 1 ? edgeG : armHiG, seg === 1 ? edgeB : armHiB,
                cx, cy, 13
            );
        }

        // Полупрозрачный ледяной плащ за спиной
        const cloakSway = Math.sin(e.phase * 0.9) * 1.8 * S;
        pBone(
            topX - c * 2.8 * S, topY - s * 2.8 * S, shZ - 0.6 * S,
            mx - c * 5.6 * S - s * cloakSway, my - s * 5.6 * S + c * cloakSway, 7.5 * S + sub,
            4.8 * S, 6.2 * S, cloakR, cloakG, cloakB, cx, cy, 11
        );

        // НАПЛЕЧНИКИ С ОСТРЫМИ ЛЕДЯНЫМИ КРЫЛЬЯМИ-ГРЕБНЯМИ
        for (let side = -1; side <= 1; side += 2) {
            const rx = -s * side,
                ry = c * side;
            const pBaseX = topX + c * 0.5 * S + rx * 5.6 * S;
            const pBaseY = topY + s * 0.5 * S + ry * 5.6 * S;

            pCell(pBaseX, pBaseY, shZ + 1.0 * S, 3.0 * S, 2.7 * S, armHiR, armHiG, armHiB, cx, cy, 14);
            pCell(pBaseX + rx * 0.8 * S, pBaseY + ry * 0.8 * S, shZ - 1.2 * S, 2.7 * S, 2.4 * S, armR, armG, armB, cx, cy, 13);
            // Высокий заострённый плавник-шип вверх по краю наплечника
            pBone(
                pBaseX + rx * 1.4 * S, pBaseY + ry * 1.4 * S, shZ + 1.6 * S,
                pBaseX + rx * 2.6 * S, pBaseY + ry * 2.6 * S, shZ + 4.8 * S,
                1.1 * S, 0.2 * S, edgeR, edgeG, edgeB, cx, cy, 14
            );
        }

        // ВЫСОКИЙ ВОРОТНИК И ЗАКРЫТЫЙ РЫЦАРСКИЙ ШЛЕМ С ЗАБРАЛОМ И ГРЕБНЕМ
        const headX = topX + c * 1.4 * S,
            headY = topY + s * 1.4 * S,
            headZ = shZ + 1.2 * S;

        // Латный воротник-горжет
        pBone(topX + c * 0.6 * S, topY + s * 0.6 * S, shZ + 0.1 * S, headX, headY, headZ + 1.4 * S, 3.2 * S, 2.7 * S, armHiR, armHiG, armHiB, cx, cy, 13);

        // Купол закрытого шлема
        pBone(headX - c * 0.2 * S, headY - s * 0.2 * S, headZ + 0.8 * S, headX, headY, headZ + 4.8 * S, 2.45 * S, 2.1 * S, armR, armG, armB, cx, cy, 13);
        // Лобная пластина шлема и подбородочник
        pCell(headX + c * 1.9 * S, headY + s * 1.9 * S, headZ + 3.4 * S, 1.55 * S, 1.15 * S, armHiR, armHiG, armHiB, cx, cy, 14);
        pCell(headX + c * 1.9 * S, headY + s * 1.9 * S, headZ + 1.1 * S, 1.5 * S, 1.05 * S, edgeR, edgeG, edgeB, cx, cy, 14);

        // Закрытое забрало с вертикальными прорезями (тёмная решётка + ледяные перемычки)
        pCell(headX + c * 2.05 * S, headY + s * 2.05 * S, headZ + 2.25 * S, 1.45 * S, 0.95 * S, visorR, visorG, visorB, cx, cy, 14);
        for (let g = -1; g <= 1; g++) {
            const gx = -s * g * 0.55 * S,
                gy = c * g * 0.55 * S;
            pBone(
                headX + c * 2.2 * S + gx, headY + s * 2.2 * S + gy, headZ + 1.4 * S,
                headX + c * 2.2 * S + gx, headY + s * 2.2 * S + gy, headZ + 3.1 * S,
                0.18 * S, 0.18 * S, edgeR, edgeG, edgeB, cx, cy, 14
            );
        }

        // Высокий изогнутый рыцарский гребень на макушке шлема (как на референсе)
        pBone(
            headX - c * 1.4 * S, headY - s * 1.4 * S, headZ + 4.2 * S,
            headX + c * 0.6 * S, headY + s * 0.6 * S, headZ + 7.4 * S,
            1.1 * S, 0.25 * S, armHiR, armHiG, armHiB, cx, cy, 14
        );
        pBone(
            headX - c * 0.6 * S, headY - s * 0.6 * S, headZ + 4.8 * S,
            headX + c * 0.5 * S, headY + s * 0.5 * S, headZ + 7.2 * S,
            0.55 * S, 0.15 * S, edgeR, edgeG, edgeB, cx, cy, 14
        );

        // Руки в латных наручах и светящихся ледяных перчатках
        const chopSwing = Math.sin(atk * Math.PI);
        // Левая рука (опущена вдоль корпуса)
        const sLx = topX - s * 5.6 * S,
            sLy = topY + c * 5.6 * S;
        const eLx = sLx - c * 0.5 * S - s * 1.9 * S,
            eLy = sLy - s * 0.5 * S + c * 1.9 * S;
        const hLx2 = eLx + c * 2.0 * S - s * 0.5 * S,
            hLy2 = eLy + s * 2.0 * S + c * 0.5 * S;
        pBone(sLx, sLy, shZ - 1.5 * S, eLx, eLy, shZ - 6.2 * S, 1.95 * S, 1.6 * S, armDkR, armDkG, armDkB, cx, cy, 12);
        pBone(eLx, eLy, shZ - 6.2 * S, hLx2, hLy2, shZ - 9.8 * S, 1.85 * S, 1.55 * S, armHiR, armHiG, armHiB, cx, cy, 13);
        pCell(hLx2, hLy2, shZ - 10.2 * S, 1.55 * S, 1.55 * S, edgeR, edgeG, edgeB, cx, cy, 14);
        // Правая рука, удерживающая длинную ледяную алебарду / копьё
        const sRx = topX + s * 5.6 * S,
            sRy = topY - c * 5.6 * S;
        const eRx = sRx + c * (1.6 + chopSwing * 3.0) * S + s * 1.8 * S,
            eRy = sRy + s * (1.6 + chopSwing * 3.0) * S - c * 1.8 * S;
        const hRx2 = eRx + c * (3.2 + chopSwing * 4.2) * S,
            hRy2 = eRy + s * (3.2 + chopSwing * 4.2) * S;
        const hRz2 = shZ - 5.4 * S + chopSwing * 4.0 * S;
        pBone(sRx, sRy, shZ - 1.5 * S, eRx, eRy, shZ - 5.2 * S + chopSwing * 1.8 * S, 1.95 * S, 1.6 * S, armDkR, armDkG, armDkB, cx, cy, 12);
        pBone(eRx, eRy, shZ - 5.2 * S + chopSwing * 1.8 * S, hRx2, hRy2, hRz2, 1.85 * S, 1.55 * S, armHiR, armHiG, armHiB, cx, cy, 13);
        pCell(hRx2, hRy2, hRz2, 1.55 * S, 1.55 * S, edgeR, edgeG, edgeB, cx, cy, 14);
        // --- ЛЕДЯНАЯ АЛЕБАРДА / БОЕВОЕ КОПЬЁ (КАК НА РЕФЕРЕНСЕ) ---
        const dirX = c * (0.28 + chopSwing * 0.68);
        const dirY = s * (0.28 + chopSwing * 0.68);
        const dirZ = 0.96 - chopSwing * 1.38;
        const dLen = Math.hypot(dirX, dirY, dirZ) || 1;
        const ux = dirX / dLen,
            uy = dirY / dLen,
            uz = dirZ / dLen;
        // Длинное тёмное древко от земли до ледяного навершия
        const buttDist = -17.5 * S;
        const headDist = 11.5 * S;
        const tipDist = 23.0 * S;
        const bx0 = hRx2 + ux * buttDist,
            by0 = hRy2 + uy * buttDist,
            bz0 = hRz2 + uz * buttDist;
        const hx0 = hRx2 + ux * headDist,
            hy0 = hRy2 + uy * headDist,
            hz0 = hRz2 + uz * headDist;
        const tx0 = hRx2 + ux * tipDist,
            ty0 = hRy2 + uy * tipDist,
            tz0 = hRz2 + uz * tipDist;
        pBone(bx0, by0, bz0, hx0, hy0, hz0, 0.72 * S, 0.78 * S, shaftR, shaftG, shaftB, cx, cy, 11);
        // Ледяной наконечник-подток на нижнем конце древка
        const buttIceX = hRx2 + ux * (-12.5 * S),
            buttIceY = hRy2 + uy * (-12.5 * S),
            buttIceZ = hRz2 + uz * (-12.5 * S);
        pBone(buttIceX, buttIceY, buttIceZ, bx0, by0, bz0, 1.15 * S, 0.35 * S, armHiR, armHiG, armHiB, cx, cy, 14);
        // Резной ледяной узел и боковые крылья-лезвия алебарды
        const sideX = -s,
            sideY = c;
        pCell(hx0, hy0, hz0, 2.1 * S, 2.1 * S, armHiR, armHiG, armHiB, cx, cy, 14);
        pCell(hx0 + c * 0.6 * S, hy0 + s * 0.6 * S, hz0, 1.2 * S, 1.2 * S, edgeR, edgeG, edgeB, cx, cy, 14);
        // Боковые ледяные крылья-топорики по бокам от центрального острия
        for (let wSide = -1; wSide <= 1; wSide += 2) {
            const wx = sideX * wSide,
                wy = sideY * wSide;
            const wMidX = hx0 + wx * 4.4 * S + ux * 2.2 * S,
                wMidY = hy0 + wy * 4.4 * S + uy * 2.2 * S,
                wMidZ = hz0 + uz * 2.2 * S;
            const wTopX = hx0 + wx * 3.2 * S + ux * 6.4 * S,
                wTopY = hy0 + wy * 3.2 * S + uy * 6.4 * S,
                wTopZ = hz0 + uz * 6.4 * S;
            const wBotX = hx0 + wx * 3.0 * S - ux * 2.4 * S,
                wBotY = hy0 + wy * 3.0 * S - uy * 2.4 * S,
                wBotZ = hz0 - uz * 2.4 * S;
            pBone(hx0, hy0, hz0, wMidX, wMidY, wMidZ, 1.35 * S, 0.85 * S, armR, armG, armB, cx, cy, 13);
            pBone(wMidX, wMidY, wMidZ, wTopX, wTopY, wTopZ, 0.85 * S, 0.2 * S, edgeR, edgeG, edgeB, cx, cy, 14);
            pBone(wMidX, wMidY, wMidZ, wBotX, wBotY, wBotZ, 0.85 * S, 0.2 * S, edgeR, edgeG, edgeB, cx, cy, 14);
        }
        // Длинное центральное ледяное копьё-лезвие
        pBone(hx0, hy0, hz0, tx0, ty0, tz0, 1.45 * S, 0.18 * S, armHiR, armHiG, armHiB, cx, cy, 13);
        pBone(hx0 + ux * 1.0 * S, hy0 + uy * 1.0 * S, hz0 + uz * 1.0 * S, tx0 - ux * 0.5 * S, ty0 - uy * 0.5 * S, tz0 - uz * 0.5 * S, 0.65 * S, 0.12 * S, edgeR, edgeG, edgeB, cx, cy, 14);
        // Полоска здоровья прямо над головой босса (рисуется поверх модели без вспышки ранения)
        const barZ = headZ + 12.5 * S;
        const barHalf = 17.5;
        const bx = mx,
            by = my;
        const sx = 0.7071,
            sy = -0.7071;
        const hpRatio = Math.max(0, Math.min(1, e.hp / (e.maxHp || 1800)));
        rawBone(
            bx - sx * (barHalf + 0.8), by - sy * (barHalf + 0.8), barZ,
            bx + sx * (barHalf + 0.8), by + sy * (barHalf + 0.8), barZ,
            1.55, 1.55, 12, 24, 48, cx, cy, 12
        );
        if (hpRatio > 0.01) {
            const fillEnd = -barHalf + barHalf * 2 * hpRatio;
            rawBone(
                bx - sx * barHalf, by - sy * barHalf, barZ + 0.4,
                bx + sx * fillEnd, by + sy * fillEnd, barZ + 0.4,
                1.1, 1.1, 86, 206, 255, cx, cy, 14
            );
        }
    }
    return drawLichKnight;
}