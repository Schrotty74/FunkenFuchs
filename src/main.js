/* ===== Spielablauf, Darstellung, Ton, Eingabe ===== */
{
  const $ = i => document.getElementById(i), T = Sim.T, H = Sim.H, { DIFF, LEVELS } = Sim, TH = Art.TH, area = () => W.room ? 'schatz' : LEVELS[W.li].id;
  const cvs = $('game'), ctx = cvs.getContext('2d', { alpha: false }), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const KEY = 'fips-sonnensplitter-1';
  let save = { diff: 'mittel', mute: false, done: {}, gfx: 'auto', res: 'auto', fps: false };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
  if (!DIFF[save.diff]) save.diff = 'mittel';
  if (!Object.hasOwn(Lang, save.lang)) save.lang = 'en'; /* Standardsprache */
  const tr = (key, v = {}) => Lang[save.lang][key].replace(/\{(\w+)\}/g, (_, k) => v[k]), plain = key => tr(key).replace('\u00ad', '');
  function labels() {
    document.documentElement.lang = save.lang;
    for (const e of document.querySelectorAll('[data-text]')) e.textContent = tr(e.dataset.text);
    for (const e of document.querySelectorAll('[data-label]')) e.setAttribute('aria-label', tr(e.dataset.label));
    $('lang').replaceChildren(...Object.keys(Lang).map(k => { const b = document.createElement('button'); b.id = 'l-' + k; b.lang = k; b.textContent = k.toUpperCase(); b.setAttribute('aria-label', Lang[k].language); b.setAttribute('aria-pressed', k === save.lang); b.onclick = () => { speak(k); $('l-' + k).focus({ preventScroll: true }); }; return b; }));
  }
  function speak(k) { save.lang = k; store(); labels(); cards(); }
  if (save.gfx !== 'auto' && !Gfx.LEVEL[save.gfx]) save.gfx = 'auto';
  if (!Gfx.RES[save.res]) save.res = 'auto';
  /* Automatik: hoch anfangen, bei Rucklern herunterschalten */
  let autoLv = save.auto && Gfx.LEVEL[save.auto] ? save.auto : matchMedia('(pointer:coarse)').matches ? 'hoch' : 'ultra', G, glOn = false, dirty = true;
  /* Tasten für Fips: drei Plätze je Aktion, im Menü änderbar */
  const KEYS = { l: ['ArrowLeft', 'KeyA', ''], r: ['ArrowRight', 'KeyD', ''], j: ['Space', 'ArrowUp', 'KeyW'], d: ['ArrowDown', 'KeyS', ''], f: ['KeyF', 'KeyX', 'ShiftLeft'] }, KNAME = { l: 'left', r: 'right', j: 'jump', f: 'fire', d: 'kDown' };
  const valid = k => k && Object.keys(KEYS).every(a => Array.isArray(k[a]) && k[a].length === 3 && k[a].every(c => typeof c === 'string') && k[a].some(Boolean));
  if (!valid(save.keys)) delete save.keys;
  const keysNow = () => save.keys || KEYS, codeOf = e => e.code === 'ShiftRight' ? 'ShiftLeft' : e.code, act = e => Object.keys(KEYS).find(a => keysNow()[a].includes(codeOf(e)));
  const keyName = c => ({ ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: tr('kSpace'), ShiftLeft: tr('kShift') })[c] || save.keyNames?.[c] || c.replace(/^(Key|Digit)/, ''), keyList = a => keysNow()[a].filter(Boolean).map(keyName).join(', ');
  let bench = null;
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

  let vault = null, W, sel = 0, mode = 'menu', layers = [], chunks = new Map(), cam = { x: 0, y: 144 }, shake = 0, t = 0, S = 1, vw = 1, vh = 1, dpr = 1, pad = 0, parts = [], pops = [], flash = 0;

  /* Im Menü reicht die normale Zeichenfläche, im Spiel übernimmt der Grafikchip die letzte Stufe */
  function swap() { const g = glOn && mode !== 'menu'; $('gl').style.visibility = g ? 'visible' : 'hidden'; cvs.style.visibility = g && !Gfx.overlay ? 'hidden' : 'visible'; cvs.style.filter = g && Gfx.overlay ? 'saturate(1.09) contrast(1.04)' : ''; dirty = true; }
  /* ---------- Größe ---------- */
  function size() {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight); const [gfx, res] = bench ? bench.list[bench.i] : [save.gfx, save.res]; G = Gfx.LEVEL[gfx === 'auto' ? autoLv : gfx]; const R = Gfx.RES[res]; dpr = Math.min(R ? 9 : G.dpr, devicePixelRatio || 1, Math.sqrt((R || G.px) / (w * h)));
    cvs.width = Math.round(w * dpr); cvs.height = Math.round(h * dpr);
    const s = Math.min(h / 624, w / 560); S = s * dpr; vw = cvs.width / S; vh = cvs.height / S; pad = vh > 800 ? Math.min(230, (vh - 768) * .6) : 0; chunks.clear(); glOn = !!G.gl && Gfx.init($('gl')); swap(); dirty = true;
  }
  addEventListener('resize', size);

  /* ---------- Ton ---------- */
  let ac, master, mus, step16 = 0, nextT = 0, nbuf;
  function audio() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    master = ac.createGain(); master.gain.value = save.mute ? 0 : .5; const cp = ac.createDynamicsCompressor(); master.connect(cp).connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = .3; mus.connect(master);
    nbuf = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(f, dur, { type = 'triangle', v = .25, to, at = 0, out } = {}) { if (!ac) return; const t0 = Math.max(ac.currentTime, at || ac.currentTime), o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur); g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(g).connect(out || master); o.start(t0); o.stop(t0 + dur + .02); }
  function noise(dur, { v = .3, f = 1200, type = 'lowpass', at = 0, out } = {}) { if (!ac) return; const t0 = Math.max(ac.currentTime, at || ac.currentTime), s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nbuf; s.loop = true; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur); s.connect(q).connect(g).connect(out || master); s.start(t0); s.stop(t0 + dur); }
  const seq = (n, gap, o) => n.forEach((f, i) => tone(f, .22, { ...o, at: ac ? ac.currentTime + i * gap : 0 }));
  const SFX = {
    den: () => { tone(330, .5, { to: 90, type: 'square', v: .1 }); tone(240, .5, { to: 60, v: .2 }); }, swim: () => tone(260, .16, { to: 480, type: 'sine', v: .13 }), fire: () => { tone(700, .14, { to: 240, type: 'square', v: .07 }); noise(.16, { v: .16, f: 1500, type: 'bandpass' }); }, fizz: () => noise(.09, { v: .09, f: 3000, type: 'bandpass' }), singe: () => tone(190, .12, { to: 120, type: 'square', v: .12 }),
    jump: () => tone(300, .18, { to: 620, v: .16 }), flap: () => { tone(420, .2, { to: 900, v: .15, type: 'sine' }); noise(.15, { v: .1, f: 2400, type: 'bandpass' }); }, land: () => noise(.08, { v: .12, f: 500 }),
    coin: () => { tone(988, .08, { type: 'sine', v: .16 }); tone(1480, .22, { type: 'sine', v: .16, at: ac && ac.currentTime + .06 }); }, gem: () => seq([784, 988, 1175, 1568], .07, { type: 'sine', v: .2 }), life: () => seq([660, 784, 1320, 1047, 1175, 1568], .09, { v: .16 }),
    kill: () => { tone(260, .16, { to: 90, type: 'square', v: .12 }); noise(.1, { v: .2, f: 900 }); }, break: () => noise(.22, { v: .4, f: 700 }), bonk: () => tone(150, .09, { to: 90, v: .2 }), item: () => seq([392, 523, 659], .06, { v: .14 }), power: () => seq([523, 659, 784, 1047], .06, { v: .17 }),
    hurt: () => tone(420, .3, { to: 110, type: 'sawtooth', v: .15 }), die: () => seq([523, 494, 440, 349, 262], .11, { v: .2 }), splash: () => noise(.4, { v: .35, f: 900, type: 'bandpass' }), check: () => seq([523, 784, 1047], .09, { type: 'sine', v: .2 }), spring: () => tone(180, .3, { to: 900, type: 'sine', v: .26 }),
    crack: () => noise(.12, { v: .18, f: 2600, type: 'bandpass' }), shatter: () => noise(.25, { v: .25, f: 4200, type: 'highpass' }), shot: () => tone(500, .16, { to: 200, type: 'square', v: .07 }), geyser: () => noise(.35, { v: .12, f: 500 }), slam: () => { noise(.5, { v: .6, f: 260 }); tone(80, .4, { to: 35, type: 'sine', v: .5 }); }, roar: () => { tone(110, .8, { to: 55, type: 'sawtooth', v: .28 }); noise(.7, { v: .2, f: 400 }); },
    bosshit: () => { tone(200, .3, { to: 70, type: 'square', v: .2 }); noise(.2, { v: .35, f: 800 }); }, bossdie: () => { noise(1.2, { v: .6, f: 500 }); tone(140, 1.2, { to: 30, type: 'sawtooth', v: .3 }); }, win: () => seq([523, 659, 784, 1047, 784, 1047, 1319], .1, { v: .2 })
  };
  function music() { /* kleiner Sequenzer: Bass, Melodie, Schlagwerk nach Tonleiter des Levels */
    if (!ac || ac.state !== 'running' || mode !== 'play' || save.mute) { nextT = 0; return; }
    const M = TH[area()].music, d = 60 / M.bpm / 4, n = (i, o = 0) => 440 * Math.pow(2, (M.root - 69 + 12 * (o + Math.floor(i / M.scale.length)) + M.scale[(i % M.scale.length + M.scale.length) % M.scale.length]) / 12);
    if (nextT < ac.currentTime) nextT = ac.currentTime + .05;
    const fight = W.es.some(e => e.t === 'X' && e.st !== 'wait');
    while (nextT < ac.currentTime + .15) {
      const s = step16 % 16, bar = Math.floor(step16 / 16), tr = Math.pow(2, M.prog[bar % 4] / 12), r = Art.rng(W.li * 999 + (bar % 8 < 4 ? bar % 2 : 2 + bar % 2) * 77 + s * 13), o = { out: mus, at: nextT };
      if (s % 4 === 0 || s === 10 || fight && s % 2 === 0) tone(n(s === 10 ? 3 : 0, -1) * tr, d * 2.6, { ...o, type: 'triangle', v: .5 });
      if (s % 2 === 0 && r() < (bar % 8 > 3 ? .8 : .58)) tone(n(Math.floor(r() * 7), 1) * tr, d * 3, { ...o, type: M.wave, v: M.wave === 'sawtooth' ? .09 : .24 });
      if (s === 0 && bar % 2 === 0) for (const k of [0, 2, 4]) tone(n(k) * tr, d * 28, { ...o, type: 'sine', v: .1 });
      if (s % 8 === 0) tone(110, .14, { ...o, to: 42, type: 'sine', v: .6 }); if (s % 8 === 4) noise(.09, { ...o, v: .16, f: 1800, type: 'bandpass' }); if (s % 2) noise(.03, { ...o, v: .07, f: 7000, type: 'highpass' });
      nextT += d; step16++;
    }
  }

  /* ---------- Eingabe ---------- */
  const keys = { l: 0, r: 0, j: 0, d: 0, f: 0 }, tch = { l: 0, r: 0, j: 0, f: 0 }; let jEdge = false, gpJ = false, gpP = false;
  const PADS = [['tl', 'l'], ['tr', 'r'], ['tj', 'j'], ['tf', 'f']];
  addEventListener('keydown', e => {
    if (catching) return;
    if (bench) { if (e.code === 'Escape') endBench(); else if (e.code === 'KeyM' && !e.repeat) mute(); return; }
    const k = act(e); if (mode === 'play' && k) { e.preventDefault(); if (k === 'j' && !e.repeat) jEdge = true; keys[k] = 1; $('touch').hidden = true; }
    if (e.repeat) return;
    if (e.code === 'KeyP' || e.code === 'Escape') { if (mode === 'play') pause(); else if (mode === 'pause') resume(); else if (mode === 'menu' && !$('dlg').hidden) close(); }
    if (e.code === 'KeyM') mute();
    if (e.code === 'Enter' && mode === 'menu' && $('dlg').hidden && !e.target.closest('button')) start(sel);
  });
  addEventListener('keyup', e => { const k = act(e); if (k) keys[k] = 0; });
  for (const [id, k] of PADS) $(id).addEventListener('contextmenu', e => e.preventDefault());
  /* Finger dürfen zwischen links und rechts gleiten */
  const fingers = new Map(), pick = (x, y) => { const F = $('tf').getBoundingClientRect(); if (Math.hypot(x - F.left - F.width / 2, y - F.top - F.height / 2) < F.width / 2 + 9) return 'f'; for (const [id, k] of PADS) { if (k === 'f') continue; const b = $(id).getBoundingClientRect(); if (x > b.left - 8 && x < b.right + 8) return k; } return x > innerWidth / 2 ? 'j' : null; };
  const sync = () => { const o = tch.j; tch.l = tch.r = tch.j = tch.f = 0; for (const k of fingers.values()) if (k) tch[k] = 1; if (tch.j && !o) jEdge = true; for (const [id, k] of PADS) $(id).classList.toggle('on', !!tch[k]); };
  /* Langes Drücken öffnet auf dem iPhone sonst die Textlupe, user-select allein verhindert das nicht */
  addEventListener('touchstart', e => { if (mode === 'play' && (e.target.closest('#touch') || !e.target.closest('button'))) e.preventDefault(); }, { passive: false });
  addEventListener('pointerdown', e => { if (mode !== 'play' || bench || e.pointerType === 'mouse' || e.target.closest('#hud button')) return; $('touch').hidden = false; fingers.set(e.pointerId, pick(e.clientX, e.clientY)); sync(); });
  addEventListener('pointermove', e => { if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, pick(e.clientX, e.clientY)); sync(); } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (fingers.delete(e.pointerId)) sync(); });
  const release = () => { keys.l = keys.r = keys.j = keys.d = keys.f = 0; fingers.clear(); sync(); jEdge = false; };
  function input() {
    if (bench) return Bench.input(Demo[W.li], bench.f++, W, bench);
    let g = null; try { g = [...navigator.getGamepads()].find(Boolean); } catch {}
    const I = { l: !!(keys.l || tch.l), r: !!(keys.r || tch.r), j: !!(keys.j || tch.j), d: !!keys.d, f: !!(keys.f || tch.f), jp: jEdge }; jEdge = false;
    if (g) { const b = i => g.buttons[i] && g.buttons[i].pressed; if (g.axes[0] < -.35 || b(14)) I.l = true; if (g.axes[0] > .35 || b(15)) I.r = true; if (b(13)) I.d = true; if (b(2) || b(3) || b(7)) I.f = true; const j = b(0) || b(1); if (j) I.j = true; if (j && !gpJ) I.jp = true; gpJ = j; if (b(9) && !gpP) pause(); gpP = b(9); }
    return I;
  }

  /* ---------- Teilchen ---------- */
  const spark = (x, y, n, o = {}) => { n = Math.max(1, Math.round(n * G.mul)); for (let i = 0; i < n && parts.length < G.parts; i++) { const a = o.a ?? Math.random() * 6.28, s = (o.s || 3) * (.4 + Math.random() * .8), aa = o.a != null ? a + (Math.random() - .5) * (o.w || 1) : a; parts.push({ x: x + (Math.random() - .5) * (o.r || 4), y: y + (Math.random() - .5) * (o.r || 4), vx: Math.cos(aa) * s, vy: Math.sin(aa) * s, g: o.g ?? .15, l: 1, d: 1 / ((o.life || 34) * (.7 + Math.random() * .6)), z: (o.z || 4) * (.6 + Math.random() * .8), c: Array.isArray(o.c) ? o.c[Math.random() * o.c.length | 0] : o.c || '#fff', k: o.k, q: Math.random() * 6 }); } };
  const pop = (x, y, s) => pops.push({ x, y, s, l: 70 });
  function events() {
    const th = TH[area()], bossN = LEVELS[W.li].boss, gold = ['#fff6c0', '#ffd24a', '#ff9a2e'];
    for (const { k, x, y, v } of W.ev) {
      SFX[k]?.();
      if (k === 'jump' || k === 'land') spark(x, y, k === 'land' ? 8 : 5, { a: -1.57, w: 3, s: 1.8, c: th.top[0], g: .06, z: 4 });
      else if (k === 'flap') spark(x, y, 10, { c: ['#fff', '#bfe9ff'], s: 2.4, g: .05 }); else if (k === 'swim') spark(x, y, 5, { c: ['#fff', '#bff4ff'], s: 1.6, g: -.05, k: 'o', z: 5 }); else if (k === 'fire') spark(x, y, 6, { c: ['#ffe27a', '#ff8a2e'], s: 2.4 }); else if (k === 'fizz' || k === 'singe') spark(x, y, k === 'fizz' ? 8 : 14, { c: ['#fff2b0', '#ff9a2a', '#e0481a'], s: 3, g: .05, life: 22 }); else if (k === 'den') spark(x, y, 14, { c: gold, a: -1.57, w: 1.6, s: 4, k: 's' });
      else if (k === 'room') { chunks.clear(); parts = []; follow(true); if (v) toast(tr('schatz'), tr('schatzInfo')); }
      else if (k === 'coin') spark(x, y, 7, { c: v ? Art.JEWEL[v - 1] : gold, s: 2.6, g: .02, life: 24, k: 's' }); else if (k === 'gem') { spark(x, y, 26, { c: ['#fff', '#ff9be8', '#8df5ff'], s: 4.5, g: .04, k: 's', z: 6 }); pop(x, y, tr('popGem', { n: v + 1 })); }
      else if (k === 'life') pop(x, y - 20, tr('popLife')); else if (k === 'kill') { spark(x, y, 16, { c: [...th.en, '#fff'], s: 4 }); pop(x, y - 14, v); } else if (k === 'break') spark(x, y, 18, { c: ['#f0b868', '#b0713c', '#5a3020'], s: 5, g: .35, k: 'b', z: 8, r: 26 });
      else if (k === 'hurt') { flash = 1; shake = 10; spark(x, y, 12, { c: ['#ff5a6a', '#ffc0c0'], s: 4 }); } else if (k === 'die') { shake = 14; flash = 1; } else if (k === 'splash') spark(x, y, 26, { a: -1.57, w: 1.5, s: 7, c: th.fluid, g: .3, z: 6 }); else if (k === 'back') pop(x, y - 10, tr('popHurt'));
      else if (k === 'check') { spark(x + 14, y - 26, 26, { c: gold, s: 4, g: .03, k: 's' }); pop(x, y - 70, tr('popSaved')); } else if (k === 'spring') spark(x, y, 10, { a: -1.57, w: 1.4, s: 4, c: th.en2 }); else if (k === 'power') { spark(x, y, 22, { c: gold, s: 4, k: 's' }); pop(x, y - 10, tr({ H: 'popHeart', W: 'popWings', S: 'popStar' }[v])); }
      else if (k === 'item' || k === 'pop') spark(x, y, 9, { c: gold, a: -1.57, w: 2, s: 3 }); else if (k === 'crack') spark(x, y, 5, { c: th.stone, s: 1.6, g: .25, r: 40 }); else if (k === 'crumble' || k === 'shatter') spark(x, y, 14, { c: th.stone, s: 3.4, g: .3, k: 'b', z: 7, r: 30 }); else if (k === 'puff') spark(x, y, 8, { c: th.en, s: 2.4 }); else if (k === 'geyser') spark(x, y, 14, { a: -1.57, w: .9, s: 6, c: th.fluid, g: .25, z: 6 });
      else if (k === 'slam') { shake = 18; spark(x, y, 34, { a: -1.57, w: 3, s: 7, c: ['#ffd04a', '#ff7a1e', '#5a3a44'], g: .3, k: 'b', z: 9, r: 90 }); } else if (k === 'roar') { shake = 16; toast(bossN, tr('bossInfo')); } else if (k === 'bosshit') { shake = 14; spark(x, y, 30, { c: gold, s: 6 }); } else if (k === 'bossdie') { shake = 30; flash = -1; spark(x, y, 120, { c: ['#fff', '#ffd04a', '#ff7a1e', '#8a3040'], s: 10, g: .18, z: 10, life: 80, r: 80 }); toast(tr('bossDown', { boss: bossN }), tr('gateOpen')); } else if (k === 'win') spark(x, y - 20, 70, { c: gold, s: 7, g: .05, k: 's', life: 70, z: 7 });
    }
    W.ev.length = 0;
  }

  /* ---------- Zeichnen ---------- */
  const CN = 4, chunkAt = i => { let c = chunks.get(i); if (!c) { c = Art.chunk(W, i * CN >= W.main ? 'schatz' : LEVELS[W.li].id, i * CN, CN, Math.max(1, Math.min(G.tex, S)), true); chunks.set(i, c); const lim = Math.ceil(vw / (CN * T)) + 6; if (chunks.size > lim) chunks.delete(chunks.keys().next().value); } else { chunks.delete(i); chunks.set(i, c); } return c; };
  const dark = Art.cv(2, 2), dx = dark.getContext('2d');
  function draw() {
    const id = area(), th = TH[id], p = W.p, sh = calm ? 0 : shake;
    const cx = Math.round((cam.x + (sh ? (Math.random() - .5) * sh * .8 : 0)) * S) / S, cy = Math.round((cam.y + (sh ? (Math.random() - .5) * sh * .8 : 0)) * S) / S;
    ctx.setTransform(S, 0, 0, S, 0, 0); if (W.room && !vault) vault = Art.layers('schatz', G.bg); if (!W.room && mode === 'play') Art.prepare('schatz', 1); /* Steine der Kammer nebenbei vorbereiten */ Art.backdrop(ctx, id, W.room ? vault : layers, vw, vh, cx, Math.max(-60, cam.y), calm ? t * .2 : t, G === Gfx.LEVEL.niedrig); if (G !== Gfx.LEVEL.niedrig) life(id, cx);
    ctx.setTransform(S, 0, 0, S, -cx * S, -cy * S);
    const on = (x, m = 120) => x > cx - m && x < cx + vw + m, x0 = Math.max(0, Math.floor(cx / T)), x1 = Math.min(W.w - 1, Math.floor((cx + vw) / T)), fox = () => {

    if (mode !== 'menu' && !(p.inv && !p.dead && t % 8 < 3 && p.inv > 6) && !(W.win > 46)) {
      ctx.save(); if (W.win) { const k = Math.min(1, W.win / 46); ctx.translate(p.x + 14 + (W.ex.x + 24 - p.x - 14) * k, p.y + p.h - 18 * k); ctx.rotate(k * 3); ctx.scale(1 - k * .95, 1 - k * .95); } else { ctx.translate(p.x + 14, p.y + p.h); if (p.on && !p.den) Art.el(ctx, 0, 1, 17, 4, 'rgba(0,0,0,.3)'); if (p.dead) ctx.rotate(p.dead * .06); }
      if (p.star && (p.star > 120 || t % 10 < 6)) { Art.glow(ctx, 0, -24, 74, ['255,220,90', '255,130,200', '120,220,255'][Math.floor(t / 6) % 3], .95); if (t % 3 === 0) spark(p.x + 14, p.y + 20, 1, { c: ['#ffe27a', '#ff9be8', '#8df5ff'], k: 's', g: 0, s: 1, r: 30, z: 6 }); }
      const st = p.on ? 1 : 1 + Math.min(.12, Math.abs(p.vy) * .009); const sw = LEVELS[W.li].swim && !W.room && !p.on && !p.dead && !W.win; ctx.scale(p.face * (2 - st), st); if (sw) { ctx.translate(0, -24); ctx.rotate(.35 + p.vy * .06); ctx.translate(0, 24); } Art.fox(ctx, { t, run: sw ? t * 2.2 : p.run, sp: sw ? 3 : Math.abs(p.vx), air: !p.on && !sw, vy: p.vy, wing: p.wing, dead: p.dead, happy: W.win, swim: sw }); ctx.restore();
    }
    };
    for (const c of W.cps) if (on(c.x)) Art.lamp(ctx, c.x + 10, c.y + T, c.on, t);
    if (W.ex && on(W.ex.x, 200)) Art.portal(ctx, id, W.ex.x + 24, W.ex.y + T, !W.hasBoss || W.bossDead, t);
    for (const e of W.es) if (e.t === 'L' && e.vy && on(e.x)) { ctx.save(); ctx.translate(e.x + 16, e.y + 16); Art.glow(ctx, 0, 0, 62, th.glow, .9); ctx.rotate(e.vy < 0 ? 0 : Math.PI); ctx.fillStyle = '#ff7a1e'; ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(-10, 24, Math.sin(t * .4) * 4, 40); ctx.quadraticCurveTo(10, 24, 15, 0); ctx.fill(); Art.el(ctx, 0, 0, 16, 16, '#ffb02e'); Art.el(ctx, 0, -3, 9, 9, '#fff3b0'); ctx.restore(); if (t % 3 === 0) spark(e.x + 16, e.y + 16, 1, { c: th.fluid, s: 1, g: 0, z: 5 }); }
    for (let x = x0; x <= x1; x++) if (Sim.at(W, x, H - 1) === 7 && (x === x0 || Sim.at(W, x - 1, H - 1) !== 7)) { let a = x, b = x; while (Sim.at(W, a - 1, H - 1) === 7) a--; while (Sim.at(W, b + 1, H - 1) === 7) b++; Art.fluid(ctx, id, a * T - 8, (b - a + 1) * T + 16, (H - 2) * T, 96 + Math.max(0, cy + vh - H * T) + 20, t); }
    for (let i = Math.floor(cx / T / CN) - 1; i <= Math.floor((cx + vw) / T / CN) + 1; i++) if (i >= 0 && i * CN < W.w && (chunks.has(i) || i * CN * T < cx + vw && (i + 1) * CN * T > cx)) Art.plants(ctx, chunkAt(i).plants, calm ? t * .2 : t);
    for (let i = Math.floor(cx / T / CN); i <= Math.floor((cx + vw) / T / CN); i++) { if (i * CN >= W.w) { ctx.fillStyle = th.deep; } const a = Math.round(i * CN * T * S) / S, b = Math.round((i + 1) * CN * T * S) / S; ctx.drawImage(chunkAt(i), a, 0, b - a, H * T); } /* Kanten auf ganzen Bildpunkten, sonst entstehen feine Linien */
    if (mode === 'play') { const d = p.face, i = Math.floor((d > 0 ? cx + vw : cx) / T / CN) + d; if (i >= 0 && i * CN < W.w && (i * CN >= W.main) === !!W.room) chunkAt(i); } /* nächstes Stück vorbereiten */
    if (cy + vh > H * T) { ctx.fillStyle = th.deep; for (let x = x0; x <= x1; x++) if (Sim.at(W, x, H - 1) !== 7) { const a = x; while (x < x1 && Sim.at(W, x + 1, H - 1) !== 7) x++; ctx.fillRect(a * T, H * T - 1, (x + 1 - a) * T, cy + vh - H * T + 2); } if (cx + vw > W.w * T) ctx.fillRect(W.w * T, H * T - 1, 999, vh); if (cx < 0) ctx.fillRect(cx, H * T - 1, -cx, vh); }
    for (let x = x0; x <= x1; x++) for (let y = 0; y < H; y++) { const v = Sim.at(W, x, y); if (v > 1 && v < 5) { const b = W.bumps.find(b => b.x === x && b.y === y), o = b ? -Math.sin(b.t / 12 * Math.PI) * 14 : 0; if (v === 3) Art.glow(ctx, x * T + 24, y * T + 22, 48 + Math.sin(t * .07 + x) * 5, '255,190,70', .55); ctx.drawImage(Art.block(id, v), x * T - 4, y * T - 4 + o, 56, 56); } }
    for (const P of W.dens) if (on(P.x, 200)) Art.den(ctx, LEVELS[W.li].id, P.x, P.y, P.used, false, t);
    if (W.room) Art.den(ctx, LEVELS[W.li].id, (W.rx + 4) * T, 3 * T, 0, true, t);
    if (p.den) { /* Fips verschwindet hinter dem Rand des Lochs */
      const up = p.den.k === 'drop', P = up ? { x: (W.rx + 4) * T, y: 3 * T } : W.dens[W.room ? 1 : 0], s = up ? -1 : 1, y = P.y + s * 7; ctx.save(); ctx.beginPath(); ctx.rect(P.x - 200, up ? y : y - 400, 496, 400); ctx.ellipse(P.x + 48, y, 36, 11, 0, 0, Math.PI * 2); ctx.clip(); fox(); ctx.restore();
    }
    for (const f of W.ps) if (on(f.x, 250)) { if (f.k === 'C') { const s = f.st === 1 ? Math.sin(t * 1.3) * 2 : 0; ctx.globalAlpha = f.st === 2 ? Math.max(0, 1 - f.ph / 60) : 1; Art.plank(ctx, id, f.x + s, f.y, f.w, true); ctx.globalAlpha = 1; } else Art.moving(ctx, id, f.x, f.y, f.w, t); }
    for (const j of W.js) if (on(j.x)) Art.spring(ctx, id, j.x + 24, j.y + T, j.a);
    for (const c of W.cs) if (!c.g && on(c.x)) { const y = c.y + Math.sin(t * .06 + c.x * .02) * 3; if (c.b) { Art.glow(ctx, c.x, y, 28, ['90,210,255', '255,110,200', '120,255,140', '255,160,90'][c.b - 1], .5); Art.shard(ctx, c.x, y, 17, t + c.x, Art.JEWEL[c.b - 1]); } else { Art.glow(ctx, c.x, y, 26, '255,200,80', .55); Art.shard(ctx, c.x, y, 14, t + c.x); } }
    for (const c of W.gems) if (!c.g && on(c.x)) { const y = c.y + Math.sin(t * .05) * 5; Art.glow(ctx, c.x, y, 64, '255,120,230', .75); Art.shard(ctx, c.x, y, 25, t, ['#fff', '#ffb0f0', '#e65ad0', '#8a2fb8']); }
    for (const i of W.items) Art.item(ctx, i.k, i.x + 15, i.y + 15, t);
    for (const e of W.es) if (on(e.x) && e.t !== 'L') {
      ctx.save();
      if (e.t === 'I') { ctx.translate(e.x + 10 + (e.st === 1 ? Math.sin(t * 1.5) * 2.5 : 0), e.y - (e.st < 2 ? 2 : 0)); const [d, m, l] = th.stone; Art.poly(ctx, [[-14, -4], [0, 48], [2, -4]], l); Art.poly(ctx, [[14, -4], [0, 48], [0, -4]], m); Art.poly(ctx, [[-14, -4], [14, -4], [6, 4], [-8, 5]], d); }
      else { ctx.translate(e.x + e.w / 2, e.y + e.h); if (e.t !== 'f') Art.el(ctx, 0, 1, e.w * .55, 4, 'rgba(0,0,0,.28)'); ctx.scale(e.dir < 0 ? -1 : 1, 1); if (e.t === 'X') Art.boss(ctx, e, t); else Art.foe(ctx, e, id, t); }
      ctx.restore();
    }
    for (const f of W.fires) { Art.fireball(ctx, f.x + 9, f.y + 9, 10, t, Math.sign(f.vx)); if (t % 2) spark(f.x + 9, f.y + 9, 1, { c: ['#ffd04a', '#ff7a1e'], s: .8, g: -.02, life: 18 }); }
    for (const s of W.shots) { if (s.wait) { const q = 1 + Math.sin(t * .5) * .2; Art.glow(ctx, s.x + 13, s.y + 26, 46 * q, th.glow, .9); Art.el(ctx, s.x + 13, s.y + 24, 20 * q, 5, th.en[0]); if (t % 4 === 0) spark(s.x + 13, s.y + 22, 1, { a: -1.57, w: .8, s: 2, c: th.en, g: .06 }); continue; } const x = s.x + s.w / 2, y = s.y + s.h / 2, r = s.w / 2; Art.glow(ctx, x, y, r * 3.2, th.glow, .9); if (s.wave) { ctx.fillStyle = LEVELS[W.li].mini ? th.en[0] : '#ff7a1e'; ctx.beginPath(); ctx.moveTo(x - 18, s.y + s.h); ctx.quadraticCurveTo(x - 8, y - 20, x + Math.sign(s.vx) * 12, y - 24); ctx.quadraticCurveTo(x + 6, y, x + 18, s.y + s.h); ctx.fill(); Art.el(ctx, x, y + 8, 8, 8, '#ffe27a'); } else { Art.el(ctx, x, y, r, r, th.en[0]); Art.el(ctx, x - r * .2, y - r * .2, r * .55, r * .55, '#fffbe0'); } }
    if (!p.den) fox();
    for (const q of parts) { ctx.globalAlpha = Math.max(0, q.l); if (q.k === 's') Art.star(ctx, q.x, q.y, q.z * 1.4 * q.l + .5, q.c, q.q); else if (q.k === 'o') { ctx.strokeStyle = q.c; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(q.x, q.y, q.z, 0, 6.3); ctx.stroke(); } else if (q.k === 'b') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.q + q.l * 6); ctx.fillStyle = q.c; ctx.fillRect(-q.z / 2, -q.z / 2, q.z, q.z); ctx.restore(); } else Art.el(ctx, q.x, q.y, q.z * q.l, q.z * q.l, q.c); } ctx.globalAlpha = 1;
    if (G.fx) front(id, cx, cy, x0, x1, th);
    ambient(id, cx, cy, th);
    if (th.dark) { /* Licht: Dunkelheit in kleiner Auflösung, Lichtquellen ausgestanzt */
      const k = 1 / 5, w = Math.ceil(vw * k), h = Math.ceil(vh * k); if (dark.width !== w || dark.height !== h) { dark.width = w; dark.height = h; }
      dx.setTransform(1, 0, 0, 1, 0, 0); dx.globalCompositeOperation = 'source-over'; dx.clearRect(0, 0, w, h); const [r, g, b] = [1, 3, 5].map(i => parseInt(th.deep.slice(i, i + 2), 16)); dx.fillStyle = `rgba(${r},${g},${b},${th.dark})`; dx.fillRect(0, 0, w, h); dx.globalCompositeOperation = 'destination-out'; dx.setTransform(k, 0, 0, k, -cx * k, -cy * k);
      const L = (x, y, R, a = 1) => { if (!on(x, R)) return; const q = dx.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(.45, `rgba(0,0,0,${a * .7})`); q.addColorStop(1, 'rgba(0,0,0,0)'); dx.fillStyle = q; dx.fillRect(x - R, y - R, R * 2, R * 2); };
      if (mode === 'menu') L(cx + vw / 2, cy + vh * .4, vw * .7); else L(p.x + 14, p.y + 10, 330); for (const c of W.cs) if (!c.g) L(c.x, c.y, 80, .6); for (const c of W.gems) if (!c.g) L(c.x, c.y, 150); for (const c of W.cps) L(c.x + 24, c.y, c.on ? 280 : 90); if (W.ex) L(W.ex.x + 24, W.ex.y, 300); for (const s of W.shots) L(s.x, s.y, 130); for (const f of W.fires) L(f.x, f.y, 190); for (const P of W.dens) L(P.x + 48, P.y - 10, 210); for (const e of W.es) if (e.t !== 'I') L(e.x + e.w / 2, e.y + e.h / 2, e.t === 'X' ? 330 : 100, .7); for (let x = x0 - 4; x <= x1 + 4; x++) { if (Sim.at(W, x, H - 1) === 7) L(x * T + 24, (H - 2) * T, 190, .5); else for (let y = 6; y < H; y++) if (Sim.at(W, x, y) === 6) L(x * T + 24, y * T + 24, 90, .8); } for (const f of W.ps) L(f.x + f.w / 2, f.y, 130, .7);
      ctx.setTransform(S, 0, 0, S, 0, 0); ctx.drawImage(dark, 0, 0, vw, vh); ctx.setTransform(S, 0, 0, S, -cx * S, -cy * S);
    }
    ctx.textAlign = 'center'; ctx.font = '22px "Lilita One","Arial Black",sans-serif'; ctx.lineJoin = 'round'; for (const q of pops) { ctx.globalAlpha = Math.min(1, q.l / 25); const X = Math.max(cx + 90, Math.min(cx + vw - 90, q.x)); ctx.strokeStyle = '#2a1238'; ctx.lineWidth = 5; ctx.strokeText(q.s, X, q.y); ctx.fillStyle = '#fff6e6'; ctx.fillText(q.s, X, q.y); } ctx.globalAlpha = 1;
    if (p.den) { const q = p.den, a = q.k === 'in' ? (q.c - 24) / 17 : 1 - q.c / 16; if (a > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(8,4,20,${Math.min(1, a)})`; ctx.fillRect(0, 0, cvs.width, cvs.height); } }
    if (flash) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = flash > 0 ? `rgba(255,60,70,${flash * .28})` : `rgba(255,245,210,${-flash * .8})`; ctx.fillRect(0, 0, cvs.width, cvs.height); }
  }
  const motes = Array.from({ length: 130 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: .5 + Math.random(), p: i }));
  function ambient(id, cx, cy, th) { /* Schnee, Glut, Pollen, Staub */
    const n = Math.round((id === 'eis' ? 60 : id === 'vulkan' ? 40 : 26) * G.motes), [vx, vy] = { eis: [-.0011, .0021], vulkan: [.0004, -.0022], wueste: [.0032, .0003], hoehle: [.0002, -.0003], dschungel: [.0004, .0003], riff: [.0001, -.002], wolken: [.0016, .0005], zucker: [.0003, .0012], spuk: [.0004, -.0002], stern: [-.0005, .0001], schatz: [.0001, -.0004] }[id] || th.drift;
    for (let i = 0; i < n; i++) { const m = motes[i], k = t * (calm ? .2 : 1), x = (((m.x + vx * m.s * k + Math.sin(k * .01 + m.p) * .015 - cx * .0006 * m.s) % 1) + 1) % 1, y = (((m.y + vy * m.s * k) % 1) + 1) % 1, X = cx + x * vw, Y = cy + y * vh; if (id === 'eis') Art.el(ctx, X, Y, 2.6 * m.s, 2.6 * m.s, 'rgba(255,255,255,.8)'); else if (id === 'riff') { ctx.strokeStyle = 'rgba(230,252,255,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X, Y, 5 * m.s, 0, 6.3); ctx.stroke(); Art.el(ctx, X - 1.6 * m.s, Y - 1.8 * m.s, 1.2 * m.s, 1.2 * m.s, 'rgba(255,255,255,.8)'); } else if (id === 'zucker') { ctx.save(); ctx.translate(X, Y); ctx.rotate(m.p + k * .02); Art.rr(ctx, -4, -1.5, 8, 3, 1.5, ['#ff5a9a', '#ffc23c', '#5fd0e0', '#9a78f0'][i % 4]); ctx.restore(); } else if (id === 'wolken') { ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.sin(k * .02 + m.p)); Art.el(ctx, 0, 0, 5 * m.s, 2.6 * m.s, i % 2 ? 'rgba(255,170,200,.85)' : 'rgba(255,255,255,.95)'); ctx.restore(); } else if (th.mote) { ctx.save(); ctx.translate(X, Y); th.mote(ctx, m, k, i); ctx.restore(); } else { Art.glow(ctx, X, Y, 9 * m.s, th.glow, .5 + .4 * Math.sin(k * .05 + m.p)); Art.el(ctx, X, Y, 1.6 * m.s, 1.6 * m.s, th.dust); } }
  }

  /* ---------- Tiere und Fahrzeuge im Hintergrund (nicht auf Niedrig). Nur Ultra: Vordergrund, Blasen ---------- */
  function life(id, cx) {
    const k = calm ? t * .25 : t, at = (i, sp, f, span = vw + 300) => ((i * 397 + k * sp - cx * f) % span + span) % span - 150, flap = (x, y, s, col, w) => { const q = Math.sin(w) * s * .55; ctx.strokeStyle = col; ctx.lineWidth = s * .2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - s, y - q); ctx.quadraticCurveTo(x - s * .4, y - s * .35, x, y); ctx.quadraticCurveTo(x + s * .4, y - s * .35, x + s, y - q); ctx.stroke(); };
    if (TH[id].life) TH[id].life(ctx, vw, vh, k, at, flap, calm);
    else if (id === 'dschungel') { for (let i = 0; i < 5; i++) flap(at(i, .9, .15), 110 + i * 23 + Math.sin(k * .02 + i) * 14, 11, '#0f5a55', k * .15 + i); for (let i = 0; i < 9; i++) { const x = at(i * 1.7, .35, .5), y = vh * .5 + Math.sin(k * .023 + i * 2) * 70 + i * 13, q = Math.abs(Math.sin(k * .2 + i)); for (const d of [-1, 1]) Art.el(ctx, x + d * 5 * q, y, 6 * q + .6, 8, ['#ffd24a', '#ff8ab8', '#8ad8ff'][i % 3], d * .5); } }
    else if (id === 'hoehle' || id === 'spuk') { for (let i = 0; i < 8; i++) { const x = at(i, 1.5 + i % 3 * .3, .2), y = 110 + i * 29 + Math.sin(k * .04 + i * 3) * 26, s = 10 + i % 3 * 3, q = Math.sin(k * .3 + i) * s * .7; Art.poly(ctx, [[x, y + 4], [x - s, y - q], [x - s * 2, y + q * .4], [x - s, y + 5], [x, y + 8], [x + s, y + 5], [x + s * 2, y + q * .4], [x + s, y - q]], id === 'spuk' ? '#1c1032' : '#150e36'); } if (id === 'spuk' && !calm && t % 640 < 16) { ctx.fillStyle = `rgba(215,200,255,${t % 640 < 4 || t % 640 > 8 ? .3 : .08})`; ctx.fillRect(0, 0, vw, vh); } }
    else if (id === 'wueste' || id === 'wolken') { for (let i = 0; i < 7; i++) flap(at(1, 1, .1) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 27, 130 + Math.ceil(i / 2) * 15, 11, id === 'wueste' ? '#5a2348' : '#5f7fc0', k * .13 + i * .5); }
    if (id === 'wolken' || id === 'zucker') for (let i = 0; i < 4; i++) { const x = at(i * 2.3, .25, .3), y = 170 + i % 2 * 90 + Math.sin(k * .015 + i) * 18, K = ['#ff7fa8', '#ffc94a', '#8a9aff', '#5fd0b0'][i]; ctx.strokeStyle = 'rgba(90,60,90,.6)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y + 29); ctx.quadraticCurveTo(x + Math.sin(k * .05 + i) * 9, y + 50, x, y + 76); ctx.stroke(); Art.el(ctx, x, y, 24, 29, Art.lin(ctx, x - 24, y - 29, x + 20, y + 29, '#fff', K, K)); Art.poly(ctx, [[x, y + 27], [x - 5, y + 35], [x + 5, y + 35]], K); }
    if (id === 'eis' || id === 'stern') for (let i = 0; i < 2; i++) { const c = (k + i * 170) % 340; if (c < 46) { const x = (i * 571 + Math.floor((k + i * 170) / 340) * 317) % vw + c * 15, y = 40 + i * 70 + c * 5, g = ctx.createLinearGradient(x, y, x - 130, y - 43); g.addColorStop(0, `rgba(255,255,255,${1 - c / 46})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 130, y - 43); ctx.stroke(); Art.glow(ctx, x, y, 22, '220,240,255', 1 - c / 46); } }
    if (id === 'vulkan') for (let i = 0; i < 3; i++) { const c = (k + i * 90) % 270; if (c < 120) { const x = (i * 433 + Math.floor((k + i * 90) / 270) * 211) % vw - c * 3, y = -30 + c * 4.5; Art.fireball(ctx, x, y, 5 + i * 1.5, t, -1); } }
    if (id === 'riff') for (let i = 0; i < 5; i++) { const x = at(i * 1.9, .2, .35), y = 130 + i * 53 + Math.sin(k * .03 + i * 2) * 26, q = 1 + Math.sin(k * .08 + i) * .14; Art.glow(ctx, x, y, 44, '255,170,230', .5); ctx.fillStyle = 'rgba(255,190,235,.6)'; ctx.beginPath(); ctx.ellipse(x, y, 19 * q, 17 / q, 0, Math.PI, 0); ctx.quadraticCurveTo(x, y + 6, x - 19 * q, y); ctx.fill(); ctx.strokeStyle = 'rgba(255,205,240,.6)'; ctx.lineWidth = 2; for (let j = -2; j < 3; j++) { ctx.beginPath(); ctx.moveTo(x + j * 6, y + 1); ctx.quadraticCurveTo(x + j * 6 + Math.sin(k * .07 + j) * 7, y + 17, x + j * 5, y + 36); ctx.stroke(); } }
    if (id === 'schatz') for (let i = 0; i < 16; i++) { const q = Math.sin(k * .05 + i * 2.7); if (q > .3) Art.star(ctx, at(i, 0, .25), vh - 60 - i * 41 % 260, 9 * q, 'rgba(255,248,205,.9)', k * .02); }
  }
  function front(id, cx, cy, x0, x1, th) { /* vorderste Ebene am unteren Rand, Blasen im Becken, Funken an Lampen */
    const free = W.ex ? Math.max(0, Math.min(1, (W.ex.x - 23 * T - cx - vw * .3) / 400)) : 1; /* in der Arena bleibt der Blick frei */
    if (!pad && id !== 'schatz' && (W.room || free)) { const l = (W.room ? vault : layers).at(-1); if (l.a === 'b') { const w = 1600 * 1.35, h = 720 * 1.35, o = -((cx * 1.3) % w + w) % w, y = cy + vh - h + 122; ctx.globalAlpha = W.room ? 1 : free; ctx.save(); ctx.translate(cx, 0); Art.layer(ctx, l, o, y, 1.35, vw, calm ? t * .2 : t); ctx.restore(); ctx.globalAlpha = 1; } }
    if (t % 7 === 0 && mode === 'play') { const x = x0 + Math.floor(Math.random() * (x1 - x0 + 1)); if (Sim.at(W, x, H - 1) === 7) spark(x * T + 24, (H - 2) * T + 12, 2, { a: -1.57, w: .7, s: id === 'vulkan' ? 4 : 1.6, c: th.fluid, g: id === 'vulkan' ? .12 : -.02, z: 5, k: id === 'riff' || id === 'hoehle' ? 'o' : undefined }); }
    const p = W.p; if (mode === 'play' && p.on && !p.den && Math.abs(p.vx) > 3 && t % 6 === 0) spark(p.x + 14 - p.face * 10, p.y + p.h, 1, { a: -1.57, w: 2, s: 1.1, c: th.top[0], g: .02, z: 4 });
  }

  /* ---------- Bildrate messen, Automatik nachregeln ---------- */
  const meter = { n: 0, t0: 0, fps: 0, bad: 0, tried: null, lock: false };
  function measure(now) {
    if (bench) return;
    if (!meter.t0 || now - meter.lastF > 400) { meter.t0 = now; meter.n = 0; } meter.lastF = now; meter.n++; const d = now - meter.t0; if (d < 1500) return;
    meter.fps = Math.round((meter.n - 1) * 1000 / d); meter.t0 = 0; $('fps').textContent = tr('fps', { n: meter.fps, name: tr('g' + Gfx.ORDER.find(k => Gfx.LEVEL[k] === G)) });
    if (save.gfx !== 'auto' || mode !== 'play' || meter.lock) return;
    if (meter.tried) { const [lv, f] = meter.tried; meter.tried = null; if (meter.fps < f * 1.12) { autoLv = lv; meter.lock = true; regfx(); return; } save.auto = autoLv; store(); }
    meter.bad = meter.fps < 50 ? meter.bad + 1 : 0; const i = Gfx.ORDER.indexOf(autoLv);
    if (meter.bad > 1 && i > 0) { meter.bad = 0; meter.tried = [autoLv, meter.fps]; autoLv = Gfx.ORDER[i - 1]; regfx(); }
  }
  function regfx() { const c = { ...cam }; vault = null; size(); layers = Art.layers(LEVELS[W.li].id, G.bg); follow(true); if (mode === 'menu') Object.assign(cam, c); $('fps').hidden = !save.fps; }
  function graphics(back) {
    const row = (k, n, i) => `<button class="opt" id="g-${k}" aria-pressed="${save.gfx === k}"><b>${n}</b><span>${i}</span></button>`;
    dlg(tr('graphics'), `<div class="opts">${row('auto', tr('gAuto'), tr('gAutoInfo', { name: tr('g' + autoLv) }))}${Gfx.ORDER.map(k => row(k, tr('g' + k), tr('g' + k + 'Info'))).join('')}</div><h3>${tr('res')}</h3><div class="seg" id="res" role="group" aria-label="${tr('res')}">${['auto', ...Object.keys(Gfx.RES)].map(k => `<button id="r-${k}" aria-pressed="${save.res === k}">${k === 'auto' ? tr('gAuto') : k === '2160' ? '4K' : k + 'p'}</button>`).join('')}</div><p class="chip">${tr('resNow', { w: cvs.width, h: cvs.height })}</p><p class="chip" id="chip"></p>`, [[tr('done'), back, 1], [tr(save.fps ? 'fpsHide' : 'fpsShow'), () => { save.fps = !save.fps; store(); regfx(); graphics(back); }]]);
    Gfx.init($('gl')); $('chip').textContent = Gfx.ok ? tr('chip', { name: Gfx.chip.slice(0, 90) }) : tr('noChip');
    for (const k of ['auto', ...Object.keys(Gfx.RES)]) $('r-' + k).onclick = () => { save.res = k; store(); regfx(); graphics(back); $('r-' + k).focus({ preventScroll: true }); };
    for (const k of ['auto', ...Gfx.ORDER]) $('g-' + k).onclick = () => { save.gfx = k; if (k === 'auto') { meter.lock = false; meter.bad = 0; meter.tried = null; } store(); regfx(); graphics(back); $('g-' + k).focus({ preventScroll: true }); };
  }

  /* ---------- HUD ---------- */
  const icon = (c, f) => { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); f(g, c.width); };
  const mk = n => { const c = Art.cv(64, 64); if (n) c.dataset.n = n; return c; };
  let hudKey = '';
  function hud(force) {
    const p = W.p, D = DIFF[W.diff], k = [p.hp, W.lives, W.coins, W.gems.map(g => g.g).join('')].join();
    if (k !== hudKey || force) {
      hudKey = k; const hp = $('hHp'); hp.replaceChildren(...Array.from({ length: Math.max(D.hp, p.hp) }, (_, i) => { const c = mk(); icon(c, g => { Art.heart(g, 32, 33, 25, i < p.hp ? '#ff4d68' : 'rgba(255,255,255,.22)'); if (i < p.hp) Art.el(g, 22, 22, 6, 4, 'rgba(255,255,255,.8)', -.6); }); return c; }));
      $('hLives').textContent = W.lives; $('hCoins').textContent = W.coins;
      $('hGems').replaceChildren(...W.gems.map(q => { const c = mk(); icon(c, g => { g.globalAlpha = q.g ? 1 : .28; Art.shard(g, 32, 32, 27, 9, q.g ? ['#fff', '#ffb0f0', '#e65ad0', '#8a2fb8'] : ['#fff', '#ddd', '#bbb', '#999']); }); return c; }));
    }
    const s = D.time ? Math.max(0, D.time - Math.floor(W.time / 60)) : Math.floor(W.time / 60); $('hTime').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); $('hTime').style.color = D.time && s < 30 ? '#ff8a7a' : '';
    const b = W.es.find(e => e.t === 'X' && e.st !== 'wait'); $('bossbar').hidden = !b || mode === 'menu'; if (b) $('bossname').textContent = LEVELS[W.li].boss; if (b) $('bossfill').style.width = b.hp / b.max * 100 + '%';
  }
  let tt; function toast(a, b) { const e = $('toast'); e.children[0].textContent = a; e.children[1].textContent = b; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2400); }
  const muteIcon = () => $('bMute').innerHTML = `<svg viewBox="0 0 20 20"><path d="M2 7h4l5-4v14l-5-4H2z"/><path d="${save.mute ? 'M13 7l5 6M18 7l-5 6' : 'M13.5 6.5q3 3.5 0 7M16 4q5 6 0 12'}" fill="none" stroke="#fff6e6" stroke-width="2" stroke-linecap="round"/></svg>`;
  function mute() { save.mute = !save.mute; if (master) master.gain.value = save.mute ? 0 : .5; muteIcon(); store(); }

  /* ---------- Ablauf ---------- */
  function load(li, diff) { W = Sim.make(li, diff); vault = null; Art.vault(LEVELS[li].id); layers = Art.layers(LEVELS[li].id, G.bg); chunks.clear(); parts = []; pops = []; shake = flash = 0; hudKey = ''; follow(true); }
  function follow(snap) {
    const p = W.p, lo = W.room ? W.rx * T : 0, mx = W.room ? Math.max(lo, (W.rx + W.rw) * T - vw) : W.main * T - vw, tx = p.x + 14 - vw * .42 + p.face * Math.min(110, vw * .1), my = H * T - vh + pad, ty = Math.min(my, p.y - vh * .52);
    const X = Math.max(lo, Math.min(mx, tx)), Y = Math.max(Math.min(0, my), Math.min(my, ty));
    if (snap) { cam.x = X; cam.y = Y; } else { cam.x += (X - cam.x) * .09; cam.y += (Y - cam.y) * .08; }
  }
  const isTouch = matchMedia('(pointer:coarse)').matches;
  function show(m) { mode = m; swap(); $('menu').hidden = m !== 'menu'; $('hud').hidden = m === 'menu'; $('touch').hidden = !(isTouch && m === 'play'); release(); }
  function start(li) { audio(); load(li, save.diff); close(); show('play'); hud(true); toast(plain(LEVELS[li].id), tr('levelOf', { n: li + 1, all: LEVELS.length, diff: tr(save.diff) })); }
  function menu() { close(); $('bossbar').hidden = true; load(sel, save.diff); show('menu'); cards(true); }
  function pause() { if (mode !== 'play' || bench) return; show('pause'); const redo = () => { close(); mode = 'play'; pause(); }; dlg(tr('pause'), '', [[tr('resume'), resume, 1], [tr('restart'), () => start(W.li)], [tr('graphics'), () => graphics(redo)], ...isTouch ? [] : [[tr('keys'), () => controls(redo)]], ...Object.keys(Lang).filter(k => k !== save.lang).map(k => [Lang[k].language, () => { speak(k); redo(); }]), [tr('toMenu'), menu]]); }
  function resume() { close(); show('play'); audio(); }
  const close = () => { $('dlg').hidden = true; };
  function dlg(title, body, btns) { const b = $('box'); b.innerHTML = `<h2>${title}</h2>${body}<div class="btns"></div>`; btns.forEach(([l, f, big], i) => { const k = document.createElement('button'); k.textContent = l; if (big) k.className = 'big'; k.onclick = f; b.lastChild.append(k); if (!i) setTimeout(() => k.focus({ preventScroll: true })); }); $('dlg').hidden = false; }
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function won() {
    const L = LEVELS[W.li], g = W.gems.filter(g => g.g).length, s = W.time / 60, k = L.id + ':' + W.diff, old = save.done[k]; save.done[k] = { g: Math.max(g, old?.g || 0), s: Math.min(s, old?.s || 1e9) }; store();
    const last = W.li === LEVELS.length - 1, li = W.li; sel = last ? li : li + 1; show('end');
    dlg(tr(last ? 'wonAll' : 'won'), `<p>${last ? tr('wonAllInfo') : tr('wonInfo', { name: plain(LEVELS[li + 1].id) })}</p><dl class="stats"><div><dt>${tr('time')}</dt><dd class="num">${mmss(s)}</dd></div><div><dt>${tr('sparks')}</dt><dd class="num">${W.coins - W.dia}/${W.cs.filter(c => !c.b).length + Object.values(W.q).filter(q => q === 'Q').length}</dd></div><div><dt>${tr('gems')}</dt><dd class="num">${g}/3</dd></div><div><dt>${tr('diamonds')}</dt><dd class="num">${W.dia}/${W.cs.filter(c => c.b).length}</dd></div><div><dt>${tr('points')}</dt><dd class="num">${W.score}</dd></div></dl>`, last ? [[tr('toMenu'), menu, 1], [tr('again'), () => start(li)]] : [[tr('next'), () => start(li + 1), 1], [tr('again'), () => start(li)], [tr('toMenu'), menu]]);
  }
  function lost() {
    if (W.lives > 0) { W = Sim.respawn(W); chunks.clear(); parts = []; follow(true); hud(true); if (DIFF[W.diff].time && W.time > (DIFF[W.diff].time - 45) * 60) W.time = (DIFF[W.diff].time - 45) * 60; return; }
    const li = W.li; show('end'); dlg(tr('lost'), `<p>${tr(W.diff !== 'leicht' ? 'lostInfo' : 'lostEasy')}</p>`, [[tr('restart'), () => start(li), 1], [tr('toMenu'), menu]]);
  }

  /* ---------- Menü ---------- */
  const thumbs = LEVELS.map(() => null);
  /* Vorschaubild zeichnen, vorher die Bodentextur in kurzen Abschnitten berechnen: Am Stück ruckelt das Menü in Safari */
  function thumbStep(i) {
    const id = LEVELS[i].id; if (!Art.prepare(id, 8, 2)) return;
    const k = Art.cv(384, 240), c = k.getContext('2d'); c.scale(.4, .4); Art.backdrop(c, id, Art.layers(id, .45, true), 960, 600, 260, 144, 40); const w = Sim.make(i, 'mittel'); c.drawImage(Art.chunk(w, id, 2, 20, .5), 0, 600 - 768 + 70, 960, 768); thumbs[i] = k;
  }
  let painting = false;
  function paintThumbs() { const i = thumbs.indexOf(null); if (i < 0) { const L = LEVELS.find(L => !Art.prepare(L.id, 0)); painting = !!L; if (L) { if (mode === 'menu') Art.prepare(L.id, 4); setTimeout(paintThumbs, 30); } return; } painting = true; if (mode === 'menu') { thumbStep(i); if (thumbs[i]) $('levels').children[i]?.querySelector('canvas').getContext('2d').drawImage(thumbs[i], 0, 0); } setTimeout(paintThumbs, mode === 'menu' ? 4 : 600); }
  function cards(jump) {
    const keep = $('levels').scrollLeft, keepY = $('levels').scrollTop;
    $('levels').replaceChildren(...LEVELS.map((L, i) => { const b = document.createElement('button'), d = save.done[L.id + ':' + save.diff]; b.className = 'lv'; b.id = 'lv-' + L.id; b.setAttribute('aria-pressed', i === sel); const c = Art.cv(384, 240); if (thumbs[i]) c.getContext('2d').drawImage(thumbs[i], 0, 0); else { const g = c.getContext('2d'); g.fillStyle = Art.lin(g, 0, 0, 0, 240, ...TH[L.id].sky); g.fillRect(0, 0, 384, 240); } const s = document.createElement('span'), m = document.createElement('small'); s.textContent = i + 1 + ' ' + tr(L.id); m.textContent = d ? tr('cleared', { n: d.g }) : tr('open'); b.append(c, s, m); b.onclick = () => { if (sel === i) return start(i); sel = i; load(i, save.diff); for (const k of $('levels').children) k.setAttribute('aria-pressed', k === b); }; return b; }));
    $('levels').scrollLeft = keep; $('levels').scrollTop = keepY; if (jump) { const b = $('levels').children[sel].getBoundingClientRect(), L = $('levels'), r = L.getBoundingClientRect(); L.scrollLeft += b.left - r.left - (r.width - b.width) / 2; L.scrollTop += b.top - r.top - (r.height - b.height) / 2; }
    if (!painting) paintThumbs();
    $('diff').replaceChildren(...Object.keys(DIFF).map(k => { const b = document.createElement('button'); b.id = 'd-' + k; b.textContent = tr(k); b.setAttribute('aria-pressed', k === save.diff); b.onclick = () => { save.diff = k; store(); cards(); $('d-' + k).focus(); }; return b; }));
    $('dinfo').textContent = tr(save.diff + 'Info');
  }
  function help() {
    const word = ['hRun', 'hJump', 'hFire', 'hDown', 'hPause'].map(k => `<dt>${tr(k)}</dt><dd>${tr(k + 'Info', { l: esc(keyList('l')), r: esc(keyList('r')), j: esc(keyList('j')), f: esc(keyList('f')), d: esc(keyList('d')) })}</dd>`), pic = [['R', 'hDen'], ['H', 'hHeart'], ['W', 'hWings'], ['S', 'hStar'], ['s', 'hSpiky'], ['G', 'hGems']].map(([i, k]) => `<dt><canvas width="80" height="80" data-i="${i}"></canvas></dt><dd>${tr(k)}</dd>`);
    dlg(tr('howTo'), `<dl class="help">${word.join('')}${pic.join('')}</dl>`, [[tr('ok'), close, 1]]);
    for (const c of $('box').querySelectorAll('canvas')) { const g = c.getContext('2d'), i = c.dataset.i; if (i === 's') { g.translate(38, 66); g.scale(1.1, 1.1); Art.foe(g, { t: 's', id: 1 }, 'dschungel', 0); } else if (i === 'R') { g.scale(.72, .72); Art.den(g, 'dschungel', 8, 74, 0, false, 40); } else if (i === 'G') Art.shard(g, 40, 40, 32, 9, ['#fff', '#ffb0f0', '#e65ad0', '#8a2fb8']); else { g.scale(1.5, 1.5); Art.item(g, i, 26, 27, 0); } }
  }
  const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

  /* ---------- Tasten belegen ---------- */
  let catching = false;
  function controls(back, note = '') {
    dlg(tr('keys'), `<p>${tr('keysInfo')}</p><div class="keys">${Object.keys(KEYS).map(a => `<b>${tr(KNAME[a])}</b>${keysNow()[a].map((c, i) => `<button id="k-${a}${i}" aria-label="${tr(KNAME[a])} ${i + 1}: ${c ? esc(keyName(c)) : tr('kNone')}">${c ? esc(keyName(c)) : '+'}</button>`).join('')}`).join('')}</div><p class="chip" id="knote" role="status">${note}</p>`, [[tr('done'), back, 1], [tr('kReset'), () => { delete save.keys; delete save.keyNames; store(); controls(back); }]]);
    for (const a in KEYS) for (let i = 0; i < 3; i++) $('k-' + a + i).onclick = e => catchKey(e.currentTarget, a, i, back);
  }
  function catchKey(btn, a, i, back) {
    if (catching) return; catching = true; btn.classList.add('wait'); btn.textContent = '…'; $('knote').textContent = tr('kPress');
    const stop = note => { catching = false; removeEventListener('keydown', key, true); removeEventListener('pointerdown', away, true); if (!$('dlg').hidden) { controls(back, note); setTimeout(() => $('k-' + a + i)?.focus({ preventScroll: true })); } };
    const away = () => stop(''), key = e => {
      e.preventDefault(); e.stopPropagation(); if (e.repeat) return; const c = codeOf(e); if (c === 'Escape') return stop('');
      if (!c || /^(Meta|CapsLock|Tab|F\d|KeyP$|KeyM$)/.test(c)) return stop(tr('kTaken'));
      const K = structuredClone(keysNow()), old = K[a][i], b = Object.keys(K).find(b => K[b].includes(c)); if (b) { K[b][K[b].indexOf(c)] = b === a ? old : ''; if (!K[b].some(Boolean)) K[b][0] = old; } /* schon vergeben: Taste wandert, die letzte wird getauscht */
      K[a][i] = c; if (!valid(K)) return stop(tr('kLast', { name: tr(KNAME[b]) })); save.keys = K; if (e.key.length === 1 && e.key !== ' ') save.keyNames = { ...save.keyNames, [c]: e.key.toUpperCase() }; store(); stop('');
    };
    addEventListener('keydown', key, true); setTimeout(() => catching && addEventListener('pointerdown', away, true));
  }

  /* ---------- Benchmark ---------- */
  const cfgName = ([g, r]) => tr('g' + g) + ', ' + (r === '2160' ? '4K' : r + 'p');
  function benchmark() {
    dlg(tr('bench'), `<p>${tr('bInfo')}</p><label class="pick">${tr('bLevel')} <select id="bSel">${LEVELS.map((L, i) => `<option value="${i}"${i === sel ? ' selected' : ''}>${i + 1} ${plain(L.id)}</option>`).join('')}</select></label>`, [[tr('bStart'), () => startBench(+$('bSel').value), 1], [tr('toMenu'), close]]);
  }
  function startBench(li) {
    audio(); close(); const max = innerWidth * innerHeight * (devicePixelRatio || 1) ** 2;
    bench = { li, list: Bench.ladder(max, isTouch), i: 0, log: [], probe: [], last: 0, skip: 0, f: 0, shown: 0 }; $('benchbox').hidden = false; $('bPause').hidden = true; $('benchFps').textContent = '…'; $('benchCfg').textContent = tr('bProbe'); $('fps').hidden = true;
  }
  /* Zuerst messen, wie oft der Bildschirm ohne Last ein neues Bild annimmt */
  function probe(now) {
    if (bench.last) bench.probe.push(now - bench.last); bench.last = now; if (bench.probe.length < 45) return;
    const m = bench.probe.slice(5).sort((a, b) => a - b)[20]; bench.goal = Math.min(60, Math.round(1000 / m)); bench.probe = null; last = now; size(); benchRound(true); benchCfg(); show('play'); $('touch').hidden = true; hud(true);
  }
  function benchRound(first) { if (!first && (bench.cur.sum >= 5000 || bench.i === bench.list.length - 1 && bench.cur.sum >= 2000)) return benchDone(); load(bench.li, Bench.DIFF); bench.f = 0; }
  function benchCfg() { const c = bench.list[bench.i]; bench.cur = { c, w: cvs.width, h: cvs.height, g: [], sum: 0 }; bench.log.push(bench.cur); bench.skip = performance.now() + 1200; $('benchCfg').textContent = cfgName(c) + ' (' + cvs.width + ' × ' + cvs.height + ')'; }
  function benchFrame(now) {
    const b = bench, d = now - b.last; b.last = now; if (now < b.skip) return; b.cur.g.push(d); b.cur.sum += d;
    if (now - b.shown > 400) { b.shown = now; $('benchFps').textContent = Math.round(Bench.fps(b.cur.g.slice(-40))); }
    if (b.i < b.list.length - 1 && Bench.fails(b.cur.g, b.goal)) { b.i++; vault = null; size(); layers = Art.layers(LEVELS[W.li].id, G.bg); follow(true); benchCfg(); }
  }
  function stopBench() { bench = null; $('benchbox').hidden = true; $('bPause').hidden = false; size(); $('fps').hidden = !save.fps; menu(); }
  function endBench(why) { stopBench(); if (why) dlg(tr('bench'), `<p>${tr(why)}</p>`, [[tr('ok'), close, 1]]); }
  function benchDone() {
    const { log, goal, li } = bench, best = log.at(-1), ok = !Bench.fails(best.g, goal) && Bench.fps(best.g) >= goal * .95, [g, r] = best.c; stopBench();
    const rows = log.map(q => `<tr${q === best ? ' class="best"' : ''}><th>${cfgName(q.c)}</th><td>${Math.round(Bench.fps(q.g))}</td><td>${Math.round(Bench.low(q.g))}</td></tr>`).join('');
    dlg(tr('bResult'), `<p class="rec">${tr('bRec')} <b>${cfgName(best.c)}</b></p><p>${tr(!ok ? 'bLow' : goal < 57 ? 'bScreen' : 'bGood', { n: goal })}</p><table class="bench"><tr><th>${tr('bSet')}</th><td>${tr('bAvg')}</td><td>${tr('bMin')}</td></tr>${rows}</table>`, [[tr('bUse'), () => { save.gfx = g; save.res = r; store(); regfx(); close(); }, 1], [tr('again'), () => startBench(li)], [tr('toMenu'), close]]);
  }

  $('start').onclick = () => start(sel); $('bHelp').onclick = help; $('bGfx').onclick = () => graphics(close); $('bKeys').hidden = isTouch; $('bKeys').onclick = () => controls(close); $('bBench').onclick = benchmark; $('benchStop').onclick = () => endBench(); $('bPause').onclick = pause; $('bMute').onclick = e => { mute(); e.currentTarget.blur(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (bench) endBench('bHidden'); else pause(); } }); addEventListener('blur', () => { release(); pause(); });

  /* ---------- Schleife ---------- */
  let last = 0, acc = 0;
  /* Fips im Menü: läuft von Rand zu Rand, in beide Richtungen gleich schnell, und macht zwischendurch Kunststücke. Längen in Fuchsmaß, der Fuchs-Canvas ist 880 / 9.6 hoch. */
  const hero = $('hero'), heroC = hero.getContext('2d'), NOSE = 27.5, SHOW = ['lauf', 'hopp', 'lauf', 'schau', 'lauf', 'salto', 'lauf', 'freude', 'lauf', 'flug'];
  const LEAP = { hopp: [.95, .045, 1], salto: [.95, .036, 1], freude: [.6, .045, 3], flug: [.85, .02, 1] }; /* Absprung, Schwerkraft, Anzahl */
  const fips = { x: 0, y: 0, v: 0, vy: 0, dir: 1, run: 0, i: 0, n: 0, hops: 0, t: -1 };
  function fipsStep(W) {
    const f = fips, act = SHOW[f.i], L = LEAP[act], end = Math.max(NOSE, W - NOSE), left = f.dir > 0 ? end - f.x : f.x - NOSE;
    const still = act === 'schau' || act === 'freude'; f.v += ((still ? 0 : f.dir * Math.min(.44, .04 + Math.max(0, left) * .06)) - f.v) * .12; f.x += f.v; f.run += Math.abs(f.v) * 4.8; f.n++;
    if (!still && left < .3) { f.dir = -f.dir; f.v = 0; } f.x = Math.max(NOSE, Math.min(end, f.x));
    if (L && f.y === 0 && f.hops < L[2] && (act !== 'freude' || f.n > 20)) { f.vy = L[0]; f.hops++; f.y = .001; }
    if (f.y > 0) { f.y += f.vy; f.vy -= L[1]; if (f.y <= 0) f.y = f.vy = 0; }
    if (L ? f.y === 0 && f.hops === L[2] : f.n > (act === 'schau' ? 130 : 170)) { f.i = (f.i + 1) % SHOW.length; f.n = f.hops = 0; }
  }
  let heroW = 0, heroH = 0, heroX = 0;
  function heroRun() {
    if (t % 30 === 0 || !heroH) { heroW = hero.parentNode.clientWidth; heroH = hero.offsetHeight || 1; heroX = hero.offsetLeft; }
    const f = fips, u = heroH / 880 * 9.6; if (f.t < 0) f.x = heroW / u * .6; if (t - f.t > 60) f.t = t - 1; while (f.t < t) { f.t++; if (!calm) fipsStep(heroW / u); }
    const act = SHOW[f.i], air = f.y > 0, face = act === 'schau' && f.n > 45 && f.n < 95 ? -f.dir : f.dir;
    hero.style.transform = calm ? '' : `translate(${f.x * u - heroX - 440 / 9.6 * u}px,${-f.y * u}px)`; heroC.setTransform(1, 0, 0, 1, 0, 0); heroC.clearRect(0, 0, 880, 880); heroC.translate(440, 866); heroC.scale(9.6 * face, 9.6);
    if (act === 'salto' && air) { const q = (1 - f.vy / LEAP.salto[0]) * Math.PI, z = 1 - .26 * Math.sin(q / 2); heroC.translate(0, -40); heroC.rotate(q); heroC.scale(z, z); heroC.translate(0, 40); }
    Art.fox(heroC, calm ? { t } : { t, run: f.run, sp: Math.abs(f.v) * 6.8, air, vy: -f.vy * 5, wing: act === 'flug', happy: act === 'freude' });
  }
  function tick() {
    t++; if (shake) shake = shake > .4 ? shake * .88 : 0; if (flash) flash = Math.abs(flash) < .04 ? 0 : flash * .93;
    for (const q of parts) { q.vy += q.g; q.x += q.vx; q.y += q.vy; q.vx *= .985; q.l -= q.d; } parts = parts.filter(q => q.l > 0); for (const q of pops) { q.y -= .8; q.l--; } pops = pops.filter(q => q.l > 0);
    if (mode === 'play') { Sim.step(W, input()); events(); if (!W.p.dead) follow(); if (bench) { if (t % 16 === 0) spark(cam.x + Math.random() * vw, cam.y + vh * (.1 + Math.random() * .4), 34, { c: ['#fff', '#ffd24a', '#ff7ad0', '#7ae4ff'], s: 6, g: .06, k: 's', life: 50 }); if (W.win > 90 || W.over || bench.f > Demo[W.li].length * Bench.N + 600) benchRound(); } else if (W.win > 90) won(); else if (W.over) lost(); }
    else if (mode === 'menu') { const mx = Math.max(1, W.main * T - vw - 100); cam.x = calm ? 300 : (mx / 2) * (1 - Math.cos(t * .0007)); cam.y = Math.min(144, H * T - vh) + (vh > 800 ? 0 : 60); }
  }
  function frame(now) {
    requestAnimationFrame(frame); if (bench?.probe) return probe(now); const gap = now - last; acc += Math.min(100, gap); last = now; let n = 0;
    while (acc >= 1000 / 60 - 2 && n < 5) { acc -= 1000 / 60; tick(); n++; } if (n >= 5) acc = 0; if (!n) return; if (Math.abs(gap - 1000 / 60) < 1.1 || Math.abs(gap - 1000 / 120) < 1.1) acc *= .95; /* gleichmäßiger Takt trotz gerundeter Zeiten */
    if (mode === 'pause' || mode === 'end') { if (!parts.length && !pops.length && !shake && !flash && !dirty) return; }
    dirty = false; draw(); if (bench) { ctx.setTransform(S, 0, 0, S, 0, 0); Bench.show(ctx, vw, vh, t); } if (glOn && mode !== 'menu' && !Gfx.present(cvs, area(), t, G.gl, Math.max(0, flash))) { glOn = false; swap(); } measure(now); if (bench) benchFrame(now); music(); if (mode !== 'menu') hud(); else heroRun();
  }
  size(); load(sel, save.diff); $('fps').hidden = !save.fps; labels(); cards(); muteIcon();
  icon($('iFox'), g => { g.translate(24, 108); g.scale(1.75, 1.75); Art.fox(g, { t: 20 }); }); icon($('iCoin'), g => Art.shard(g, 32, 32, 27, 9));
  window.__fips = { get W() { return W; }, set W(v) { W = v; }, start, follow, get mode() { return mode; }, get G() { return G; }, get gl() { return glOn; }, graphics, get bench() { return bench; } }; /* für die automatischen Tests */
  requestAnimationFrame(frame);
}
