const bindings = {
  KeyW: 'u',
  ArrowUp: 'u',
  KeyS: 'd',
  ArrowDown: 'd',
  KeyA: 'l',
  ArrowLeft: 'l',
  KeyD: 'r',
  ArrowRight: 'r'
};
export function createKeyboard(target = window) {
  const state = {
    u: 0,
    d: 0,
    l: 0,
    r: 0
  };
  const pressed = new Set();

  function change(e, down) {
    const direction = bindings[e.code];
    if (!direction) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    e.preventDefault();
    if (down) pressed.add(e.code);
    else pressed.delete(e.code);
    state[direction] = [...pressed].some(code => bindings[code] === direction) ? 1 : 0;
  }

  function clear() {
    pressed.clear();
    for (const k of Object.keys(state)) state[k] = 0;
  }
  const down = e => change(e, true),
    up = e => change(e, false);
  target.addEventListener('keydown', down);
  target.addEventListener('keyup', up);
  target.addEventListener('blur', clear);
  return {
    state,
    dispose() {
      target.removeEventListener('keydown', down);
      target.removeEventListener('keyup', up);
      target.removeEventListener('blur', clear);
      clear();
    }
  };
}
