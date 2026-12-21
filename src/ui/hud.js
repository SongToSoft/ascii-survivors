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

  // Кнопки переключения персонажа в HUD
  const heroRow = doc.createElement('div');
  heroRow.className = 'hero-switch';
  heroRow.innerHTML = `
    <button type="button" class="hero-btn active" data-hero="knight">Рыцарь</button>
    <button type="button" class="hero-btn" data-hero="ninja">Ниндзя</button>
    <button type="button" class="hero-btn" data-hero="mage">Маг</button>
  `;
  hudRoot.appendChild(heroRow);
  const heroBtns = Array.from(heroRow.querySelectorAll('.hero-btn'));

  // HP-бар над головой персонажа
  const hpBar = doc.createElement('div');
  hpBar.id = 'player-hp-bar';
  const hpFill = doc.createElement('div');
  hpFill.id = 'player-hp-fill';
  hpBar.appendChild(hpFill);
  doc.body.appendChild(hpBar);

  // Модальное окно смерти
  const deathModal = doc.createElement('div');
  deathModal.id = 'death-modal';
  deathModal.innerHTML = `
    <div class="modal-box">
      <div class="modal-title">ВЫ ПОГИБЛИ</div>
      <div class="modal-stats" id="death-stats"></div>
      <button type="button" class="modal-btn" id="restart-btn">Начать заново</button>
    </div>
  `;
  doc.body.appendChild(deathModal);
  const deathStats = byId('death-stats');
  const restartBtn = byId('restart-btn');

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
        const headZ = (inWater ? 39.2 : 42.0) * zoom;
        hpBar.style.left = `${Math.round(surface.canvas.width * 0.5)}px`;
        hpBar.style.top = `${Math.round(surface.canvas.height * 0.5 - headZ)}px`;
        hpBar.style.width = `${Math.round(Math.max(44, 18 * zoom))}px`;
      }
    },
    setHero(hero) {
      for (const btn of heroBtns) {
        btn.classList.toggle('active', btn.dataset.hero === hero);
      }
    },
    bindHero(onSelect) {
      const handlers = heroBtns.map(btn => {
        const fn = () => onSelect(btn.dataset.hero);
        btn.addEventListener('click', fn);
        return [btn, fn];
      });
      return () => {
        for (const [btn, fn] of handlers) btn.removeEventListener('click', fn);
      };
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
    showDeath(player) {
      hpBar.style.display = 'none';
      deathStats.innerHTML = `Достигнутый уровень: <span class="a">${player.lvl}</span><br>Побеждено врагов: <span class="h">${player.kl}</span>`;
      deathModal.classList.add('open');
      restartBtn.focus();
    },
    hideDeath() {
      hpBar.style.display = 'block';
      deathModal.classList.remove('open');
    },
    bindRestart(onRestart) {
      const onClick = () => onRestart();
      const onKey = e => {
        if (deathModal.classList.contains('open') && (e.code === 'Enter' || e.code === 'Space')) {
          e.preventDefault();
          onRestart();
        }
      };
      restartBtn.addEventListener('click', onClick);
      doc.addEventListener('keydown', onKey);
      return () => {
        restartBtn.removeEventListener('click', onClick);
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
