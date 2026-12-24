/* Moving layer over the pixel backdrop of a pack page: weather, sparks and effects from the free starter pack.
   Nothing here is needed to read the page. Skipped for prefers-reduced-motion. */
(() => {
  const cv = document.getElementById('air'), KT = window.KT; if (!cv || !KT || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const W = cv.width = 640, H = cv.height = 300, G = 226, SEA = 236, g = cv.getContext('2d'), R = Math.random, P = Object.fromEntries(KT.pal.map((p, i) => [p.id, i]));
  /* cast: [effect, palette, x, ground y, first second, seconds between]; loops stay on */
  const S = {
    sampler: { air: 'firefly', cols: ['#e8ff8c', '#b5e05a'], n: 34, cast: [[6, 'solar_ember', 474, 234, 1, 3.4], [12, 'solar_ember', 178, 226, 2.4, 4.6], [32, 'holy_gold', 336, 214, 3.2, 5.2]] },
    starter: { air: 'firefly', cols: ['#ffd98a', '#8fd0ff'], n: 22, cast: [[57, 'solar_ember', 226, 232], [57, 'solar_ember', 430, 232], [94, 'ocean_tide', 296, 208], [6, 'frost_katana', 330, 232, 1.2, 3.6], [82, 'shadow_ink', 380, 232, 2.6, 5]] },
    mega: { air: 'ember', cols: ['#ff8a4c', '#ffcf7a'], n: 40, cast: [[43, 'eclipse_crimson', 322, 226, 1, 5], [23, 'holy_gold', 214, 228, 2.6, 5], [12, 'solar_ember', 520, 226, 3.8, 5], [94, 'eclipse_crimson', 364, 206]] },
    ice: { air: 'snow', cols: ['#ffffff', '#d4f0ff', '#a8d8f4'], n: 46, cast: [[66, 'ocean_tide', 156, 240, 1, 3.6], [66, 'frost_katana', 344, 244, 2.4, 5.2]] },
    slash: { air: 'petal', cols: ['#ff7a4a', '#ffb35c', '#e0383f'], n: 48, cast: [[6, 'solar_ember', 236, 234, .8, 2.7], [6, 'eclipse_crimson', 408, 234, 1.7, 2.7], [32, 'holy_gold', 408, 232, 2.1, 5.4]] },
    explosion: { air: 'ember', cols: ['#ff9a2c', '#ffd45c', '#ff5a2c'], n: 80, cast: [[12, 'solar_ember', 292, 228, .8, 2.4], [12, 'eclipse_crimson', 374, 226, 1.7, 3.1], [12, 'holy_gold', 336, 206, 2.6, 4.3], [82, 'shadow_ink', 330, 232, 1.1, 2.4]] },
    lightning: { air: 'rain', cols: ['#b8f0e8'], n: 120, cast: [[23, 'holy_gold', 328, 118, 1, 2.6], [23, 'celestial_jade', 398, 226, 2.2, 3.7], [23, 'frost_katana', 258, 226, 3.1, 4.5]] },
    fire: { air: 'ember', cols: ['#ff9a2c', '#ffe07a', '#ff5a1c'], n: 90, cast: [[57, 'solar_ember', 276, 231], [57, 'solar_ember', 368, 231], [57, 'eclipse_crimson', 196, 232], [57, 'eclipse_crimson', 456, 232], [12, 'solar_ember', 322, 262, 1.6, 4]] },
    portal: { air: 'rise', cols: ['#7df9ff', '#d8b8ff', '#ffffff'], n: 46, cast: [[43, 'frost_katana', 322, 226, 1, 3.2], [94, 'astral_void', 372, 208], [43, 'cyber_magenta', 226, 228, 2.8, 5]] },
    buff: { air: 'firefly', cols: ['#ffe9a0', '#9af0c0'], n: 44, cast: [[76, 'holy_gold', 322, 232], [76, 'celestial_jade', 226, 234], [94, 'holy_gold', 424, 208]] },
    impact: { air: 'firefly', cols: ['#ffd9a0', '#c9a07c'], n: 30, cast: [[32, 'holy_gold', 320, 126, 1, 3.4], [32, 'solar_ember', 435, 237, 2.2, 5]] },
    smoke: { air: 'rise', cols: ['#e8e4d0', '#b8b4ac'], n: 26, cast: [] },
    nightfall: { air: 'petal', cols: ['#e8782c', '#ffb45c', '#b8402c'], n: 40, cast: [] },
    arcane: { air: 'rise', cols: ['#ffb0f0', '#ffffff', '#c890ff'], n: 50, cast: [[94, 'cyber_magenta', 296, 208], [94, 'astral_void', 380, 208], [43, 'cyber_magenta', 322, 226, 1, 4]] },
  }[document.body.dataset.scene]; if (!S) return;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)), px = {}, sheets = {};
  const read = f => px[f.n] = px[f.n] || new Promise(ok => { const i = new Image(); i.onload = () => { const x = mk(i.width, 64).getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); ok(x.getImageData(0, 0, i.width, 64).data); }; i.src = f.sheet; });
  const sheet = async (f, p) => { const d = await read(f), c = mk(f.frames * 64, 64), x = c.getContext('2d'), o = x.createImageData(c.width, 64), L = [null, ...KT.pal[p].c.map(rgb), [255, 255, 255]]; for (let i = 0; i < d.length; i += 4) { const v = Math.round(d[i] / 28); if (v) o.data.set([...L[v], 255], i); } x.putImageData(o, 0, 0); return c; };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], halo = {};
  const glow = h => halo[h] = halo[h] || (() => { const c = mk(128, 128), x = c.getContext('2d'), o = x.createImageData(128, 128), q = rgb(h); for (let i = 0; i < 16384; i++) { const u = i % 128, v = i >> 7, d = Math.max(0, 1 - Math.hypot(u - 64, (v - 64) * 1.25) / 63) ** 1.7 * 5; o.data.set([...q, Math.floor(d + BAY[(v & 3) * 4 + (u & 3)] / 16) * 22], i * 4); } x.putImageData(o, 0, 0); return c; })();
  const Q = S.cast.map(([n, p, x, y, a, every]) => { const f = KT.fx.find(k => k.n === n), q = { f, x, y, a: a || 0, every, c: KT.pal[P[p]].c[3], s: null }; sheet(f, P[p]).then(s => q.s = s); return q; });
  const M = Array.from({ length: S.n }, () => ({ x: R() * W, y: R() * H, v: .6 + R() * .8, a: R() * 6.3, c: S.cols[R() * S.cols.length | 0], b: R() > .75 ? 2 : 1 })), mod = (a, b) => (a % b + b) % b;
  const put = (x, y, w, h) => g.fillRect(Math.round(x), Math.round(y), w, h);
  function motes(t) {
    for (const m of M) {
      g.fillStyle = m.c; const { a, v, b } = m;
      if (S.air === 'rain') { const y = mod(m.y + t * 330 * v, H), x = mod(m.x - t * 110 * v, W); g.globalAlpha = .4; put(x, y, 1, 4); put(x - 1, y + 4, 1, 4); g.globalAlpha = 1; if (y > SEA && m.b > 1) put(x - 2, SEA + mod(m.y, 56), 4, 1); }
      else if (S.air === 'ember') { const k = mod(m.y + t * 24 * v, 210); if (k < 190 - 60 * (a % 1)) put(mod(m.x + t * 9 + Math.sin(t * 1.4 + a) * 6, W), 250 - k, b, b); }
      else if (S.air === 'rise') { const k = mod(m.y + t * 12 * v, H); if (Math.sin(t * 2 + a) > -.4) put(m.x + Math.sin(t + a) * 5, H - k, b, b); }
      else if (S.air === 'petal') put(mod(m.x + t * 17 * v + Math.sin(t * 1.3 + a) * 9, W), mod(m.y + t * 13 * v, SEA + 6), Math.sin(t * 3 + a) > 0 ? 2 : 1, 1);
      else if (S.air === 'snow') put(mod(m.x + t * 5 * v + Math.sin(t * .8 + a) * 7, W), mod(m.y + t * 11 * v, SEA + 4), b, b);
      else { const q = Math.sin(t * 1.7 + a); if (q > 0) put(mod(m.x + Math.sin(t * .5 + a) * 16, W), 168 + m.y / H * 86 + Math.sin(t * .8 + a) * 7, q > .6 ? b : 1, 1); }
    }
  }
  let on = false, last = 0;
  function frame(ms) {
    if (!on) return; requestAnimationFrame(frame); if (ms - last < 32) return; last = ms; const t = ms / 1000; g.clearRect(0, 0, W, H); motes(t);
    for (const q of Q) {
      if (!q.s) continue; const { f } = q, k = f.loop ? Math.floor(t * f.fps + q.x) % f.frames : Math.floor(mod(t - q.a, q.every) * f.fps); if (k >= f.frames || (!f.loop && t < q.a)) continue;
      const x = q.x - 32, y = q.y - 58, z = f.loop ? .75 + .1 * Math.sin(t * 9 + q.x) : Math.max(0, 1 - Math.abs(k - f.hero) / 5);
      if (z > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = z; g.drawImage(glow(q.c), q.x - 64, q.y - 90); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      if (!/portal|fire/.test(document.body.dataset.scene) && q.y > 200 && q.y < 240) { g.save(); g.globalAlpha = .3; g.translate(0, 2 * SEA + 2); g.scale(1, -1); g.beginPath(); g.rect(0, 0, W, SEA); g.clip(); g.drawImage(q.s, k * 64, 0, 64, 64, x + Math.round(Math.sin(t * 5) * 1), y, 64, 64); g.restore(); }
      g.drawImage(q.s, k * 64, 0, 64, 64, x, y, 64, 64);
    }
  }
  new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(frame); } else if (!v) on = false; }).observe(cv.parentElement);
})();
