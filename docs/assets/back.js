/* Scenery behind two sections of the home page: the lake bed under the hero, and a night sky. Everything that moves is a drawn frame from frames.webp. */
(() => {
  if (!window.KTF || !window.KTA) return; const { strip, calm } = window.KTF, A = window.KTA, rng = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6D2B79F5 | 0, (s ^ s >>> 13) >>> 0) / 4294967296);
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const atlas = new Image(); atlas.src = A.c; const all = [];
  class Back {
    constructor(sec, kind) { this.sec = sec; this.kind = kind; this.cv = mk(1, 1); this.cv.className = 'back'; this.cv.setAttribute('aria-hidden', 'true'); sec.prepend(this.cv); this.on = false; new IntersectionObserver(e => { this.on = e[e.length - 1].isIntersecting; if (this.on) go(); }).observe(sec); all.push(this); }
    size() {
      const w = this.sec.clientWidth, h = this.sec.clientHeight; if (this.w === w && this.h === h) return; this.w = w; this.h = h; this.s = Math.max(2, Math.round(w / 480)); const r = Math.min(devicePixelRatio || 1, Math.sqrt(2.2e6 / (w * h))); this.S = this.s * r; this.cv.width = Math.round(w * r); this.cv.height = Math.round(h * r); this.W = Math.ceil(w / this.s); this.H = Math.ceil(h / this.s); this.still = this.kind === 'lake' ? this.lake() : this.sky();
    }
    paint(fn) { const { W, H } = this, c = mk(W, H), g = c.getContext('2d'), o = g.createImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = fn(x, y, BAY[(y & 3) * 4 + (x & 3)]), i = (y * W + x) * 4; o.data[i] = q[0]; o.data[i + 1] = q[1]; o.data[i + 2] = q[2]; o.data[i + 3] = 255; } g.putImageData(o, 0, 0); return [c, g]; }
    lake() {
      const { W, H } = this, R = rng(41), T = ['#1f5257', '#194750', '#143c47', '#11343f', '#0f2d35', '#0d2831', '#0b222b'].map(hex), sand = ['#1d3f41', '#17353a', '#122b32'].map(hex), rays = Array.from({ length: Math.max(3, W / 70 | 0) }, () => [R() * W * 1.2, 5 + R() * 16, .35 + R() * .4]), bed = x => H - 11 - 3.5 * Math.sin(x * .021 + 1) - 2.2 * Math.sin(x * .057) - .8 * Math.sin(x * .19); this.bed = bed;
      const [c, g] = this.paint((x, y, b) => { const e = y - bed(x); if (e >= 0) return sand[e < 1 ? 0 : Math.min(2, Math.floor(e / 5 + b))]; let v = Math.min(1, y / (H * .62)) * 5.4; for (const [rx, rw, a] of rays) { const d = Math.abs(x - rx + y * .42) / (rw * (1 + y / H * 1.3)); if (d < 1) v -= a * 2.3 * (1 - d) * Math.max(0, 1 - y / (H * .78)); } const k = Math.floor(v + b); return T[Math.max(0, Math.min(6, k))]; });
      g.imageSmoothingEnabled = false; const n = W / 26 | 0; for (let i = 0; i < n; i++) { const m = A.m['rock' + (R() * 3 | 0)]; if (!m) continue; const x = (i + R()) / n * W, w = m[2], h = m[3], t = mk(w, h), q = t.getContext('2d'); q.drawImage(atlas, m[0], m[1], w, h, 0, 0, w, h); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(14,42,50,.76)'; q.fillRect(0, 0, w, h); g.drawImage(t, Math.round(x - w / 2), Math.round(bed(x) - h * .62)); }
      const k = Math.max(4, W / 34 | 0); this.weeds = Array.from({ length: k }, (_, i) => { const x = (i + .2 + R() * .6) / k * W; return [R() < .68 ? 'weed0' : 'weed1', x, bed(x) + 4 + R() * 4, R() < .5 ? -1 : 1, R() * 48 | 0, R() < .5]; });
      const f = Math.max(3, W / 62 | 0); this.fish = Array.from({ length: f }, (_, i) => ({ n: R() < .55 ? 'koi' : 'koi2', x: R() * W, y: 16 + (i + R() * .8) / f * (H - 70), v: (6 + R() * 7) * (R() < .5 ? -1 : 1), p: R() * 24, near: R() < .45 }));
      this.air = Array.from({ length: Math.max(4, W / 60 | 0) }, () => [R() * W, R() * 9, 5 + R() * 6, R()]); this.motes = Array.from({ length: W / 9 | 0 }, () => [R() * W, R() * H, 1.5 + R() * 2.5, R() * 7]); return c;
    }
    sky() {
      const { W, H } = this, R = rng(23), T = ['#0c0a17', '#100e1c', '#141223', '#1a172d', '#221d3a'].map(hex), [c, g] = this.paint((x, y, b) => T[Math.min(4, Math.floor(y / H * 3.6 + b))]);
      this.stars = []; for (let i = 0; i < W * H / 900; i++) { const x = R() * W | 0, y = R() * H * .94 | 0; if (R() < .12) this.stars.push([x, y, R() * 6]); else { g.fillStyle = R() < .3 ? '#8f86b8' : '#4a4470'; g.fillRect(x, y, 1, 1); } }
      const k = Math.max(4, W * H / 17000 | 0); this.clouds = Array.from({ length: k }, (_, i) => ['cloud' + (R() * 3 | 0), R() * (W + 220), H * (.08 + .88 * (i + R() * .7) / k), R() < .5 ? -1 : 1, R() * 24 | 0, 1.6 + R() * 2.2, R()]); return c;
    }
    draw(t) {
      this.size(); const g = this.cv.getContext('2d'), { S, W, H } = this, R = (x, y, w, h) => { const a = Math.round(x * S), b = Math.round(y * S); g.fillRect(a, b, Math.round((x + w) * S) - a, Math.round((y + h) * S) - b); }, spr = (n, tint, f, x, y, d, a) => { const s = strip(n, tint); if (!s) return; g.globalAlpha = a; g.save(); g.translate(Math.round(x * S), Math.round(y * S)); g.scale(d * S, S); g.drawImage(s.c, Math.floor(f) % s.k * s.w, 0, s.w, s.h, -s.cx, -s.b, s.w, s.h); g.restore(); g.globalAlpha = 1; }, loop = (v, L) => ((v % L) + L) % L;
      g.imageSmoothingEnabled = false; g.drawImage(this.still, 0, 0, W * S, H * S);
      if (this.kind === 'lake') {
        g.fillStyle = '#2c6266'; for (const m of this.motes) R(loop(m[0] + Math.sin(t * .3 + m[3]) * 5, W), loop(m[1] + t * m[2], H - 14), 1, 1);
        for (const w of this.weeds) if (w[5]) spr(w[0], '#4f7f86', t * 11 + w[4], w[1], w[2], w[3], .5);
        for (const f of this.fish) { const L = W + 60, x = loop(f.x + f.v * t, L) - 30; spr(f.n, f.near ? '#a9c4c0' : '#5f8a90', t * (f.near ? 15 : 12) + f.p, x, f.y + Math.sin(t * .5 + f.p) * 4, Math.sign(f.v), f.near ? .8 : .5); }
        for (const w of this.weeds) if (!w[5]) spr(w[0], '#6fa39f', t * 13 + w[4], w[1], w[2], w[3], .8);
        for (const [x, d, v, q] of this.air) { const y = this.bed(x) - 6 - loop(t + d, 9) * v * 3.2; if (y < 8) continue; const a = x + Math.sin(t * 2 + d) * 1.6; g.fillStyle = '#5d9c9b'; if (q < .5) R(a, y, 1, 1); else { R(a, y - 1, 2, 1); R(a, y + 2, 2, 1); R(a - 1, y, 1, 2); R(a + 2, y, 1, 2); } }
      } else {
        for (const [x, y, p] of this.stars) { const k = Math.floor(loop(t * 1.3 + p, 6)); g.fillStyle = k === 0 ? '#f4f0ff' : '#a79fce'; R(x, y, 1, 1); if (k < 3) { const r = k === 1 ? 2 : 1; R(x - r, y, r, 1); R(x + 1, y, r, 1); R(x, y - r, 1, r); R(x, y + 1, 1, r); } }
        for (const [n, x, y, d, p, v, z] of this.clouds) spr(n, z < .5 ? '#2a2547' : '#393260', t * 5 + p, loop(x + t * v, W + 220) - 110, y, d, .85);
        const s = loop(t, 34) - 3; if (s > 0) for (let i = 0; i < 5; i++) { const x = s * 24 - (i ? Math.ceil(i / 2) * 26 + (i % 2) * 7 : 0), c = (s + i * .37) % 3.4; if (x > -20 && x < W + 20) spr('crane', '#8f86b8', c < 2.2 ? c / 1.1 * 16 : 0, x, H * .16 + (i ? (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 11 : 0) + Math.sin(s * .8 + i) * 2.5, 1, 1); }
      }
    }
  }
  let run = false; function go() { if (run) return; run = true; const f = () => { let any = false; for (const b of all) if (b.on) { any = true; if (window.KTL.ready) b.draw(calm.matches ? 4 : performance.now() / 1000); } run = any && !(calm.matches && window.KTL.ready); if (run) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  addEventListener('resize', go); atlas.decode().then(() => { for (const [q, k] of [['.sync', 'lake'], ['.mega', 'sky']]) { const s = document.querySelector(q); if (s) new Back(s, k); } }).catch(() => { });
  window.KTB = { all };
})();
