/* KuroTsuki field: a low-resolution pixel scene drawn in code. Every sprite is a file from the free starter pack. */
(() => {
  const { pal: PAL } = window.KT, CELL = 64, FX = [12, 6, 43, 57, 94].map(n => window.KT.fx.find(f => f.n === n));  // five to try here, the packs hold the rest
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)];
  const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0, (s ^ s >>> 13) >>> 0) / 4294967296);

  /* ---------- sprites: one index map per effect, recoloured to the shipped palettes ---------- */
  const maps = [], cache = {};
  const ready = Promise.all([...(FX.map((f, i) => new Promise((ok, no) => {
    const im = new Image(); im.onload = () => {
      const c = mk(im.width, im.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, im.width, im.height).data, m = new Uint8Array(im.width * im.height);
      for (let k = 0; k < m.length; k++) m[k] = Math.round(d[k * 4] / 28);
      maps[i] = { m, w: im.width, h: im.height }; ok();
    }; im.onerror = no; im.src = f.sheet;
  })))]);
  /* the scene light compiles in the background; until then the poster image stands in */
  (window.KTL && window.KTA ? window.KTL.init() : Promise.reject(Error('files missing'))).catch(e => console.warn('Scene lighting is off:', e.message));
  function sheet(f, p) {
    const k = f * 10 + p; if (cache[k]) return cache[k];
    const { m, w, h } = maps[f], c = mk(w, h), g = c.getContext('2d'), o = g.createImageData(w, h), L = [null, ...PAL[p].c.map(rgb), [255, 255, 255]];
    for (let i = 0; i < m.length; i++) if (m[i]) { const q = L[m[i]]; o.data.set([q[0], q[1], q[2], 255], i * 4); }
    g.putImageData(o, 0, 0); return cache[k] = c;
  }
  /* frames with enough drawn on them, so a wall of loops never shows an empty cell */
  const busy = f => busy[f] = busy[f] || (() => { const { m, w } = maps[f], n = FX[f].frames, a = Array(n).fill(0); for (let i = 0; i < m.length; i++) if (m[i]) a[(i % w) >> 6]++; const top = Math.max(...a); return a.map((v, i) => [v, i]).filter(([v]) => v > top * .3).map(([, i]) => i); })();
  const blit = (g, f, p, fr, x, y, s = 1) => g.drawImage(sheet(f, p), fr * CELL, 0, CELL, CELL, x, y, CELL * s, CELL * s);

  /* ---------- sound ---------- */
  let ac, bufs = {}, live = null;
  async function sound(i, vol = .7, solo = false) {
    try {
      ac = ac || new AudioContext(); if (ac.state !== 'running') await ac.resume();
      const b = bufs[i] = bufs[i] || fetch(`assets/sfx/${String(FX[i].n).padStart(3, '0')}.wav`).then(r => r.arrayBuffer()).then(a => ac.decodeAudioData(a));
      const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = await b; v.gain.value = vol; s.connect(v).connect(ac.destination);
      if (solo && live) try { live.stop ? live.stop() : live.pause(); } catch { }
      if (solo) live = s; s.start(); return ac;
    } catch { delete bufs[i]; try { if (solo && live && live.pause) live.pause(); const a = new Audio(`assets/sfx/${String(FX[i].n).padStart(3, '0')}.wav`); a.volume = vol; if (solo) live = a; await a.play(); return a; } catch { return null; } }
  }

  /* ---------- scene: lit by light.js ---------- */
  const v3 = h => rgb(h).map(v => v / 255), v3s = (...a) => a.flatMap(v3);
  const MODE = {
    night: { day: 0, sky: v3s('#050912', '#08121f', '#0c2030', '#123345', '#1d4d5c', '#39727a'), halo: v3s('#fbf6d8', '#bfe0cf', '#4f9298'), cloud: v3s('#102736', '#2a5563', '#a9d2c6'), fog: v3('#1f4a59'), amb: v3('#2f5068'), ground: v3('#1a2a3a'), moonC: v3('#8fb4b8'), rim: 1.25, deep: v3('#06131d'), shal: v3('#123342'), glint: v3('#dff2e2') },
    day: { day: 1, sky: v3s('#3d93c9', '#55a6d3', '#74bbdc', '#9ad0e2', '#c2e4e4', '#e9f4df'), halo: v3s('#ffffff', '#fdf6cf', '#dff1e6'), cloud: v3s('#c9e2e8', '#eaf5f0', '#ffffff'), fog: v3('#a9d3dc'), amb: v3('#8fa9bb'), ground: v3('#6d6a5e'), moonC: v3('#9c9479'), rim: .5, deep: v3('#1f6f8c'), shal: v3('#58b3b5'), glint: v3('#f6fff4') },
  };
  const L3 = window.KTL || {}; let gid = 0;
  /* wind: a light breeze crosses the scene from the left every quarter of a minute or so; plants play their breeze frames as it reaches them */
  const WD = window.KTW || { idle: 6, gust: 12, fps: 6 }, GV = 110, h1 = k => { const s = Math.sin(k * 91.7) * 4375.5; return s - Math.floor(s); }, gustAt = k => k < 0 ? -99 : 2.4 + k * 14 + 4 * h1(k), gusts = t => { const k = Math.floor((t - 2.4) / 14); return [gustAt(k), gustAt(k - 1)]; };
  const push = (x, t, G) => { let m = 0; for (const g of G) { const a = t - g - x / GV; if (a > 0 && a < 2.4) m = Math.max(m, Math.min(1, a / .8) * Math.min(1, (2.4 - a) / 1.4)); } return m; };
  const frame = (x, ph, t, G) => { const N = WD.idle, f = Math.floor(t * WD.fps); for (const g of G) { const a = Math.ceil(((g + x / GV) * WD.fps + ph) / N / 2) * N * 2 - ph, d = f - a; if (d >= 0 && d < WD.gust) return N + d; } return ((f + ph >> 1) % N + N) % N; };
  const art = (...r) => r.map(s => [...s]), BIRD = [['....#........', '....##.......', '.....##......', '.....+##.....', '--##########-', '.....+++.....', '.............', '.............'], ['.............', '..#..........', '..###........', '....+##......', '--##########-', '.....+++.....', '.............', '.............'], ['.............', '.............', '.............', '.#######.....', '--##########-', '.....+++.....', '.............', '.............'], ['.............', '.............', '.............', '.............', '--##########-', '....+##+.....', '..###........', '..#..........'], ['.............', '.............', '.............', '.............', '--##########-', '.....+#+.....', '....+##......', '...##........']].map(r => art(...r)), FLAP = [0, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1, 2, 2, 2, 2, 2, 2];
  const KOI = [art('.....oo', '....#oo', '...##o.', '..#o#..', '#.o#...', '-##....', '.-#....'), art('-..o##..', '-##oo#o#', '-..###o.'), art('.-#....', '-##....', '#.o#...', '..#o#..', '...##o.', '....#oo', '.....oo')];
  const stamp = (g, a, x, y, c) => a.forEach((r, j) => r.forEach((k, i) => { if (k !== '.') { g.fillStyle = c[k]; g.fillRect(x + i, y + j, 1, 1); } }));
  const mass = f => mass[f] = mass[f] || (() => { const { m, w } = maps[f], a = Array(FX[f].frames).fill(0); for (let i = 0; i < m.length; i++) if (m[i]) a[(i % w) >> 6] += m[i] > 4 ? 2 : .6; const t = Math.max(...a); return a.map(v => v / t); })();
  class Field {
    constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.id = 'f' + gid++; this.o = mk(1, 1); this.og = this.o.getContext('2d'); this.mode = 'night'; this.shots = []; this.sparks = []; this.rings = []; this.t = 0; this.px = -1; this.mx = .5; this.sx = 0; }
    size() {
      const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return; this.one = !!this.cv.dataset.one;
      this.s = +this.cv.dataset.scale || Math.max(2, Math.round(w / 480)); const W = Math.ceil(w / this.s), H = Math.ceil(h / this.s); this.W = W; this.H = H; for (const c of [this.cv, this.o]) { c.width = W; c.height = H; }
      const kit = this.cv.parentElement.querySelector('.kit'), kh = kit && kit.offsetHeight ? kit.offsetHeight + (w < 760 ? 52 : 74) : +this.cv.dataset.floor; this.floor = H - Math.round(kh / this.s); this.water = this.floor + 11; this.layout();
    }
    layout() {
      const { W, one } = this, F = this.floor, R = rng(17), P = [], sm = W < 260 && !one, add = (n, x, y, z, flip = 1, sway = 0) => P.push([n, x, F + y, z, flip, sway, R() * 6]), c = W / 2;
      this.dolls = (one ? [.5] : sm ? [.3, .74] : [.6, .75, .9]).map(x => ({ x: Math.round(W * x), hit: -9 }));
      this.moon = one ? [W * .72, F * .33, Math.min(W * .17, F * .19)] : sm ? [W * .83, F - 98, 25] : [W * .835, F * .35, Math.min(50, F * .22)];
      add('far', c - 60, sm || one ? -12 : -8, .93); add('near', c + 70, sm || one ? -8 : -12, .72, -1);
      const hs = one ? [[.08, 0]] : sm ? [[.06, 1], [.93, 0]] : [[.045, 0], [.125, 1], [.2, 0], [.285, 1], [.955, 1]]; hs.forEach(([x, k], i) => add('house' + k, W * x, -13 + (i % 2) * 3, .6, i % 2 ? -1 : 1));
      const n = Math.round(W / (one ? 24 : 21)); for (let i = 0; i < n; i++) { const x = (i + R()) / n; if (!one && !sm && x > .52 && x < .7) continue; add('cedar' + (1 + (R() * 2 | 0)), W * x, -5 + R() * 4, .5 + R() * .06); }
      if (one) { add('cedar0', W * .97, 0, .34); } else if (sm) add('pagoda', W * .22, -2, .4); else add('pagoda', W * .655, -2, .38);
      if (!one && !sm) { add('cedar0', W * .545, 0, .42); add('cedar1', W * .79, 0, .42); add('cedar0', W * .015, 1, .3); add('cedar1', W * .075, 2, .28); }
      if (!one && !sm) add('sakura', W * .81, 2, .2); for (const n of ['torii', 'shide']) add(n, W * (one ? .17 : sm ? .5 : .48), 3, .16); if (!sm && !one) add('matsu', W * .985, 4, .14, -1);
      if (!one && !sm) { add('maple', W * .335, 3, .18, -1); add('lantern', W * .365, 5, .1); add('lantern', W * .555, 5, .1); add('lantern', W * .825, 5, .1); } else if (sm) add('lantern', W * .1, 5, .1); else add('lantern', W * .84, 4, .1);
      add('ground', c, 0, .08); this.back = P.slice();
      const Q = this.front = []; const fr = (n, x, y, z, f = 1) => Q.push([n, x, F + y, z, f, 0, R() * 6]); if (!one) { fr('rock2', W * .37, 12, .05); fr('rock0', W * .405, 14, .04, -1); fr('rock1', W * .69, 14, .04); fr('rock0', W * .83, 13, .05); fr('reeds', W * (sm ? -.04 : .02), 24, .02); fr('reeds', W * (sm ? 1.04 : .985), 22, .02); if (!sm) fr('reeds', W * .15, 30, .02); } else { fr('rock0', W * .12, 13, .05); fr('rock1', W * .86, 14, .05); fr('reeds', W * 1.0, 22, .02); }
      this.lamps = [...P, ...Q].filter(p => /lantern|house|pagoda/.test(p[0])); this.tree = P.find(p => p[0] === 'sakura') || { 1: W * .9, 2: F - 70 }; this.crowns = P.filter(p => p[0] === 'sakura' || p[0] === 'maple').map(p => p[0] === 'sakura' ? [p[1] + 4, p[2] - 78, 50, 24, 0] : [p[1] - 2, p[2] - 62, 40, 20, 3]); if (!this.crowns.length) this.crowns = [[-30, F * .45, 24, F * .3, 0]];
      this.petals = []; for (let i = 0; i < (one ? 4 : 12); i++) { this.shed(R); const q = this.petals[i]; q.x += R() * W * .3; q.y += R() * (q.end - q.y); } this.last = null; this.koi = null; this.jump = 11;
    }
    shed(R) { const c = this.crowns[R() * this.crowns.length | 0], wet = R() < .5; this.petals.push({ x: c[0] + (R() * 2 - 1) * c[2], y: c[1] + (R() * 2 - 1) * c[3], u: 6, v: 4, a: R() * 9, r: .7 + R() * .8, k: c[4] + (R() * 3 | 0), end: wet ? this.water + 5 + R() * (this.H - this.water - 8) : this.floor - 4 + R() * 9, wet, down: 0 }); }
    /* petals leave the trees, ride the breeze, then lie on the grass or float off on the water */
    fall(t, G) {
      const dt = this.last === null ? 0 : Math.min(.1, t - this.last), { crowns: C, one, W } = this; this.last = t; let rate = 0; for (const c of C) rate = Math.max(rate, push(c[0], t, G));
      if (dt && this.petals.length < (one ? 8 : W < 260 ? 16 : 30) && Math.random() < dt * (one ? .5 : 1.3) * (1 + rate * 1.6)) this.shed(Math.random);
      this.petals = this.petals.filter(p => {
        if (p.down) { p.x += dt * (p.wet ? 2.5 + 3 * push(p.x, t, G) : 0); return t - p.down < (p.wet ? 6 : 2.5) && p.x < W + 4; }
        const w = push(p.x, t, G); p.u += ((6 + 20 * w) - p.u) * Math.min(1, dt * 1.5); p.v += ((8 + 4 * p.r) * (1 - .25 * w) - p.v) * Math.min(1, dt * 3); p.x += dt * (p.u + Math.sin(t * 1.4 * p.r + p.a) * 9); p.y += dt * (p.v + Math.abs(Math.cos(t * 1.4 * p.r + p.a)) * 5);
        if (p.y >= p.end) { p.y = p.end; p.down = t; } return p.x < W + 6 && p.x > -90;
      });
    }
    /* drawn over the finished picture: things on the water */
    afloat(t, night) {
      const g = this.g, c = night ? ['#8f6480', '#6f5071', '#a68396', '#7c3a34', '#8c4d35', '#64282a'] : ['#f2a6bd', '#ffd3dc', '#e0809f', '#d9563a', '#f08a4b', '#b53d34'];
      for (const p of this.petals) if (p.down && p.wet) { const k = t - p.down; if (k > 5 && Math.floor(k * 8) % 2) continue; const x = Math.round(p.x), y = Math.round(p.y + (Math.floor(t * 1.5 + p.a) % 2 ? 0 : .6)); g.fillStyle = c[p.k]; g.fillRect(x, y, 2, 1); if (k < .7) { g.fillStyle = night ? '#4f8089' : '#c8ecec'; const r = 2 + Math.floor(k * 6); g.fillRect(x - r, y, 1, 1); g.fillRect(x + 1 + r, y, 1, 1); } }
      const K = this.koi; if (!K) return; const k = (t - K.t) / .95, col = night ? { '#': '#e8763a', 'o': '#f3e3cf', '-': '#a34a2b' } : { '#': '#ff8a3c', 'o': '#fff6e6', '-': '#c95a2c' };
      if (k < 1) { const f = k < .34 ? 0 : k < .66 ? 1 : 2, x = Math.round(K.x + k * 24 * K.d), y = Math.round(K.y - 17 * 4 * k * (1 - k)); g.save(); g.beginPath(); g.rect(0, 0, this.W, K.y); g.clip(); if (K.d < 0) { g.translate(x * 2, 0); g.scale(-1, 1); } stamp(g, KOI[f], x - 4, y - 4, col); g.restore(); }
      for (const [s, x] of [[0, K.x], [.95, K.x + 24 * K.d]]) { const q = t - K.t - s; if (q > 0 && q < .6) for (let i = 0; i < 7; i++) { const vx = (i - 3) * 9, y = K.y - (34 + (i * 13) % 17) * q + 95 * q * q; if (y < K.y) { g.fillStyle = i % 2 ? '#dff2e2' : '#7fb0b4'; g.fillRect(Math.round(x + vx * q), Math.round(y), 1, q < .2 ? 2 : 1); } } }
    }
    flock(g, t, night) {
      if (this.one) return; const k = Math.floor((t - 6) / 46), s = t - 6 - k * 46; if (k < 0) return; const { W, floor: F } = this, d = k % 2 ? -1 : 1, x0 = s * 24, y0 = F * (.2 + .1 * h1(k + 5)), c = night ? { '#': '#a9c4c4', '+': '#5f8790', '-': '#27424f' } : { '#': '#ffffff', '+': '#b9d3dc', '-': '#3c4c58' };
      for (let i = 0; i < 5; i++) { const x = Math.round(x0 - (i ? Math.ceil(i / 2) * 17 + (i % 2) * 5 : 0) - 14), y = Math.round(y0 + (i ? (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 7 : 0) + Math.sin(s * .8 + i) * 2.5 - s * .7); if (x > W + 12 || x < -14) continue; const f = FLAP[(Math.floor(t * 8) + i * 5) % FLAP.length], B = BIRD[f]; if (d > 0) stamp(g, B, x, y, c); else { g.save(); g.translate(W, 0); g.scale(-1, 1); stamp(g, B, x, y, c); g.restore(); } }
    }
    fire(f, p, x, y, quiet) {
      const now = this.t; this.shots.push({ f, p, x: Math.round(x - 32), y: Math.round(y - 32), t: now, n: FX[f].loop ? 2 : 1 }); if (this.shots.length > 24) this.shots.shift();
      const hit = FX[f].hero / FX[f].fps; for (const d of this.dolls) if (Math.abs(d.x - x) < 30 && Math.abs(this.floor - 26 - y) < 44) setTimeout(() => { d.hit = this.t; }, hit * 1000);
      if (y > this.floor - 60) { this.rings.push([x, Math.max(this.water + 8, Math.min(y + 18, this.H - 6)), now + hit, 0]); if (this.rings.length > 6) this.rings.shift(); }
      if (!quiet) for (let i = 0; i < 16; i++) { const a = Math.random() * 6.3, q = 26 + Math.random() * 74; this.sparks.push({ x, y, u: Math.cos(a) * q, v: Math.sin(a) * q - 34, t: now + hit, l: .45 + Math.random() * .6, c: PAL[p].c[3 + (i % 4)] }); }
    }
    draw(t) {
      this.t = t; const { W, H, floor: F, og: g } = this, still = calm.matches ? 3 : t, night = this.mode === 'night', C = MODE[this.mode]; if (!this.back) return;
      this.sx += ((this.mx - .5) * -14 - this.sx) * .06; const par = z => Math.round(this.sx * (1 - z)), sh = p => { const q = p.slice(); q[1] += par(p[3]) - par(.06); return q; };
      const dolls = this.dolls.map(d => { const k = t - d.hit, on = k >= 0 && k < .6; return ['dummy', d.x, F + 4, .06, 1, 0, 0, k >= 0 && k < .07 ? 1 : 0, on ? 1 - k / .6 : 0]; });
      const Li = [], G = calm.matches ? [-99, -99] : gusts(t); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; this.flock(g, still, night); if (!calm.matches) this.fall(t, G);
      if (!calm.matches && !this.one && t > this.jump) { const sm = W < 260, r = Math.random(), x = sm ? W * (.2 + .6 * r) : r < .5 ? W * (.05 + .3 * r) : W * (.8 + .28 * (r - .5)), y = this.water + (sm ? 12 : 22 + Math.random() * Math.max(0, H - this.water - 40)); this.koi = { x: Math.round(x), y: Math.round(y), t, d: Math.random() < .5 ? -1 : 1 }; this.jump = t + 18 + Math.random() * 12; this.rings.push([x, y, t, 0], [x + 24 * this.koi.d, y, t + .95, 0]); while (this.rings.length > 6) this.rings.shift(); }
      this.shots = this.shots.filter(s => { const X = FX[s.f], k = Math.floor((t - s.t) * X.fps); if (k >= X.frames * s.n) return false; const fr = Math.max(0, k) % X.frames; blit(g, s.f, s.p, fr, s.x, s.y); const c = v3(PAL[s.p].c[3]), e = v3(PAL[s.p].c[4]), m = mass(s.f)[fr] * (Math.abs(k - X.hero) < 2 ? 1.25 : 1) * (night ? 1.05 : .42); Li.push([s.x + 32, s.y + 32, 26, 120 + 60 * mass(s.f)[fr], c.map((v, i) => (v * .85 + e[i] * .15) * m), .1]); return true; });
      this.sparks = this.sparks.filter(s => { const k = t - s.t; if (k > s.l) return false; if (k > 0) { const y = s.y + s.v * k + 130 * k * k, z = k > s.l * .6 ? 1 : 2; if (y < this.water) { g.fillStyle = k < .06 ? '#fff' : s.c; g.fillRect(Math.round(s.x + s.u * k * (1 - k * .4)), Math.round(y), z, z); } } return true; });
      for (const p of this.petals) { if (p.down && p.wet) continue; const q = p.down ? 0 : Math.floor(t * 4 * p.r + p.a) % 4, x = Math.round(p.x), y = Math.round(p.y); g.fillStyle = (night ? ['#c98aa8', '#9c6f97', '#e2b4c8', '#b5483a', '#d9703f', '#8f3230'] : ['#f2a6bd', '#ffd3dc', '#e0809f', '#d9563a', '#f08a4b', '#b53d34'])[p.k]; g.fillRect(x, y, q === 0 ? 2 : 1, q === 2 ? 2 : 1); if (q === 1) g.fillRect(x + 1, y - 1, 1, 1); }
      if (night) { const n = this.one ? 5 : W / 26; for (let i = 0; i < n; i++) { const a = i * 2.4, x = ((i * 61 + Math.sin(still * .5 + a) * 16) % W + W) % W, y = F - 8 - (i * 19 % 46) + Math.sin(still * .8 + a) * 7, q = Math.sin(still * 1.7 + a); if (q > 0) { g.fillStyle = q > .6 ? '#f3ffb0' : '#a9cf62'; g.fillRect(Math.round(x), Math.round(y), 1, 1); if (q > .75) Li.push([x, y, 6, 20, [.32, .42, .12], .12]); } } }
      if (night) for (const l of this.lamps) { const x = l[1] + par(l[3]) - par(.06), fl = .92 + .08 * Math.sin(still * 7 + l[6]); if (l[0] === 'lantern') Li.push([x, l[2] - 30, 22, 70, [.82 * fl, .46 * fl, .17 * fl], l[3]]); else if (l[0] === 'pagoda') Li.push([x, l[2] - 34, 30, 92, [.85, .45, .16], l[3] - .05]); else if (Li.length < 18) Li.push([x, l[2] - 10, 12, 38, [.7, .42, .16], l[3]]); }
      if (this.px >= 0) { const x = this.px, y = this.py, S = [[-9, 0, 5, 1], [5, 0, 5, 1], [0, -9, 1, 5], [0, 5, 1, 5], [0, 0, 1, 1]]; this.cur = () => { const q = this.g; q.fillStyle = '#0a0d12'; for (const [a, b, w, h] of S) q.fillRect(x + a - 1, y + b - 1, w + 2, h + 2); q.fillStyle = '#fff'; for (const [a, b, w, h] of S) q.fillRect(x + a, y + b, w, h); }; } else this.cur = null;
      if (!L3.ready) { this.g.clearRect(0, 0, W, H); this.g.drawImage(this.o, 0, 0); return; }
      const rg = this.rings.flat(); while (rg.length < 24) rg.push(0, 0, 99999, 0); Li.sort((a, b) => Math.max(...b[4]) * b[3] - Math.max(...a[4]) * a[3]);
      const alive = p => { p[5] = frame(p[1], p[6] | 0, still, G); return p; }, mo = [this.moon[0] + par(1) - par(.06), this.moon[1], this.moon[2]]; L3.render({ id: this.id, W, H, t: still, floor: F, water: this.water, moon: mo, mode: C, gust: G, props: [...this.back.map(sh).map(alive), ...dolls, ...this.front.map(sh).map(alive)], lights: Li, rings: rg, over: this.o }, this.g); this.afloat(still, night); if (this.cur) this.cur();
    }
  }
  window.KTF = { maps, busy, FX, PAL, CELL, Field, sheet, blit, sound, ready, calm, mk };
})();
