import {
  CLEN
} from '../config.js';
import {
  VS,
  FS
} from './shaders.js';
import {
  createAtlas
} from './atlas.js';
/** Единственный модуль, который владеет WebGL-контекстом и GPU-ресурсами. */
export function createWebGLRenderer(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    desynchronized: true,
    powerPreference: 'high-performance'
  });
  if (!gl) throw new Error('Требуется браузер с поддержкой WebGL 2.');

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(message || 'Ошибка компиляции шейдера.');
    }
    return shader;
  }
  const vertex = compile(gl.VERTEX_SHADER, VS),
    fragment = compile(gl.FRAGMENT_SHADER, FS);
  const pr = gl.createProgram();
  gl.attachShader(pr, vertex);
  gl.attachShader(pr, fragment);
  gl.linkProgram(pr);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(pr);
    gl.deleteProgram(pr);
    throw new Error(message || 'Ошибка сборки WebGL-программы.');
  }
  gl.useProgram(pr);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const qb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, qb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const aTex = createAtlas(gl),
    gTex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, aTex);

  // Двойная буферизация PBO для асинхронной загрузки кадров на GPU
  const pbos = [gl.createBuffer(), gl.createBuffer()];
  let pboIdx = 0;

  const uGT = gl.getUniformLocation(pr, 'gT'),
    uAT = gl.getUniformLocation(pr, 'aT'),
    uGR = gl.getUniformLocation(pr, 'gR'),
    uTR = gl.getUniformLocation(pr, 'tR'),
    uCC = gl.getUniformLocation(pr, 'cC'),
    uCP = gl.getUniformLocation(pr, 'uCellPx');

  gl.uniform1i(uGT, 0);
  gl.uniform1i(uAT, 1);
  gl.uniform1f(uCC, CLEN);

  let allocW = 0,
    allocH = 0;

  function present(surface) {
    const {
      gW,
      gH,
      cPx,
      pBuf
    } = surface, cv = canvas;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, gTex);

    if (gW !== allocW || gH !== allocH) {
      gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gW, gH, 0, gl.RGBA, gl.UNSIGNED_BYTE, pBuf);
      for (let i = 0; i < 2; i++) {
        gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, pbos[i]);
        gl.bufferData(gl.PIXEL_UNPACK_BUFFER, pBuf.byteLength, gl.STREAM_DRAW);
      }
      gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
      allocW = gW;
      allocH = gH;
    } else {
      const pbo = pbos[pboIdx];
      pboIdx = 1 - pboIdx;
      gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, pbo);
      gl.bufferSubData(gl.PIXEL_UNPACK_BUFFER, 0, pBuf);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gW, gH, gl.RGBA, gl.UNSIGNED_BYTE, 0);
      gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null);
    }

    gl.uniform2f(uGR, cv.width / cPx, cv.height / cPx);
    gl.uniform2f(uTR, gW, gH);
    gl.uniform1f(uCP, cPx);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function dispose() {
    gl.deleteBuffer(pbos[0]);
    gl.deleteBuffer(pbos[1]);
    gl.deleteTexture(aTex);
    gl.deleteTexture(gTex);
    gl.deleteBuffer(qb);
    gl.deleteVertexArray(vao);
    gl.deleteProgram(pr);
  }
  return {
    present,
    dispose
  };
}
