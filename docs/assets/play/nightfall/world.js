/* A lakeside shrine after sunset. Straw posts take the blows; every hit fills the moon by one eighth, and a full moon lights the lanterns. */
window.WORLD = (S, X) => {
  const { R, E, P, line, ramp, flat, wash, fbm, hash, clamp, layer, rng, leaves, tuft, sprite, turn, mirror } = X;
  let bg, posts = [], lamps = [], bits = [], leaf = [], flies = [], moon = { n: 2, v: .25, full: -99 }, fear = -9, HZ, SH, G, mx, my, lit, dark, strawT;
  const STN = ['#0d0b1a', '#1a172c', '#28243f', '#383454', '#4d496c', '#68648a'], RED = ['#2c0c1c', '#571828', '#842a2e', '#b04434'], INK = '#0a0816', MAPLE = ['#240c1e', '#501a28', '#84302a', '#bb5830', '#e08a44'], STRAW = ['#2c2024', '#4d3b30', '#74603f', '#9c8652', '#c4ae72'], GRASS = ['#121a26', '#1c2c32', '#2c4640', '#44664e'];

  /* the gate: two leaning pillars, a tie beam, a plaque and a lintel whose ends sweep up */
  const torii = (g, x, y, s, C = RED, rope = 0) => {
    const w = 33 * s, h = 64 * s, u = v => Math.max(1, Math.round(v * s)), top = y - h;
    for (const d of [-1, 1]) for (let i = 0; i < h - 6 * s; i++) { const k = i / h, c = x + d * (w - 5 * s * k), q = u(3.2 - k * .7), a = Math.round(c - q), n = q * 2; R(g, a - 1, y - i, n + 2, 1, INK); if (i < 7 * s) { R(g, a, y - i, n, 1, '#17132a'); R(g, a, y - i, 1, 1, '#3a3558'); } else { R(g, a, y - i, n, 1, C[1]); R(g, a, y - i, Math.max(1, q - 1), 1, C[2]); R(g, a, y - i, 1, 1, C[3]); R(g, a + n - 1, y - i, 1, 1, C[0]); } }
    const beam = (v, l, t, bow, cap) => { for (let i = -l; i <= l; i++) { const k = Math.abs(i) / l, b = Math.round(v - bow * k * k * k); R(g, x + i, b - 1, 1, t + 2, INK); R(g, x + i, b, 1, t, C[1]); R(g, x + i, b, 1, Math.ceil(t / 2), C[2]); if (cap) { R(g, x + i, b - u(2), 1, u(2.4), '#1c1730'); R(g, x + i, b - u(2), 1, 1, '#4c466e'); } else R(g, x + i, b, 1, 1, C[3]); } };
    beam(top + 19 * s, Math.round(w + 5 * s), u(4), 0); R(g, x - u(3), top + 9 * s, u(6), u(10), INK); R(g, x - u(2), top + 9 * s, u(4), u(9), '#c89a4c'); R(g, x - u(2) + 1, top + 10 * s, Math.max(1, u(4) - 2), u(7), '#3a2436');
    beam(top + 7 * s, Math.round(w + 6 * s), u(3), 2 * s); beam(top + 3 * s, Math.round(w + 11 * s), u(4), 7 * s, 1);
    if (rope) for (let i = -w + 4; i <= w - 4; i++) { const k = i / w, v = top + 25 * s + (1 - k * k) * 5; R(g, x + i, v - 1, 1, 4, INK); R(g, x + i, v, 1, 2, (i & 3) < 2 ? '#c8b98c' : '#8a7a5a'); if (i % 14 === 0) for (let j = 0; j < 9; j++) R(g, x + i + (j / 3 & 1 ? 1 : -1), v + 2 + j, 3, 1, j % 3 === 2 ? '#8f8aae' : '#d8d4ea'); }
  };
  /* a stone lantern; the paper window is painted unlit, the light itself is added every frame */
  const toro = (g, x, y, s = 1) => {
    const q = (v, h, a, b, c = .5) => flat(g, x - Math.max(a, b) * s, y - (v + h) * s, Math.max(a, b) * 2 * s + 1, h * s, (u, t) => { const k = (y - v * s - t) / (h * s), r = (a + (b - a) * k) * s, z = (u - x) / r; return Math.abs(z) > 1 ? null : clamp(c + .26 - Math.abs(z + .42) * .6 + (fbm(u * .3, t * .3, 2) - .5) * .35); }, STN, .3), o = (v, h, a, b) => { for (let i = -1; i <= h * s; i++) { const r = (a + (b - a) * clamp(i / h / s)) * s + 1; R(g, x - r, y - v * s - i, r * 2 + 1, 1, INK); } };
    for (const l of [[0, 4, 10, 9], [4, 3, 7, 6], [7, 15, 3.6, 3], [22, 4, 5, 9], [26, 11, 6, 6], [37, 3, 12, 11], [40, 7, 9, 2], [47, 5, 2.2, .8]]) o(...l); for (const l of [[0, 4, 10, 9], [4, 3, 7, 6], [7, 15, 3.6, 3], [22, 4, 5, 9], [26, 11, 6, 6, .35], [37, 3, 12, 11, .62], [40, 7, 9, 2, .6], [47, 5, 2.2, .8, .6]]) q(...l);
    R(g, x - 4 * s, y - 36 * s, 8 * s, 9 * s, INK); R(g, x - 3 * s, y - 35 * s, 6 * s, 7 * s, '#6e3f2c'); for (let i = 0; i < 9; i++) E(g, x + (hash(i, x) - .5) * 20 * s, y - (hash(i, 7) < .5 ? 40 : 2) * s, 2.4, 1.3, GRASS[2]); return [x, Math.round(y - 31.5 * s), s];
  };
  /* a maple bough: crooked wood, then many small starry leaves */
  const bough = (g, r, x, y, d, l, sag = .5) => { let u = x, v = y, a = d > 0 ? .25 : Math.PI - .25; const T = []; for (let i = 0; i < l; i++) { const k = i / l; u += Math.cos(a); v += Math.sin(a) * sag; a += (r() - .5) * .22; const w = Math.max(1, Math.round(5 * (1 - k))); R(g, u, v - 1, 2, w + 2, INK); R(g, u, v, 1, w, '#3a2838'); R(g, u, v, 1, 1, '#5e445a'); if (i % 9 === 4) T.push([u, v, k]); }
    for (const [a1, b1, k] of T) for (let j = 0; j < 2; j++) { const p = a1 + (r() - .5) * 16, q = b1 + (r() - .35) * 15; leaves(g, r, p, q, 9 + r() * 6, 5 + r() * 4, MAPLE.slice(0, 3 + (k > .3)), .9, 2.4); for (let i = 0; i < 7; i++) star(g, p + (r() - .5) * 24, q + (r() - .4) * 14, MAPLE[2 + (r() * 3 | 0)]); } };
  const old = (g, r, x, y, d) => {
    const H = y - 22, at = k => [x + Math.sin(k * 3.4 + 1) * 7 * -d + d * k * k * 10, y - k * H]; E(g, x + 3, y + 1, 30, 4, INK);
    const limb = (a, b, u, v, w0, w1) => { const n = Math.hypot(u - a, v - b) | 0; for (let i = 0; i <= n; i++) { const k = i / n, X0 = a + (u - a) * k, Y0 = b + (v - b) * k - Math.sin(k * 3.14) * 7, q = w0 + (w1 - w0) * k; E(g, X0, Y0, q + 1.4, q + 1.4, INK); } for (let i = 0; i <= n; i++) { const k = i / n, X0 = a + (u - a) * k, Y0 = b + (v - b) * k - Math.sin(k * 3.14) * 7, q = w0 + (w1 - w0) * k; E(g, X0, Y0, q, q, '#33233a'); R(g, X0 - q * .5, Y0 - q, Math.max(1, q), 1, '#5e445a'); } };
    const [a, b] = at(1), [m, n] = at(.72); limb(m, n, m - d * 46, n - 30, 4.4, 1); limb(...at(.6), x + d * 34, y - H * .74, 3, .6); limb(a, b + 4, a - d * 30, b - 34, 4, 2); limb(a, b + 4, a + d * 26, b - 36, 4, 2); limb(at(.86)[0], at(.86)[1], x + d * 104, 24, 4, 1);
    for (let i = 0; i <= H; i++) { const k = i / H, [a, b] = at(k), q = 11 - k * 6 + Math.max(0, .12 - k) * 70, e = (hash(i >> 2, x) - .5) * 1.6; R(g, a - q - 1 + e, b, q * 2 + 2, 1, INK); R(g, a - q + e, b, q * 2, 1, '#2c1e34'); R(g, a - q * .5 + e, b, q * .9, 1, '#3d2b42'); R(g, a - q * .5 + e + Math.sin(i * .16) * 2, b, 2, 1, '#5e445a'); if ((i + 3) % 11 < 5) R(g, a + q * .4 + e, b, 1, 1, '#1d1328'); }
    for (const [u, v, q] of [[-46, -8, 25], [-28, -36, 27], [4, -50, 28], [32, -34, 26], [40, -8, 22], [-6, -18, 27], [68, 2, 17], [94, 8, 13], [80, -10, 14], [112, 14, 9], [-54, 14, 21], [-36, 4, 20], [-66, 22, 14], [-44, 26, 15], [18, 36, 14], [28, 42, 10]]) { const p = a + d * u, s = b + v; leaves(g, r, p, s, q, q * .62, MAPLE, 1, 3.2); for (let i = 0; i < 12; i++) star(g, p + (r() - .5) * q * 2.3, s + (r() - .4) * q * 1.5, MAPLE[2 + (r() * 3 | 0)]); }
  };
  const cap = (v, a, b) => Math.max(a, Math.min(b, v)), FAR = 88, RING = [[-48, 2], [-70, -54], [0, -88], [62, -46], [48, 2]]; let ring = 0;
  function perch(x, y, aim) {
    const auto = !aim && y === G - 28 && posts.find(b => b.x === x); if (auto) { const r = RING[ring++ % 5]; x += r[0]; y += r[1]; }      /* called by the button: a new angle each time */
    for (const b of posts) if (Math.abs(b.x - x) < 46 && y > G - 84) x = b.x + (x > b.x && b.x + 46 < S.W - 24 || b.x < 72 ? 46 : -46);      /* it never sits on the post */
    x = cap(x, 26, S.W - 26); y = cap(y, 30, G - 22); const ey = y - 5, mid = b => [b.x, cap(ey, G - 47, G - 20)], gap = (b, p) => Math.hypot(Math.max(0, Math.abs(b.x - p[0]) - 8), Math.max(0, G - 54 - p[1], p[1] - G)), by = (p, m) => { const b = posts.reduce((a, c) => gap(c, p) < gap(a, p) ? c : a); return gap(b, p) < m ? b : null; }, n0 = aim && Math.hypot(aim[0] - x, aim[1] - ey); if (n0 > FAR + 12) aim = [x + (aim[0] - x) * (FAR + 12) / n0, ey + (aim[1] - ey) * (FAR + 12) / n0].map(Math.round); /* its gaze only carries so far */ const foe = aim ? by(aim, 14) : by([x, ey], FAR);
    if (!foe) return { x, y, h: null, to: aim ? [aim[0], Math.min(aim[1], S.F)] : [x, y + 28] };
    const c = mid(foe), n = Math.hypot(c[0] - x, c[1] - ey) || 1, u = (c[0] - x) / n, to = [Math.round(c[0] - u * 5), Math.round(c[1] - (c[1] - ey) / n * 5)]; return { x, y, foe, to, dir: Math.abs(u) < .25 ? u * 2 : Math.sign(u) * (.5 + .5 * Math.abs(u)), h: { x: foe.x, y: to[1] } };
  }
  const star = (g, x, y, c, q = hash(x, y) * 4 | 0) => { x |= 0; y |= 0; R(g, x, y, 2, 2, c); R(g, x + (q & 1 ? -1 : 2), y + (q & 2 ? 0 : 1), 1, 1, c); };
  const post = () => layer(36, 60, g => {
    /* oak foot and stake, then a rolled mat bound with rope: this is what swordsmen practise on */
    P(g, [[5, 57], [8, 53], [28, 53], [31, 57]], '#3c2a30'); R(g, 5, 56, 26, 2, '#291b24'); R(g, 8, 53, 20, 1, '#6a4c48'); R(g, 16, 47, 4, 7, '#54393a'); R(g, 16, 47, 1, 7, '#7d5a50');
    flat(g, 11, 8, 14, 41, (x, y) => { const z = (x - 17.6) / 7, e = y - 8 - (1 - z * z) * -1; return Math.abs(z) > 1 || e < 0 ? null : clamp(.8 - Math.abs(z + .42) * .62 + (hash(x, y >> 3) - .5) * .3 + (hash(x * 3, y) > .86 ? -.2 : 0)); }, STRAW, .35);
    for (let i = 0; i < 9; i++) R(g, 11 + hash(i, 2) * 13, 48, 1, 1 + hash(i, 3) * 3, STRAW[2]); E(g, 18, 9, 7, 2.6, STRAW[1]); E(g, 18, 9, 6, 2, STRAW[4]); E(g, 18, 9, 3.6, 1.2, STRAW[2]); R(g, 17, 9, 2, 1, STRAW[0]);
    for (const y of [16, 28, 41]) { R(g, 10, y - 1, 16, 5, '#1e1420'); for (let x = 11; x < 25; x++) { R(g, x, y, 1, 3, (x + y) % 3 ? '#8c3a34' : '#5a2028'); R(g, x, y, 1, 1, (x + y) % 3 ? '#c86a50' : '#8c3a34'); } } P(g, [[22, 18], [27, 24], [25, 26], [21, 20]], '#8c3a34');
  });
  const mood = () => clamp((S.t - moon.full) / 1.1) * clamp((moon.full + 9.5 - S.t) / 2.5), cower = () => clamp((S.t - fear) * 7) * clamp((fear + 1.3 - S.t) * 2);
  return {
    art: { torii, toro, bough, star, STN, RED, INK, MAPLE, GRASS }, verb: 'Strike', tip: 'Eight strikes fill the moon', pace: 1.75,
    size() {
      const { W, H, F, sm } = S, r = rng(12), A = S.A, B = S.B; bits = []; HZ = Math.round(F * .6); SH = F - 13; G = F + 3; mx = Math.round(W * (sm ? .49 : .685)); my = Math.round(HZ * (sm ? .4 : .37));
      const land = layer(W, H, g => {
        ramp(g, 0, 0, W, H, (x, y) => clamp((y + 110) / (HZ + 110)) ** 1.5 * .97 + (fbm(x * .006, y * .03, 3) - .5) * .06, ['#090818', '#110f28', '#1b173c', '#2a2050', '#40285c', '#5e345e', '#824557', '#a55b50']);
        for (let i = 0; i < (B - A) * .55; i++) { const x = A + r() * (B - A), y = -140 + r() * (HZ * .72 + 140), k = r(); R(g, x, y, 1, 1, k > .8 ? '#e6e2ff' : k > .4 ? '#8a84b8' : '#524c7c'); if (k > .985) { R(g, x - 1, y, 3, 1, '#b8b2e4'); R(g, x, y - 1, 1, 3, '#b8b2e4'); R(g, x, y, 1, 1, '#ffffff'); } }
        /* long clouds, their bellies still warm from the sun */ const cl = (x, y) => fbm(x * .0085 + 3, y * .05 + 7, 4) - .54 - Math.abs(y - HZ * .45) / 900; wash(g, 0, 0, W, HZ, (x, y) => clamp(cl(x, y) * 7) * .85, '#2b2148'); wash(g, 0, 0, W, HZ, (x, y) => { const c = cl(x, y); return c > .012 && cl(x, y + 4) < .02 ? clamp((y + 90) / HZ) * .75 : 0; }, '#7a4258');
        for (const [b, a, f, c, c2] of [[.98, 50, .0085, '#3a2752', '#4a3060'], [1, 31, .015, '#291d42', '#382850'], [1.01, 17, .03, '#191430', '#262044']]) for (let x = A; x < B; x++) { const y = Math.round(HZ * b - fbm(x * f + b * 31, b * 40, 4) * a); R(g, x, y, 1, HZ - y + 1, c); if (hash(x, b) > .35) R(g, x, y, 1, 1, c2); }
        wash(g, 0, HZ - 26, W, 27, (x, y) => ((y - HZ + 26) / 27) ** 2 * (.35 + fbm(x * .02, y * .06, 3) * .7), '#5a3a62');
        /* the far shore: cedars and a village with its lights on */ for (let x = A; x < B; x += 2 + r() * 4) { const h = 3 + fbm(x * .03, 5, 3) * 15 + r() * 4; for (let v = 0; v < h; v++) R(g, x - (1 - v / h) * h * .2, HZ - v, (1 - v / h) * h * .4 + 1, 1, '#120e24'); }
        for (let x = A + 12; x < B; x += 26 + r() * 60) for (let i = 0, n = 1 + r() * 3 | 0; i < n; i++) { const u = x + i * 9, h = 5 + r() * 3; P(g, [[u - 5, HZ - h], [u, HZ - h - 4], [u + 5, HZ - h]], '#0e0b1e'); R(g, u - 3, HZ - h, 7, h, '#0e0b1e'); R(g, u - 1, HZ - h + 2, 2, 2, r() > .3 ? '#ffb85c' : '#c8703c'); }
      });
      bg = layer(W, H, g => {
        g.drawImage(land, 0, 0); mirror(g, land, HZ, H, '#0c0a20', .5);
        /* water: the mirror image is cut into flat strokes that widen towards us */ flat(g, 0, HZ, W, H - HZ, (x, y) => { const d = (y - HZ) / (SH - HZ), n = fbm(x * .032 + 9, (y - HZ) * (.85 - d * .3), 3); return n > .6 ? .9 : n < .33 + d * .06 ? .1 : null; }, ['#0f0d26', '#2e2852'], .2); R(g, A, HZ, B - A, 1, '#6b4664');
        /* the gate stands in the lake, on its own broken reflection */ const tx = Math.round(W * (sm ? .72 : .415)), ty = Math.round(HZ + (SH - HZ) * .42), s = sm ? .72 : 1; const im = layer(120, 80, q => torii(q, 60, 74, s, ['#250b1c', '#4a1626', '#70242c', '#963a34'], 0)); g.save(); g.globalAlpha = .5; for (let i = 0; i < 46 * s; i++) { const o = Math.round(Math.sin(i * .9) * (1 + i * .05)); CanvasRenderingContext2D.prototype.drawImage.call(g, im, 0, 73 - i, 120, 1, tx - 60 + o, ty + i, 120, 1); } g.restore(); CanvasRenderingContext2D.prototype.drawImage.call(g, im, tx - 60, ty - 74); for (const d of [-1, 1]) for (const [a, c] of [[7, '#8a83b4'], [4, '#c6c0e6']]) R(g, tx + d * 33 * s - a, ty + (a > 5 ? 1 : 0), a * 2, 1, c);
        /* shore: a dressed kerb, then worn flagstones with moss in the joints */
        flat(g, 0, SH, W, H - SH, (x, y) => { const d = (y - SH + 14) / 18, j = Math.floor(Math.log(d + .3) * 5.2), sft = hash(j, 3), u = (x - W / 2) / d / 30 + sft, i = Math.floor(u), e = u - i, top = Math.floor(Math.log((y - 1 - SH + 14) / 18 + .3) * 5.2) !== j; if (e < .045 || top) return .03; return clamp(.36 + hash(i, j) * .3 + (fbm(x * .07, y * .2, 3) - .5) * .6 + (e < .1 ? .16 : 0) - clamp((y - F) / 90) * .3); }, STN, .3);
        R(g, A, SH - 1, B - A, 1, INK); flat(g, 0, SH, W, 5, (x, y) => X.mod(x, 43) < 1 ? 0 : y === SH ? .98 : clamp(.62 - (y - SH) * .1 + (hash(x / 43 | 0, 5) - .5) * .2), STN, .3); R(g, A, SH + 5, B - A, 1, INK); wash(g, 0, SH, W, H - SH, (x, y) => clamp((fbm(x * .035, y * .11, 3) - .57) * 5) * .8, GRASS[1]);
        for (let i = 0; i < (B - A) / 9; i++) { const x = A + r() * (B - A); tuft(g, x, SH + 1 + r() * 2, 3 + r() * 8, GRASS[1 + (r() * 2 | 0)], GRASS[3]); }
        /* pampas grass at both ends of the bank */ const reed = (x, h, d) => { for (let i = 0; i < h; i++) { const k = i / h, u = x + d * k * k * h * .35; R(g, u, SH + 2 - i, 1, 1, k > .72 ? '#8f80a0' : GRASS[2]); if (k > .72) R(g, u - (i & 1), SH + 2 - i, 2 + (i & 1), 1, i % 3 ? '#b7a5b8' : '#8f80a0'); } }; for (let i = 0; i < (sm ? 8 : 24); i++) { const e = i % 2, u = (r() ** 1.6) * W * .13; reed(e ? W - 2 - u : u + 2, 18 + r() * 24, e ? -1 : 1); }
        lamps = (sm ? [[.06, .82], [.95, .82]] : [[.052, 1.05], [.345, .74], [.742, .74], [.952, 1.05]]).map(([x, s]) => toro(g, Math.round(W * x), s > .8 ? F + 1 : SH + 3, s));
        /* two old maples stand just outside the frame; their own dice, so the page background grows the very same trees */ const t = rng(41); if (sm) bough(g, t, -6, 34, 1, 50, .5); else for (const d of [-1, 1]) old(g, t, d < 0 ? -50 : W + 50, F + 5, -d);
      });
      lit = layer(48, 48, g => { E(g, 24, 24, 21, 21, '#ded8e6'); wash(g, 3, 3, 42, 42, (x, y) => Math.hypot(x - 24, y - 24) < 21 ? clamp((x + y - 46) / 34) * .7 : 0, '#b4acc8'); E(g, 20, 19, 13, 12, '#f6f1ee'); wash(g, 3, 3, 42, 42, (x, y) => Math.hypot(x - 24, y - 24) < 21 && Math.hypot(x - 20, y - 19) < 17 ? .5 : 0, '#f6f1ee'); for (const [a, b, q] of [[-8, -6, 5], [4, 4, 6], [8, -8, 3], [-5, 10, 4], [-13, 4, 2.5], [11, 9, 2.5]]) { E(g, 24 + a, 24 + b, q, q * .82, '#c3bbd2'); E(g, 24 + a + 1, 24 + b + 1, q * .72, q * .55, '#aea5c2'); } });
      dark = layer(48, 48, g => { E(g, 24, 24, 21, 21, '#2c2450'); for (const [a, b, q] of [[-8, -6, 5], [4, 4, 6], [8, -8, 3], [-5, 10, 4]]) E(g, 24 + a, 24 + b, q, q * .82, '#251e46'); });
      strawT = strawT || turn(post(), 18, 57);
      posts = (sm ? [.62] : [.272, .547, .822]).map((x, i) => ({ x: Math.round(W * x), i, a: 0, v: 0, hold: -9, seen: -9 }));
      flies = Array.from({ length: sm ? 9 : 20 }, (_, i) => ({ x: hash(i, 1) * W, y: SH - hash(i, 2) * 60, a: i * 2.3 })); leaf = Array.from({ length: sm ? 4 : 9 }, (_, i) => ({ x: hash(i, 5) * W, y: hash(i, 6) * F, a: i * 1.9, c: MAPLE[2 + i % 3] }));
    },
    spots: () => posts.map(b => [b.x, G - 28]),
    /* where an effect goes. Aimed at a post: from the left, from below or overhead, and its hit strip lands on the post. No post there: it plays on the spot. The owl sits exactly where it is called and its gaze reaches a post that is near enough, or the way you drag, at any angle; with nothing in reach it burns the ground right in front of it. */
    place(f, x, y, aim) {
      const e = S.FX[f]; if (e.aimed) return perch(x, y, aim); const b = posts.reduce((a, c) => Math.abs(c.x - x) < Math.abs(a.x - x) ? c : a), T = G - 60, [px] = e.at, [cx, cy] = e.hc;
      if (Math.abs(b.x - x) < 42 && y > G - 104) return { x: e.aim === 'right' ? b.x - 42 : e.aim === 'under' ? b.x - px + 32 : b.x, y: T + 32 + (e.aim === 'under' ? 2 : e.aim === 'above' ? -42 : 0), h: { x: b.x - cx + 32, y: T + (cy > 40 ? 60 : 32) - cy + 32 }, foe: b, under: e.aim === 'under' };
      if (e.aim === 'under') y = T + 34; return { x, y, h: null };
    },
    hit(s) {
      const e = S.FX[s.f], b = s.foe; if (e.id === 'oni_mask') fear = S.t; if (!b) return; b.seen = S.t; if (e.react === 'hold') b.hold = S.t; else if (e.react === 'stagger') b.v += e.hits ? (s.pass % 2 ? -3.8 : 3.8) : 5.4 * (s.dir ?? 1);
      if (!s.pass && S.t - moon.full > 11) { moon.n++; if (moon.n >= 8) { moon.n = 8; moon.full = S.t; } }
      if (e.react !== 'none') for (let i = 0; i < 17; i++) bits.push({ x: b.x - 6 + Math.random() * 12, y: G - 14 - Math.random() * 34, u: (e.aim === 'under' ? Math.random() - .5 : (.25 + Math.random()) * (s.pass % 2 || s.dir < 0 ? -1 : 1)) * 62, v: -26 - Math.random() * 56, t: S.t, l: .7 + Math.random() * .8, a: Math.random() * 6, c: STRAW[2 + i % 3] }); if (bits.length > 120) bits.splice(0, bits.length - 120);
    },
    tick(dt) {
      if (moon.n === 8 && S.t - moon.full > 11) moon.n = 1; moon.v += (moon.n / 8 - moon.v) * Math.min(1, dt * (moon.n === 1 ? 1.1 : 3.2));
      for (const b of posts) for (let i = 0; i < 4; i++) { const h = dt / 4; b.v += (-b.a * 190 - b.v * 6.2) * h; b.a += b.v * h; } bits = bits.filter(b => S.t - b.t < b.l);
    },
    back(g) {
      const W = S.W, m = mood(), v = moon.v; g.drawImage(bg, 0, 0); if (S.wide) { for (const [x, y, s] of lamps) lamp(g, x, y, s, .7); return; }
      /* moon */ if (v > .1) X.halo(g, mx, my, 62, '#6a5f9c', v * .6 + m * .35); const D = CanvasRenderingContext2D.prototype.drawImage; D.call(g, dark, mx - 24, my - 24); for (let i = -21; i < 21; i++) { const h = Math.sqrt(21 * 21 - (i + .5) ** 2), t = Math.round(h * Math.cos(Math.PI * clamp(v))), n = Math.round(h) - t; if (n > 0) D.call(g, lit, 24 + t, 24 + i, n, 1, mx + t, my + i, n, 1); }
      /* its path on the water, in short strokes that come and go */ for (let y = HZ + 2; y < SH - 2; y++) { const d = (y - HZ) / (SH - HZ), w = (5 + d * 15) * (.45 + v * .55); for (let i = 0; i < 2; i++) { const k = Math.sin(S.t * (1.3 + i * .37) + y * 1.7 + i * 2.4); if (k < .25 - v * .7) continue; const l = Math.max(2, w * (.3 + .5 * k)), x = mx + (hash(y, i) - .5) * w * .9 + Math.sin(S.t * .6 + y) * 1.2; R(g, x - l / 2, y, l, 1, k > .8 && v > .3 ? '#cfc6e4' : i ? '#6a6096' : '#8b81b4'); } }
      for (let i = 0; i < W / 22; i++) { const y = HZ + 4 + hash(i, 4) * (SH - HZ - 8), k = Math.sin(S.t * .9 + i * 2.7); if (k > .3) { const l = 3 + (y - HZ) * .16 * k; R(g, X.mod(hash(i, 8) * W + S.t * (2 + hash(i, 9) * 2), W) - l / 2, y, l, 1, '#4b4272'); } }
      /* stone keeps a trace of everything bright that happens above it */ for (const s of S.shots) { const k = S.frame(s); if (k < 0) continue; const l = S.lum(s.f, k), c = S.PAL[s.p].c, x = s.to ? s.x : s.x - 32 + l.cx; X.halo(g, x, s.y - 32 + l.cy, 54, c[3], l.e * .5); g.save(); g.beginPath(); g.rect(0, G + 1, W, S.H); g.clip(); g.globalAlpha = .2; g.translate(0, G * 2 + 2); g.scale(1, -1); S.draw(g, s, k); g.restore(); if (s.to) X.halo(g, ...s.to, 44, c[4], l.e * .6); }
      for (const [i, [x, y, s]] of lamps.entries()) lamp(g, x, y, s, (.36 + m * .64 + Math.sin(S.t * 5 + i * 2) * .03 + Math.sin(S.t * 11.3 + i) * .02) * (1 - cower() * .8));
    },
    mid(g) {
      for (const b of posts) { const q = S.t - b.hold, sh = q < .42 ? [2, -2, 1, -1][q * 30 & 3] : 0, c = strawT(Math.max(-.5, Math.min(.5, b.a)) + (cower() && S.t - b.seen < 1.4 ? Math.sin(S.t * 60) * .03 : 0)); E(g, b.x + 1, G + 1, 17, 2.4, '#0b0918'); g.drawImage(c.c, b.x + c.x + sh, G + c.y); }
    },
    front(g) {
      const m = mood(); for (const b of bits) { const k = S.t - b.t, x = b.x + b.u * k * (1 - k * .3), y = Math.min(G + 2, b.y + b.v * k + 88 * k * k), a = b.a + k * 7, d = y >= G + 2 ? [3, 0] : [Math.cos(a) * 3, Math.sin(a) * 3]; line(g, x, y, x + d[0], y + d[1], b.c); }
      for (const l of leaf) { const y = X.mod(l.y + S.t * 9, S.F + 20) - 8, x = X.mod(l.x + S.t * 5 + Math.sin(S.t * 1.3 + l.a) * 15, S.W), k = Math.cos(S.t * 2.1 + l.a); if (Math.abs(k) > .4) star(g, x, y, l.c, l.a * 3 | 0); else R(g, x - 1, y, 3, 1, l.c); }
      for (const f of flies) { const k = Math.sin(S.t * 1.9 + f.a * 3) * .5 + .5 - (1 - m) * .55; if (k <= 0) continue; const x = X.mod(f.x + Math.sin(S.t * .45 + f.a) * 24, S.W), y = f.y + Math.sin(S.t * .7 + f.a * 1.6) * 9 - m * 26; X.halo(g, x, y, 7, '#ffd070', k * .7); R(g, x, y, 1, 1, k > .4 ? '#fff4c4' : '#c8944c'); }
    }
  };
  function lamp(g, x, y, s, k) { if (k <= 0) return; X.halo(g, x, y, Math.round(26 * s + k * 26), '#ff9a44', k * .85); const w = Math.round(3 * s), h = Math.round(3.5 * s); R(g, x - w, y - h, w * 2, h * 2, k > .55 ? '#ffc061' : '#d87f3e'); R(g, x - w + 1, y - h + 1 + (k < .55 ? 2 : 0), w * 2 - 2, h * 2 - 2 - (k < .55 ? 2 : 0), k > .55 ? '#ffe9ac' : '#ffb458'); R(g, x - 1, y + h - 4, 2, 3, '#fffbe6'); }
};
