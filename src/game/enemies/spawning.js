export function spawnEnemies(ctx) {
  const {
    state,
    dt,
    pl,
    enemies,
    spawnParts
  } = ctx;
  // Спавн обычных врагов: мышь = 10 HP, зомби = 20 HP, скелет = 60 HP, огр = 100 HP, демонесса = 130 HP
  state.spawnTimer += dt;
  if (state.spawnTimer > Math.max(.28, .75 - pl.lvl * .04) && enemies.length < 150) {
    state.spawnTimer = 0;
    const roll = Math.random();
    const type = roll < 0.25 ? 'bat' : (roll < 0.62 ? 'zombie' : (roll < 0.82 ? 'skeleton' : (roll < 0.93 ? 'ogre' : 'demoness')));
    const enemyHp = type === 'bat' ? 10 : (type === 'zombie' ? 20 : (type === 'skeleton' ? 60 : (type === 'ogre' ? 100 : 130)));
    const a = Math.random() * 6.28,
      d = 230 + Math.random() * 90;
    enemies.push({
      type,
      stage: state.stage || 1,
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
    const isDesert = (state.stage || 1) === 2;
    const isSnow = (state.stage || 1) === 3;
    const bossType = isSnow ? 'lich_knight' : isDesert ? 'amun_priestess' : 'minotaur';
    const bossName = isSnow ? 'ЛЕДЯНОЙ РЫЦАРЬ' : isDesert ? 'ЖРИЦА АМОНА' : 'ВЛАДЫКА МИНОТАВРОВ';
    const baseHp = isSnow ? 1800 : (isDesert ? 1500 : 1200);
    const bossHp = baseHp + (bossTier - 1) * 700;
    const ba = Math.random() * 6.28;
    const bd = 210;
    enemies.push({
      type: bossType,
      isBoss: true,
      name: bossName,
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
    if (isDesert) {
      spawnParts(pl.x + Math.cos(ba) * bd, pl.y + Math.sin(ba) * bd, 22, 28, 245, 192, 66, 14);
    } else {
      spawnParts(pl.x + Math.cos(ba) * bd, pl.y + Math.sin(ba) * bd, 24, 28, 210, 72, 255, 14);
    }
  }
}
