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
      $$('button', pals).forEach((b, i) => b.setAttribute('aria-pressed', i === S.p)); $('#picked').textContent = `${FX[S.f].name}, ${PAL[S.p].name}`; drawStrip();
    }
    function shoot(x, y) { if (!F.dolls) return; S.idle = false; F.fire(S.f, S.p, x, y); if (S.snd) sound(S.f, .6); }
    function volley() { if (!F.dolls) return; const d = F.dolls[volley.n = ((volley.n ?? -1) + 1) % F.dolls.length]; shoot(d.x, F.floor - 24); }
    const at = e => { const r = hero.getBoundingClientRect(); return [(e.clientX - r.left) / F.s, (e.clientY - r.top) / F.s]; };
    hero.addEventListener('pointerdown', e => shoot(...at(e)));
    hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') [F.px, F.py] = at(e); });
    addEventListener('pointermove', e => { const x = e.clientX / innerWidth; F.mx = E.mx = x; }, { passive: true }); hero.addEventListener('pointerleave', () => F.px = -1);
    $('#fire').onclick = volley;
    $('#snd').onclick = e => { S.snd = !S.snd; e.currentTarget.setAttribute('aria-pressed', S.snd); e.currentTarget.textContent = S.snd ? 'Sound on' : 'Sound off'; if (S.snd) volley(); };
    $('#mode').onclick = e => { const day = F.mode === 'night'; F.mode = day ? 'day' : 'night'; $('.hero').dataset.mode = F.mode; e.currentTarget.textContent = day ? 'Switch to night' : 'Switch to day'; };
    addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName) || !vis.get(hero)) return; const k = '1234567890'.indexOf(e.key); if (k >= 0 && k < FX.length && e.key.length === 1) { pick(k); volley(); } });

    /* ---------- sync bench ---------- */
    const bench = () => FX[S.f];
    function drawStrip() {
      const f = bench(); strip.width = f.frames * CELL; strip.height = CELL; const g = strip.getContext('2d'); g.imageSmoothingEnabled = false;
      g.fillStyle = '#17303a'; g.fillRect(0, 0, strip.width, CELL); g.fillStyle = '#ffb52e'; g.fillRect(f.hero * CELL, 0, CELL, CELL); g.fillStyle = '#17303a'; g.fillRect(f.hero * CELL + 3, 3, CELL - 6, CELL - 6); g.drawImage(sheet(S.f, S.p), 0, 0);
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
    const wall = $('#wall'), wg = wall.getContext('2d'); let cols = 10, rows = 10;
    function wsize() { const w = wall.parentElement.clientWidth; cols = w < 700 ? 5 : 10; rows = cols === 5 ? 10 : 5; wall.width = cols * CELL; wall.height = rows * CELL; }
    /* the ground flips tile by tile, in a wave, as the wall scrolls through the screen */
    const tile = k => { const i = new Image(); i.src = `assets/scenes/${k}.png`; return i; }, stone = tile('stone'), grass = tile('grass'), TS = 16, lay = (i, ...a) => i.naturalWidth && wg.drawImage(i, ...a), glows = PAL.map(p => { const c = mk(CELL, CELL), g = c.getContext('2d'); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot(x - 32, (y - 34) * 1.15) / 31, b = BAY[(y & 3) * 4 + (x & 3)]; if (d < 1 && (1 - d) * .95 > b) { g.fillStyle = d < .42 ? p.c[2] : p.c[1]; g.fillRect(x, y, 1, 1); } } return c; });
    const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    let ease = 0;
    function dwall(t) {
      const r = wall.getBoundingClientRect(), goal = calm.matches ? .5 : Math.min(1, Math.max(0, (innerHeight * .62 - r.top) / (r.height * .85))), W = wall.width, H = wall.height; ease += (goal - ease) * .09; wg.imageSmoothingEnabled = false;
      for (let y = 0; y < H; y += 192) for (let x = 0; x < W; x += 320) lay(stone, x, y);
      const nx = W / TS, ny = H / TS, lit = new Uint8Array(nx * ny);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const th = .52 * i / nx + .24 * j / ny + .2 * hash(i, j) + .04 * Math.sin(i * .7 + j), a = (ease * 1.12 - th) * 9; if (a <= 0) continue; const x = i * TS, y = j * TS; lit[j * nx + i] = a >= 1 ? 2 : 1; if (a >= 1) lay(grass, x % 320, y % 192, TS, TS, x, y, TS, TS); else { const q = [4, 8, 12, 16][Math.min(3, a * 4 | 0)], o = (TS - q) >> 1; wg.fillStyle = a < .5 ? '#f7ffd0' : '#b6e86c'; wg.fillRect(x + o, y + o, q, q); if (q > 6) lay(grass, x % 320 + o + 1, y % 192 + o + 1, q - 2, q - 2, x + o + 1, y + o + 1, q - 2, q - 2); } }
      const order = [1, 0, 2, 3, 4];
      for (let i = 0; i < cols * rows; i++) { const row = i / cols | 0, c = i % cols, f = order[cols === 10 ? row : row >> 1], p = cols === 10 ? c : (row % 2) * 5 + c, X = FX[f], L = busy(f), q = calm.matches ? X.hero + 1 : L[Math.floor(t * X.fps * .7 + p * 2.7 + row * 1.9) % L.length]; if (!lit[(row * 4 + 2) * nx + c * 4 + 2]) wg.drawImage(glows[p], c * CELL, row * CELL); blit(wg, f, p, q, c * CELL, row * CELL); }
    }

    /* ---------- torn pixel edges between sections ---------- */
    function edges() { $$('[data-edge]').forEach((s, n) => { let c = $('.edge', s); if (!c) { c = document.createElement('canvas'); c.className = 'edge'; c.setAttribute('aria-hidden', 'true'); s.prepend(c); } const W = c.width = Math.ceil(s.clientWidth / 4), g = c.getContext('2d'); c.height = 10; g.fillStyle = s.previousElementSibling ? s.previousElementSibling.classList.contains('sync') ? '#122b32' : getComputedStyle(s.previousElementSibling).backgroundColor : '#1a3230'; let h = 4, k = 7 + n * 31; for (let x = 0; x < W; x += 2) { k = (k * 1103515245 + 12345) & 0x7fffffff; h = Math.max(1, Math.min(9, h + (k >> 16) % 5 - 2)); g.fillRect(x, 0, 2, h); } }); }

    /* ---------- footer ---------- */
    let wide = innerWidth, due = 0; const resize = () => { due = 0; F.size(); E.size(); B.size(); D.size(); if (wide !== innerWidth) { wide = innerWidth; wsize(); edges(); drawStrip(); } }; addEventListener('resize', () => { due = due || requestAnimationFrame(resize); });
    for (const f of [() => F.size(), paint, () => E.size(), () => B.size(), () => D.size(), wsize, edges, drawStrip]) { await nap(); f(); } [hero, big, wall, foot, demo].forEach(c => io.observe(c)); await nap();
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
  if (!calm.matches) { const lead = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const i = $('img', e.target); i.src = `assets/covers/${e.target.dataset.k}.webp`; lead.unobserve(e.target); } }), { rootMargin: '200px' }); $$('.pack.lead').forEach(e => lead.observe(e)); }
  if (Date.now() < Date.UTC(2027, 0, 5, 18)) $('#sale').hidden = false;
  const en = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); en.unobserve(e.target); } }), { rootMargin: '0px 0px 12% 0px' });
  if (!calm.matches) { document.documentElement.classList.add('anim'); $$('[data-in]').forEach((e, i) => { e.style.transitionDelay = (e.dataset.in || 0) * 80 + 'ms'; en.observe(e); }); }
})();
