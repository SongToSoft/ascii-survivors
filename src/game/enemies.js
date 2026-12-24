import {
  terrain
} from '../world/terrain.js';

function normAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

const nearbyProps = [];

function resolveZombiePropCollisions(e, props) {
  const zRad = e.type === 'minotaur' ? 14.5 : (e.type === 'ogre' ? 6.2 : 4.4);
  for (let i = 0; i < props.length; i++) {
    const o = props[i];
    if (Math.abs(e.x - o.x) > 40 || Math.abs(e.y - o.y) > 40) continue;

    if (o.t === 'tree') {
      const obsRad = 4.2 * o.sc;
      const minDist = zRad + obsRad;
      const dx = e.x - o.x,
        dy = e.y - o.y,
        d2 = dx * dx + dy * dy;
      if (d2 < minDist * minDist) {
        const d = Math.sqrt(d2) || 0.001;
        const push = minDist - d;
        e.x += (dx / d) * push;
        e.y += (dy / d) * push;
      }
    } else if (o.lumps) {
      for (let k = 0; k < o.lumps.length; k++) {
        const l = o.lumps[k];
        const lx = o.x + l.dx,
          ly = o.y + l.dy;
        const obsRad = (l.rx + l.ry) * 0.45;
        const minDist = zRad + obsRad;
        const dx = e.x - lx,
          dy = e.y - ly,
          d2 = dx * dx + dy * dy;
        if (d2 < minDist * minDist) {
          const d = Math.sqrt(d2) || 0.001;
          const push = minDist - d;
          e.x += (dx / d) * push;
          e.y += (dy / d) * push;
        }
      }
    }
  }
}

export function updateEnemies(state, world, effects, dt) {
  const pl = state.player,
    {
      enemies,
      gems,
      shurikens,
      fireWalls,
      fireballs,
      lightnings,
      boomerangs
    } = state;
  const {
    addTrail,
    addRipple,
    spawnParts
  } = effects;

  const isNinja = pl.hero === 'ninja';
  const isMage = pl.hero === 'mage';
  const isBarbarian = pl.hero === 'barbarian';
  const lvlBonus = Math.min(10, Math.max(0, (pl.lvl || 1) - 1));
  const baseDmg = 10;

  const registerKill = (wasBoss = false) => {
    pl.kl++;
    if (isNinja && pl.hp > 0 && pl.hp < pl.maxHp) {
      pl.hp = Math.min(pl.maxHp, pl.hp + 1);
      spawnParts(pl.x, pl.y, 20, 3, 235, 36, 68, 14);
    }
    if (wasBoss) {
      state.stageCleared = true;
    }
  };

  // Уникальный эффект Демонессы-варвара: раз в минуту на 10 секунд становится неуязвимой и горит красным пламенем
  if (isBarbarian && pl.hp > 0) {
    if (pl.rageActiveT > 0) {
      pl.rageActiveT = Math.max(0, pl.rageActiveT - dt);
      if (Math.random() < 0.85) {
        const ra = Math.random() * 6.28;
        const rr = 3 + Math.random() * 7.5;
        spawnParts(
          pl.x + Math.cos(ra) * rr,
          pl.y + Math.sin(ra) * rr,
          6 + Math.random() * 24,
          1,
          255, 38 + ((Math.random() * 45) | 0), 24,
          14
        );
      }
    } else {
      pl.rageCycleT = (pl.rageCycleT || 0) + dt;
      if (pl.rageCycleT >= 60) {
        pl.rageCycleT -= 60;
        pl.rageActiveT = 10.0;
        spawnParts(pl.x, pl.y, 18, 28, 255, 42, 24, 14);
      }
    }
  }

  nearbyProps.length = 0;
  const props = world?.props;
  if (props) {
    for (let i = 0; i < props.length; i++) {
      const o = props[i];
      if (Math.abs(o.x - pl.x) <= 360 && Math.abs(o.y - pl.y) <= 360) {
        nearbyProps.push(o);
      }
    }
  }

  // --- БАЗОВОЕ ОРУЖИЕ ГЕРОЕВ ---
  const swingAmp = 0.68 + lvlBonus * 0.065;
  const swPhase = pl.sw * 5.2;
  const swVel = Math.cos(swPhase);
  const isSwinging = !isNinja && !isMage && !isBarbarian && swVel > 0.15;
  const bladeAngle = pl.fc - 0.38 + Math.sin(swPhase) * swingAmp;
  const swordReach = Math.max(36, pl.rng) + lvlBonus * 2.2;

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
            life: 1.0,
            dmg: baseDmg
          });
        }
      }
    }
  }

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

        const duration = 3.6 + lvlBonus * 0.35;
        const thickness = 9.5 + lvlBonus * 0.8;
        const heightScale = 1 + lvlBonus * 0.08;

        // Уникальный эффект Мага: 1% шанс создать огненное кольцо вокруг себя вместо стены
        if (Math.random() < 0.01) {
          const ringRad = 44 + lvlBonus * 3.5;
          const segs = 12;
          const segHalfLen = (Math.PI * ringRad) / segs + 3.0;
          for (let k = 0; k < segs; k++) {
            const ra = (k / segs) * Math.PI * 2;
            const rx = pl.x + Math.cos(ra) * ringRad;
            const ry = pl.y + Math.sin(ra) * ringRad;
            fireWalls.push({
              x: rx,
              y: ry,
              px: -Math.sin(ra),
              py: Math.cos(ra),
              halfLen: segHalfLen,
              thickness,
              heightScale,
              life: duration,
              maxLife: duration,
              sparkT: 0,
              dmg: baseDmg
            });
          }
          spawnParts(pl.x, pl.y, 16, 32, 255, 110, 28, 14);
        } else {
          const dist = Math.min(130, Math.max(38, Math.sqrt(bestD2) * 0.82));
          const wx = pl.x + Math.cos(ang) * dist;
          const wy = pl.y + Math.sin(ang) * dist;
          const halfLen = 28 + lvlBonus * 9.5;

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
            sparkT: 0,
            dmg: baseDmg
          });
          spawnParts(wx, wy, 12, 12 + lvlBonus, 255, 145, 42, 13);
        }
      }
    }
  }

  // --- УНИВЕРСАЛЬНЫЕ АТАКУЮЩИЕ ПЕРКИ ---

  // 1. Ледяной бумеранг
  boomerangs.length = 0;
  if (pl.boomerangLvl > 0) {
    pl.boomerangPhase = (pl.boomerangPhase || 0) + dt * 2.1;
    const cycle = pl.boomerangPhase % 5.2;
    if (cycle < 3.4) {
      const tNorm = cycle / 3.4;
      const orbitRad = 22 + Math.sin(tNorm * Math.PI) * (54 + pl.boomerangLvl * 8);
      const count = Math.min(4, pl.boomerangLvl);
      const baseAngle = cycle * 4.4;
      for (let b = 0; b < count; b++) {
        const a = baseAngle + (b * Math.PI * 2) / count;
        boomerangs.push({
          x: pl.x + Math.cos(a) * orbitRad,
          y: pl.y + Math.sin(a) * orbitRad,
          spin: cycle * 18 + b,
          dmg: 10 + (pl.boomerangLvl - 1) * 5
        });
      }
    }
  }

  // 2. Небесная молния
  for (let l = lightnings.length - 1; l >= 0; l--) {
    lightnings[l].life -= dt;
    if (lightnings[l].life <= 0) lightnings.splice(l, 1);
  }
  if (pl.lightningLvl > 0) {
    pl.lightningT -= dt;
    if (pl.lightningT <= 0 && enemies.length > 0) {
      const visible = [];
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (Math.abs(e.x - pl.x) <= 230 && Math.abs(e.y - pl.y) <= 185) {
          visible.push(e);
        }
      }
      if (visible.length > 0) {
        pl.lightningT = Math.max(0.85, 2.3 - (pl.lightningLvl - 1) * 0.25);
        const strikes = Math.min(visible.length, pl.lightningLvl);
        const strikeDmg = 15 + (pl.lightningLvl - 1) * 5;
        for (let k = 0; k < strikes; k++) {
          const pickIdx = (Math.random() * visible.length) | 0;
          const target = visible[pickIdx];
          visible.splice(pickIdx, 1);

          lightnings.push({
            x: target.x,
            y: target.y,
            seed: Math.random() * 100,
            life: 0.28,
            maxLife: 0.28
          });
          spawnParts(target.x, target.y, 16, 12, 130, 215, 255, 14);

          target.hp -= strikeDmg;
          target.hurtT = 0.18;
          if (target.hp <= 0) {
            const eIdx = enemies.indexOf(target);
            if (eIdx !== -1) {
              if (target.isBoss) {
                spawnParts(target.x, target.y, 24, 36, 216, 72, 255, 14);
                for (let g = 0; g < 15; g++) {
                  const ga = (g / 15) * 6.28;
                  gems.push({ x: target.x + Math.cos(ga) * 14, y: target.y + Math.sin(ga) * 14 });
                }
              } else {
                spawnParts(target.x, target.y, 16, 14, 220, 42, 42, 13);
                gems.push({ x: target.x, y: target.y });
              }
              enemies.splice(eIdx, 1);
              registerKill();
            }
          }
        }
      }
    }
  }

  // 3. Огненный шар
  if (pl.fireballLvl > 0) {
    pl.fireballT -= dt;
if (pl.fireballT <= 0 && enemies.length > 0) {
let nearest = null;
let bestD2 = 260 * 260;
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
pl.fireballT = Math.max(0.75, 1.85 - (pl.fireballLvl - 1) * 0.18);
const baseAng = Math.atan2(nearest.y - pl.y, nearest.x - pl.x);
const count = Math.min(4, pl.fireballLvl);
const spread = 0.22;
for (let k = 0; k < count; k++) {
const ang = baseAng + (k - (count - 1) * 0.5) * spread;
fireballs.push({
x: pl.x + Math.cos(ang) * 9,
y: pl.y + Math.sin(ang) * 9,
vx: Math.cos(ang) * 215,
vy: Math.sin(ang) * 215,
life: 1.4,
dmg: 15 + (pl.fireballLvl - 1) * 5,
blastRad: 28 + (pl.fireballLvl - 1) * 7
});
}
}
}
}
// Обновление полёта фаерболов и взрыв по области
for (let f = fireballs.length - 1; f >= 0; f--) {
const fb = fireballs[f];
fb.x += fb.vx * dt;
fb.y += fb.vy * dt;
fb.life -= dt;
if (Math.random() < 0.45) {
spawnParts(fb.x, fb.y, 17, 1, 255, 136, 34, 12);
}
if (fb.life <= 0) {
fireballs.splice(f, 1);
continue;
}
let hit = false;
for (let i = 0; i < enemies.length; i++) {
const e = enemies[i];
const dx = e.x - fb.x,
dy = e.y - fb.y;
if (dx * dx + dy * dy <= 145) {
hit = true;
break;
}
}
if (hit) {
spawnParts(fb.x, fb.y, 14, 16, 255, 118, 28, 14);
const r2 = fb.blastRad * fb.blastRad;
for (let i = enemies.length - 1; i >= 0; i--) {
const e = enemies[i];
const dx = e.x - fb.x,
dy = e.y - fb.y;
if (dx * dx + dy * dy <= r2) {
e.hp -= fb.dmg;
e.hurtT = 0.16;
if (e.hp <= 0) {
if (e.isBoss) {
spawnParts(e.x, e.y, 24, 36, 216, 72, 255, 14);
for (let g = 0; g < 15; g++) {
const ga = (g / 15) * 6.28;
gems.push({ x: e.x + Math.cos(ga) * 14, y: e.y + Math.sin(ga) * 14 });
}
} else {
spawnParts(e.x, e.y, 16, 14, 220, 42, 42, 13);
gems.push({ x: e.x, y: e.y });
}
enemies.splice(i, 1);
registerKill();
}
}
}
fireballs.splice(f, 1);
}
}
// Обновление огненных стен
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
// Обновление сюрикенов ниндзя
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
e.hp -= sh.dmg;
e.hurtT = 0.16;
const spd = Math.hypot(sh.vx, sh.vy) || 1;
const kb = e.type === 'minotaur' ? 0.4 : (e.type === 'ogre' ? 1.5 : 4.5);
e.x += (sh.vx / spd) * kb;
e.y += (sh.vy / spd) * kb;
shurikens.splice(s, 1);
if (e.hp <= 0) {
if (e.isBoss) {
spawnParts(e.x, e.y, 24, 36, 216, 72, 255, 14);
for (let g = 0; g < 15; g++) {
const ga = (g / 15) * 6.28;
gems.push({ x: e.x + Math.cos(ga) * 14, y: e.y + Math.sin(ga) * 14 });
}
} else {
spawnParts(e.x, e.y, 18, 14, 220, 42, 42, 13);
gems.push({ x: e.x, y: e.y });
}
enemies.splice(hitIndex, 1);
registerKill();
} else {
spawnParts(e.x, e.y, 18, 6, 255, 108, 182, 11);
}
}
}
// Спавн обычных врагов: мышь = 10 HP, зомби = 20 HP, скелет = 60 HP, огр = 100 HP, демонесса = 130 HP
state.spawnTimer += dt;
if (state.spawnTimer > Math.max(.28, .75 - pl.lvl * .04) && enemies.length < 150) {
state.spawnTimer = 0;
const roll = Math.random();
const type = roll < 0.25 ? 'bat'
: (roll < 0.62 ? 'zombie'
: (roll < 0.82 ? 'skeleton'
: (roll < 0.93 ? 'ogre' : 'demoness')));
const enemyHp = type === 'bat' ? 10
: (type === 'zombie' ? 20
: (type === 'skeleton' ? 60
: (type === 'ogre' ? 100 : 130)));
const a = Math.random() * 6.28,
d = 230 + Math.random() * 90;
enemies.push({
type,
x: pl.x + Math.cos(a) * d,
y: pl.y + Math.sin(a) * d,
hp: enemyHp,
maxHp: enemyHp,
hurtT: 0,
hitCd: 0,
freezeT: 0,
boomCd: 0,
phase: Math.random() * 6,
ripT: 0,
trT: 0,
atkT: 0.35 + Math.random() * 0.35,
atkAnim: 0
});
}
// Спавн первого босса (Владыка Минотавров) на 5-м уровне и далее каждые 5 уровней (1200 HP)
if (pl.lvl >= (state.nextBossLvl || 5)) {
const bossTier = Math.floor(pl.lvl / 5);
state.nextBossLvl = (bossTier + 1) * 5;
const bossHp = 1200 + (bossTier - 1) * 700;
const ba = Math.random() * 6.28;
const bd = 210;
enemies.push({
type: 'minotaur',
isBoss: true,
name: 'ВЛАДЫКА МИНОТАВРОВ',
x: pl.x + Math.cos(ba) * bd,
y: pl.y + Math.sin(ba) * bd,
hp: bossHp,
maxHp: bossHp,
hurtT: 0,
hitCd: 0,
freezeT: 0,
boomCd: 0,
phase: 0,
ripT: 0,
trT: 0,
atkT: 0.6,
atkAnim: 0
});
spawnParts(pl.x + Math.cos(ba) * bd, pl.y + Math.sin(ba) * bd, 24, 28, 210, 72, 255, 14);
}
for (let i = enemies.length - 1; i >= 0; i--) {
const e = enemies[i];
if (e.hurtT > 0) e.hurtT = Math.max(0, e.hurtT - dt);
if (e.hitCd > 0) e.hitCd = Math.max(0, e.hitCd - dt);
if (e.boomCd > 0) e.boomCd = Math.max(0, e.boomCd - dt);
if (e.freezeT > 0) e.freezeT = Math.max(0, e.freezeT - dt);
const isFrozen = e.freezeT > 0;
if (!isFrozen) {
e.phase += dt * 6.8;
if (e.atkAnim > 0) e.atkAnim = Math.max(0, e.atkAnim - dt * 3.2);
}
const isGround = e.type !== 'bat' && e.type !== 'demoness';
const ex = pl.x - e.x,
ey = pl.y - e.y,
d = Math.hypot(ex, ey) || 1,
nx = ex / d,
ny = ey / d,
eTv = terrain(e.x, e.y),
eWat = eTv < -.22 && isGround;
const baseSpd = e.type === 'bat' ? 70
: (e.type === 'skeleton' ? 48
: (e.type === 'ogre' ? 37
: (e.type === 'demoness' ? 46
: (e.type === 'minotaur' ? 42 : 43))));
const spd = isFrozen ? 0 : baseSpd * (eWat ? .72 : 1);
const stopDist = e.type === 'bat' ? 15.5
: (e.type === 'skeleton' ? 19.5
: (e.type === 'ogre' ? 23.0
: (e.type === 'demoness' ? 21.0
: (e.type === 'minotaur' ? 38.0 : 18.5))));
if (!isFrozen) {
if (d > stopDist) {
const moveStep = Math.min(spd * dt, d - stopDist);
e.x += nx * moveStep;
e.y += ny * moveStep;
} else if (d < stopDist - 1.5) {
const pushOut = (stopDist - 1.5 - d) * Math.min(1, dt * 14);
e.x -= nx * pushOut;
e.y -= ny * pushOut;
}
}
for (let j = i - 1; j >= 0 && j >= i - 12; j--) {
const o = enemies[j];
const ox = e.x - o.x,
oy = e.y - o.y,
od2 = ox * ox + oy * oy;
const minSep = (e.type === 'minotaur' || o.type === 'minotaur') ? 22
: ((e.type === 'ogre' || o.type === 'ogre') ? 14 : 11);
if (od2 > 0.01 && od2 < minSep * minSep) {
const od = Math.sqrt(od2);
const sep = (minSep - od) * 0.45;
const sx = (ox / od) * sep,
sy = (oy / od) * sep;
e.x += sx;
e.y += sy;
o.x -= sx;
o.y -= sy;
}
}
if (isGround) {
resolveZombiePropCollisions(e, nearbyProps);
if (!isFrozen) {
if (eTv > .06) {
e.trT -= dt;
if (e.trT <= 0) {
addTrail(e.x, e.y, e.type === 'minotaur' ? 16 : (e.type === 'ogre' ? 10 : 7));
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
}
// Проверка попадания ледяным бумерангом
if (e.boomCd <= 0 && boomerangs.length > 0) {
for (let b = 0; b < boomerangs.length; b++) {
const bm = boomerangs[b];
const dx = e.x - bm.x,
dy = e.y - bm.y;
if (dx * dx + dy * dy <= 165) {
e.hp -= bm.dmg;
e.hurtT = 0.16;
e.boomCd = 0.45;
e.freezeT = e.isBoss ? 1.1 : 2.5;
spawnParts(e.x, e.y, 15, 8, 120, 225, 255, 13);
break;
}
}
if (e.hp <= 0) {
if (e.isBoss) {
spawnParts(e.x, e.y, 24, 36, 216, 72, 255, 14);
for (let g = 0; g < 15; g++) {
const ga = (g / 15) * 6.28;
gems.push({ x: e.x + Math.cos(ga) * 14, y: e.y + Math.sin(ga) * 14 });
}
} else {
spawnParts(e.x, e.y, 16, 14, 220, 42, 42, 13);
gems.push({ x: e.x, y: e.y });
}
enemies.splice(i, 1);
registerKill();
continue;
}
}
// Проверка попадания в огненную стену мага
let burnedDmg = 0;
if (e.hitCd <= 0) {
for (let w = 0; w < fireWalls.length; w++) {
const fw = fireWalls[w];
const rx = e.x - fw.x,
ry = e.y - fw.y;
const along = rx * fw.px + ry * fw.py;
if (Math.abs(along) <= fw.halfLen + 5) {
const perp = -rx * fw.py + ry * fw.px;
if (Math.abs(perp) <= (fw.thickness || 9.5)) {
burnedDmg = fw.dmg || baseDmg;
break;
}
}
}
}
// Проверка попадания мечом Жабьего рыцаря
let swordDmg = 0;
if (burnedDmg === 0 && e.hitCd <= 0 && isSwinging && d <= swordReach) {
const toEnemyAngle = Math.atan2(e.y - pl.y, e.x - pl.x);
const diff = Math.abs(normAngle(toEnemyAngle - bladeAngle));
const hitCone = 0.28 + lvlBonus * 0.02 + Math.min(0.35, 6 / d);
if (diff <= hitCone) {
swordDmg = baseDmg;
}
}
// Проверка попадания круговой секирой Демона-Варвара
let axeDmg = 0;
if (burnedDmg === 0 && isBarbarian && e.hitCd <= 0) {
const axeReach = 34 + lvlBonus * 2.4;
if (d <= axeReach) {
const spinSpeed = 3.4 + lvlBonus * 0.28;
const axeAngle = pl.sw * spinSpeed;
const toEnemyAngle = Math.atan2(e.y - pl.y, e.x - pl.x);
const diff = Math.abs(normAngle(toEnemyAngle - axeAngle));
if (diff <= 0.62) {
axeDmg = 15;
}
}
}
const takenDmg = burnedDmg || swordDmg || axeDmg;
if (takenDmg > 0) {
e.hp -= takenDmg;
e.hurtT = 0.16;
e.hitCd = 0.26;
const kb = e.type === 'minotaur' ? 0.4 : (e.type === 'ogre' ? 1.8 : 5.5);
e.x -= nx * kb;
e.y -= ny * kb;
if (e.hp <= 0) {
if (e.isBoss) {
spawnParts(e.x, e.y, 24, 36, 216, 72, 255, 14);
for (let g = 0; g < 15; g++) {
const ga = (g / 15) * 6.28;
gems.push({ x: e.x + Math.cos(ga) * 14, y: e.y + Math.sin(ga) * 14 });
}
} else {
spawnParts(e.x, e.y, 16, 14, 220, 42, 42, 13);
gems.push({ x: e.x, y: e.y });
}
enemies.splice(i, 1);
registerKill();
continue;
} else {
if (burnedDmg > 0) {
spawnParts(e.x, e.y, 14, 6, 255, 140, 42, 11);
} else {
spawnParts(e.x, e.y, 16, 6, 240, 244, 255, 11);
}
}
}
// Атака врага по игроку
const atkRange = stopDist + 3.5;
if (!isFrozen && d <= atkRange) {
e.atkT -= dt;
if (e.atkT <= 0) {
e.atkT = e.type === 'bat' ? 0.85
: (e.type === 'skeleton' ? 1.0
: (e.type === 'ogre' ? 1.35
: (e.type === 'demoness' ? 1.2
: (e.type === 'minotaur' ? 1.45 : 1.1))));
e.atkAnim = 1.0;
e.x += nx * 2.5;
e.y += ny * 2.5;
if (pl.inv <= 0) {
// Неуязвимость Демона-Варвара во время 10-секундной ярости
if (isBarbarian && (pl.rageActiveT || 0) > 0) {
pl.inv = 0.25;
spawnParts(pl.x - nx * 4, pl.y - ny * 4, 18, 8, 255, 58, 32, 14);
} else if (pl.hero === 'knight' && Math.random() < 0.25) {
// 25% шанс полного блока урона у Жабьего рыцаря
pl.inv = 0.38;
spawnParts(pl.x - nx * 5, pl.y - ny * 5, 19, 10, 232, 204, 112, 14);
} else {
const rawDmg = e.type === 'bat' ? 6
: (e.type === 'skeleton' ? 14
: (e.type === 'ogre' ? 22
: (e.type === 'demoness' ? 26
: (e.type === 'minotaur' ? 34 : 10))));
const blockMul = 1 - (pl.dmgBlock || 0);
const finalDmg = Math.max(1, Math.round(rawDmg * blockMul));
pl.hp = Math.max(0, pl.hp - finalDmg);
pl.inv = 0.45;
spawnParts(pl.x - nx * 4, pl.y - ny * 4, 20, 7, 245, 58, 58, 12);
if (pl.hp === 0) {
return;
}
}
}
}
} else {
if (e.atkT > 0.28) e.atkT = 0.28;
}
}
}