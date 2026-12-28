import { isDebugMode } from '../config.js';

const HERO_CARDS_HTML = `
  <div class="hero-cards">
    <button type="button" class="hero-card selected" data-hero="knight">
      <div class="hero-card-name">Жабий рыцарь</div>
      <div class="hero-card-desc">Больше здоровья (140 HP) и 25% шанс полностью заблокировать урон. Бьёт широкой дугой меча.</div>
    </button>
    <button type="button" class="hero-card" data-hero="ninja">
      <div class="hero-card-name">Эльф-ниндзя</div>
      <div class="hero-card-desc">Вампир: восстанавливает +1 HP за каждого убитого врага. Высокая скорость и сюрикены.</div>
    </button>
    <button type="button" class="hero-card" data-hero="mage">
      <div class="hero-card-name">Пиромант</div>
      <div class="hero-card-desc">Призывает стены огня с 1% шансом создать пылающее огненное кольцо вокруг себя.</div>
    </button>
    <button type="button" class="hero-card" data-hero="barbarian">
      <div class="hero-card-name">Демон-Варвар</div>
      <div class="hero-card-desc">Раз в минуту на 10 сек. вспыхивает красным пламенем и становится неуязвимой.</div>
    </button>
  </div>
`;

export function createHud(doc = document) {
	const byId = (id) => {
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

	const urlStage = isDebugMode
		? Number(new URLSearchParams(doc.defaultView?.location?.search || '').get('stage'))
		: 1;
	let startStage = isDebugMode && (urlStage === 2 || urlStage === 3) ? urlStage : 1;

	// Информационная панель дебаг-режима в правом верхнем углу экрана
	let debugBadge = null;
	if (isDebugMode) {
		debugBadge = doc.createElement('div');
		debugBadge.id = 'debug-hud';
		debugBadge.style.cssText =
			'position:fixed;top:12px;right:14px;z-index:9999;padding:6px 10px;background:rgba(13,17,23,0.92);border:1px solid #d29922;color:#e6edf3;font:12px/1.4 monospace;pointer-events:none;text-align:right;';
		debugBadge.innerHTML = `DEBUG: Уровень <span class="a" id="dbg-stage">${startStage}</span><br><span style="color:#8b949e">Клавиши [1] / [2] / [3] — смена уровня</span>`;
		doc.body.appendChild(debugBadge);
	}
	const updateDebugStage = (st) => {
		if (!debugBadge) return;
		const el = byId('dbg-stage');
		if (el) el.textContent = String(st);
	};

	let selectedHero = 'knight';
	let currentUpgrades = [];
	let onPickUpgrade = null;
	let lastBossName = 'Владыка Минотавров';

	// HP-бар над головой персонажа
	const hpBar = doc.createElement('div');
	hpBar.id = 'player-hp-bar';
	hpBar.style.display = 'none';
	const hpFill = doc.createElement('div');
	hpFill.id = 'player-hp-fill';
	hpBar.appendChild(hpFill);
	doc.body.appendChild(hpBar);

	// Полоса здоровья босса вверху экрана
	const bossHud = doc.createElement('div');
	bossHud.id = 'boss-hud';
	bossHud.innerHTML = `
    <div id="boss-name">ВЛАДЫКА МИНОТАВРОВ</div>
    <div id="boss-bar-bg"><div id="boss-bar-fill"></div></div>
  `;
	doc.body.appendChild(bossHud);
	const bossNameEl = byId('boss-name');
	const bossFillEl = byId('boss-bar-fill');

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

	// Окно выбора карточки улучшения при повышении уровня
	const levelUpModal = doc.createElement('div');
	levelUpModal.id = 'levelup-modal';
	levelUpModal.className = 'modal-overlay';
	levelUpModal.innerHTML = `
    <div class="modal-box">
      <div class="modal-title" id="levelup-title">НОВЫЙ УРОВЕНЬ!</div>
      <div class="modal-stats">Выберите одно улучшение (или нажмите 1, 2, 3):</div>
      <div class="upgrade-cards" id="upgrade-cards"></div>
    </div>
  `;
	doc.body.appendChild(levelUpModal);
	const levelUpTitle = byId('levelup-title');
	const upgradeCardsBox = byId('upgrade-cards');

	// Модальное окно паузы
	const pauseModal = doc.createElement('div');
	pauseModal.id = 'pause-modal';
	pauseModal.className = 'modal-overlay';
	pauseModal.innerHTML = `
    <div class="modal-box">
      <div class="modal-title">ПАУЗА</div>
      <div class="modal-stats">Нажмите <b>Пробел</b> или кнопку ниже, чтобы продолжить.</div>
      <button type="button" class="modal-btn" id="resume-btn">Продолжить</button>
    </div>
  `;
	doc.body.appendChild(pauseModal);
	const resumeBtn = byId('resume-btn');

	// Поздравительное окно после победы над боссом уровня
	const victoryModal = doc.createElement('div');
	victoryModal.id = 'victory-modal';
	victoryModal.className = 'modal-overlay';
	victoryModal.innerHTML = `
    <div class="modal-box">
      <div class="modal-title">БОСС ПОВЕРЖЕН!</div>
      <div class="modal-stats" id="victory-stats"></div>
      <button type="button" class="modal-btn" id="next-stage-btn">Перейти на следующий уровень</button>
    </div>
  `;
	doc.body.appendChild(victoryModal);
	const victoryStats = byId('victory-stats');
	const nextStageBtn = byId('next-stage-btn');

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
	const syncCards = (hero) => {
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
		update(player, surface, inWater = false, enemies = [], stage = 1) {
			set(hp, Math.ceil(player.hp));
			set(lvl, player.lvl);
			set(xp, `${player.xp}/${player.nxp}`);
			set(kills, player.kl);

			if (isDebugMode && !startModal.classList.contains('open')) {
				updateDebugStage(stage);
			}

			const maxHp = player.maxHp || 100;
			const ratio = Math.max(0, Math.min(1, player.hp / maxHp));
			hpFill.style.width = `${(ratio * 100).toFixed(1)}%`;
			hpFill.style.backgroundColor = ratio > 0.5 ? '#3fb950' : ratio > 0.25 ? '#d29922' : '#f85149';

			if (surface) {
				const zoom = surface.zoom || 1;
				const baseHead = player.hero === 'barbarian' ? 47.0 : 42.0;
				const headZ = (inWater ? baseHead - 3.0 : baseHead) * zoom;
				hpBar.style.left = `${Math.round(surface.canvas.width * 0.5)}px`;
				hpBar.style.top = `${Math.round(surface.canvas.height * 0.5 - headZ)}px`;
				hpBar.style.width = `${Math.round(Math.max(44, 18 * zoom))}px`;
			}

			const boss = enemies.find((e) => e.isBoss);
			if (boss && boss.hp > 0) {
				lastBossName = boss.name || lastBossName;
				bossHud.style.display = 'block';
				bossNameEl.textContent = `${boss.name} (${Math.ceil(boss.hp)} / ${boss.maxHp})`;
				bossFillEl.style.width = `${Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100)).toFixed(1)}%`;
			} else {
				bossHud.style.display = 'none';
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
		showLevelUp(lvlNum, choices) {
			currentUpgrades = choices;
			levelUpTitle.textContent = `УРОВЕНЬ ${lvlNum}!`;
			upgradeCardsBox.innerHTML = choices
				.map(
					(u, idx) => `
          <button type="button" class="upgrade-card" data-idx="${idx}">
            <div class="upgrade-card-top">
              <span class="upgrade-card-tag">${u.tag}</span>
              <span class="upgrade-card-key">[${idx + 1}]</span>
            </div>
            <div class="upgrade-card-name">${u.name}</div>
            <div class="upgrade-card-desc">${u.desc}</div>
          </button>
        `
				)
				.join('');

			upgradeCardsBox.querySelectorAll('.upgrade-card').forEach((btn) => {
				btn.addEventListener('click', () => {
					const item = currentUpgrades[Number(btn.dataset.idx)];
					if (item && onPickUpgrade) onPickUpgrade(item);
				});
			});

			levelUpModal.classList.add('open');
		},
		hideLevelUp() {
			currentUpgrades = [];
			levelUpModal.classList.remove('open');
		},
		bindUpgrade(handler) {
			onPickUpgrade = handler;
			const onKey = (e) => {
				if (!levelUpModal.classList.contains('open')) return;
				const idx = e.code === 'Digit1' ? 0 : e.code === 'Digit2' ? 1 : e.code === 'Digit3' ? 2 : -1;
				if (idx >= 0 && currentUpgrades[idx] && onPickUpgrade) {
					e.preventDefault();
					onPickUpgrade(currentUpgrades[idx]);
				}
			};
			doc.addEventListener('keydown', onKey);
			return () => {
				onPickUpgrade = null;
				doc.removeEventListener('keydown', onKey);
			};
		},
		showPause() {
			pauseModal.classList.add('open');
			resumeBtn.focus();
		},
		hidePause() {
			pauseModal.classList.remove('open');
		},
		bindPause(onToggle) {
			const trigger = () => onToggle();
			const onKey = (e) => {
				if (e.code !== 'Space' || e.repeat) return;
				if (
					startModal.classList.contains('open') ||
					levelUpModal.classList.contains('open') ||
					victoryModal.classList.contains('open') ||
					deathModal.classList.contains('open')
				) {
					return;
				}
				e.preventDefault();
				onToggle();
			};
			resumeBtn.addEventListener('click', trigger);
			doc.addEventListener('keydown', onKey);
			return () => {
				resumeBtn.removeEventListener('click', trigger);
				doc.removeEventListener('keydown', onKey);
			};
		},
		showVictory(player, bossName = lastBossName) {
			hpBar.style.display = 'none';
			bossHud.style.display = 'none';
			pauseModal.classList.remove('open');
			levelUpModal.classList.remove('open');
			victoryStats.innerHTML = `${bossName} повержен!<br>Уровень героя: <span class="a">${player.lvl}</span> &nbsp;|&nbsp; Убито врагов: <span class="h">${player.kl}</span>`;
			victoryModal.classList.add('open');
			nextStageBtn.focus();
		},
		hideVictory() {
			hpBar.style.display = 'block';
			victoryModal.classList.remove('open');
		},
		bindNextStage(onNextStage) {
			const trigger = () => onNextStage();
			const onKey = (e) => {
				if (victoryModal.classList.contains('open') && (e.code === 'Enter' || e.code === 'Space')) {
					e.preventDefault();
					trigger();
				}
			};
			nextStageBtn.addEventListener('click', trigger);
			doc.addEventListener('keydown', onKey);
			return () => {
				nextStageBtn.removeEventListener('click', trigger);
				doc.removeEventListener('keydown', onKey);
			};
		},
		bindStart(onStart) {
      const trigger = () => {
        startModal.classList.remove('open');
        hpBar.style.display = 'block';
        onStart(selectedHero, startStage);
      };
      const onKey = e => {
        if (!startModal.classList.contains('open')) return;
        if (isDebugMode) {
          if (e.code === 'Digit1') {
            startStage = 1;
            updateDebugStage(1);
          }
          if (e.code === 'Digit2') {
            startStage = 2;
            updateDebugStage(2);
          }
          if (e.code === 'Digit3') {
            startStage = 3;
            updateDebugStage(3);
          }
        }
        if (e.code === 'Enter' || e.code === 'Space') {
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
			bossHud.style.display = 'none';
			pauseModal.classList.remove('open');
			levelUpModal.classList.remove('open');
			victoryModal.classList.remove('open');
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
			const onKey = (e) => {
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
			el.textContent = `Не удалось запустить игру: ${error.message}s`;
		},
	};
}
