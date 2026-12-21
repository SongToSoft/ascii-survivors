import {
  createConfig,
  CLEN
} from '../src/config.js';
import {
  terrain
} from '../src/world/terrain.js';
import {
  generateWorld
} from '../src/world/generate-world.js';
import {
  createGameState,
  resetProgress
} from '../src/game/state.js';
import {
  updateGame
} from '../src/game/update.js';
import {
  updateProgression
} from '../src/game/progression.js';
import {
  createEffects
} from '../src/effects/pools.js';
import {
  createSurface
} from '../src/render/surface.js';
import {
  createRasterizer
} from '../src/render/rasterizer.js';
import {
  createSceneRenderer
} from '../src/render/scene.js';
import {
  createKeyboard
} from '../src/input/keyboard.js';
let count = 0;

function test(name, fn) {
  fn();
  count++;
  console.log('OK ' + name);
}

function assert(value, message = 'Проверка не пройдена') {
  if (!value) throw new Error(message);
}
const config = createConfig();
test('terrain: конечные значения', () => {
  for (let x = -1000; x <= 1000; x += 50) assert(Number.isFinite(terrain(x, x * .7)));
});
test('независимые состояния', () => {
  const a = createGameState(),
    b = createGameState();
  a.player.hp = 1;
  a.enemies.push({});
  assert(b.player.hp === 100 && b.enemies.length === 0);
});
test('ограниченные пулы и срок жизни', () => {
  const fx = createEffects(config);
  for (let i = 0; i < config.MRIP + 5; i++) fx.addRipple(i, i);
  assert(fx.ripples.length === config.MRIP);
  fx.updateRipples(2);
  assert(fx.ripples.every(r => !r.a));
  fx.addTrail(0, 0);
  fx.updateTrails(3);
  assert(fx.trails.every(t => !t.a));
  fx.spawnParts(0, 0, 10, config.MAXP + 10, 255, 0, 0);
  assert(fx.parts.length === config.MAXP);
  fx.updateParticles(1, {
    x: 0,
    y: 0
  });
  assert(fx.parts.every(p => !p.a));
});
test('движение и автоатака', () => {
  const state = createGameState(),
    fx = createEffects(config);
  state.enemies.push({
    type: 'zombie',
    x: 2,
    y: 2,
    phase: 0,
    ripT: 0,
    trT: 0
  });
  updateGame(state, {
    u: 0,
    d: 0,
    l: 0,
    r: 1
  }, fx, .016, {
    x: 1,
    y: 0
  });
  assert(state.player.x > 0 && state.player.y < 0);
  assert(state.player.kl === 1 && state.enemies.length === 0);
});
test('повышение уровня', () => {
  const state = createGameState();
  state.player.xp = 9;
  state.gems.push({
    x: 0,
    y: 0
  });
  updateProgression(state, .016);
  assert(state.player.lvl === 2 && state.player.xp === 0 && state.player.rng === 52);
});
test('совместимый сброс прогресса', () => {
  const state = createGameState();
  state.player.x = 42;
  state.player.rng = 64;
  state.player.hp = 0;
  state.gems.push({});
  resetProgress(state);
  assert(state.player.hp === 100 && state.player.x === 42 && state.player.rng === 64 && state.gems.length === 0);
});
test('resize и растеризация', () => {
  const canvas = {},
    surface = createSurface(canvas, config);
  surface.resize(640, 480);
  assert(surface.gW === 64 && surface.gH === 48);
  const draw = createRasterizer(surface);
  let p = draw.w2g(0, 0, 0, 0, 0);
  assert(p.sx === 32 && p.sy === 24);
  surface.zBuf.fill(-10000);
  draw.pCell(0, 0, 5, 3, 3, 100, 150, 200, 0, 0, 10);
  assert(surface.pBuf.some(v => v > 0));
  config.CELL = 4;
  surface.resize(321, 241);
  assert(surface.pBuf.length === 81 * 61 * 4);
  config.CELL = 10;
});
test('генерация мира', () => {
  const world = generateWorld(config);
  assert(world.props.every(p => p.t === 'tree' || (p.t === 'boulder' && p.lumps.length >= 3)));
  for (let i = 0; i < world.torches.length; i++)
    for (let j = i + 1; j < world.torches.length; j++) assert(Math.hypot(world.torches[i].x - world.torches[j].x, world.torches[i].y - world.torches[j].y) >= config.TDIST);
});
test('CPU-сцена: все модели и границы буфера', () => {
  const state = createGameState(),
    fx = createEffects(config),
    surface = createSurface({}, config);
  surface.resize(320, 240);
  state.enemies.push({
    type: 'zombie',
    x: 25,
    y: 0,
    phase: 1
  }, {
    type: 'bat',
    x: -25,
    y: 0,
    phase: 1
  });
  state.gems.push({
    x: 15,
    y: 15
  });
  fx.addRipple(0, 0);
  fx.addTrail(0, 0);
  fx.spawnParts(0, 0, 20, 3, 255, 100, 50);
  const world = {
    props: [{
      t: 'tree',
      x: 30,
      y: 30,
      sc: 1,
      sd: 1
    }, {
      t: 'boulder',
      x: -30,
      y: 20,
      lumps: [{
        dx: 0,
        dy: 0,
        rx: 8,
        ry: 7,
        h: 10,
        r: 120,
        g: 125,
        b: 130,
        moss: true
      }]
    }],
    torches: [{
      x: 10,
      y: 0,
      I: 1.5
    }]
  };
  const render = createSceneRenderer(surface, config, state, world, fx);
  render({
    x: 1,
    y: 0
  }, 1, false);
  assert(surface.pBuf.length === 32 * 24 * 4);
  for (let i = 3; i < surface.pBuf.length; i += 4) assert(surface.pBuf[i] < CLEN);
});
test('клавиатура: альтернативные клавиши и потеря фокуса', () => {
  const listeners = {};
  const target = {
    addEventListener(k, fn) {
      listeners[k] = fn;
    },
    removeEventListener(k) {
      delete listeners[k];
    }
  };
  const input = createKeyboard(target);
  const event = code => ({
    code,
    preventDefault() {}
  });
  listeners.keydown(event('KeyW'));
  listeners.keydown(event('ArrowUp'));
  listeners.keyup(event('KeyW'));
  assert(input.state.u === 1);
  listeners.blur();
  assert(input.state.u === 0);
  input.dispose();
  assert(Object.keys(listeners).length === 0);
});
console.log(`Passed: ${count}`);
