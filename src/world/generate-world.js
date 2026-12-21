import {
  terrain
} from './terrain.js';
export function generateWorld(CFG) {
  const props = [],
    torches = [];
  for (let i = 0; i < 260; i++) {
    const x = (Math.random() - .5) * 4400,
      y = (Math.random() - .5) * 4400,
      tv = terrain(x, y);
    if (Math.hypot(x, y) < 110 || tv < -.18) continue;
    if (tv > .08 && Math.random() > .28) {
      props.push({
        t: 'tree',
        x,
        y,
        sc: .85 + Math.random() * .4,
        sd: Math.random() * 10
      });
    } else {
      const lumps = [],
        cnt = 3 + (Math.random() * 4 | 0),
        baseAng = Math.random() * 6.28;
      const tone = 108 + (Math.random() * 38 | 0);
      for (let k = 0; k < cnt; k++) {
        const a = baseAng + k * (6.28 / cnt) + (Math.random() - .5) * .9;
        const dist = k === 0 ? 0 : (3.5 + Math.random() * 6.5);
        const rx = (k === 0 ? 7.5 : 4.2) + Math.random() * 4.8;
        const ry = (k === 0 ? 6.2 : 3.6) + Math.random() * 4.0;
        const h = (k === 0 ? 8.5 : 4.5) + Math.random() * 5.5;
        const shade = tone + ((Math.random() - .5) * 24 | 0);
        lumps.push({
          dx: Math.cos(a) * dist,
          dy: Math.sin(a) * dist,
          rx,
          ry,
          h,
          r: shade,
          g: shade + 3,
          b: shade + 8,
          moss: Math.random() > .55
        });
      }
      props.push({
        t: 'boulder',
        x,
        y,
        lumps
      });
    }
  }
  for (let i = 0; i < 40; i++) {
    const x = (Math.random() - .5) * 4400,
      y = (Math.random() - .5) * 4400;
    if (terrain(x, y) >= -.18 && !torches.some(t => Math.hypot(t.x - x, t.y - y) < CFG.TDIST)) torches.push({
      x,
      y,
      I: 1.5
    });
  }
  return {
    props,
    torches
  };
}
