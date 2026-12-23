/* The Lake Stage: instruments resting on a wooden deck under a black moon. The ones that play in the current track wake up. */
window.STAGE = X => {
  const { R, E, P, line, ramp, wash, fbm, hash, clamp, mod, layer, rng, halo, sprite, bay } = X;
  const SKY = {
    night: { s: ['#070b1e', '#0c1734', '#143058', '#235078', '#417f98', '#86b9ac'], m: ['#0e2440', '#0a182e', '#060e1e'], rim: '#d6f2e2', warm: '#ffc873' },
    dawn: { s: ['#1b2150', '#383a76', '#6b5590', '#ac6c8e', '#dd9484', '#f3c894'], m: ['#5d4a7c', '#3c3262', '#211c42'], rim: '#ffe9c4', warm: '#ffd08a' },
    forest: { s: ['#05171a', '#0a2a2b', '#12443e', '#22654f', '#4b8d62', '#a0c280'], m: ['#143f3b', '#0c2a2b', '#06181b'], rim: '#e4f5c0', warm: '#ffd479' },
    violet: { s: ['#0a0718', '#1a1034', '#341c57', '#572d78', '#844a96', '#c884b0'], m: ['#2e1a4c', '#1c1034', '#0e081e'], rim: '#f6d6f0', warm: '#ffbf7a' },
    ember: { s: ['#120611', '#280c1e', '#501527', '#86272a', '#bd4a30', '#e8984a'], m: ['#481624', '#2a0d1b', '#15070f'], rim: '#ffe0a8', warm: '#ffb45a' },
    rain: { s: ['#0d121c', '#1a2534', '#2d3d50', '#48606f', '#738a94', '#aab8b4'], m: ['#2a3a4a', '#1a2633', '#0e1620'], rim: '#e2ece6', warm: '#f4c58a' },
    chip: { s: ['#08061c', '#150f40', '#281c72', '#40349c', '#3d72c2', '#62c0d8'], m: ['#201a60', '#140f40', '#0a0824'], rim: '#c8f6ff', warm: '#ff9ed0' } };
  const INK = '#0b0912', WOOD = ['#2a120c', '#4a2012', '#74361a', '#9c5426', '#c47c3c', '#e6ac64'], RED = ['#2c0c0c', '#54170f', '#842a14', '#b2481e', '#d87434', '#f2ac64'], GOLD = ['#3c240c', '#6e4614', '#a8741e', '#d8a834', '#f4d86c', '#fff6c0'], COP = ['#34140e', '#642a18', '#984822', '#c87034', '#eca45c', '#ffdca4'], BLK = ['#0c0b14', '#171624', '#272638', '#40405a', '#6e7290', '#b4bcd4'], SKIN = ['#8a7a5c', '#b8a680', '#dccfa8', '#f4ecd0'], STEEL = ['#23263a', '#474d66', '#7c86a0', '#bcc8d8', '#f0f8ff'];
  const shape = (g, x0, y0, w, h, inside, tone, cols) => ramp(g, x0, y0, w, h, (x, y) => inside(x + .5, y + .5) ? clamp(tone(x + .5, y + .5), 0, .999) : null, cols);
  const ell = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
  /* violin family, seen from the front. u = half width of the lower bout, top/bot = body ends */
  const fiddle = (g, cx, top, bot, u, neck, cols) => {
    const h = bot - top, hw = y => { const k = (y - top) / h; if (k < 0 || k > 1) return 0; const up = .8 * Math.sqrt(Math.max(0, 1 - ((k - .24) / .245) ** 2)), lo = Math.sqrt(Math.max(0, 1 - ((k - .73) / .275) ** 2)); return u * Math.max(k < .5 ? up : 0, k > .45 ? lo : 0, k > .3 && k < .62 ? .56 : 0); };
    shape(g, cx - u - 1, top, u * 2 + 2, h + 1, (x, y) => Math.abs(x - cx) < hw(y), (x, y) => { const w = hw(y) || 1, d = (x - cx) / w; return .72 - Math.abs(d + .3) * .36 - (d > .55 ? .2 : 0) + (hash(Math.floor(x), 3) - .5) * .14 - (y - top) / h * .12; }, cols);
    for (let y = top | 0; y < bot; y++) { const w = Math.round(hw(y + .5)); if (w > 2) { R(g, cx - w, y, 1, 1, cols[5]); R(g, cx + w - 1, y, 1, 1, cols[1]); } }
    const k = u / 10; for (const s of [-1, 1]) { const a = cx + s * 4 * k, y = top + h * .47; line(g, a, y, a + s * 1.4 * k, y + h * .17, cols[0]); if (u > 7) { R(g, a - s, y - 1, 2, 1, cols[0]); R(g, a + s * 1.4 * k, y + h * .17, 2, 1, cols[0]); } }
    R(g, cx - 1, top - neck, 3, neck + h * .3, INK); R(g, cx - 1, top - neck, 1, neck + h * .3, BLK[3]); R(g, cx - 2 * k - 1, top + h * .57, 4 * k + 3, u > 7 ? 2 : 1, SKIN[2]); P(g, [[cx - 1, top + h * .66], [cx + 2, top + h * .66], [cx + 3, top + h * .92], [cx - 2, top + h * .92]], INK); R(g, cx, top - neck, 1, neck + h * .66, STEEL[3]); if (u > 7) R(g, cx + 1, top + h * .3, 1, h * .36, STEEL[2]);
    const q = u > 7 ? 2 : 1; R(g, cx - q, top - neck - 5 * q, q * 2 + 1, 5 * q, cols[2]); E(g, cx + .5, top - neck - 5 * q, q + 1, q, cols[4]); for (const [s, i] of [[-1, 1], [1, 2], [-1, 3], [1, 4]]) R(g, cx + (s < 0 ? -q - 2 : q + 1), top - neck - i * q, 2, 1, INK); };
  const D = {
    piano: [92, 74, 'mid', ['piano', 'harpsichord'], g => {
      // lid, harp plate, rim, keyboard, legs
      P(g, [[30, 30], [84, 30], [73, 4], [66, 1], [38, 9]], BLK[1]); shape(g, 30, 1, 56, 30, (x, y) => y < 29 && y > 1 && x > 32 + (30 - y) * .28 && x < 83 - (30 - y) * .4 && y > 9 - (x - 38) * .28, (x, y) => .2 + (x - 30) / 90 + (fbm(x * .1, y * .2, 2) - .5) * .3 + (Math.abs(x - y - 40) < 3 ? .34 : 0), BLK); line(g, 38, 9, 66, 1, BLK[5]); line(g, 66, 1, 73, 4, BLK[4]); line(g, 73, 4, 84, 30, BLK[3]);
      line(g, 58, 30, 62, 14, WOOD[2], 2);
      P(g, [[14, 30], [84, 30], [88, 34], [10, 34]], GOLD[2]); for (let i = 20; i < 84; i += 4) line(g, i, 31, i - 2, 34, GOLD[4]); R(g, 14, 30, 70, 1, GOLD[1]);
      shape(g, 6, 34, 84, 14, (x, y) => x > 8 && x < 89 - Math.max(0, y - 42) * .8, (x, y) => (y < 36 ? .92 : .34 - (y - 34) * .016) + (x < 30 ? .1 : 0) + (Math.abs(x - 62 - (y - 34) * .7) < 5 ? .2 : 0), BLK);
      R(g, 1, 40, 26, 3, SKIN[3]); R(g, 1, 43, 26, 2, SKIN[1]); for (let i = 3; i < 26; i += 2) if (mod(i, 14) !== 1 && mod(i, 14) !== 7) R(g, i, 40, 1, 2, INK); R(g, 0, 45, 28, 4, BLK[2]); R(g, 0, 45, 28, 1, BLK[4]); R(g, 8, 28, 16, 8, BLK[2]); R(g, 8, 28, 16, 1, BLK[4]); R(g, 11, 30, 10, 6, SKIN[2]); R(g, 13, 31, 6, 1, SKIN[0]); R(g, 13, 33, 6, 1, SKIN[0]);
      for (const x of [10, 44, 76]) { R(g, x, 48, 4, 21, BLK[1]); R(g, x, 48, 1, 21, BLK[4]); R(g, x - 1, 52, 6, 2, BLK[3]); E(g, x + 2, 70.5, 2, 2, GOLD[3]); } line(g, 30, 49, 30, 66, GOLD[2]); line(g, 33, 49, 33, 66, GOLD[2]); R(g, 28, 65, 8, 2, GOLD[3]); }],
    harp: [48, 82, 'mid', ['harp'], g => {
      for (let i = 0; i < 13; i++) { const x = 12 + i * 2.2, a = 10 + Math.sin(i / 12 * Math.PI) * 5 + i * .35, b = 72 - i * 3.9; line(g, x, a, x, b, i % 7 === 0 ? '#e0685c' : i % 7 === 3 ? '#8ca4e0' : STEEL[3]); }
      R(g, 6, 9, 5, 64, GOLD[2]); R(g, 6, 9, 2, 64, GOLD[4]); R(g, 10, 9, 1, 64, GOLD[1]); for (const y of [14, 18, 62, 66]) R(g, 5, y, 7, 2, GOLD[5]);
      for (let i = 0; i <= 60; i++) { const k = i / 60, x = 8 + k * 33, y = 8 + Math.sin(k * Math.PI * 1.15) * 7 - k * 3 + (k > .8 ? (k - .8) * 22 : 0); R(g, x, y - 1, 3, 5, GOLD[k < .5 ? 3 : 2]); R(g, x, y - 1, 2, 1, GOLD[5]); R(g, x, y + 3, 2, 1, GOLD[1]); }
      E(g, 8, 6, 5, 5, GOLD[2]); E(g, 7, 5, 3, 3, GOLD[4]); E(g, 8, 6, 1, 1, GOLD[0]);
      P(g, [[39, 12], [44, 14], [20, 76], [8, 76]], GOLD[2]); line(g, 40, 13, 10, 75, GOLD[4], 2); line(g, 44, 14, 21, 75, GOLD[1], 2); for (let i = 1; i < 7; i++) R(g, 41 - i * 4.1, 16 + i * 8.4, 2, 2, GOLD[0]); R(g, 3, 73, 24, 6, GOLD[2]); R(g, 3, 73, 24, 1, GOLD[5]); R(g, 3, 77, 24, 2, GOLD[1]); }],
    bass: [36, 92, 'low', ['double bass', '8-bit bass'], g => { fiddle(g, 17, 34, 82, 15, 24, WOOD); R(g, 17, 82, 1, 8, STEEL[2]); }],
    cello: [28, 70, 'mid', ['cello', 'viola'], g => { fiddle(g, 13, 27, 62, 10.5, 17, RED); R(g, 13, 62, 1, 6, STEEL[3]); }],
    violin: [22, 56, 'high', ['violin'], g => { R(g, 10, 30, 2, 22, BLK[3]); line(g, 11, 48, 4, 54, BLK[3]); line(g, 11, 48, 18, 54, BLK[3]); R(g, 6, 35, 10, 2, BLK[4]); fiddle(g, 10, 14, 36, 6.6, 7, RED); line(g, 19, 6, 17, 40, WOOD[4]); line(g, 20, 7, 18, 40, SKIN[3]); }],
    zither: [84, 30, 'high', ['zither', 'strumstick'], g => {
      for (const x of [12, 66]) { P(g, [[x, 16], [x + 5, 16], [x + 8, 28], [x + 5, 28]], WOOD[1]); P(g, [[x + 2, 16], [x + 7, 16], [x, 28], [x - 3, 28]], WOOD[2]); }
      shape(g, 1, 6, 82, 12, (x, y) => y > 8 - Math.sin((x - 1) / 82 * Math.PI) * 2.5 && y < 17 && x > 2 && x < 82, (x, y) => (y < 11 ? .82 : y < 14 ? .58 : .24) + (fbm(x * .06, y * .9, 3) - .5) * .5, WOOD); R(g, 2, 9, 4, 8, INK); R(g, 78, 9, 4, 8, INK); R(g, 6, 9, 1, 8, GOLD[4]); R(g, 77, 9, 1, 8, GOLD[4]);
      line(g, 6, 7, 78, 7, STEEL[3]); line(g, 6, 9, 78, 9, STEEL[2]); for (let i = 0; i < 9; i++) { const x = 14 + i * 6.4; P(g, [[x - 2, 11 - i * .12], [x + 2, 11], [x, 5]], SKIN[3]); } }],
    marimba: [82, 48, 'mid', ['marimba', 'xylophone', 'vibraphone', 'balafon', 'kalimba'], g => {
      for (let i = 0; i < 15; i++) { const x = 6 + i * 4.8, h = 25 - i * 1.25 - (i > 7 ? 0 : (7 - i) * .5); R(g, x, 15, 4, h, STEEL[1]); R(g, x, 15, 1, h, STEEL[3]); R(g, x + 3, 15, 1, h, STEEL[0]); }
      line(g, 4, 14, 8, 45, BLK[3], 2); line(g, 78, 14, 74, 45, BLK[3], 2); R(g, 6, 40, 70, 2, BLK[2]); E(g, 8, 46, 1.5, 1.5, BLK[4]); E(g, 74, 46, 1.5, 1.5, BLK[4]);
      R(g, 3, 6, 76, 1, SKIN[1]); R(g, 3, 12, 76, 1, SKIN[1]); for (let i = 0; i < 15; i++) { const x = 4 + i * 5, a = i * .16; R(g, x, 4 + a, 4, 11 - a * 2, RED[2]); R(g, x, 4 + a, 4, 2, RED[4]); R(g, x, 4 + a, 1, 11 - a * 2, RED[3]); }
      for (let i = 0; i < 13; i++) if (![2, 6, 9].includes(i)) { R(g, 7 + i * 5, 1, 3, 5, RED[1]); R(g, 7 + i * 5, 1, 3, 1, RED[4]); } line(g, 30, 0, 44, 9, SKIN[1]); E(g, 45, 9, 2, 2, '#c8506a'); line(g, 60, 1, 50, 9, SKIN[1]); E(g, 49, 9.5, 2, 2, '#c8506a'); }],
    horn: [38, 52, 'mid', ['French horn', 'trombone', 'tuba'], g => {
      R(g, 18, 34, 2, 14, BLK[3]); line(g, 19, 44, 9, 51, BLK[3], 2); line(g, 19, 44, 29, 51, BLK[3], 2);
      const rg = (cx, cy, r, w) => shape(g, cx - r - 1, cy - r - 1, r * 2 + 3, r * 2 + 3, (x, y) => { const d = Math.hypot(x - cx, y - cy); return d < r && d > r - w; }, (x, y) => .5 - ((x - cx) + (y - cy) * 1.4) / r * .3 + (Math.hypot(x - cx, y - cy) > r - 1.2 ? -.16 : .1), GOLD);
      rg(17, 18, 14, 4); rg(18, 19, 8, 3); rg(13, 16, 5, 2); shape(g, 16, 16, 22, 22, (x, y) => ell(x, y, 27, 27, 10, 10), (x, y) => { const d = Math.hypot(x - 27, y - 27) / 10; return d > .84 ? .96 : d > .45 ? .62 - (x - y) * .025 : .14; }, GOLD); for (let i = 0; i < 3; i++) { R(g, 11 + i * 4, 16, 3, 9, GOLD[3]); R(g, 11 + i * 4, 16, 1, 9, GOLD[5]); R(g, 11 + i * 4, 14, 3, 2, STEEL[4]); } line(g, 7, 7, 1, 2, GOLD[4], 2); R(g, 0, 0, 3, 3, STEEL[4]); }],
    trumpet: [18, 46, 'high', ['trumpet'], g => { R(g, 8, 30, 2, 14, BLK[3]); R(g, 3, 43, 12, 2, BLK[3]); P(g, [[6, 24], [11, 24], [16, 34], [1, 34]], GOLD[3]); R(g, 1, 34, 16, 2, GOLD[5]); line(g, 3, 33, 7, 25, GOLD[5]); R(g, 7, 4, 3, 21, GOLD[3]); R(g, 7, 4, 1, 21, GOLD[5]); R(g, 11, 8, 2, 15, GOLD[2]); R(g, 4, 10, 2, 13, GOLD[2]); R(g, 4, 9, 9, 2, GOLD[4]); R(g, 4, 22, 9, 2, GOLD[1]); for (const y of [12, 15, 18]) { R(g, 6, y, 8, 2, GOLD[4]); R(g, 14, y, 2, 2, STEEL[4]); } R(g, 7, 1, 3, 3, STEEL[4]); }],
    timpani: [44, 46, 'low', ['timpani', 'percussion'], g => { for (const x of [6, 21, 35]) line(g, x + 1, 22, x + (x < 20 ? -3 : x > 30 ? 4 : 1), 43, BLK[3], 2); shape(g, 2, 8, 40, 32, (x, y) => y > 11 && ell(x, y, 22, 11, 19, 27), (x, y) => .7 - Math.abs((x - 14) / 26) * .55 - (y - 10) / 60 + (Math.abs(x - 12) < 2 ? .24 : 0) + (fbm(x * .3, y * .3, 2) - .5) * .16, COP); E(g, 22, 10, 21, 6, STEEL[2]); E(g, 22, 9, 20, 5, SKIN[2]); E(g, 20, 8, 14, 3, SKIN[3]); for (let i = 0; i < 6; i++) { const x = 4 + i * 7; R(g, x, 12 + Math.sin((i + .5) / 6 * Math.PI) * 4, 2, 6, STEEL[3]); } R(g, 20, 38, 6, 4, BLK[2]); }],
    drum: [56, 60, 'low', ['percussion'], g => { line(g, 10, 30, 4, 57, WOOD[1], 3); line(g, 46, 30, 52, 57, WOOD[1], 3); line(g, 14, 57, 42, 57, WOOD[1], 3); line(g, 9, 31, 3, 56, WOOD[4]); E(g, 28, 26, 25, 25, WOOD[1]); shape(g, 2, 0, 52, 52, (x, y) => Math.hypot(x - 28, y - 26) < 25, (x, y) => { const d = Math.hypot(x - 28, y - 26); return d > 23 ? .5 - (x + y - 54) * .012 : d > 20 ? .24 : .9; }, RED); shape(g, 6, 4, 44, 44, (x, y) => Math.hypot(x - 28, y - 26) < 20, (x, y) => .92 - Math.hypot(x - 22, y - 20) / 46 + (fbm(x * .12, y * .12, 3) - .5) * .3, SKIN); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; R(g, 27.5 + Math.cos(a) * 21.6, 25.5 + Math.sin(a) * 21.6, 2, 2, GOLD[4]); }
      /* the shop's crescent on the drum head */ shape(g, 12, 10, 32, 32, (x, y) => Math.hypot(x - 28, y - 26) < 12 && Math.hypot(x - 31, y - 24) > 9.6, () => 0, [BLK[1], BLK[1]]); }],
    winds: [30, 56, 'high', ['clarinet', 'flute', 'oboe', 'bassoon', 'ocarina', 'harmonica'], g => { R(g, 2, 50, 26, 4, WOOD[1]); R(g, 2, 50, 26, 1, WOOD[4]); const st = (x, y, w, c, k) => { R(g, x, y, w, 50 - y, c[1]); R(g, x, y, 1, 50 - y, c[4]); for (let i = y + 6; i < 46; i += 4) R(g, x + 1, i, w - 1, 1, k); }; st(4, 8, 3, STEEL, STEEL[4]); R(g, 3, 16, 5, 1, STEEL[4]); st(13, 3, 4, BLK, STEEL[4]); P(g, [[12, 45], [18, 45], [20, 50], [10, 50]], BLK[2]); R(g, 14, 0, 2, 4, SKIN[2]); st(22, 14, 3, WOOD, GOLD[4]); R(g, 23, 9, 1, 5, SKIN[2]); P(g, [[21, 46], [26, 46], [27, 50], [20, 50]], WOOD[3]); }],
    console: [44, 50, 'high', ['8-bit pulse lead'], g => { R(g, 3, 32, 38, 17, WOOD[2]); for (const y of [32, 38, 44]) { R(g, 3, y, 38, 1, WOOD[4]); R(g, 3, y + 5, 38, 1, WOOD[0]); } R(g, 5, 1, 34, 30, SKIN[1]); R(g, 5, 1, 34, 2, SKIN[3]); R(g, 5, 28, 34, 3, SKIN[0]); R(g, 8, 4, 22, 21, INK); R(g, 10, 6, 18, 17, '#16283a'); R(g, 32, 6, 4, 4, SKIN[0]); R(g, 32, 12, 4, 4, SKIN[0]); for (let y = 19; y < 26; y += 2) R(g, 32, y, 5, 1, SKIN[0]); }],
    organ: null };
  delete D.organ;
  const SP = {}; for (const k in D) { const [w, h, band, inst, draw] = D[k], c = sprite(w + 4, h + 4, g => { g.translate(0, 0); draw(shift(g)); }, INK); SP[k] = { c, w: w + 4, h: h + 4, band, inst }; }
  function shift(g) { return g; }
  /* name, x from the middle, depth row (0 = back) */
  const WIDE = [['timpani', -196, 0], ['bass', -150, 0], ['marimba', 58, 0], ['drum', 128, 0], ['harp', 178, 0], ['zither', -174, 1], ['winds', -112, 1], ['cello', -82, 1], ['piano', -24, 1], ['violin', 38, 1], ['horn', 70, 1], ['trumpet', 99, 1], ['console', 206, 1]];
  const TIGHT = [['timpani', -124, 0], ['bass', -84, 0], ['drum', 66, 0], ['harp', 116, 0], ['zither', -104, 1], ['cello', -52, 1], ['piano', 6, 1], ['horn', 70, 1], ['violin', 100, 1]];
  const S = { on: [], lv: { low: 0, mid: 0, high: 0 }, prog: 0, joint: 0, chip: 0 }; let foot = null, W, H, cx, back, front, lip, hz, items, sets = {}, cur = 'night', old = null, mixT = 1, lamps = [], motes = [], snap, sg, small, moon, deck, deep = {};
  const build = k => sets[k] = sets[k] || (page && k === 'night' ? layer(W, H, g => g.drawImage(PLATE.sky, 0, 0)) : layer(W, H, g => { paintSky(g, k); if (page) g.drawImage(rimSky, 0, 0); }));
  const paintSky = (g, k) => {
    const c = SKY[k], [mx, my, mr] = moon, r = rng(7);
    ramp(g, 0, 0, W, hz + 2, (x, y) => { const v = y / hz, d = Math.hypot(x - mx, (y - my) * 1.15) / 150; return clamp(v ** 1.35 * .78 + .06 + Math.max(0, .34 - d * .34) + (fbm(x * .012, y * .045 + 3, 4) - .5) * .3); }, c.s);
    for (let i = 0; i < W * .32; i++) { const x = r() * W | 0, y = r() ** 1.5 * hz * .72 | 0; if (Math.hypot(x - mx, y - my) > mr + 10) R(g, x, y, 1, 1, r() > .75 ? c.rim : c.s[4]); }
    /* the black moon: a dark disc with light spilling around the edge */
    halo(g, mx, my, mr * 2.5 | 0, c.rim, .5); halo(g, mx, my, mr * 1.6 | 0, c.rim, .6); E(g, mx, my, mr + 2, mr + 2, c.rim); shape(g, mx - mr - 1, my - mr - 1, mr * 2 + 3, mr * 2 + 3, (x, y) => Math.hypot(x - mx, y - my) < mr, (x, y) => (fbm(x * .09, y * .09, 4) - .3) * .9 + ((x - mx) - (y - my)) / mr * .12, [c.s[0], c.s[0], c.s[1], c.s[2]]); E(g, mx - 1.5, my + 1.5, 0, 0, c.s[0]);
    /* thin cloud bars in front of it */
    ramp(g, 0, 0, W, hz, (x, y) => { const q = Math.hypot(x - mx, (y - my) * 1.3) / mr, n = fbm(x * .011 + 40, y * .085, 4) - .5 + (y / hz - .55) * .24 - clamp(1.75 - q) * (y > my + mr * .45 ? .1 : .5); return n > .1 ? clamp(.3 + n * 1.3) : null; }, [c.s[2], c.s[3], c.s[4]]);
    /* two ridges, then a treeline with fir tops */
    for (const [b, a, f, q, m] of [[26, 34, .012, 11, 0], [12, 24, .021, 5, 1]]) for (let x = 0; x < W; x++) { const h = b + fbm((x - cx) * f + q, q, 4) * a; R(g, x, hz - h, 1, h + 1, c.m[m]); if (m === 0 && hash(x, 1) > .35) R(g, x, hz - h, 1, 1, c.s[3]); }
    ramp(g, 0, hz - 26, W, 26, (x, y) => (y - hz + 26) / 26 > .35 + bay(x, y) * .9 ? .9 : null, [c.s[3], c.s[3], c.s[3]]);
    for (let x = -6; x < W + 6; x += 3 + r() * 4) { const d = Math.abs(x - cx) / (W / 2), h = 7 + r() * 9 + d * 16; for (let y = 0; y < h; y++) { const w = (y / h) * h * .27 + (y % 4) * .5; R(g, x - w, hz - h + y, w * 2 + 1, 1, c.m[2]); } } R(g, 0, hz - 3, W, 4, c.m[2]);
    /* far water */
    ramp(g, 0, hz, W, lip - hz + 1, (x, y) => clamp(.2 + (1 - Math.abs(x - mx) / 210) * .4 - (y - hz) / 90 + (hash(Math.floor(x / 9), y) - .5) * .34), [c.s[0], c.s[1], c.s[2], c.s[3]]);
    for (let y = hz + 1; y < lip; y++) { const w = 5 + hash(y, 2) * mr * .9; if (hash(y, 5) > .25) R(g, mx - w + (hash(y, 8) - .5) * 9, y, w * 1.7, 1, hash(y, 9) > .5 ? c.rim : c.s[5]); } };
  /* deck boards; the page picture draws its boardwalk with the same function, so the two meet without a seam */
  const DW = ['#1c0f14', '#33191a', '#532a22', '#7a4530', '#a66a42', '#cf9a62'], boards = (g, cx, L, Rr, lip) => { const WD = DW, top = lip - 38, X0 = Math.floor(L - 12), half = (Rr - L) / 2;
    ramp(g, X0, top, Rr - L + 24, 38, (x, y) => { const k = (y - top) / 38, l = L - 12 * k + 6, q = Rr + 12 * k - 6, u = x - cx; if (x < l || x > q) return null; const v = u / (.82 + k * .2) / 13, b = Math.floor(v), e = mod(v, 1); if (e < .075) return .06; const j = mod(k * 3 + hash(b, 4) * 3, 1.5); if (j < .035) return .1; return clamp(.36 + hash(b, 2) * .2 + (fbm(u * .5, y * .07 - lip * .07 + b * 7, 3) - .5) * .46 + k * .06 - Math.min(1, Math.abs(u) / 420) * .1); }, WD);
    R(g, L - 6, lip, Rr - L + 12, 2, WD[5]); R(g, L - 6, lip + 2, Rr - L + 12, 5, WD[2]); R(g, L - 6, lip + 6, Rr - L + 12, 1, WD[0]); for (let x = cx + Math.ceil((L - cx) / 34) * 34; x < Rr; x += 34) { R(g, x, lip + 7, 6, 9, WD[1]); R(g, x, lip + 7, 1, 9, WD[3]); R(g, x + 2, lip + 3, 2, 2, WD[0]); } };
  /* on a store page the frame dissolves into the picture around it: how much of the page shows at this pixel */
  const PLATE = window.PLATE, fit = () => PLATE && PLATE.full && W === PLATE.w && H === PLATE.h && lip === PLATE.floor, edge = (src, side, top) => layer(W, H, g => { g.drawImage(src, 0, 0); const d = g.getImageData(0, 0, W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = clamp(1 - Math.min(x, W - 1 - x) / side), t = top ? clamp(1 - y / top) : 0, m = Math.max(s, t); if (m < .999 && m * m * (3 - 2 * m) <= bay(x, y)) d.data[(y * W + x) * 4 + 3] = 0; } g.putImageData(d, 0, 0); }); let rim = null, rimSky = null, page = false;
  /* the deck, posts and rope, same for every sky */
  const plank = () => layer(W, H, g => {
    const WD = DW; boards(g, cx, cx - small.half, cx + small.half, lip);
    for (const x of small.posts) { R(g, x - 3, small.top - 4, 6, back - small.top + 2, INK); R(g, x - 2, small.top - 3, 4, back - small.top, WD[2]); R(g, x - 2, small.top - 3, 1, back - small.top, WD[5]); R(g, x + 1, small.top - 3, 1, back - small.top, WD[1]); R(g, x - 5, small.top - 6, 10, 3, WD[3]); R(g, x - 5, small.top - 6, 10, 1, WD[5]); R(g, x - 5, back - 4, 10, 4, WD[1]); R(g, x - 5, back - 4, 10, 1, WD[4]); } });
  const LA = [0, 1].map(on => sprite(11, 16, g => { R(g, 4, 1, 3, 2, BLK[2]); shape(g, 1, 3, 9, 10, (x, y) => ell(x, y, 5.5, 8, 4.4, 5.2), (x, y) => (on ? 1 : .55) - Math.abs(x - 4.5) * .1 - (mod(Math.floor(y), 3) === 0 ? .2 : 0), on ? ['#b04a1c', '#e87c2c', '#ffc05a', '#fff2b8'] : ['#32161a', '#5a2822', '#7c3e2c', '#98583a']); R(g, 4, 13, 3, 1, BLK[2]); R(g, 5, 14, 1, 2, on ? '#e87c2c' : '#5a2822'); }, INK));
  return {
    S, SP, SKY,
    size(w, h, floor, tight) {
      W = w; H = h; cx = W / 2 | 0; lip = floor; page = !tight && !!fit(); if (page && !rim) { rim = edge(PLATE.full, 46, 26); rimSky = edge(PLATE.sky, 90, 70); } front = floor - 6; back = floor - 24; hz = floor - 50; sets = {}; motes = []; const half = tight ? 152 : page ? W / 2 + 30 : 226; small = { half, top: Math.max(22, floor - (tight ? 142 : 158)), posts: tight ? [cx - 143, cx + 143] : [cx - 216, cx, cx + 216] };
      moon = tight ? [cx + 62, small.top + 36, 30] : [cx + 4, small.top + 47, 34]; if (!tight) small.posts = [cx - 217, cx - 74, cx + 82, cx + 217];
      items = (tight ? TIGHT : WIDE).map(([k, x, row]) => ({ k, x: cx + x, y: row ? front : back, row, a: 0, hop: 0, v: 0, ...SP[k] })); lamps = []; for (let i = 0; i + 1 < small.posts.length; i++) { const a = small.posts[i], b = small.posts[i + 1], n = Math.round((b - a) / 24); for (let j = 1; j < n; j++) { const k = j / n; lamps.push({ x: a + (b - a) * k, y: small.top + Math.sin(k * Math.PI) * 13 + 2, a: 0 }); } }
      deck = plank(); { const q = deck.getContext('2d'); for (const i of items) wash(q, i.x - i.w / 2 - 3, i.y - 4, i.w + 6, 8, (u, v) => .62 - (((u - i.x) / (i.w * .56)) ** 2 + ((v - i.y) / 4.4) ** 2) * .62, '#140a10'); } deep = {}; snap = layer(W, H, () => { }); sg = snap.getContext('2d'); build(cur); },
    sky(k) { if (k === cur) return; old = cur; cur = k; mixT = 0; build(k); },
    page: () => page, boards,
    /* the outer edge of the page picture, laid over whatever is shown */
    frame(g, a = 1) { if (!page || a <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(rim, 0, 0); g.globalAlpha = 1; },
    play(inst) { S.busy = !!inst; for (const i of items) i.want = !!inst && (i.inst.some(n => inst.includes(n)) || i.k === 'horn' && inst.includes('organ')) && !(inst.includes('8-bit bass') && ['timpani', 'drum'].includes(i.k)); },
    draw(g, t, dt, calm) {
      const c = SKY[cur], lv = S.lv; mixT = Math.min(1, mixT + dt * 1.4); sg.globalAlpha = 1; R(sg, 0, lip, W, H - lip, c.s[0]); sg.drawImage(old && mixT < 1 ? sets[old] || build(old) : sets[cur], 0, 0); if (old && mixT < 1) { sg.globalAlpha = mixT; sg.drawImage(sets[cur], 0, 0); sg.globalAlpha = 1; }
      sg.drawImage(deck, 0, 0);
      /* rope and lanterns: how many are lit shows how far the clip has played */
      for (let i = 0; i + 1 < small.posts.length; i++) { const a = small.posts[i], b = small.posts[i + 1]; for (let x = a + 3; x < b - 2; x++) R(sg, x, small.top + Math.sin((x - a) / (b - a) * Math.PI) * 13, 1, 1, INK); }
      lamps.forEach((l, i) => { const on = !S.busy || S.prog > 0 && i / lamps.length < S.prog; l.a += ((on ? 1 : 0) - l.a) * Math.min(1, dt * 7); if (l.a > .05) halo(sg, l.x, l.y + 8, 24, c.warm, l.a * (.42 + lv.mid * .3)); sg.drawImage(LA[l.a > .5 ? 1 : 0], Math.round(l.x - 5), Math.round(l.y)); });
      for (const row of [0, 1]) for (const i of items) { if (i.row !== row) continue; i.a += ((i.want ? 1 : 0) - i.a) * Math.min(1, dt * 5); i.b = (i.b ?? 1) + ((i.want || !S.busy ? 1 : 0) - (i.b ?? 1)) * Math.min(1, dt * 5); const e = lv[i.band] * i.a, x = Math.round(i.x - i.w / 2); let y = Math.round(i.y - i.h + 4);
        const hop = calm ? 0 : Math.round(clamp((e - .34) * 5, 0, 2));
        if (i.a > .04) { halo(sg, i.x, i.y - i.h * .45, Math.round(Math.max(i.w, i.h) * .8), c.warm, i.a * (.2 + e * .42)); }
        sg.drawImage(i.c, x, y - hop); if (i.b < .97) { sg.globalAlpha = (1 - i.b) * .5; sg.drawImage(i.dk = i.dk || X.tint(i.c, '#130e24'), x, y - hop); sg.globalAlpha = 1; }
        if (i.k === 'console') { const sx = x + 10, sy = y - hop + 6; if (i.a > .3) { R(sg, sx, sy, 18, 17, '#1a3a6a'); for (let k = 0; k < 6; k++) { const q = clamp(Math.round((lv[['low', 'mid', 'high'][k % 3]] * 1.2 + hash(k, Math.floor(t * 9)) * .3) * 12), 1, 15); R(sg, sx + k * 3, sy + 17 - q, 2, q, ['#ff6aa8', '#ffd84a', '#62e0d8'][k % 3]); } } else for (let k = 0; k < 3; k++) R(sg, sx + 3 + k * 5, sy + 8, 2, 2, '#2c4a62'); }
        if (i.a > .5 && !calm && e > .3 && Math.random() < dt * e * 7 && motes.length < 70) motes.push({ x: i.x + (Math.random() - .5) * i.w * .6, y: i.y - i.h * (.4 + Math.random() * .5), v: 12 + Math.random() * 16, t: 0, l: 1.2 + Math.random() * 1.3, s: Math.random() * 9 }); }
      motes = motes.filter(m => (m.t += dt) < m.l); for (const m of motes) { const k = m.t / m.l, x = m.x + (X.vn(m.s, m.t * 1.6) - .5) * 22, y = m.y - m.v * m.t; R(sg, x, y, k < .4 ? 2 : 1, k < .4 ? 2 : 1, k < .25 ? '#fffbe0' : k < .7 ? c.warm : c.s[4]); }
      g.drawImage(snap, 0, 0);
      /* water in front: the deck mirrored row by row, broken into short dashes that change a few times a second */
      const wt = lip + 9, st = calm ? 0 : Math.floor(t * 5); for (let y = wt; y < H; y++) { const d = y - wt, src = Math.max(0, lip + 2 - Math.round(d * 1.7)), o = Math.round((X.vn(y * .55, st * .37) - .5) * (2 + d * .16)); g.drawImage(snap, 0, src, W, 1, o, y, W, 1); }
      g.fillStyle = c.s[0]; g.globalAlpha = .62; g.fillRect(0, wt, W, H - wt); g.globalAlpha = 1; g.drawImage(deep[cur] = deep[cur] || layer(W, H, q => wash(q, 0, wt, W, H - wt, (x, y) => (y - wt) / (H - wt) * .95 - .05, c.s[0])), 0, 0); if (page) g.drawImage(foot = foot || layer(W, H, q => { wash(q, 0, H - 12, W, 12, (x, y) => ((y - H + 13) / 12) ** 1.4, PLATE.column); q.save(); q.beginPath(); q.rect(0, wt, W, H - wt); q.clip(); q.drawImage(rim, 0, 0); q.restore(); }), 0, 0); for (let i = 0; i < 26; i++) { const y = wt + 2 + hash(i, 1) * 34, x = mod(hash(i, 2) * W + Math.floor(st * .5 + i) * (i & 1 ? 1 : -1) * .7, W); if (hash(i, st >> 2) > .45) R(g, x, y, 5 + hash(i, 3) * 14, 1, hash(i, 4) > .6 ? c.s[4] : c.s[3]); }
      R(g, 0, wt - 1, W, 1, c.s[1]);
      g.drawImage(snap, 0, lip, W, 16, 0, lip, W, 16 - 7); } };
};
