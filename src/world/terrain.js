const TWO_PI_INV = 0.15915494309189535;

export function fastSin(x) {
  x = x * TWO_PI_INV;
  x -= x | 0;
  if (x < 0) x += 1;
  return x < 0.5 ? 16 * x * (0.5 - x) : -16 * (x - 0.5) * (1 - x);
}

// Плоский direct-mapped кэш (65536 ячеек, 0 аллокаций)
const CACHE_BITS = 16;
const CACHE_SIZE = 1 << CACHE_BITS;
const CACHE_MASK = CACHE_SIZE - 1;
const cacheKeys = new Int32Array(CACHE_SIZE).fill(0x7fffffff);
const cacheVals = new Float32Array(CACHE_SIZE);

export function terrain(x, y) {
  const gx = (x * 0.25) | 0;
  const gy = (y * 0.25) | 0;
  const key = ((gx & 0xffff) << 16) | (gy & 0xffff);
  const slot = ((gx * 73856093) ^ (gy * 19349663)) & CACHE_MASK;

  if (cacheKeys[slot] === key) {
    return cacheVals[slot];
  }

  const wx = gx * 4 + 2;
  const wy = gy * 4 + 2;
  const val = (
    fastSin(wx * 0.0042) * fastSin(wy * 0.0042 + 1.5708) +
    0.5 * fastSin((wx + wy) * 0.0085 + 1.3) +
    0.25 * fastSin((wx - wy) * 0.017 + 1.5708)
  ) * 0.57142857;

  cacheKeys[slot] = key;
  cacheVals[slot] = val;
  return val;
}
