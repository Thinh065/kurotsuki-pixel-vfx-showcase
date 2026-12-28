/* Ten different sprites in their shipped colours; independent of the try-out. */
(() => {
  const wall = document.getElementById('wall'), effects = window.KTWALL;
  if (!wall || !effects?.length) return;
  const wg = wall.getContext('2d'), CELL = 64, ROW = 80, DROP = 64;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const load = async src => { const im = new Image(); im.src = src; await im.decode(); return im; };
  let cols = 5, lift = 0, base = null, front = -1, ease = 0, visible = false, last = 0;
  function size() {
    const box = wall.parentElement, width = box.clientWidth;
    const mobile = width < 700;
    cols = mobile ? 2 : 5;
    // Keep the sprites at most 160 CSS px (96 on phones), even on wide screens.
    // Extra horizontal space belongs to the scenery, not to enlarged sprites.
    wall.width = Math.max(cols * 96, Math.ceil(width / (mobile ? 1.5 : 2.5)));
    wall.height = Math.ceil(effects.length / cols) * ROW + 16;
    const scale = width / wall.width;
    wall.closest('.wall').style.setProperty('--wall-px', scale + 'px');
    box.style.marginTop = '0px';
    lift = Math.ceil(box.offsetTop / scale);
    box.style.marginTop = lift * scale - box.offsetTop + 'px';
    base = null;
  }
  const tuft = x => (x * 7 + (x * x >> 3) * 5) % 13 % 7;
  Promise.all([
    load('assets/scenes/stone.png'), load('assets/scenes/grass.png'),
    load('assets/scenes/drape.png'), ...effects.map(f => load(f.sheet))
  ]).then(([stone, grass, drape, ...sprites]) => {
    function ground() {
      const W = wall.width, H = wall.height;
      const lay = im => {
        const c = mk(W, H), g = c.getContext('2d', { willReadFrequently: im !== stone });
        for (let y = -(lift % 192); y < H; y += 192)
          for (let x = 0; x < W; x += 320) g.drawImage(im, x, y);
        return im === stone ? c : new Uint32Array(g.getImageData(0, 0, W, H).data.buffer);
      };
      const c = mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H);
      base = { c, g, im, W, H, out: new Uint32Array(im.data.buffer), s: lay(stone), l: lay(grass), d: lay(drape) };
      front = -1;
    }
    function mow() {
      const { W, H, out, l, d } = base, far = front - DROP;
      for (let y = 0, n = 0; y < H; y++) for (let x = 0; x < W; x++, n++) {
        const v = d[n], a = far + (v & 255) - y, top = y - tuft(x);
        if (a > 0 && top >= 0)
          out[n] = !top ? 0xff6cdc9a : a <= 1 ? 0xff24331a : y < far + (v >> 16 & 255) ? top < 2 ? 0xff4cb55f : l[n] : y < far + (v >> 8 & 255) ? (x & 1 ? 0xff409543 : 0xff3c8637) : x & 1 ? 0xff386a27 : 0xff345a1f;
        else out[n] = a > -7 && a <= 0 && front > DROP / 2 && (a + 7) / 7 > BAY[(y & 3) * 4 + (x & 3)] ? 0xa0100a07 : 0;
      }
      base.g.putImageData(base.im, 0, 0);
    }
    function draw(now) {
      requestAnimationFrame(draw);
      if (!visible) { last = now; return; }
      const r = wall.getBoundingClientRect();
      const goal = calm.matches ? .5 : Math.min(1, Math.max(0, (innerHeight * .62 - r.top) / (r.height * .85)));
      const dt = Math.min(100, now - last); last = now;
      ease += (goal - ease) * (1 - Math.exp(-dt / 175));
      if (!base) ground();
      const to = Math.round(ease * (base.H + DROP) / 2) * 2;
      if (to !== front) { front = to; mow(); }
      wg.imageSmoothingEnabled = false;
      wg.drawImage(base.s, 0, 0); wg.drawImage(base.c, 0, 0);
      effects.forEach((f, i) => {
        // Play the full birth/impact/dissolve sequence, with a short rest.
        const duration = f.frames / f.fps, phase = (now / 1000 + i * .173) % (duration + .35);
        const frame = calm.matches ? f.show : Math.min(f.frames - 1, Math.floor(phase * f.fps));
        const x = Math.round((i % cols + .5) * wall.width / cols - CELL / 2);
        const y = 8 + Math.floor(i / cols) * ROW;
        wg.drawImage(sprites[i], frame * CELL, 0, CELL, CELL, x, y, CELL, CELL);
      });
    }
    size();
    new ResizeObserver(size).observe(wall.parentElement);
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }, { rootMargin: '80px' }).observe(wall);
    wall.setAttribute('aria-label', 'Ten different effects in their original colours: ' + effects.map(f => f.name).join(', ') + '. Stone turns to grass as you scroll.');
    requestAnimationFrame(draw);
  }).catch(error => console.error('Effect showcase could not load:', error));
})();
