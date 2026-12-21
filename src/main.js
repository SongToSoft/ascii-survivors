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
  let gpu, input, loop, unbindCell, unbindRestart;
  let disposed = false;
  let isDead = false;
  const resize = () => {
    surface.resize(target.innerWidth, target.innerHeight);
    hud.setCell(config.CELL);
  };
  let config, surface;

  function dispose() {
    if (disposed) return;
    disposed = true;
    loop?.stop();
    input?.dispose();
    unbindCell?.();
    unbindRestart?.();
    gpu?.dispose();
    target.removeEventListener('resize', resize);
    target.removeEventListener('pagehide', dispose);
  }
  try {
    const canvas = doc.getElementById('c');
    if (!canvas) throw new Error('Не найден canvas #c.');
    config = createConfig();
    surface = createSurface(canvas, config);
    gpu = createWebGLRenderer(canvas);
    const state = createGameState(),
      world = generateWorld(config),
      effects = createEffects(config);
    input = createKeyboard(target);
    const renderScene = createSceneRenderer(surface, config, state, world, effects);
    target.addEventListener('resize', resize);
    resize();
    unbindCell = hud.bindCell(value => {
      config.CELL = Math.max(4, Math.min(20, Math.round(value) || 10));
      resize();
    });
    unbindRestart = hud.bindRestart(() => {
      if (!isDead) return;
      isDead = false;
      state.player.inv = 0;
      resetProgress(state);
      hud.hideDeath();
      hud.update(state.player, surface, false);
    });

    let unbindHero;
    // ... внутри try после unbindRestart:
    unbindHero = hud.bindHero(hero => {
      if (state.player.hero === hero && !isDead) return;
      isDead = false;
      resetProgress(state, hero);
      hud.setHero(hero);
      hud.hideDeath();
      hud.update(state.player, surface, false);
    });
    // и в dispose(): unbindHero?.();

    hud.update(state.player, surface, false);
    loop = createGameLoop({
      onFps: value => hud.setFps(value),
      update(dt, wind) {
        if (isDead) return false;
        const water = updateGame(state, input.state, effects, dt, wind);
        emitAmbient(world, state.player, effects, surface);
        hud.update(state.player, surface, water);
        if (state.player.hp <= 0) {
          isDead = true;
          hud.showDeath(state.player);
        }
        return water;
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
