import {
  terrain
} from '../world/terrain.js';

function normAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function updateEnemies(state, effects, dt) {
  const pl = state.player,
    {
      enemies,
      gems,
      shurikens,
      fireWalls
    } = state;
  const {
    addTrail,
    addRipple,
    spawnParts
  } = effects;

  const isNinja = pl.hero === 'ninja';
  const isMage = pl.hero === 'mage';
  const lvlBonus = Math.min(10, Math.max(0, (pl.lvl || 1) - 1));

  // Параметры активного лезвия меча рыцаря (синхронизированы с knight.js)
  const swingAmp = 0.68 + lvlBonus * 0.065;
  const swPhase = pl.sw * 5.2;
  const swVel = Math.cos(swPhase);
  const isSwinging = !isNinja && !isMage && swVel > 0.15;
  const bladeAngle = pl.fc - 0.38 + Math.sin(swPhase) * swingAmp;
  const swordReach = Math.max(36, pl.rng) + lvlBonus * 2.2;

  // Эльфийка-ниндзя: с каждым уровнем бросает больше сюрикенов веером и быстрее перезаряжается
  if (pl.throwAnim > 0) pl.throwAnim = Math.max(0, pl.throwAnim - dt * 3.8);
  if (isNinja) {
    pl.throwT -= dt;
    if (pl.throwT <= 0 && enemies.length > 0) {
      let nearest = null;
      let bestD2 = (240 + lvlBonus * 12) ** 2;
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        const dx = e.x - pl.x,
          dy = e.y - pl.y,
          d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          nearest = e;
        }
      }
      if (nearest) {
        pl.throwT = Math.max(0.20, 0.56 - lvlBonus * 0.032);
        pl.throwAnim = 1.0;
        const baseAng = Math.atan2(nearest.y - pl.y, nearest.x - pl.x);
        pl.fc = baseAng;
        // 1 сюрикен на 1 ур., далее +1 каждые 2 уровня (до 6 штук за бросок)
        const count = Math.min(6, 1 + Math.floor(pl.lvl / 2));
        const spread = Math.min(0.22, 0.14 + count * 0.012);
        for (let k = 0; k < count; k++) {
          const ang = baseAng + (k - (count - 1) * 0.5) * spread;
          shurikens.push({
            x: pl.x + Math.cos(ang) * 8,
            y: pl.y + Math.sin(ang) * 8,
            vx: Math.cos(ang) * (285 + lvlBonus * 8),
            vy: Math.sin(ang) * (285 + lvlBonus * 8),
            spin: Math.random() * 6.28,
            life: 1.0
          });
        }
      }
    }
  }

  // Маг: с ростом уровня ставит значительно более широкие, толстые и долговечные огненные стены
  if (pl.castAnim > 0) pl.castAnim = Math.max(0, pl.castAnim - dt * 2.6);
  if (isMage) {
    pl.castT -= dt;
    if (pl.castT <= 0 && enemies.length > 0) {
      let nearest = null;
      let bestD2 = (220 + lvlBonus * 14) ** 2;
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        const dx = e.x - pl.x,
          dy = e.y - pl.y,
          d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          nearest = e;
        }
      }
      if (nearest) {
        pl.castT = Math.max(0.85, 1.85 - lvlBonus * 0.09);
        pl.castAnim = 1.0;
        const ang = Math.atan2(nearest.y - pl.y, nearest.x - pl.x);
        pl.fc = ang;
        const dist = Math.min(130, Math.max(38, Math.sqrt(bestD2) * 0.82));
        const wx = pl.x + Math.cos(ang) * dist;
        const wy = pl.y + Math.sin(ang) * dist;

        // Ширина, толщина и высота стены масштабируются с уровнем мага
        const halfLen = 28 + lvlBonus * 9.5;
        const thickness = 9.5 + lvlBonus * 0.8;
        const heightScale = 1 + lvlBonus * 0.08;
        const duration = 3.6 + lvlBonus * 0.35;

        fireWalls.push({
          x: wx,
          y: wy,
          px: -Math.sin(ang),
          py: Math.cos(ang),
          halfLen,
          thickness,
          heightScale,
          life: duration,
          maxLife: duration,
          sparkT: 0
        });
        spawnParts(wx, wy, 12, 12 + lvlBonus, 255, 145, 42, 13);
      }
    }
  }

  // Обновление огненных стен и вылетающих вверх искр
  for (let w = fireWalls.length - 1; w >= 0; w--) {
    const fw = fireWalls[w];
    fw.life -= dt;
    if (fw.life <= 0) {
      fireWalls.splice(w, 1);
      continue;
    }
    fw.sparkT -= dt;
    if (fw.sparkT <= 0) {
      fw.sparkT = 0.12;
      const off = (Math.random() * 2 - 1) * fw.halfLen;
      spawnParts(fw.x + fw.px * off, fw.y + fw.py * off, 18 * (fw.heightScale || 1), 2, 255, 168, 48, 12);
    }
  }

  // Обновление полёта сюрикенов и попаданий по врагам
  for (let s = shurikens.length - 1; s >= 0; s--) {
    const sh = shurikens[s];
    sh.x += sh.vx * dt;
    sh.y += sh.vy * dt;
    sh.spin += dt * 24;
    sh.life -= dt;
    if (sh.life <= 0) {
      shurikens.splice(s, 1);
      continue;
    }

    let hitIndex = -1;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      const dx = e.x - sh.x,
        dy = e.y - sh.y;
      if (dx * dx + dy * dy <= 115) {
        hitIndex = i;
        break;
      }
    }

    if (hitIndex !== -1) {
      const e = enemies[hitIndex];
      spawnParts(e.x, e.y, 18, 12, 225, 238, 255, 13);
      gems.push({
        x: e.x,
        y: e.y
      });
      enemies.splice(hitIndex, 1);
      pl.kl++;
      shurikens.splice(s, 1);
    }
  }

  state.spawnTimer += dt;
  if (state.spawnTimer > Math.max(.28, .75 - pl.lvl * .04) && enemies.length < 150) {
    state.spawnTimer = 0;
    const a = Math.random() * 6.28,
      d = 230 + Math.random() * 90;
    enemies.push({
      type: Math.random() > .35 ? 'zombie' : 'bat',
      x: pl.x + Math.cos(a) * d,
      y: pl.y + Math.sin(a) * d,
      phase: Math.random() * 6,
      ripT: 0,
      trT: 0,
      atkT: 0.35 + Math.random() * 0.35,
      atkAnim: 0
    });
  }

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.phase += dt * 6.8;
    if (e.atkAnim > 0) e.atkAnim = Math.max(0, e.atkAnim - dt * 3.2);

    const ex = pl.x - e.x,
      ey = pl.y - e.y,
      d = Math.hypot(ex, ey) || 1,
      nx = ex / d,
      ny = ey / d,
      eTv = terrain(e.x, e.y),
      eWat = eTv < -.22 && e.type === 'zombie';
    const spd = (e.type === 'bat' ? 70 : 43) * (eWat ? .72 : 1);

    const stopDist = e.type === 'bat' ? 15.5 : 18.5;
    if (d > stopDist) {
      const moveStep = Math.min(spd * dt, d - stopDist);
      e.x += nx * moveStep;
      e.y += ny * moveStep;
    } else if (d < stopDist - 1.5) {
      const pushOut = (stopDist - 1.5 - d) * Math.min(1, dt * 14);
      e.x -= nx * pushOut;
      e.y -= ny * pushOut;
    }

    for (let j = i - 1; j >= 0 && j >= i - 12; j--) {
      const o = enemies[j];
      const ox = e.x - o.x,
        oy = e.y - o.y,
        od2 = ox * ox + oy * oy;
      if (od2 > 0.01 && od2 < 121) {
        const od = Math.sqrt(od2);
        const sep = (11 - od) * 0.45;
        const sx = (ox / od) * sep,
          sy = (oy / od) * sep;
        e.x += sx;
        e.y += sy;
        o.x -= sx;
        o.y -= sy;
      }
    }

    if (e.type === 'zombie') {
      if (eTv > .06) {
        e.trT -= dt;
        if (e.trT <= 0) {
          addTrail(e.x, e.y, 7);
          e.trT = .22;
        }
      } else if (eWat) {
        e.ripT -= dt;
        if (e.ripT <= 0) {
          addRipple(e.x, e.y);
          e.ripT = .42;
        }
      }
    }

    // Проверка попадания в огненную стену мага (с учётом увеличенной толщины стены)
    let burned = false;
    for (let w = 0; w < fireWalls.length; w++) {
      const fw = fireWalls[w];
      const rx = e.x - fw.x,
        ry = e.y - fw.y;
      const along = rx * fw.px + ry * fw.py;
      if (Math.abs(along) <= fw.halfLen + 5) {
        const perp = -rx * fw.py + ry * fw.px;
        if (Math.abs(perp) <= (fw.thickness || 9.5)) {
          burned = true;
          break;
        }
      }
    }

    let hitBySword = false;
    if (!burned && isSwinging && d <= swordReach) {
      const toEnemyAngle = Math.atan2(e.y - pl.y, e.x - pl.x);
      const diff = Math.abs(normAngle(toEnemyAngle - bladeAngle));
      const hitCone = 0.28 + lvlBonus * 0.02 + Math.min(0.35, 6 / d);
      if (diff <= hitCone) {
        hitBySword = true;
      }
    }

    if (burned || hitBySword) {
      if (burned) {
        spawnParts(e.x, e.y, 14, 14, 255, 130, 36, 13);
      } else {
        spawnParts(e.x, e.y, 16, 14, e.type === 'bat' ? 165 : 215, e.type === 'bat' ? 95 : 58, e.type === 'bat' ? 210 : 58, 11);
      }
      gems.push({
        x: e.x,
        y: e.y
      });
      enemies.splice(i, 1);
      pl.kl++;
      continue;
    }

    const atkRange = stopDist + 3.5;
    if (d <= atkRange) {
      e.atkT -= dt;
      if (e.atkT <= 0) {
        e.atkT = e.type === 'bat' ? 0.85 : 1.1;
        e.atkAnim = 1.0;
        e.x += nx * 2.5;
        e.y += ny * 2.5;

        if (pl.inv <= 0) {
          const dmg = e.type === 'bat' ? 6 : 10;
          pl.hp = Math.max(0, pl.hp - dmg);
          pl.inv = 0.45;
          spawnParts(pl.x - nx * 4, pl.y - ny * 4, 20, 7, 245, 58, 58, 12);
          if (pl.hp === 0) {
            return;
          }
        }
      }
    } else {
      if (e.atkT > 0.28) e.atkT = 0.28;
    }
  }
}
