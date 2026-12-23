/* Pack pages: live effect on dark and grass ground, and the ten sample sounds. Needs data.js. */
(() => {
  const root = document.body.dataset, KT = window.KT, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sale = document.getElementById('cut'); if (sale && Date.now() < Date.UTC(2027, 0, 5, 18)) sale.hidden = false;
  /* the still cover shows at once; the moving one is fetched after the page has loaded, then takes its place */
  const cover = document.getElementById('cover'), move = () => { const im = new Image(); im.src = cover.dataset.move; im.decode().then(() => { cover.src = im.src; }).catch(() => { }); };
  if (cover && !still) document.readyState === 'complete' ? move() : addEventListener('load', () => setTimeout(move), { once: true });
  if (!KT) return;
  /* sounds travel inside .js files: download managers pop up a save window for every .wav a page asks for */
  const wav = n => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `../assets/sfx/${String(n).padStart(3, '0')}.js`; s.onload = () => { s.remove(); try { const b = atob(window.KTW[n]); delete window.KTW[n]; ok(Uint8Array.from(b, c => c.charCodeAt(0)).buffer); } catch (e) { no(e); } }; s.onerror = () => { s.remove(); no(Error('sound file missing')); }; document.head.append(s); });
  let now = null, ac; const bufs = {};
  const sound = async (n, done) => {
    if (now) now.stop(); let src = null, over = false; const me = now = { stop() { if (over) return; over = true; if (src) src.stop(); done && done(); } };
    try {
      ac = ac || new AudioContext(); if (ac.state !== 'running') await ac.resume();
      const b = await (bufs[n] = bufs[n] || wav(n).then(a => ac.decodeAudioData(a))); if (over) return;
      src = ac.createBufferSource(); src.buffer = b; src.connect(ac.destination); src.onended = () => me.stop(); src.start();
    } catch { delete bufs[n]; me.stop(); }
  };
  const cv = document.getElementById('live');
  if (cv) {
    const list = root.fx.split(',').map(Number).map(n => KT.fx.find(f => f.n === n)), g = cv.getContext('2d'), W = cv.width = 208, H = cv.height = 104;
    let fx = list[0], pal = fx.pal, idx = null, t0 = 0, playing = !still;
    const load = f => new Promise(ok => { if (f.px) return ok(f.px); const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = 64; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, im.width, 64).data; f.px = new Uint8Array(im.width * 64); for (let i = 0; i < f.px.length; i++) f.px[i] = Math.round(d[i * 4] / 28); ok(f.px); }; im.src = f.sheet; });
    const sheet = document.createElement('canvas');
    const tint = () => { const w = fx.frames * 64; sheet.width = w; sheet.height = 64; const x = sheet.getContext('2d'), d = x.createImageData(w, 64), c = KT.pal[pal].c.map(h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16))); idx.forEach((v, i) => { if (!v) return; const p = v > 7 ? [255, 255, 255] : c[v - 1]; d.data.set([...p, 255], i * 4); }); x.putImageData(d, 0, 0); };
    const floor = ['stone', 'grass'].map(n => { const i = new Image(); i.onload = () => { if (!playing) draw(fx.hero); }; i.src = `../assets/scenes/${n}.png`; return i; });
    const draw = f => { g.fillStyle = '#12101d'; g.fillRect(0, 0, 104, H); g.fillStyle = '#5fb54c'; g.fillRect(104, 0, 104, H);
      for (let i = 0; i < 46; i++) { const x = (i * 37) % 104, y = (i * 53) % H; g.fillStyle = i % 3 ? '#1b182b' : '#241f38'; g.fillRect(x, y, 2 + i % 3, 1); g.fillStyle = i % 3 ? '#54a643' : '#79c95e'; g.fillRect(104 + (x * 7) % 102, y, 1, 2); }
      floor.forEach((i, k) => { if (i.naturalWidth) g.drawImage(i, 40, 30, 104, H, k * 104, 0, 104, H); });
      if (f >= 0) [20, 124].forEach(x => g.drawImage(sheet, f * 64, 0, 64, 64, x, 20, 64, 64)); };
    const tick = t => { if (playing) { const f = Math.floor((t - t0) / 1000 * fx.fps); if (fx.loop) draw(f % fx.frames); else if (f < fx.frames) draw(f); else if (f < fx.frames + 10) draw(-1); else if (still) { playing = false; draw(fx.hero); } else t0 = t; } requestAnimationFrame(tick); };
    const show = async () => { const f = fx; const px = await load(f); if (f !== fx) return; idx = px; tint(); t0 = performance.now(); if (!playing) draw(fx.hero); name.textContent = fx.name; note.textContent = `${fx.frames} frames at ${fx.fps} fps, ${fx.loop ? 'seamless loop' : 'one-shot'}. ${KT.pal[pal].name}.`; };
    const name = document.getElementById('lname'), note = document.getElementById('lnote'), picks = document.getElementById('lpick'), hues = document.getElementById('lhue');
    const press = (box, k) => [...box.children].forEach((b, i) => b.setAttribute('aria-pressed', i === k));
    const button = (box, html, go) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = html; b.onclick = go; box.append(b); };
    if (list.length > 1) { list.forEach((f, i) => button(picks, f.name, () => { fx = f; press(picks, i); show(); })); press(picks, 0); } else picks.remove();
    KT.pal.forEach((p, i) => button(hues, `<i style="background:${p.c[3]}"></i>${p.name}`, () => { pal = i; press(hues, i); show(); })); press(hues, pal);
    document.getElementById('lplay').onclick = () => { playing = true; t0 = performance.now(); sound(fx.n); };
    show().then(() => requestAnimationFrame(tick));
  }
  document.querySelectorAll('.ten li').forEach(li => { const f = KT.fx.find(x => x.n === +li.dataset.n), b = li.querySelector('button'), c = li.querySelector('canvas'), g = c.getContext('2d'); c.width = f.wave.length * 4; c.height = 44; g.fillStyle = '#ffb52e'; f.wave.forEach((v, i) => { const h = Math.max(1, Math.round(v * 11)) * 4; g.fillRect(i * 4, (44 - h) / 2, 3, h); });
    b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') { now.stop(); return; } sound(f.n, () => { b.setAttribute('aria-pressed', false); b.textContent = 'Play'; }); b.setAttribute('aria-pressed', true); b.textContent = 'Stop'; }; });
})();
