/** RAF и измерение времени отделены от симуляции и рисования. */
export function createGameLoop({
  update,
  render,
  onFps
}) {
  let frame = null,
    last = 0,
    frames = 0,
    elapsed = 0,
    running = false;

  function tick(now) {
    if (!running) return;
    const dt = Math.max(0, Math.min((now - last) / 1000, .05));
    last = now;
    frames++;
    elapsed += dt;
    if (elapsed >= .5) {
      onFps(Math.round(frames / elapsed));
      frames = 0;
      elapsed = 0;
    }
    const tm = now * .001,
      angle = Math.sin(tm * .16) * 1.1 + .45,
      wind = {
        x: Math.cos(angle),
        y: Math.sin(angle)
      };
    const inWater = update(dt, wind);
    render(wind, tm, inWater);
    frame = requestAnimationFrame(tick);
  }
  return {
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
    }
  };
}
