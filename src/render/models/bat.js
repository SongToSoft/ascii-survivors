export function createDrawBat(rasterizer, pl) {
  const {
    pCell: rawCell,
    pBone: rawBone
  } = rasterizer;

  function drawBat(e, cx, cy) {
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
    const lunge = Math.sin(atk * Math.PI) * 3.8;
    const bx = e.x + c * lunge,
      by = e.y + s * lunge;

    const flapPhase = e.phase * 2.4;
    const flapMid = Math.sin(flapPhase) * 3.4;
    const flapTip = Math.sin(flapPhase - 0.55) * 6.2;
    const hoverZ = 14.5 + Math.cos(flapPhase) * 1.4 - Math.sin(atk * Math.PI) * 2.5;

    // Палитра: Уровень 3 (зима) — ледяная бело-голубая, Уровень 2 (пустыня) — багровая, Уровень 1 — тёмно-фиолетовая
    const isDesert = e.stage === 2;
    const isSnow = e.stage === 3;

    const furR = isSnow ? 218 : (isDesert ? 158 : 66);
    const furG = isSnow ? 236 : (isDesert ? 34 : 52);
    const furB = isSnow ? 250 : (isDesert ? 36 : 84);

    const headR = isSnow ? 238 : (isDesert ? 184 : 78);
    const headG = isSnow ? 248 : (isDesert ? 44 : 62);
    const headB = isSnow ? 255 : (isDesert ? 44 : 98);

    const earInR = isSnow ? 120 : (isDesert ? 236 : 168);
    const earInG = isSnow ? 196 : (isDesert ? 112 : 94);
    const earInB = isSnow ? 248 : (isDesert ? 96 : 148);

    const eyeR = isSnow ? 70 : (isDesert ? 255 : 245);
    const eyeG = isSnow ? 225 : (isDesert ? 210 : 72);
    const eyeB = isSnow ? 255 : (isDesert ? 64 : 68);

    const boneR = isSnow ? 74 : (isDesert ? 96 : 44);
    const boneG = isSnow ? 118 : (isDesert ? 22 : 36);
    const boneB = isSnow ? 162 : (isDesert ? 24 : 58);

    const wingR = isSnow ? 152 : (isDesert ? 196 : 94);
    const wingG = isSnow ? 208 : (isDesert ? 46 : 64);
    const wingB = isSnow ? 245 : (isDesert ? 42 : 122);

    // Мохнатое тело и голова
    pBone(bx - c * 2.2, by - s * 2.2, hoverZ - 0.6, bx + c * 1.6, by + s * 1.6, hoverZ + 0.5, 2.2, 2.5, furR, furG, furB, cx, cy, 12);
    pCell(bx + c * 2.5, by + s * 2.5, hoverZ + 1.1, 2.1, 2.1, headR, headG, headB, cx, cy, 13);

    // Острые уши
    pBone(bx + c * 1.8 - s * 1.2, by + s * 1.8 + c * 1.2, hoverZ + 2.3, bx + c * 1.5 - s * 2.0, by + s * 1.5 + c * 2.0, hoverZ + 5.2, 1.0, 0.25, furR, furG, furB, cx, cy, 13);
    pBone(bx + c * 1.8 + s * 1.2, by + s * 1.8 - c * 1.2, hoverZ + 2.3, bx + c * 1.5 + s * 2.0, by + s * 1.5 - c * 2.0, hoverZ + 5.2, 1.0, 0.25, furR, furG, furB, cx, cy, 13);
    pCell(bx + c * 2.0 - s * 1.5, by + s * 2.0 + c * 1.5, hoverZ + 3.4, 0.5, 0.5, earInR, earInG, earInB, cx, cy, 14);
    pCell(bx + c * 2.0 + s * 1.5, by + s * 2.0 - c * 1.5, hoverZ + 3.4, 0.5, 0.5, earInR, earInG, earInB, cx, cy, 14);

    // Светящиеся глаза и белые клыки
    pCell(bx + c * 3.9 - s * 0.85, by + s * 3.9 + c * 0.85, hoverZ + 1.45, 0.52, 0.52, eyeR, eyeG, eyeB, cx, cy, 14);
    pCell(bx + c * 3.9 + s * 0.85, by + s * 3.9 - c * 0.85, hoverZ + 1.45, 0.52, 0.52, eyeR, eyeG, eyeB, cx, cy, 14);
    pCell(bx + c * 3.8 - s * 0.55, by + s * 3.8 + c * 0.55, hoverZ + 0.15, 0.35, 0.45, 245, 245, 250, cx, cy, 14);
    pCell(bx + c * 3.8 + s * 0.55, by + s * 3.8 - c * 0.55, hoverZ + 0.15, 0.35, 0.45, 245, 245, 250, cx, cy, 14);

    // Маленькие лапки сзади
    pBone(bx - c * 2.2 - s * 0.9, by - s * 2.2 + c * 0.9, hoverZ - 1.2, bx - c * 3.6 - s * 1.1, by - s * 3.6 + c * 1.1, hoverZ - 2.6, 0.45, 0.35, boneR, boneG, boneB, cx, cy, 11);
    pBone(bx - c * 2.2 + s * 0.9, by - s * 2.2 - c * 0.9, hoverZ - 1.2, bx - c * 3.6 + s * 1.1, by - s * 3.6 - c * 1.1, hoverZ - 2.6, 0.45, 0.35, boneR, boneG, boneB, cx, cy, 11);

    // Левое и правое крыло (костяной каркас + перепонки)
    for (let side = -1; side <= 1; side += 2) {
      const rx = -s * side;
      const ry = c * side;

      const shX = bx + rx * 1.6;
      const shY = by + ry * 1.6;
      const shZ = hoverZ + 0.4;

      const jX = bx + rx * 6.4 + c * 0.8;
      const jY = by + ry * 6.4 + s * 0.8;
      const jZ = hoverZ + 1.8 + flapMid;

      const tipX = bx + rx * 12.2 - c * 0.6;
      const tipY = by + ry * 12.2 - s * 0.6;
      const tipZ = hoverZ + 0.6 + flapTip;

      const inTipX = bx + rx * 7.8 - c * 2.8;
      const inTipY = by + ry * 7.8 - s * 2.8;
      const inTipZ = hoverZ - 1.4 + flapTip * 0.65;

      pBone(shX, shY, shZ, jX, jY, jZ, 0.65, 0.55, boneR, boneG, boneB, cx, cy, 12);
      pBone(jX, jY, jZ, tipX, tipY, tipZ, 0.55, 0.25, boneR, boneG, boneB, cx, cy, 12);
      pBone(jX, jY, jZ, inTipX, inTipY, inTipZ, 0.45, 0.25, boneR, boneG, boneB, cx, cy, 11);

      const midWingX = (shX + jX + inTipX) / 3;
      const midWingY = (shY + jY + inTipY) / 3;
      const midWingZ = (shZ + jZ + inTipZ) / 3;
      pBone(shX, shY, shZ - 0.3, inTipX, inTipY, inTipZ, 1.35, 1.15, wingR, wingG, wingB, cx, cy, 9);
      pBone(midWingX, midWingY, midWingZ, (tipX + inTipX) * 0.5, (tipY + inTipY) * 0.5, (tipZ + inTipZ) * 0.5, 1.45, 0.95, wingR, wingG, wingB, cx, cy, 9);
    }
  }

  return drawBat;
}
