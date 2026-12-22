const HERO_CARDS_HTML = `
  <div class="hero-cards">
    <button type="button" class="hero-card selected" data-hero="knight">
      <div class="hero-card-name">Рыцарь</div>
      <div class="hero-card-desc">Двуручный меч с широкой дугой. С уровнем бьёт быстрее и шире.</div>
    </button>
    <button type="button" class="hero-card" data-hero="ninja">
      <div class="hero-card-name">Эльф-ниндзя</div>
      <div class="hero-card-desc">Высокая скорость и розовые сюрикены. С уровнем кидает больше клинков.</div>
    </button>
    <button type="button" class="hero-card" data-hero="mage">
      <div class="hero-card-name">Маг</div>
      <div class="hero-card-desc">Призывает пылающие стены огня. С уровнем стены растут в размерах.</div>
    </button>
    <button type="button" class="hero-card" data-hero="barbarian">
      <div class="hero-card-name">Демон-Варвар</div>
      <div class="hero-card-desc">Повышенное здоровье и круговой вихрь секирой. С уровнем вихрь быстрее и шире.</div>
    </button>
  </div>
`;

export function createHud(doc = document) {
  const byId = id => {
    const el = doc.getElementById(id);
    if (!el) throw new Error(`Не найден элемент #${id}`);
    return el;
  };
  const hudRoot = byId('hud'),
    fps = byId('fps'),
    hp = byId('hp'),
    lvl = byId('lvl'),
    xp = byId('xp'),
    kills = byId('kl'),
    cell = byId('cl'),
    slider = byId('grid-slider');

  // Добавляем строку с бегунком зума в HUD
  const zoomRow = doc.createElement('div');
  zoomRow.className = 'ctrl';
  zoomRow.innerHTML = `
    <span>Зум:</span>
    <input type="range" id="zoom-slider" min="0.55" max="1.85" step="0.05" value="1">
    <span class="a" id="zm">1.00x</span>
  `;
  hudRoot.appendChild(zoomRow);
  const zoomVal = byId('zm');
  const zoomSlider = byId('zoom-slider');

  let selectedHero = 'knight';

  // HP-бар над головой персонажа
  const hpBar = doc.createElement('div');
  hpBar.id = 'player-hp-bar';
  hpBar.style.display = 'none';
  const hpFill = doc.createElement('div');
  hpFill.id = 'player-hp-fill';
  hpBar.appendChild(hpFill);
  doc.body.appendChild(hpBar);

  // Стартовое окно выбора персонажа
  const startModal = doc.createElement('div');
  startModal.id = 'start-modal';
  startModal.className = 'modal-overlay open';
  startModal.innerHTML = `
    <div class="modal-box">
      <div class="modal-title">ВЫБЕРИТЕ ГЕРОЯ</div>
      ${HERO_CARDS_HTML}
      <button type="button" class="modal-btn" id="start-btn">Начать игру</button>
    </div>
  `;
  doc.body.appendChild(startModal);
  const startBtn = byId('start-btn');

  // Модальное окно смерти с повторным выбором персонажа
  const deathModal = doc.createElement('div');
  deathModal.id = 'death-modal';
  deathModal.className = 'modal-overlay';
  deathModal.innerHTML = `
    <div class="modal-box">
      <div class="modal-title">ВЫ ПОГИБЛИ</div>
      <div class="modal-stats" id="death-stats"></div>
      ${HERO_CARDS_HTML}
      <button type="button" class="modal-btn" id="restart-btn">Начать заново</button>
    </div>
  `;
  doc.body.appendChild(deathModal);
  const deathStats = byId('death-stats');
  const restartBtn = byId('restart-btn');

  const allCards = Array.from(doc.querySelectorAll('.hero-card'));
  const syncCards = hero => {
    selectedHero = hero;
    for (const card of allCards) {
      card.classList.toggle('selected', card.dataset.hero === hero);
    }
  };
  for (const card of allCards) {
    card.addEventListener('click', () => syncCards(card.dataset.hero));
  }

  const set = (el, value) => {
    value = String(value);
    if (el.textContent !== value) el.textContent = value;
  };

  return {
    setFps(value) {
      set(fps, value);
    },
    update(player, surface, inWater = false) {
      set(hp, player.hp);
      set(lvl, player.lvl);
      set(xp, `${player.xp}/${player.nxp}`);
      set(kills, player.kl);

      const maxHp = player.maxHp || 100;
      const ratio = Math.max(0, Math.min(1, player.hp / maxHp));
      hpFill.style.width = `${(ratio * 100).toFixed(1)}%`;
      hpFill.style.backgroundColor = ratio > 0.5 ? '#3fb950' : (ratio > 0.25 ? '#d29922' : '#f85149');

      if (surface) {
        const zoom = surface.zoom || 1;
        const baseHead = player.hero === 'barbarian' ? 47.0 : 42.0;
        const headZ = (inWater ? baseHead - 3.0 : baseHead) * zoom;
        hpBar.style.left = `${Math.round(surface.canvas.width * 0.5)}px`;
        hpBar.style.top = `${Math.round(surface.canvas.height * 0.5 - headZ)}px`;
        hpBar.style.width = `${Math.round(Math.max(44, 18 * zoom))}px`;
      }
    },
    setCell(value) {
      set(cell, `${value}px`);
      slider.value = String(value);
    },
    bindCell(onChange) {
      const handler = () => onChange(Number(slider.value));
      slider.addEventListener('input', handler);
      return () => slider.removeEventListener('input', handler);
    },
    setZoom(value) {
      const v = Number(value) || 1;
      set(zoomVal, `${v.toFixed(2)}x`);
      zoomSlider.value = String(v);
    },
    bindZoom(onChange) {
      const handler = () => onChange(Number(zoomSlider.value));
      zoomSlider.addEventListener('input', handler);
      return () => zoomSlider.removeEventListener('input', handler);
    },
    bindStart(onStart) {
      const trigger = () => {
        startModal.classList.remove('open');
        hpBar.style.display = 'block';
        onStart(selectedHero);
      };
      const onKey = e => {
        if (startModal.classList.contains('open') && (e.code === 'Enter' || e.code === 'Space')) {
          e.preventDefault();
          trigger();
        }
      };
      startBtn.addEventListener('click', trigger);
      doc.addEventListener('keydown', onKey);
      return () => {
        startBtn.removeEventListener('click', trigger);
        doc.removeEventListener('keydown', onKey);
      };
    },
    showDeath(player) {
      hpBar.style.display = 'none';
      syncCards(player.hero);
      deathStats.innerHTML = `Достигнутый уровень: <span class="a">${player.lvl}</span><br>Побеждено врагов: <span class="h">${player.kl}</span>`;
      deathModal.classList.add('open');
      restartBtn.focus();
    },
    hideDeath() {
      hpBar.style.display = 'block';
      deathModal.classList.remove('open');
    },
    bindRestart(onRestart) {
      const trigger = () => onRestart(selectedHero);
      const onKey = e => {
        if (deathModal.classList.contains('open') && (e.code === 'Enter' || e.code === 'Space')) {
          e.preventDefault();
          trigger();
        }
      };
      restartBtn.addEventListener('click', trigger);
      doc.addEventListener('keydown', onKey);
      return () => {
        restartBtn.removeEventListener('click', trigger);
        doc.removeEventListener('keydown', onKey);
      };
    },
    showError(error) {
      let el = doc.getElementById('error');
      if (!el) {
        el = doc.createElement('div');
        el.id = 'error';
        doc.body.appendChild(el);
      }
      el.textContent = `Не удалось запустить игру: ${error.message}`;
    }
  };
}
