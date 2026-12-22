export const VS = `#version 300 es
layout(location=0) in vec2 p;
out vec2 uv;
void main(){
  uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

export const FS = `#version 300 es
precision mediump float;
in vec2 uv;
out vec4 fc;

uniform sampler2D gT, aT;
uniform vec2 gR, tR;
uniform float cC, uCellPx;

void main() {
  vec2 gridPos = uv * gR;
  vec2 cc = floor(gridPos);
  vec2 cu = fract(gridPos);
  vec2 texel = 1.0 / tR;
  vec2 centerUv = (cc + 0.5) * texel;

  vec4 d = texture(gT, centerUv);
  vec3 baseCol = d.rgb;

  // Всего 2 быстрые соседние выборки (вправо и вниз) для 2.5D-рельефа и контурного света
  vec3 cR = texture(gT, centerUv + vec2(texel.x, 0.0)).rgb;
  vec3 cD = texture(gT, centerUv + vec2(0.0, texel.y)).rgb;

  float lumC = dot(baseCol, vec3(0.3, 0.59, 0.11));
  float lumR = dot(cR, vec3(0.3, 0.59, 0.11));
  float lumD = dot(cD, vec3(0.3, 0.59, 0.11));

  // Наклон поверхности (свет падает сверху-слева)
  float slope = (lumC - lumR) * 0.65 + (lumC - lumD) * 0.65;
  float shade = clamp(0.88 + slope * 0.55, 0.64, 1.16);

  // Мягкий контровой ободок (Rim Light) только на резких границах силуэтов
  float edge = abs(lumC - lumR) + abs(lumC - lumD);
  float rim = clamp((edge - 0.18) * 1.4, 0.0, 0.32);

  // Небольшой тёплый отблеск от соседних огненных ячеек (без пересвета)
  vec3 avgN = (cR + cD) * 0.5;
  float fireMask = max(0.0, avgN.r - max(avgN.g, avgN.b) * 1.05);
  vec3 warmGlow = avgN * fireMask * 0.28;

  // Выборка символа из атласа
  float ci = floor(clamp(d.a * 255.0 + 0.5, 0.0, cC - 1.0));
  float pad = mix(0.0, 0.08, clamp((uCellPx - 5.0) / 6.0, 0.0, 1.0));
  float span = 1.0 - pad * 2.0;
  vec2 padUv = clamp((cu - pad) / span, 0.0, 1.0);
  float inPad = step(pad, cu.x) * step(cu.x, 1.0 - pad) * step(pad, cu.y) * step(cu.y, 1.0 - pad);

  float rawGlp = texture(aT, vec2((ci + padUv.x) / cC, 1.0 - padUv.y)).r * inPad;
  float glp = smoothstep(0.15, 0.85, rawGlp);

  // Лёгкий градиент объёма сверху вниз внутри символа и тёпло-холодный оттенок света
  float bevel = mix(1.06, 0.90, cu.y);
  vec3 tint = mix(vec3(0.86, 0.91, 1.04), vec3(1.06, 1.02, 0.95), clamp(0.5 + slope, 0.0, 1.0));

  float bgBoost = mix(0.44, 0.15, clamp((uCellPx - 4.0) / 6.0, 0.0, 1.0));
  vec3 bg = baseCol * bgBoost * shade + warmGlow * 0.35;

  // Умеренная яркость символа без засвета светлых героев
  vec3 fg = baseCol * 1.28 * shade * bevel * tint
          + baseCol * rim * vec3(0.92, 1.0, 1.15)
          + warmGlow * 0.55;
  fg = min(vec3(0.96), fg);

  vec3 finalCol = mix(bg, fg, glp);

  // Лёгкая атмосферная виньетка по краям экрана
  vec2 vUv = uv - 0.5;
  finalCol *= 1.0 - dot(vUv, vUv) * 0.26;

  fc = vec4(finalCol, 1.0);
}`;
