(() => {
  const { BAY, busy, FX, PAL, CELL, Field, sheet, blit, sound, ready, calm, mk } = window.KTF, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const S = { f: 0, p: FX[0].pal, snd: false, idle: true }, hero = $('#field'), F = new Field(hero), clock = () => performance.now() / 1000;
  const vis = new Map(), io = new IntersectionObserver(es => es.forEach(e => { vis.set(e.target, e.isIntersecting); }), { rootMargin: '80px' });

  /* start-up is cut into short steps so the page answers taps and scrolling while it gets ready */
  const nap = () => new Promise(r => setTimeout(r));
  ready.then(async () => {
    document.documentElement.classList.add('live');
    const big = $('#big'), B = new Field(big), strip = $('#strip'), wv = $('#wave'), foot = $('#endfield'), E = new Field(foot), demo = $('#demo'), D = new Field(demo); D.mode = 'day'; let run = null, bn = 0, dn = 0;
    const slots = $('#slots'), pals = $('#pals');
    FX.forEach((f, i) => { const b = document.createElement('button'), c = mk(CELL, CELL); b.type = 'button'; b.append(c); b.title = f.name; b.setAttribute('aria-label', f.name); b.onclick = () => { pick(i); volley(); }; slots.append(b); });
    PAL.forEach((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.title = p.name; b.setAttribute('aria-label', p.name + ' palette'); b.innerHTML = [2, 3, 4, 5].map(k => `<i style="background:${p.c[k]}"></i>`).join(''); b.onclick = () => { S.p = i; paint(); volley(); }; pals.append(b); });
    function pick(i) { S.f = i; S.p = FX[i].pal; paint(); }
    function paint() {
      $$('button', slots).forEach((b, i) => { b.setAttribute('aria-pressed', i === S.f); const g = $('canvas', b).getContext('2d'); g.clearRect(0, 0, 64, 64); blit(g, i, i === S.f ? S.p : FX[i].pal, Math.min(FX[i].frames - 1, FX[i].hero + 1), 0, 0); });
      $$('button', pals).forEach((b, i) => b.setAttribute('aria-pressed', i === S.p)); $('#picked').innerHTML = `<b>${FX[S.f].name}</b><span>${PAL[S.p].name}</span>`; drawStrip();
    }
    function shoot(x, y) { if (!F.dolls) return; S.idle = false; F.fire(S.f, S.p, x, y); if (S.snd) sound(S.f, .6); }
    function volley() { if (!F.dolls) return; const d = F.dolls[volley.n = ((volley.n ?? -1) + 1) % F.dolls.length]; shoot(d.x, F.floor - 24); }
    const at = e => { const r = hero.getBoundingClientRect(); return [(e.clientX - r.left) / F.s, (e.clientY - r.top) / F.s]; };
    hero.addEventListener('pointerdown', e => shoot(...at(e)));
    hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') [F.px, F.py] = at(e); });
    addEventListener('pointermove', e => { const x = e.clientX / innerWidth; F.mx = E.mx = x; }, { passive: true }); hero.addEventListener('pointerleave', () => F.px = -1);
    $('#fire').onclick = volley;
    $('#snd').onclick = e => { S.snd = !S.snd; e.currentTarget.setAttribute('aria-pressed', S.snd); e.currentTarget.title = S.snd ? 'Sound is on' : 'Sound is off'; if (S.snd) volley(); };
    $('#mode').onclick = e => { const day = F.mode === 'night'; F.mode = day ? 'day' : 'night'; $('.hero').dataset.mode = F.mode; { const s = day ? 'Switch to night' : 'Switch to day'; e.currentTarget.title = s; e.currentTarget.setAttribute('aria-label', s); } };
    addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName) || !vis.get(hero)) return; const k = '1234567890'.indexOf(e.key); if (k >= 0 && k < FX.length && e.key.length === 1) { pick(k); volley(); } });

    /* ---------- sync bench ---------- */
    const bench = () => FX[S.f];
    function drawStrip() {
      const f = bench(); strip.width = f.frames * CELL; strip.height = CELL; const g = strip.getContext('2d'); g.imageSmoothingEnabled = false;
      g.fillStyle = '#1b3440'; g.fillRect(0, 0, strip.width, CELL); g.fillStyle = '#ffb52e'; g.fillRect(f.hero * CELL, 0, CELL, CELL); g.fillStyle = '#17303a'; g.fillRect(f.hero * CELL + 3, 3, CELL - 6, CELL - 6); g.drawImage(sheet(S.f, S.p), 0, 0);
      $('#bname').textContent = f.name; const a = f.frames / f.fps, pk = f.wave.indexOf(Math.max(...f.wave)) / 100;
      $('#bfacts').textContent = f.loop ? `${f.frames} frames at ${f.fps} fps, a ${a.toFixed(1)} second loop. The sound loops with it.` : `The picture lasts ${a.toFixed(2)} seconds. The sound runs ${f.dur.toFixed(2)}, so its tail rings out after the last frame.`;
      $$('#bpick button').forEach((b, i) => b.setAttribute('aria-pressed', i === S.f)); wave(0);
    }
    function wave(t) {
      const f = bench(), a = f.frames / f.fps, D = Math.max(f.dur, a), r = wv.clientWidth, W = wv.width = Math.max(200, Math.round(r / 3)), H = wv.height = 56, g = wv.getContext('2d'), n = W / 3 | 0;
      g.fillStyle = '#17303a'; g.fillRect(0, 0, a / D * W, H); g.fillStyle = '#0f222a'; g.fillRect(a / D * W, 0, W, H); g.fillStyle = '#ffb52e'; g.fillRect(f.hero / f.fps / D * W, 0, 1 / f.fps / D * W, H);
      for (let i = 0; i < n; i++) { const s = i / n * D, k = Math.floor(s * 100), v = Math.max(...f.wave.slice(k, k + Math.ceil(D / n * 100) + 1), 0), h = Math.max(1, Math.round(v * 24)); g.fillStyle = s < t ? '#f6f8ee' : '#6fb3ab'; g.fillRect(i * 3, 28 - h, 2, h * 2); }
      if (t > 0) { g.fillStyle = '#ff6a3d'; g.fillRect(Math.round(t / D * W), 0, 2, H); } strip.parentElement.style.width = (a / D * 100) + '%';
    }
    FX.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = f.name; b.onclick = () => { pick(i); play(); }; $('#bpick').append(b); });
    async function play() { const f = S.f, c = await sound(f, .75, true); if (f !== S.f) return; run = { t0: clock(), f }; if (!c) $('#bplay').textContent = 'Play'; }
    $('#bplay').onclick = play;

    /* ---------- palette wall ---------- */
    const wall = $('#wall'), wg = wall.getContext('2d'); let cols = 10, rows = 10, lift = 0;  // lift: how far down the section the canvas starts, so its stones carry on from the wall behind the heading
    function wsize() { const w = wall.parentElement.clientWidth; cols = w < 700 ? 5 : 10; rows = cols === 5 ? 10 : 5; wall.width = cols * CELL; wall.height = rows * CELL; const b = wall.parentElement, z = w / wall.width; b.style.marginTop = 0; lift = Math.ceil(b.offsetTop / z); b.style.marginTop = lift * z - b.offsetTop + 'px'; base = null; }
    /* the turf rolls out over the wall from the top as it scrolls through the screen: drape.png says how far each blade hangs below the roll, so it can stop anywhere and still be a drawing */
    const tile = k => { const i = new Image(); i.onload = () => { base = null; }; i.src = `assets/scenes/${k}.png`; return i; }; let base = null, front = -1;
    const stone = tile('stone'), grass = tile('grass'), drape = tile('drape'), glows = PAL.map(p => { const c = mk(CELL, CELL), g = c.getContext('2d'); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot(x - 32, (y - 34) * 1.15) / 31, b = BAY[(y & 3) * 4 + (x & 3)]; if (d < 1 && (1 - d) * .95 > b) { g.fillStyle = d < .42 ? p.c[2] : p.c[1]; g.fillRect(x, y, 1, 1); } } return c; });
    function ground() {  // stone, grass and the map of the hanging blades laid out once, at the size of the wall
      const W = wall.width, H = wall.height, lay = im => { const c = mk(W, H), g = c.getContext('2d', { willReadFrequently: im !== stone }); for (let y = -(lift % 192); y < H; y += 192) for (let x = 0; x < W; x += 320) g.drawImage(im, x, y); return im === stone ? c : new Uint32Array(g.getImageData(0, 0, W, H).data.buffer); };
      const c = mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H); base = { c, g, im, W, H, out: new Uint32Array(im.data.buffer), s: lay(stone), l: lay(grass), d: lay(drape) }; front = -1;
    }
    const DROP = 64, tuft = x => (x * 7 + (x * x >> 3) * 5) % 13 % 7;  // DROP: the longest blade in drape.png. tuft: the short grass that stands along the top of the wall
    function mow() {  // redrawn only when the turf has moved. Numbers are ABGR
      const { W, H, out, l, d } = base, far = front - DROP;
      for (let y = 0, n = 0; y < H; y++) for (let x = 0; x < W; x++, n++) {
        const v = d[n], a = far + (v & 255) - y, top = y - tuft(x);
        if (a > 0 && top >= 0) out[n] = !top ? 0xff6cdc9a : a <= 1 ? 0xff24331a : y < far + (v >> 16 & 255) ? top < 2 ? 0xff4cb55f : l[n] : y < far + (v >> 8 & 255) ? (x & 1 ? 0xff409543 : 0xff3c8637) : x & 1 ? 0xff386a27 : 0xff345a1f;
        else out[n] = a > -7 && a <= 0 && front > DROP / 2 && (a + 7) / 7 > BAY[(y & 3) * 4 + (x & 3)] ? 0xa0100a07 : 0;  // its shadow on the stones
      }
      base.g.putImageData(base.im, 0, 0);
    }
    let ease = 0;
    function dwall(t) {
      const r = wall.getBoundingClientRect(), goal = calm.matches ? .5 : Math.min(1, Math.max(0, (innerHeight * .62 - r.top) / (r.height * .85))); ease += (goal - ease) * .09; wg.imageSmoothingEnabled = false;
      if (![stone, grass, drape].every(i => i.naturalWidth)) return; if (!base || base.W !== wall.width || base.H !== wall.height) ground();
      const to = Math.round(ease * (base.H + DROP) / 2) * 2; if (to !== front) { front = to; mow(); }
      wg.drawImage(base.s, 0, 0); for (let i = 0; i < cols * rows; i++) { const row = i / cols | 0, c = i % cols; if (front - DROP < row * CELL + CELL) wg.drawImage(glows[cols === 10 ? c : (row % 2) * 5 + c], c * CELL, row * CELL); } wg.drawImage(base.c, 0, 0);  // the glow falls on the stones, the grass stands in front of it
      const order = [1, 0, 2, 3, 4];
      for (let i = 0; i < cols * rows; i++) { const row = i / cols | 0, c = i % cols, f = order[cols === 10 ? row : row >> 1], p = cols === 10 ? c : (row % 2) * 5 + c, X = FX[f], L = busy(f), q = calm.matches ? X.hero + 1 : L[Math.floor(t * X.fps * .7 + p * 2.7 + row * 1.9) % L.length]; blit(wg, f, p, q, c * CELL, row * CELL); }
    }

    /* ---------- footer ---------- */
    let wide = innerWidth, due = 0; const resize = () => { due = 0; F.size(); E.size(); B.size(); D.size(); if (wide !== innerWidth) { wide = innerWidth; wsize(); drawStrip(); } }; addEventListener('resize', () => { due = due || requestAnimationFrame(resize); });
    for (const f of [() => F.size(), paint, () => E.size(), () => B.size(), () => D.size(), wsize, drawStrip]) { await nap(); f(); } [hero, big, wall, foot, demo].forEach(c => io.observe(c)); await nap();
    let next = 1.1, seq = 0, enext = 0; const t0 = clock();
    const loop = () => {
      requestAnimationFrame(loop); const t = clock() - t0;  // asked for first, so one bad frame cannot freeze the page
      if (vis.get(hero) !== false) { if (S.idle && !calm.matches && t > next) { const d = F.dolls[seq % F.dolls.length], f = [0, 1, 2, 1, 0, 3][seq % 6]; F.fire(f, seq % 3 ? FX[f].pal : (seq * 3 + 2) % 10, d.x, F.floor - 24); seq++; next = t + 1.25; } F.draw(t); }
      if (vis.get(big)) {
        const f = bench(), d = B.dolls[0], y = B.floor - 26;
        if (run && !run.shot) { run.shot = 1; B.shots = []; B.t = t; B.fire(S.f, S.p, d.x, y); }
        if (run) { const s = clock() - run.t0; if (run.f !== S.f || s > Math.max(f.dur, f.frames / f.fps)) { run = null; wave(0); bn = t + .8; } else wave(s); }
        else if (!calm.matches && t > bn) { B.fire(S.f, S.p, d.x, y); bn = t + f.frames / f.fps * (f.loop ? 2 : 1) + .5; }
        B.draw(t);
      }
      if (vis.get(demo)) { if (!calm.matches && t > dn) { D.t = t; D.fire(1, 2, D.dolls[0].x, D.floor - 26); dn = t + 1.5; } D.draw(t); }
      if (vis.get(wall)) dwall(t);
      if (vis.get(foot)) { if (!calm.matches && t > enext) { E.fire([3, 4, 2][seq++ % 3], [6, 9, 5][seq % 3], E.W * (.15 + Math.random() * .7), E.floor - 28, true); enext = t + 1.6; } E.draw(t); }
    }; loop();
  }).catch(e => { console.error(e); document.documentElement.classList.remove('live'); });

  /* ---------- shop preview, sale note, entrances ---------- */
  $$('.pack').forEach(r => { const i = $('img', r), k = r.dataset.k, go = on => { if (!calm.matches) i.src = `assets/covers/${k}.${on ? 'webp' : 'png'}`; }; r.addEventListener('pointerenter', () => go(1)); r.addEventListener('pointerleave', () => go(0)); r.addEventListener('focusin', () => go(1)); r.addEventListener('focusout', () => go(0)); });
  addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && /covers\/.*\.webp$/.test(i.src)) i.src = i.src.replace(/webp$/, 'png'); }, true);  // moving cover did not load: keep the still one
  /* the big covers start to move once the page and their still picture are there, so the heavy file never holds the still one back */
  const stir = (i, k) => { const n = new Image(); n.fetchPriority = 'low'; n.onload = () => { i.src = n.src; }; n.src = `assets/covers/${k}.webp`; };
  const leads = () => { const lead = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const i = $('img', e.target), go = () => stir(i, e.target.dataset.k); lead.unobserve(e.target); i.complete ? go() : i.addEventListener('load', go, { once: true }); } })); $$('.pack.lead').forEach(e => lead.observe(e)); };
  if (!calm.matches) document.readyState === 'complete' ? leads() : addEventListener('load', leads);
  if (Date.now() < Date.UTC(2027, 0, 5, 18)) $('#sale').hidden = false;
  const en = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); en.unobserve(e.target); } }), { rootMargin: '0px 0px 12% 0px' });
  /* only what is still below the screen waits for its entrance; what the visitor already sees, also after a link such as #packs, is never hidden */
  if (!calm.matches) { const to = location.hash.length > 1 && document.getElementById(location.hash.slice(1)), edge = Math.max(0, to ? to.getBoundingClientRect().top : 0) + innerHeight * 1.15, late = $$('[data-in]').filter(e => e.getBoundingClientRect().top > edge); late.forEach(e => { e.classList.add('late'); e.style.transitionDelay = (e.dataset.in || 0) * 80 + 'ms'; en.observe(e); }); }
})();
