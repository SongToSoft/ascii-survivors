import {
  terrain
} from './terrain.js';

/** Детерминированная генерация окружения мира под выбранный этап (1 — лес, 2 — пустыня, 3 — заснеженный район). */
export function generateWorld(CFG = {}, stage = 1) {
  let seed = stage === 3 ? 98245 : (stage === 2 ? 73915 : 1337);
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const worldSize = CFG.WRLD || CFG.WORLD || CFG.MAP || CFG.SIZE || 2400;
  const props = [];
  const torches = [];
  const isDesert = stage === 2;
  const isSnow = stage === 3;

  if (isDesert) {
    // Уровень 2: пустыня с редкими прямоугольными песчаниковыми колоннами и пальмами у оазисов
    for (let i = 0; i < 70; i++) {
      const x = (rnd() - 0.5) * worldSize;
      const y = (rnd() - 0.5) * worldSize;
      if (Math.hypot(x, y) < 62 || Math.hypot(x + 26, y + 26) < 42) continue;

      const tv = terrain(x, y);
      if (tv > -0.34) {
        props.push({
          t: 'pillar',
          x,
          y,
          w: 8 + rnd() * 4.5,
          h: 28 + rnd() * 14,
          broken: rnd() < 0.35
        });
      }
    }

    // Пальмы вокруг оазисов (по берегам пустынных водоёмов)
    for (let i = 0; i < 340; i++) {
      const x = (rnd() - 0.5) * worldSize;
      const y = (rnd() - 0.5) * worldSize;
      if (Math.hypot(x, y) < 55) continue;

      const tv = terrain(x, y);
      if (tv >= -0.50 && tv <= -0.36 && rnd() < 0.55) {
        props.push({
          t: 'palm',
          x,
          y,
          sc: 0.85 + rnd() * 0.45,
          ph: rnd() * 6.28,
          lean: 0.15 + rnd() * 0.35
        });
      }
    }
  } else if (isSnow) {
    // Уровень 3: заснеженный район с заснеженными елями и ледяными валунами (на суше, не на замёрзших озёрах)
    for (let i = 0; i < 195; i++) {
      const x = (rnd() - 0.5) * worldSize;
      const y = (rnd() - 0.5) * worldSize;
      if (Math.hypot(x, y) < 58 || Math.hypot(x + 26, y + 26) < 42) continue;

      const tv = terrain(x, y);
      if (tv > 0.08 && rnd() < 0.72) {
        props.push({
          t: 'tree',
          snow: true,
          x,
          y,
          sc: 0.82 + rnd() * 0.58,
          sd: rnd() * 6.28
        });
      } else if (tv > -0.18) {
        const sc = 0.75 + rnd() * 0.65;
        const lumpCount = 3 + ((rnd() * 3) | 0);
        const lumps = [];
        for (let k = 0; k < lumpCount; k++) {
          const ang = (k / lumpCount) * 6.28 + rnd() * 0.7;
          const dist = (1.5 + rnd() * 2.6) * sc;
          const baseShade = 132 + (rnd() - 0.5) * 24;
          lumps.push({
            dx: Math.cos(ang) * dist,
            dy: Math.sin(ang) * dist,
            rx: (3.2 + rnd() * 2.4) * sc,
            ry: (2.6 + rnd() * 2.0) * sc,
            h: (4.8 + rnd() * 4.6) * sc,
            r: baseShade,
            g: baseShade + 16,
            b: Math.min(255, baseShade + 34),
            moss: false,
            snow: true
          });
        }
        props.push({
          t: 'boulder',
          snow: true,
          x,
          y,
          sc,
          lumps
        });
      }
    }
  } else {
    // Уровень 1: лес и болота с деревьями и многосоставными валунами
    for (let i = 0; i < 210; i++) {
      const x = (rnd() - 0.5) * worldSize;
      const y = (rnd() - 0.5) * worldSize;
      if (Math.hypot(x, y) < 55 || Math.hypot(x + 26, y + 26) < 42) continue;

      const tv = terrain(x, y);
      if (tv > 0.12 && rnd() < 0.72) {
        props.push({
          t: 'tree',
          x,
          y,
          sc: 0.8 + rnd() * 0.55,
          sd: rnd() * 6.28
        });
      } else if (tv > -0.15) {
        const sc = 0.75 + rnd() * 0.65;
        const lumpCount = 3 + ((rnd() * 3) | 0);
        const lumps = [];
        for (let k = 0; k < lumpCount; k++) {
          const ang = (k / lumpCount) * 6.28 + rnd() * 0.7;
          const dist = (1.5 + rnd() * 2.6) * sc;
          const baseShade = 104 + (rnd() - 0.5) * 26;
          lumps.push({
            dx: Math.cos(ang) * dist,
            dy: Math.sin(ang) * dist,
            rx: (3.2 + rnd() * 2.4) * sc,
            ry: (2.6 + rnd() * 2.0) * sc,
            h: (4.8 + rnd() * 4.6) * sc,
            r: baseShade,
            g: baseShade + 4,
            b: baseShade + 12,
            moss: rnd() < 0.32
          });
        }
        props.push({
          t: 'boulder',
          x,
          y,
          sc,
          lumps
        });
      }
    }
  }

  // Сортировка по изометрической глубине (x + y)
  props.sort((a, b) => (a.x + a.y) - (b.x + b.y));

  // Факелы, освещающие арену
  const torchThresh = isDesert ? -0.34 : (isSnow ? -0.18 : -0.12);
  for (let i = 0; i < 42; i++) {
    const x = (rnd() - 0.5) * worldSize;
    const y = (rnd() - 0.5) * worldSize;
    if (Math.hypot(x, y) < 40) continue;
    if (terrain(x, y) > torchThresh) {
      torches.push({
        x,
        y,
        I: isDesert ? 0.55 + rnd() * 0.3 : 0.75 + rnd() * 0.35
      });
    }
  }

  return {
    props,
    torches
  };
}
