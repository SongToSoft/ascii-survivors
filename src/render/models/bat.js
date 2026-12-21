export function createDrawBat(rasterizer, pl) {
  const {
    pCell,
    pBone
  } = rasterizer;

  function drawBat(e, cx, cy) {
    const ang = Math.atan2(pl.y - e.y, pl.x - e.x),
      c = Math.cos(ang),
      s = Math.sin(ang),
      fl = Math.sin(e.phase * 2.2) * 5.5,
      bz = 24 + Math.cos(e.phase * 2.2) * 2;
    pBone(e.x - c * 2.2, e.y - s * 2.2, bz - 1, e.x + c * 2.2, e.y + s * 2.2, bz + 1, 1.6, 2, 128, 74, 162, cx, cy, 12, true);
    pBone(e.x, e.y, bz, e.x - s * 12.5, e.y + c * 12.5, bz + fl, 1.3, .5, 108, 58, 138, cx, cy, 9);
    pBone(e.x, e.y, bz, e.x + s * 12.5, e.y - c * 12.5, bz + fl, 1.3, .5, 108, 58, 138, cx, cy, 9);
  }
  return drawBat;
}
