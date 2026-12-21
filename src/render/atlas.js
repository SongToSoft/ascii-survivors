import {
  CHARS,
  CLEN
} from '../config.js';
export function createAtlas(gl) {
  const gw = 32,
    gh = 32,
    off = document.createElement('canvas');
  off.width = CLEN * gw;
  off.height = gh;
  const o = off.getContext('2d');
  o.imageSmoothingEnabled = false;
  o.fillStyle = '#000';
  o.fillRect(0, 0, off.width, off.height);
  o.fillStyle = '#fff';
  o.font = '900 26px "Consolas", "Courier New", monospace';
  o.textAlign = 'center';
  o.textBaseline = 'middle';
  for (let i = 0; i < CLEN; i++) o.fillText(CHARS[i], i * gw + 16, 17);
  const img = o.getImageData(0, 0, off.width, off.height),
    d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = d[i] > 68 ? 255 : 0;
    d[i] = d[i + 1] = d[i + 2] = v;
    d[i + 3] = 255;
  }
  o.putImageData(img, 0, 0);
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
