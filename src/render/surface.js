/** Экранная ASCII-сетка и CPU-буферы. Не зависит от WebGL и HUD. */
export function createSurface(canvas, config) {
  const surface = {
    canvas,
    gW: 0,
    gH: 0,
    cPx: config.CELL,
    zoom: 1,
    zBuf: null,
    pBuf: null,
    pBuf32: null
  };
  surface.resize = (width, height) => {
    canvas.width = Math.max(1, Math.floor(width));
    canvas.height = Math.max(1, Math.floor(height));
    const zoomMul = config.ZOOM || 1;
    surface.zoom = Math.max(.35, (canvas.height / config.VH) * zoomMul);
    surface.cPx = config.CELL;
    surface.gW = Math.ceil(canvas.width / surface.cPx);
    surface.gH = Math.ceil(canvas.height / surface.cPx);
    surface.zBuf = new Float32Array(surface.gW * surface.gH);
    surface.pBuf = new Uint8Array(surface.gW * surface.gH * 4);
    surface.pBuf32 = new Uint32Array(surface.pBuf.buffer);
  };
  return surface;
}
