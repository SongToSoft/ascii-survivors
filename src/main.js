import {
  createConfig
} from './config.js';
import {
  generateWorld
} from './world/generate-world.js';
import {
  createGameState,
  resetProgress
} from './game/state.js';
import {
  updateGame
} from './game/update.js';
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
  let gpu, input, loop, unbindCell, unbindZoom, unbindStart, unbindRestart;
  let disposed = false;
  let isStarted = false;
  let isDead = false;
  let config, surface, state;
  let lastInWater = false;

  const resize = () => {
    surface.resize(target.innerWidth, target.innerHeight);
    hud.setCell(config.CELL);
    hud.setZoom(config.ZOOM || 1);
    if (state) hud.update(state.player, surface, lastInWater);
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
    gpu?.dispose();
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
    const world = generateWorld(config),
      effects = createEffects(config);
    input = createKeyboard(target);
    const renderScene = createSceneRenderer(surface, config, state, world, effects);
    target.addEventListener('resize', resize);
    resize();

    const applyZoom = value => {
      config.ZOOM = Math.max(0.55, Math.min(1.85, Math.round(value * 20) / 20));
      resize();
    };

    unbindCell = hud.bindCell(value => {
      config.CELL = Math.max(4, Math.min(20, Math.round(value) || 10));
      resize();
    });
    unbindZoom = hud.bindZoom(applyZoom);

    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.1 : -0.1;
      applyZoom((config.ZOOM || 1) + step);
    }, { passive: false });

    unbindStart = hud.bindStart(hero => {
      isStarted = true;
      isDead = false;
      resetProgress(state, hero);
      hud.update(state.player, surface, false);
    });
    unbindRestart = hud.bindRestart(hero => {
      if (!isDead) return;
      isDead = false;
      resetProgress(state, hero);
      hud.hideDeath();
      hud.update(state.player, surface, false);
    });
    hud.update(state.player, surface, false);
    loop = createGameLoop({
      onFps: value => hud.setFps(value),
      update(dt, wind) {
        if (!isStarted || isDead) {
          emitAmbient(world, state.player, effects, surface);
          effects.updateParticles(dt, wind);
          return false;
        }
        lastInWater = updateGame(state, world, input.state, effects, dt, wind);
        emitAmbient(world, state.player, effects, surface);
        hud.update(state.player, surface, lastInWater);
        if (state.player.hp <= 0) {
          isDead = true;
          hud.showDeath(state.player);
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
