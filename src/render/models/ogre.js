export function createDrawOgre(rasterizer, pl) {
  const {
    pCell: rawCell,
    pBone: rawBone
  } = rasterizer;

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

    // Крупный мускулистый великан (~1.22x выше обычных мобов)
    const st = Math.sin(e.phase * 0.85) * 5.6;
    const lL = Math.max(0, Math.cos(e.phase * 0.85)) * 2.8;
    const lR = Math.max(0, -Math.cos(e.phase * 0.85)) * 2.8;
    const hairWave = Math.sin(e.phase * 1.4) * 1.6;
    const hipZ = 20.6 + sub;

    // Палитра с референса: оливково-зелёная кожа, резная древняя бронза, пышная рыже-каштановая грива и алые глаза
    const skR = 96, skG = 124, skB = 90;
    const skHiR = 122, skHiG = 152, skBHi = 112;
    const brR = 118, brG = 86, brB = 56;
    const brHiR = 158, brHiG = 118, brHiB = 76;
    const maneR = 132, maneG = 58, maneB = 42;
    const maneHiR = 166, maneHiG = 78, maneHiB = 54;

    // Массивный таз
    pBone(ox - s * 2.8, oy + c * 2.8, hipZ, ox + s * 2.8, oy - c * 2.8, hipZ, 2.5, 2.5, brR, brG, brB, cx, cy, 11);

    // Левая мускулистая нога: бедро -> колено -> голень -> бронзовая манжета с подвесками на щиколотке -> босая стопа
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
    pBone(kLx, kLy, 11.4 + lL + sub, fLx, fLy, 2.0 + lL * 0.55 + sub, 2.0, 1.45, skR, skG, skB, cx, cy, 11);
    // Бронзовый браслет на щиколотке с рельефным диском и подвесками
    pCell(ankLx, ankLy, ankLz, 1.85, 1.85, brHiR, brHiG, brHiB, cx, cy, 13);
    pBone(ankLx - s * 1.4, ankLy + c * 1.4, ankLz, ankLx - s * 1.9, ankLy + c * 1.9, ankLz - 2.6, 0.55, 0.65, brR, brG, brB, cx, cy, 12);
    pBone(fLx, fLy, 1.2 + lL * 0.55 + sub, fLx + c * 3.8, fLy + s * 3.8, 0.9 + lL * 0.55 + sub, 1.5, 1.15, skHiR, skHiG, skBHi, cx, cy, 12);

    // Правая мускулистая нога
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
    pBone(kRx, kRy, 11.4 + lR + sub, fRx, fRy, 2.0 + lR * 0.55 + sub, 2.0, 1.45, skR, skG, skB, cx, cy, 11);
    pCell(ankRx, ankRy, ankRz, 1.85, 1.85, brHiR, brHiG, brHiB, cx, cy, 13);
    pBone(ankRx + s * 1.4, ankRy - c * 1.4, ankRz, ankRx + s * 1.9, ankRy - c * 1.9, ankRz - 2.6, 0.55, 0.65, brR, brG, brB, cx, cy, 12);
    pBone(fRx, fRy, 1.2 + lR * 0.55 + sub, fRx + c * 3.8, fRy + s * 3.8, 0.9 + lR * 0.55 + sub, 1.5, 1.15, skHiR, skHiG, skBHi, cx, cy, 12);

    // Широкий резной бронзовый пояс с двумя круглыми медальонами и свисающими прямоугольными пластинами (как на арте)
    pBone(ox, oy, hipZ - 0.2, ox, oy, hipZ + 2.6, 3.65, 3.55, brR, brG, brB, cx, cy, 12);
    pCell(ox + c * 3.4 - s * 1.4, oy + s * 3.4 + c * 1.4, hipZ + 1.2, 1.25, 1.25, brHiR, brHiG, brHiB, cx, cy, 14);
    pCell(ox + c * 3.4 + s * 1.4, oy + s * 3.4 - c * 1.4, hipZ + 1.2, 1.25, 1.25, brHiR, brHiG, brHiB, cx, cy, 14);
    // Свисающие передние и боковые пластины набедренника
    pBone(ox + c * 3.1 - s * 1.0, oy + s * 3.1 + c * 1.0, hipZ, ox + c * 3.6 - s * 1.1, oy + s * 3.6 + c * 1.1, hipZ - 6.2, 1.15, 1.1, brHiR, brHiG, brHiB, cx, cy, 13);
    pBone(ox + c * 3.1 + s * 1.0, oy + s * 3.1 - c * 1.0, hipZ, ox + c * 3.6 + s * 1.1, oy + s * 3.6 - c * 1.1, hipZ - 6.2, 1.15, 1.1, brHiR, brHiG, brHiB, cx, cy, 13);
    pBone(ox - s * 3.6, oy + c * 3.6, hipZ + 0.2, ox - s * 4.2, oy + c * 4.2, hipZ - 5.2, 1.4, 1.6, brR, brG, brB, cx, cy, 12);
    pBone(ox + s * 3.6, oy - c * 3.6, hipZ + 0.2, ox + s * 4.2, oy - c * 4.2, hipZ - 5.2, 1.4, 1.6, brR, brG, brB, cx, cy, 12);

    // Мощный обнажённый оливково-зелёный торс с рельефным прессом и грудными мышцами
    const shZ = hipZ + 12.2;
    const topX = ox + c * (1.2 + lunge * 0.25),
      topY = oy + s * (1.2 + lunge * 0.25);
    pBone(ox, oy, hipZ + 2.2, topX, topY, shZ, 3.4, 4.95, skR, skG, skB, cx, cy, 12);
    // Рельеф грудных мышц
    pCell(topX + c * 3.1 - s * 1.9, topY + s * 3.1 + c * 1.9, shZ - 2.8, 2.25, 2.0, skHiR, skHiG, skBHi, cx, cy, 13);
    pCell(topX + c * 3.1 + s * 1.9, topY + s * 3.1 - c * 1.9, shZ - 2.8, 2.25, 2.0, skHiR, skHiG, skBHi, cx, cy, 13);
    // Кубики пресса
    pCell(ox + c * 3.1, oy + s * 3.1, hipZ + 5.6, 1.45, 1.55, skHiR, skHiG, skBHi, cx, cy, 13);

    // Короткая мощная шея, голова и пылающие красные глаза
    const neckZ = shZ + 0.2;
    const headZ = neckZ + 1.8;
    const hx = topX + c * 1.1,
      hy = topY + s * 1.1;
    pBone(topX + c * 0.4, topY + s * 0.4, neckZ, hx, hy, headZ, 2.1, 1.95, skR, skG, skB, cx, cy, 11);
    pBone(hx, hy, headZ, hx + c * 0.2, hy + s * 0.2, headZ + 4.8, 2.35, 2.2, skHiR, skHiG, skBHi, cx, cy, 13);

    // Светящиеся оранжево-красные глаза (как на референсе)
    pCell(hx + c * 2.3 - s * 0.9, hy + s * 2.3 + c * 0.9, headZ + 3.0, 0.65, 0.55, 255, 68, 28, cx, cy, 14);
    pCell(hx + c * 2.3 + s * 0.9, hy + s * 2.3 - c * 0.9, headZ + 3.0, 0.65, 0.55, 255, 68, 28, cx, cy, 14);

    // Высокий резной ацтекский головной убор с боковыми нащёчниками и закрученным гребнем (как на арте)
    pBone(hx - c * 0.2, hy - s * 0.2, headZ + 3.8, hx - c * 0.1, hy - s * 0.1, headZ + 6.4, 2.55, 2.45, brR, brG, brB, cx, cy, 13);
    // Боковые нащёчники шлема
    pBone(hx + c * 0.6 - s * 2.1, hy + s * 0.6 + c * 2.1, headZ + 4.0, hx + c * 1.2 - s * 1.9, hy + s * 1.2 + c * 1.9, headZ + 0.8, 0.7, 0.55, brHiR, brHiG, brHiB, cx, cy, 13);
    pBone(hx + c * 0.6 + s * 2.1, hy + s * 0.6 - c * 2.1, headZ + 4.0, hx + c * 1.2 + s * 1.9, hy + s * 1.2 - c * 1.9, headZ + 0.8, 0.7, 0.55, brHiR, brHiG, brHiB, cx, cy, 13);
    // Высокие вертикальные стелы короны
    pBone(hx + c * 0.4 - s * 0.8, hy + s * 0.4 + c * 0.8, headZ + 5.8, hx + c * 0.2 - s * 1.1, hy + s * 0.2 + c * 1.1, headZ + 14.5, 1.25, 1.15, brHiR, brHiG, brHiB, cx, cy, 14);
    pBone(hx + c * 0.4 + s * 0.8, hy + s * 0.4 - c * 0.8, headZ + 5.8, hx + c * 0.2 + s * 1.1, hy + s * 0.2 - c * 1.1, headZ + 14.5, 1.25, 1.15, brHiR, brHiG, brHiB, cx, cy, 14);
    // Задний изогнутый гребень-волюта короны
    pBone(hx - c * 1.3, hy - s * 1.3, headZ + 5.4, hx - c * 2.8, hy - s * 2.8, headZ + 11.8, 1.35, 1.0, brR, brG, brB, cx, cy, 13);

    // Пышная длинная рыже-каштановая грива волос, развевающаяся за спиной (строго позади торса)
    const maneTopX = hx - c * 1.6,
      maneTopY = hy - s * 1.6;
    for (let m = -1; m <= 1; m += 0.5) {
      const mEndX = ox - c * (8.5 + Math.abs(m) * 1.5) - s * m * 3.8;
      const mEndY = oy - s * (8.5 + Math.abs(m) * 1.5) + c * m * 3.8;
      const mEndZ = 9.5 + hairWave * (m === 0 ? 1 : -0.7) + sub;
      pBone(
        maneTopX - s * m * 1.4, maneTopY + c * m * 1.4, headZ + 4.2,
        mEndX, mEndY, mEndZ,
        1.85, 0.85,
        m === 0 ? maneHiR : maneR, m === 0 ? maneHiG : maneG, m === 0 ? maneHiB : maneB,
        cx, cy, 11
      );
    }

    // Мощные мускулистые руки с бронзовыми браслетами и круглым щитом на левом предплечье
    const slam = Math.sin(atk * Math.PI);

    // Левая рука с круглым бронзовым щитом на предплечье
    const sLx = topX - s * 5.2,
      sLy = topY + c * 5.2;
    const eLx = sLx - c * 0.6 - s * 1.8,
      eLy = sLy - s * 0.6 + c * 1.8;
    const hLx2 = eLx + c * 2.8 - s * 0.5,
      hLy2 = eLy + s * 2.8 + c * 0.5;
    pBone(sLx, sLy, shZ - 1.2, eLx, eLy, shZ - 5.6, 1.9, 1.6, skR, skG, skB, cx, cy, 12);
    pBone(eLx, eLy, shZ - 5.6, hLx2, hLy2, shZ - 9.4, 1.65, 1.35, skHiR, skHiG, skBHi, cx, cy, 12);
    pCell(hLx2 - c * 0.6, hLy2 - s * 0.6, shZ - 8.6, 1.65, 1.65, brHiR, brHiG, brHiB, cx, cy, 13);
    // Круглый бронзовый щит на внешней стороне левого предплечья (как на арте)
    const shdX = (eLx + hLx2) * 0.5 - s * 1.6,
      shdY = (eLy + hLy2) * 0.5 + c * 1.6,
      shdZ = shZ - 7.2;
    pCell(shdX, shdY, shdZ, 3.8, 3.8, brR, brG, brB, cx, cy, 13);
    pCell(shdX - s * 0.4, shdY + c * 0.4, shdZ, 2.3, 2.3, brHiR, brHiG, brHiB, cx, cy, 14);

    // Правая ударная рука с бронзовым наручем (тяжёлый сокрушающий удар лапой при атаке)
    const sRx = topX + s * 5.2,
      sRy = topY - c * 5.2;
const eRx = sRx + c * (1.2 + slam * 3.0) + s * 1.6,
eRy = sRy + s * (1.2 + slam * 3.0) - c * 1.6;
const hRx2 = eRx + c * (3.2 + slam * 4.2),
hRy2 = eRy + s * (3.2 + slam * 4.2);
const hRz2 = shZ - 8.2 + slam * 4.5;
pBone(sRx, sRy, shZ - 1.2, eRx, eRy, shZ - 5.2 + slam * 2.2, 1.9, 1.6, skR, skG, skB, cx, cy, 12);
pBone(eRx, eRy, shZ - 5.2 + slam * 2.2, hRx2, hRy2, hRz2, 1.65, 1.35, skHiR, skHiG, skBHi, cx, cy, 12);
pCell(hRx2 - c * 0.6, hRy2 - s * 0.6, hRz2 + 0.6, 1.65, 1.65, brHiR, brHiG, brHiB, cx, cy, 13);
pCell(hRx2 + c * 0.6, hRy2 + s * 0.6, hRz2 - 0.3, 1.45, 1.45, skHiR, skHiG, skBHi, cx, cy, 14);
}
return drawOgre;
}