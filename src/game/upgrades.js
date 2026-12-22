const UNIVERSAL_UPGRADES = [
  // --- ЗАЩИТНЫЕ ---
  {
    id: 'max_hp_full_heal',
    name: 'Титаническое сердце',
    tag: 'Защита',
    desc: '+30 к макс. здоровью и мгновенное полное исцеление до максимума.',
    apply(pl) {
      pl.maxHp += 30;
      pl.hp = pl.maxHp;
    }
  },
  {
    id: 'hp_regen',
    name: 'Живая кровь',
    tag: 'Защита',
    desc: '+2.5 HP/сек к пассивной регенерации здоровья.',
    apply(pl) {
      pl.regen = (pl.regen || 0) + 2.5;
    }
  },
  {
    id: 'damage_block',
    name: 'Каменная кожа',
    tag: 'Защита',
    desc: 'Блокирует 20% любого входящего урона от врагов.',
    apply(pl) {
      const cur = pl.dmgBlock || 0;
      pl.dmgBlock = Math.min(0.75, 1 - (1 - cur) * 0.8);
    }
  },

  // --- АТАКУЮЩИЕ ---
  {
    id: 'ice_boomerang',
    name: 'Ледяной бумеранг',
    tag: 'Атака',
    desc: 'Кружится вокруг героя, наносит урон и замораживает врагов на 2.5 сек. (+1 бумеранг за ранг).',
    apply(pl) {
      pl.boomerangLvl = (pl.boomerangLvl || 0) + 1;
    }
  },
  {
    id: 'lightning_strike',
    name: 'Небесная молния',
    tag: 'Атака',
    desc: 'Бьёт молнией с неба в случайных врагов на экране (+1 цель и быстрее откат за ранг).',
    apply(pl) {
      pl.lightningLvl = (pl.lightningLvl || 0) + 1;
    }
  },
  {
    id: 'fireball_spell',
    name: 'Огненный шар',
    tag: 'Атака',
    desc: 'Выпускает взрывной фаербол в ближайшего врага (+1 шар и больше взрыв за ранг).',
    apply(pl) {
      pl.fireballLvl = (pl.fireballLvl || 0) + 1;
    }
  }
];

/** Возвращает 3 случайные неповторяющиеся универсальные карточки улучшений. */
export function rollUpgradeChoices() {
  const pool = [...UNIVERSAL_UPGRADES];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}
