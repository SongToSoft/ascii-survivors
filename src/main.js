import {
  createConfig,
  isDebugMode
} from './config.js';
import {
  generateWorld
} from './world/generate-world.js';
import {
  createGameState,
  resetProgress,
  advanceToNextStage
} from './game/state.js';
import {
  updateGame
} from './game/update.js';
import {
  rollUpgradeChoices
} from './game/upgrades.js';
import {
  createEffects
} from './effects/pools.js';
import {
  emitAmbient
} from './effects/ambient.js';
import {
  createKeyboard
} from './input/keyboard.js';
import {
  createHud
} from './ui/hud.js';
import {
  createSurface
} from './render/surface.js';
import {
  createWebGLRenderer
} from './render/webgl.js';
import {
  createSceneRenderer
} from './render/scene.js';
import {
  createGameLoop
} from './core/game-loop.js';

export function startGame(doc = document, target = window) {
  const hud = createHud(doc);
  let gpu, input, loop, unbindCell, unbindZoom, unbindStart, unbindRestart, unbindUpgrade, unbindPause, unbindNextStage;
  let disposed = false;
  let isStarted = false;
  let isDead = false;
  let isChoosingUpgrade = false;
  let isPaused = false;
  let isVictory = false;
  let config, surface, state, world;
  let lastInWater = false;

  const rebuildWorld = stage => {
    const nextWorld = generateWorld(config, stage);
    world.props.length = 0;
    world.props.push(...nextWorld.props);
    world.torches.length = 0;
    world.torches.push(...nextWorld.torches);
  };

  const resize = () => {
    surface.resize(target.innerWidth, target.innerHeight);
    hud.setCell(config.CELL);
    hud.setZoom(config.ZOOM || 1);
    if (state) hud.update(state.player, surface, lastInWater, state.enemies, state.stage);
  };

  const STAGE_BY_KEY = {
    Digit1: 1,
    Digit2: 2,
    Digit3: 3
  };

  const onDebugKey = e => {
    if (!isDebugMode || !isStarted || isDead || isChoosingUpgrade) return;
    const targetStage = STAGE_BY_KEY[e.code];
    if (targetStage) {
      if (state.stage === targetStage && !isVictory) return;
      e.preventDefault();
      isVictory = false;
      isPaused = false;
      hud.hidePause();
      hud.hideVictory();
      resetProgress(state, state.player.hero, targetStage);
      rebuildWorld(targetStage);
      hud.update(state.player, surface, false, state.enemies, state.stage);
    }
  };

  function dispose() {
    if (disposed) return;
    disposed = true;
    loop?.stop();
    input?.dispose();
    unbindCell?.();
    unbindZoom?.();
    unbindStart?.();
    unbindRestart?.();
    unbindUpgrade?.();
    unbindPause?.();
    unbindNextStage?.();
    gpu?.dispose();
    target.removeEventListener('keydown', onDebugKey);
    target.removeEventListener('resize', resize);
    target.removeEventListener('pagehide', dispose);
  }
  try {
    const canvas = doc.getElementById('c');
    if (!canvas) throw new Error('Не найден canvas #c.');
    config = createConfig();
    config.ZOOM = config.ZOOM || 1;
    surface = createSurface(canvas, config);
    gpu = createWebGLRenderer(canvas);
    state = createGameState();
    world = generateWorld(config, state.stage);
    const effects = createEffects(config);
    input = createKeyboard(target);
    const renderScene = createSceneRenderer(surface, config, state, world, effects);
    target.addEventListener('resize', resize);
    target.addEventListener('keydown', onDebugKey);
    resize();

    const applyZoom = value => {
      config.ZOOM = Math.max(0.55, Math.min(1.85, Math.round(value * 20) / 20));
      resize();
    };

    const openNextUpgradeIfNeeded = () => {
      if (state.pendingLevelUps > 0 && !isDead && !isVictory) {
        isChoosingUpgrade = true;
        hud.showLevelUp(state.player.lvl, rollUpgradeChoices());
      } else {
        isChoosingUpgrade = false;
        hud.hideLevelUp();
      }
    };

    unbindCell = hud.bindCell(value => {
      config.CELL = Math.max(2, Math.min(20, Math.round(value) || 4));
      resize();
    });
    unbindZoom = hud.bindZoom(applyZoom);

    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.1 : -0.1;
      applyZoom((config.ZOOM || 1) + step);
    }, { passive: false });

    unbindUpgrade = hud.bindUpgrade(upgrade => {
      if (!isChoosingUpgrade) return;
      upgrade.apply(state.player);
      state.pendingLevelUps = Math.max(0, state.pendingLevelUps - 1);
      hud.update(state.player, surface, lastInWater, state.enemies, state.stage);
      openNextUpgradeIfNeeded();
    });

    unbindPause = hud.bindPause(() => {
      if (!isStarted || isDead || isChoosingUpgrade || isVictory) return;
      isPaused = !isPaused;
      if (isPaused) {
        hud.showPause();
      } else {
        hud.hidePause();
      }
    });

    unbindNextStage = hud.bindNextStage(() => {
      if (!isVictory) return;
      isVictory = false;
      isDead = false;
      isChoosingUpgrade = false;
      isPaused = false;
      hud.hideVictory();
      advanceToNextStage(state);
      rebuildWorld(state.stage);
      hud.update(state.player, surface, false, state.enemies, state.stage);
    });

    unbindStart = hud.bindStart((hero, stage = 1) => {
      isStarted = true;
      isDead = false;
      isChoosingUpgrade = false;
      isPaused = false;
      isVictory = false;
      hud.hidePause();
      hud.hideVictory();
      resetProgress(state, hero, stage);
      rebuildWorld(stage);
      hud.update(state.player, surface, false, state.enemies, state.stage);
    });
    unbindRestart = hud.bindRestart(hero => {
      if (!isDead) return;
      isDead = false;
      isChoosingUpgrade = false;
      isPaused = false;
      isVictory = false;
      hud.hidePause();
      hud.hideVictory();
      resetProgress(state, hero, 1);
      rebuildWorld(1);
      hud.hideDeath();
      hud.update(state.player, surface, false, state.enemies, state.stage);
    });
    hud.update(state.player, surface, false, state.enemies, state.stage);
    loop = createGameLoop({
      onFps: value => hud.setFps(value),
      update(dt, wind) {
        if (!isStarted || isDead || isChoosingUpgrade || isPaused || isVictory) {
          if (!isPaused) {
            emitAmbient(world, state.player, effects, surface, state.stage);
            effects.updateParticles(dt, wind);
          }
          return lastInWater;
        }
        lastInWater = updateGame(state, world, input.state, effects, dt, wind);
        emitAmbient(world, state.player, effects, surface, state.stage);
        hud.update(state.player, surface, lastInWater, state.enemies, state.stage);
        if (state.player.hp <= 0) {
          isDead = true;
          hud.showDeath(state.player);
        } else if (state.stageCleared) {
          isVictory = true;
          hud.showVictory(state.player);
        } else if (state.pendingLevelUps > 0) {
          openNextUpgradeIfNeeded();
        }
        return lastInWater;
      },
      render(wind, time, water) {
        renderScene(wind, time, water);
        gpu.present(surface);
      }
    });
    target.addEventListener('pagehide', dispose);
    loop.start();
    return {
      state,
      world,
      effects,
      surface,
      dispose
    };
  } catch (error) {
    dispose();
    hud.showError(error);
    console.error(error);
    return null;
  }
}

startGame();