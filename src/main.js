/* ===== Spielablauf, Darstellung, Ton, Eingabe ===== */
{
  const $ = i => document.getElementById(i), T = Sim.T, H = Sim.H, { DIFF, LEVELS } = Sim, TH = Art.TH, area = () => W.room ? 'schatz' : LEVELS[W.li].id;
  const cvs = $('game'), ctx = cvs.getContext('2d', { alpha: false }), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const KEY = 'fips-sonnensplitter-1';
  let save = { diff: 'mittel', mute: false, done: {}, gfx: 'auto', fps: false };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
  if (!DIFF[save.diff]) save.diff = 'mittel';
  if (save.gfx !== 'auto' && !Gfx.LEVEL[save.gfx]) save.gfx = 'auto';
  /* Automatik: hoch anfangen, bei Rucklern herunterschalten */
  let autoLv = save.auto && Gfx.LEVEL[save.auto] ? save.auto : matchMedia('(pointer:coarse)').matches ? 'hoch' : 'ultra', G, glOn = false, dirty = true;
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

  let vault = null, W, sel = 0, mode = 'menu', layers = [], chunks = new Map(), cam = { x: 0, y: 144 }, shake = 0, t = 0, S = 1, vw = 1, vh = 1, dpr = 1, pad = 0, parts = [], pops = [], flash = 0;

  /* Im Menü reicht die normale Zeichenfläche, im Spiel übernimmt der Grafikchip die letzte Stufe */
  function swap() { const g = glOn && mode !== 'menu'; $('gl').style.visibility = g ? 'visible' : 'hidden'; cvs.style.visibility = g ? 'hidden' : 'visible'; dirty = true; }
  /* ---------- Größe ---------- */
  function size() {
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight); G = Gfx.LEVEL[save.gfx === 'auto' ? autoLv : save.gfx]; dpr = Math.min(G.dpr, devicePixelRatio || 1, Math.sqrt(G.px / (w * h)));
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
    pipe: () => { tone(330, .5, { to: 90, type: 'square', v: .1 }); tone(240, .5, { to: 60, v: .2 }); }, swim: () => tone(260, .16, { to: 480, type: 'sine', v: .13 }), fire: () => { tone(700, .14, { to: 240, type: 'square', v: .07 }); noise(.16, { v: .16, f: 1500, type: 'bandpass' }); }, fizz: () => noise(.09, { v: .09, f: 3000, type: 'bandpass' }), singe: () => tone(190, .12, { to: 120, type: 'square', v: .12 }),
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
  const MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'j', ArrowUp: 'j', KeyW: 'j', ArrowDown: 'd', KeyS: 'd', KeyF: 'f', KeyX: 'f', ShiftLeft: 'f', ShiftRight: 'f' };
  const PADS = [['tl', 'l'], ['tr', 'r'], ['tj', 'j'], ['tf', 'f']];
  addEventListener('keydown', e => {
    if (mode === 'play' && MAP[e.code]) { e.preventDefault(); const k = MAP[e.code]; if (k === 'j' && !e.repeat) jEdge = true; keys[k] = 1; $('touch').hidden = true; }
    if (e.repeat) return;
    if (e.code === 'KeyP' || e.code === 'Escape') { if (mode === 'play') pause(); else if (mode === 'pause') resume(); else if (mode === 'menu' && !$('dlg').hidden) close(); }
    if (e.code === 'KeyM') mute();
    if (e.code === 'Enter' && mode === 'menu' && $('dlg').hidden && !e.target.closest('button')) start(sel);
  });
  addEventListener('keyup', e => { if (MAP[e.code]) keys[MAP[e.code]] = 0; });
  for (const [id, k] of PADS) $(id).addEventListener('contextmenu', e => e.preventDefault());
  /* Finger dürfen zwischen links und rechts gleiten */
  const fingers = new Map(), pick = (x, y) => { const F = $('tf').getBoundingClientRect(); if (Math.hypot(x - F.left - F.width / 2, y - F.top - F.height / 2) < F.width / 2 + 9) return 'f'; for (const [id, k] of PADS) { if (k === 'f') continue; const b = $(id).getBoundingClientRect(); if (x > b.left - 8 && x < b.right + 8) return k; } return x > innerWidth / 2 ? 'j' : null; };
  const sync = () => { const o = tch.j; tch.l = tch.r = tch.j = tch.f = 0; for (const k of fingers.values()) if (k) tch[k] = 1; if (tch.j && !o) jEdge = true; for (const [id, k] of PADS) $(id).classList.toggle('on', !!tch[k]); };
  addEventListener('pointerdown', e => { if (mode !== 'play' || e.pointerType === 'mouse' || e.target.closest('#hud button')) return; $('touch').hidden = false; fingers.set(e.pointerId, pick(e.clientX, e.clientY)); sync(); });
  addEventListener('pointermove', e => { if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, pick(e.clientX, e.clientY)); sync(); } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (fingers.delete(e.pointerId)) sync(); });
  const release = () => { keys.l = keys.r = keys.j = keys.d = keys.f = 0; fingers.clear(); sync(); jEdge = false; };
  function input() {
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
      else if (k === 'flap') spark(x, y, 10, { c: ['#fff', '#bfe9ff'], s: 2.4, g: .05 }); else if (k === 'swim') spark(x, y, 5, { c: ['#fff', '#bff4ff'], s: 1.6, g: -.05, k: 'o', z: 5 }); else if (k === 'fire') spark(x, y, 6, { c: ['#ffe27a', '#ff8a2e'], s: 2.4 }); else if (k === 'fizz' || k === 'singe') spark(x, y, k === 'fizz' ? 8 : 14, { c: ['#fff2b0', '#ff9a2a', '#e0481a'], s: 3, g: .05, life: 22 }); else if (k === 'pipe') spark(x, y, 14, { c: gold, a: -1.57, w: 1.6, s: 4, k: 's' });
      else if (k === 'room') { chunks.clear(); parts = []; follow(true); if (v) toast('Schatzkammer', 'Sammle alle Diamanten. Das Rohr rechts bringt dich zurück.'); }
      else if (k === 'coin') spark(x, y, 7, { c: v ? Art.JEWEL[v - 1] : gold, s: 2.6, g: .02, life: 24, k: 's' }); else if (k === 'gem') { spark(x, y, 26, { c: ['#fff', '#ff9be8', '#8df5ff'], s: 4.5, g: .04, k: 's', z: 6 }); pop(x, y, 'Edelstein ' + (v + 1)); }
      else if (k === 'life') pop(x, y - 20, '+1 Leben'); else if (k === 'kill') { spark(x, y, 16, { c: [...th.en, '#fff'], s: 4 }); pop(x, y - 14, v); } else if (k === 'break') spark(x, y, 18, { c: ['#f0b868', '#b0713c', '#5a3020'], s: 5, g: .35, k: 'b', z: 8, r: 26 });
      else if (k === 'hurt') { flash = 1; shake = 10; spark(x, y, 12, { c: ['#ff5a6a', '#ffc0c0'], s: 4 }); } else if (k === 'die') { shake = 14; flash = 1; } else if (k === 'splash') spark(x, y, 26, { a: -1.57, w: 1.5, s: 7, c: th.fluid, g: .3, z: 6 }); else if (k === 'back') pop(x, y - 10, '−1 Herz');
      else if (k === 'check') { spark(x + 14, y - 26, 26, { c: gold, s: 4, g: .03, k: 's' }); pop(x, y - 70, 'Zwischenstand gesichert'); } else if (k === 'spring') spark(x, y, 10, { a: -1.57, w: 1.4, s: 4, c: th.en2 }); else if (k === 'power') { spark(x, y, 22, { c: gold, s: 4, k: 's' }); pop(x, y - 10, { H: '+1 Herz', W: 'Doppelsprung', S: 'Unverwundbar' }[v]); }
      else if (k === 'item' || k === 'pop') spark(x, y, 9, { c: gold, a: -1.57, w: 2, s: 3 }); else if (k === 'crack') spark(x, y, 5, { c: th.stone, s: 1.6, g: .25, r: 40 }); else if (k === 'crumble' || k === 'shatter') spark(x, y, 14, { c: th.stone, s: 3.4, g: .3, k: 'b', z: 7, r: 30 }); else if (k === 'puff') spark(x, y, 8, { c: th.en, s: 2.4 }); else if (k === 'geyser') spark(x, y, 14, { a: -1.57, w: .9, s: 6, c: th.fluid, g: .25, z: 6 });
      else if (k === 'slam') { shake = 18; spark(x, y, 34, { a: -1.57, w: 3, s: 7, c: ['#ffd04a', '#ff7a1e', '#5a3a44'], g: .3, k: 'b', z: 9, r: 90 }); } else if (k === 'roar') { shake = 16; toast(bossN, 'Triff ihn mit Feuerbällen oder spring ihm auf den Kopf, wenn seine Flammen erlöschen'); } else if (k === 'bosshit') { shake = 14; spark(x, y, 30, { c: gold, s: 6 }); } else if (k === 'bossdie') { shake = 30; flash = -1; spark(x, y, 120, { c: ['#fff', '#ffd04a', '#ff7a1e', '#8a3040'], s: 10, g: .18, z: 10, life: 80, r: 80 }); toast(bossN + ' ist besiegt', 'Das Sonnentor steht offen'); } else if (k === 'win') spark(x, y - 20, 70, { c: gold, s: 7, g: .05, k: 's', life: 70, z: 7 });
    }
    W.ev.length = 0;
  }

  /* ---------- Zeichnen ---------- */
  const CN = 12, chunkAt = i => { let c = chunks.get(i); if (!c) { c = Art.chunk(W, i * CN >= W.main ? 'schatz' : LEVELS[W.li].id, i * CN, CN, Math.max(1, Math.min(G.tex, S))); chunks.set(i, c); const lim = Math.ceil(vw / (CN * T)) + 4; if (chunks.size > lim) chunks.delete(chunks.keys().next().value); } else { chunks.delete(i); chunks.set(i, c); } return c; };
  const dark = Art.cv(2, 2), dx = dark.getContext('2d');
  function draw() {
    const id = area(), th = TH[id], p = W.p, sh = calm ? 0 : shake;
    const cx = Math.round((cam.x + (sh ? (Math.random() - .5) * sh * .8 : 0)) * S) / S, cy = Math.round((cam.y + (sh ? (Math.random() - .5) * sh * .8 : 0)) * S) / S;
    ctx.setTransform(S, 0, 0, S, 0, 0); if (W.room && !vault) vault = Art.layers('schatz', G.bg); Art.backdrop(ctx, id, W.room ? vault : layers, vw, vh, cx, Math.max(-60, cam.y), t, G === Gfx.LEVEL.niedrig); if (G.fx) life(id, cx);
    ctx.setTransform(S, 0, 0, S, -cx * S, -cy * S);
    const on = (x, m = 120) => x > cx - m && x < cx + vw + m, x0 = Math.max(0, Math.floor(cx / T)), x1 = Math.min(W.w - 1, Math.floor((cx + vw) / T)), fox = () => {

    if (mode !== 'menu' && !(p.inv && !p.dead && t % 8 < 3 && p.inv > 6) && !(W.win > 46)) {
      ctx.save(); if (W.win) { const k = Math.min(1, W.win / 46); ctx.translate(p.x + 14 + (W.ex.x + 24 - p.x - 14) * k, p.y + p.h - 18 * k); ctx.rotate(k * 3); ctx.scale(1 - k * .95, 1 - k * .95); } else { ctx.translate(p.x + 14, p.y + p.h); if (p.on && !p.pipe) Art.el(ctx, 0, 1, 17, 4, 'rgba(0,0,0,.3)'); if (p.dead) ctx.rotate(p.dead * .06); }
      if (p.star && (p.star > 120 || t % 10 < 6)) { Art.glow(ctx, 0, -24, 74, ['255,220,90', '255,130,200', '120,220,255'][Math.floor(t / 6) % 3], .95); if (t % 3 === 0) spark(p.x + 14, p.y + 20, 1, { c: ['#ffe27a', '#ff9be8', '#8df5ff'], k: 's', g: 0, s: 1, r: 30, z: 6 }); }
      const st = p.on ? 1 : 1 + Math.min(.12, Math.abs(p.vy) * .009); const sw = LEVELS[W.li].swim && !W.room && !p.on && !p.dead && !W.win; ctx.scale(p.face * (2 - st), st); if (sw) { ctx.translate(0, -24); ctx.rotate(.35 + p.vy * .06); ctx.translate(0, 24); } Art.fox(ctx, { t, run: sw ? t * 2.2 : p.run, sp: sw ? 3 : Math.abs(p.vx), air: !p.on && !sw, vy: p.vy, wing: p.wing, dead: p.dead, happy: W.win, swim: sw }); ctx.restore();
    }
    };
    for (const c of W.cps) if (on(c.x)) Art.lamp(ctx, c.x + 10, c.y + T, c.on, t);
    if (W.ex && on(W.ex.x, 200)) Art.portal(ctx, id, W.ex.x + 24, W.ex.y + T, !W.hasBoss || W.bossDead, t);
    for (const e of W.es) if (e.t === 'L' && e.vy && on(e.x)) { ctx.save(); ctx.translate(e.x + 16, e.y + 16); Art.glow(ctx, 0, 0, 62, th.glow, .9); ctx.rotate(e.vy < 0 ? 0 : Math.PI); ctx.fillStyle = '#ff7a1e'; ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(-10, 24, Math.sin(t * .4) * 4, 40); ctx.quadraticCurveTo(10, 24, 15, 0); ctx.fill(); Art.el(ctx, 0, 0, 16, 16, '#ffb02e'); Art.el(ctx, 0, -3, 9, 9, '#fff3b0'); ctx.restore(); if (t % 3 === 0) spark(e.x + 16, e.y + 16, 1, { c: th.fluid, s: 1, g: 0, z: 5 }); }
    for (let x = x0; x <= x1; x++) if (Sim.at(W, x, H - 1) === 7 && (x === x0 || Sim.at(W, x - 1, H - 1) !== 7)) { let a = x, b = x; while (Sim.at(W, a - 1, H - 1) === 7) a--; while (Sim.at(W, b + 1, H - 1) === 7) b++; Art.fluid(ctx, id, a * T - 8, (b - a + 1) * T + 16, (H - 2) * T, 96 + Math.max(0, cy + vh - H * T) + 20, t); }
    for (let i = Math.floor(cx / T / CN); i <= Math.floor((cx + vw) / T / CN); i++) { if (i * CN >= W.w) { ctx.fillStyle = th.deep; } ctx.drawImage(chunkAt(i), i * CN * T, 0, CN * T, H * T); }
    if (cy + vh > H * T) { ctx.fillStyle = th.deep; for (let x = x0; x <= x1; x++) if (Sim.at(W, x, H - 1) !== 7) { const a = x; while (x < x1 && Sim.at(W, x + 1, H - 1) !== 7) x++; ctx.fillRect(a * T, H * T - 1, (x + 1 - a) * T, cy + vh - H * T + 2); } if (cx + vw > W.w * T) ctx.fillRect(W.w * T, H * T - 1, 999, vh); if (cx < 0) ctx.fillRect(cx, H * T - 1, -cx, vh); }
    for (let x = x0; x <= x1; x++) for (let y = 0; y < H; y++) { const v = Sim.at(W, x, y); if (v > 1 && v < 5) { const b = W.bumps.find(b => b.x === x && b.y === y), o = b ? -Math.sin(b.t / 12 * Math.PI) * 14 : 0; if (v === 3) Art.glow(ctx, x * T + 24, y * T + 22, 48 + Math.sin(t * .07 + x) * 5, '255,190,70', .55); ctx.drawImage(Art.block(id, v), x * T - 4, y * T - 4 + o, 56, 56); } }
    if (p.pipe) fox();
    for (const P of W.pipes) if (on(P.x, 200)) Art.pipe(ctx, id, P.x, P.y, P.h + 2, P.used, false, t);
    if (W.room) Art.pipe(ctx, id, (W.rx + 4) * T, 2 * T - 6, 1.6 * T, 0, true, t);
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
    for (const s of W.shots) { const x = s.x + s.w / 2, y = s.y + s.h / 2, r = s.w / 2; Art.glow(ctx, x, y, r * 3.2, th.glow, .9); if (s.wave) { ctx.fillStyle = '#ff7a1e'; ctx.beginPath(); ctx.moveTo(x - 18, s.y + s.h); ctx.quadraticCurveTo(x - 8, y - 20, x + Math.sign(s.vx) * 12, y - 24); ctx.quadraticCurveTo(x + 6, y, x + 18, s.y + s.h); ctx.fill(); Art.el(ctx, x, y + 8, 8, 8, '#ffe27a'); } else { Art.el(ctx, x, y, r, r, th.en[0]); Art.el(ctx, x - r * .2, y - r * .2, r * .55, r * .55, '#fffbe0'); } }
    if (!p.pipe) fox();
    for (const q of parts) { ctx.globalAlpha = Math.max(0, q.l); if (q.k === 's') Art.star(ctx, q.x, q.y, q.z * 1.4 * q.l + .5, q.c, q.q); else if (q.k === 'o') { ctx.strokeStyle = q.c; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(q.x, q.y, q.z, 0, 6.3); ctx.stroke(); } else if (q.k === 'b') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.q + q.l * 6); ctx.fillStyle = q.c; ctx.fillRect(-q.z / 2, -q.z / 2, q.z, q.z); ctx.restore(); } else Art.el(ctx, q.x, q.y, q.z * q.l, q.z * q.l, q.c); } ctx.globalAlpha = 1;
    if (G.fx) front(id, cx, cy, x0, x1, th);
    ambient(id, cx, cy, th);
    if (th.dark) { /* Licht: Dunkelheit in kleiner Auflösung, Lichtquellen ausgestanzt */
      const k = 1 / 5, w = Math.ceil(vw * k), h = Math.ceil(vh * k); if (dark.width !== w || dark.height !== h) { dark.width = w; dark.height = h; }
      dx.setTransform(1, 0, 0, 1, 0, 0); dx.globalCompositeOperation = 'source-over'; dx.clearRect(0, 0, w, h); const [r, g, b] = [1, 3, 5].map(i => parseInt(th.deep.slice(i, i + 2), 16)); dx.fillStyle = `rgba(${r},${g},${b},${th.dark})`; dx.fillRect(0, 0, w, h); dx.globalCompositeOperation = 'destination-out'; dx.setTransform(k, 0, 0, k, -cx * k, -cy * k);
      const L = (x, y, R, a = 1) => { if (!on(x, R)) return; const q = dx.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(.45, `rgba(0,0,0,${a * .7})`); q.addColorStop(1, 'rgba(0,0,0,0)'); dx.fillStyle = q; dx.fillRect(x - R, y - R, R * 2, R * 2); };
      if (mode === 'menu') L(cx + vw / 2, cy + vh * .4, vw * .7); else L(p.x + 14, p.y + 10, 330); for (const c of W.cs) if (!c.g) L(c.x, c.y, 80, .6); for (const c of W.gems) if (!c.g) L(c.x, c.y, 150); for (const c of W.cps) L(c.x + 24, c.y, c.on ? 280 : 90); if (W.ex) L(W.ex.x + 24, W.ex.y, 300); for (const s of W.shots) L(s.x, s.y, 130); for (const f of W.fires) L(f.x, f.y, 190); for (const P of W.pipes) L(P.x + 48, P.y, 210); for (const e of W.es) if (e.t !== 'I') L(e.x + e.w / 2, e.y + e.h / 2, e.t === 'X' ? 330 : 100, .7); for (let x = x0 - 4; x <= x1 + 4; x++) { if (Sim.at(W, x, H - 1) === 7) L(x * T + 24, (H - 2) * T, 190, .5); else for (let y = 6; y < H; y++) if (Sim.at(W, x, y) === 6) L(x * T + 24, y * T + 24, 90, .8); } for (const f of W.ps) L(f.x + f.w / 2, f.y, 130, .7);
      ctx.setTransform(S, 0, 0, S, 0, 0); ctx.drawImage(dark, 0, 0, vw, vh); ctx.setTransform(S, 0, 0, S, -cx * S, -cy * S);
    }
    ctx.textAlign = 'center'; ctx.font = '22px "Lilita One","Arial Black",sans-serif'; ctx.lineJoin = 'round'; for (const q of pops) { ctx.globalAlpha = Math.min(1, q.l / 25); const X = Math.max(cx + 90, Math.min(cx + vw - 90, q.x)); ctx.strokeStyle = '#2a1238'; ctx.lineWidth = 5; ctx.strokeText(q.s, X, q.y); ctx.fillStyle = '#fff6e6'; ctx.fillText(q.s, X, q.y); } ctx.globalAlpha = 1;
    if (p.pipe) { const q = p.pipe, a = q.k === 'in' ? (q.c - 24) / 17 : 1 - q.c / 16; if (a > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(8,4,20,${Math.min(1, a)})`; ctx.fillRect(0, 0, cvs.width, cvs.height); } }
    if (flash) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = flash > 0 ? `rgba(255,60,70,${flash * .28})` : `rgba(255,245,210,${-flash * .8})`; ctx.fillRect(0, 0, cvs.width, cvs.height); }
  }
  const motes = Array.from({ length: 130 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: .5 + Math.random(), p: i }));
  function ambient(id, cx, cy, th) { /* Schnee, Glut, Pollen, Staub */
    const n = Math.round((id === 'eis' ? 60 : id === 'vulkan' ? 40 : 26) * G.motes), [vx, vy] = { eis: [-.0011, .0021], vulkan: [.0004, -.0022], wueste: [.0032, .0003], hoehle: [.0002, -.0003], dschungel: [.0004, .0003], riff: [.0001, -.002], wolken: [.0016, .0005], zucker: [.0003, .0012], spuk: [.0004, -.0002], stern: [-.0005, .0001], schatz: [.0001, -.0004] }[id];
    for (let i = 0; i < n; i++) { const m = motes[i], k = t * (calm ? .2 : 1), x = (((m.x + vx * m.s * k + Math.sin(k * .01 + m.p) * .015 - cx * .0006 * m.s) % 1) + 1) % 1, y = (((m.y + vy * m.s * k) % 1) + 1) % 1, X = cx + x * vw, Y = cy + y * vh; if (id === 'eis') Art.el(ctx, X, Y, 2.6 * m.s, 2.6 * m.s, 'rgba(255,255,255,.8)'); else if (id === 'riff') { ctx.strokeStyle = 'rgba(230,252,255,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X, Y, 5 * m.s, 0, 6.3); ctx.stroke(); Art.el(ctx, X - 1.6 * m.s, Y - 1.8 * m.s, 1.2 * m.s, 1.2 * m.s, 'rgba(255,255,255,.8)'); } else if (id === 'zucker') { ctx.save(); ctx.translate(X, Y); ctx.rotate(m.p + k * .02); Art.rr(ctx, -4, -1.5, 8, 3, 1.5, ['#ff5a9a', '#ffc23c', '#5fd0e0', '#9a78f0'][i % 4]); ctx.restore(); } else if (id === 'wolken') { ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.sin(k * .02 + m.p)); Art.el(ctx, 0, 0, 5 * m.s, 2.6 * m.s, i % 2 ? 'rgba(255,170,200,.85)' : 'rgba(255,255,255,.95)'); ctx.restore(); } else { Art.glow(ctx, X, Y, 9 * m.s, th.glow, .5 + .4 * Math.sin(k * .05 + m.p)); Art.el(ctx, X, Y, 1.6 * m.s, 1.6 * m.s, th.dust); } }
  }

  /* ---------- Nur Ultra: Leben im Hintergrund, Vordergrund, Blasen ---------- */
  function life(id, cx) {
    const k = calm ? t * .25 : t, at = (i, sp, f, span = vw + 300) => ((i * 397 + k * sp - cx * f) % span + span) % span - 150, flap = (x, y, s, col, w) => { const q = Math.sin(w) * s * .55; ctx.strokeStyle = col; ctx.lineWidth = s * .2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - s, y - q); ctx.quadraticCurveTo(x - s * .4, y - s * .35, x, y); ctx.quadraticCurveTo(x + s * .4, y - s * .35, x + s, y - q); ctx.stroke(); };
    if (id === 'dschungel') { for (let i = 0; i < 5; i++) flap(at(i, .9, .15), 110 + i * 23 + Math.sin(k * .02 + i) * 14, 11, '#0f5a55', k * .15 + i); for (let i = 0; i < 9; i++) { const x = at(i * 1.7, .35, .5), y = vh * .5 + Math.sin(k * .023 + i * 2) * 70 + i * 13, q = Math.abs(Math.sin(k * .2 + i)); for (const d of [-1, 1]) Art.el(ctx, x + d * 5 * q, y, 6 * q + .6, 8, ['#ffd24a', '#ff8ab8', '#8ad8ff'][i % 3], d * .5); } }
    else if (id === 'hoehle' || id === 'spuk') { for (let i = 0; i < 8; i++) { const x = at(i, 1.5 + i % 3 * .3, .2), y = 110 + i * 29 + Math.sin(k * .04 + i * 3) * 26, s = 10 + i % 3 * 3, q = Math.sin(k * .3 + i) * s * .7; Art.poly(ctx, [[x, y + 4], [x - s, y - q], [x - s * 2, y + q * .4], [x - s, y + 5], [x, y + 8], [x + s, y + 5], [x + s * 2, y + q * .4], [x + s, y - q]], id === 'spuk' ? '#1c1032' : '#150e36'); } if (id === 'spuk' && !calm && t % 640 < 16) { ctx.fillStyle = `rgba(215,200,255,${t % 640 < 4 || t % 640 > 8 ? .3 : .08})`; ctx.fillRect(0, 0, vw, vh); } }
    else if (id === 'wueste' || id === 'wolken') { for (let i = 0; i < 7; i++) flap(at(1, 1, .1) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 27, 130 + Math.ceil(i / 2) * 15, 11, id === 'wueste' ? '#5a2348' : '#5f7fc0', k * .13 + i * .5); }
    if (id === 'wolken' || id === 'zucker') for (let i = 0; i < 4; i++) { const x = at(i * 2.3, .25, .3), y = 170 + i % 2 * 90 + Math.sin(k * .015 + i) * 18, K = ['#ff7fa8', '#ffc94a', '#8a9aff', '#5fd0b0'][i]; ctx.strokeStyle = 'rgba(90,60,90,.6)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y + 29); ctx.quadraticCurveTo(x + Math.sin(k * .05 + i) * 9, y + 50, x, y + 76); ctx.stroke(); Art.el(ctx, x, y, 24, 29, Art.lin(ctx, x - 24, y - 29, x + 20, y + 29, '#fff', K, K)); Art.poly(ctx, [[x, y + 27], [x - 5, y + 35], [x + 5, y + 35]], K); }
    if (id === 'eis' || id === 'stern') for (let i = 0; i < 2; i++) { const c = (k + i * 170) % 340; if (c < 46) { const x = (i * 571 + Math.floor((k + i * 170) / 340) * 317) % vw + c * 15, y = 40 + i * 70 + c * 5, g = ctx.createLinearGradient(x, y, x - 130, y - 43); g.addColorStop(0, `rgba(255,255,255,${1 - c / 46})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 130, y - 43); ctx.stroke(); Art.glow(ctx, x, y, 22, '220,240,255', 1 - c / 46); } }
    if (id === 'vulkan') for (let i = 0; i < 3; i++) { const c = (k + i * 90) % 270; if (c < 120) { const x = (i * 433 + Math.floor((k + i * 90) / 270) * 211) % vw - c * 3, y = -30 + c * 4.5; Art.fireball(ctx, x, y, 5 + i * 1.5, t, -1); } }
    if (id === 'riff') for (let i = 0; i < 5; i++) { const x = at(i * 1.9, .2, .35), y = 130 + i * 53 + Math.sin(k * .03 + i * 2) * 26, q = 1 + Math.sin(k * .08 + i) * .14; Art.glow(ctx, x, y, 44, '255,170,230', .5); ctx.fillStyle = 'rgba(255,190,235,.6)'; ctx.beginPath(); ctx.ellipse(x, y, 19 * q, 17 / q, 0, Math.PI, 0); ctx.quadraticCurveTo(x, y + 6, x - 19 * q, y); ctx.fill(); ctx.strokeStyle = 'rgba(255,205,240,.6)'; ctx.lineWidth = 2; for (let j = -2; j < 3; j++) { ctx.beginPath(); ctx.moveTo(x + j * 6, y + 1); ctx.quadraticCurveTo(x + j * 6 + Math.sin(k * .07 + j) * 7, y + 17, x + j * 5, y + 36); ctx.stroke(); } }
    if (id === 'schatz') for (let i = 0; i < 16; i++) { const q = Math.sin(k * .05 + i * 2.7); if (q > .3) Art.star(ctx, at(i, 0, .25), vh - 60 - i * 41 % 260, 9 * q, 'rgba(255,248,205,.9)', k * .02); }
  }
  function front(id, cx, cy, x0, x1, th) { /* vorderste Ebene am unteren Rand, Blasen im Becken, Funken an Lampen */
    if (!pad && id !== 'schatz') { const l = (W.room ? vault : layers).at(-1); if (l.a === 'b') { const w = 1600 * 1.35, h = 720 * 1.35, o = -((cx * 1.3) % w + w) % w, y = cy + vh - h + 122; for (let x = o; x < vw; x += w) ctx.drawImage(l.c, cx + x, y, w, h); } }
    if (t % 7 === 0 && mode === 'play') { const x = x0 + Math.floor(Math.random() * (x1 - x0 + 1)); if (Sim.at(W, x, H - 1) === 7) spark(x * T + 24, (H - 2) * T + 12, 2, { a: -1.57, w: .7, s: id === 'vulkan' ? 4 : 1.6, c: th.fluid, g: id === 'vulkan' ? .12 : -.02, z: 5, k: id === 'riff' || id === 'hoehle' ? 'o' : undefined }); }
    const p = W.p; if (mode === 'play' && p.on && !p.pipe && Math.abs(p.vx) > 3 && t % 6 === 0) spark(p.x + 14 - p.face * 10, p.y + p.h, 1, { a: -1.57, w: 2, s: 1.1, c: th.top[0], g: .02, z: 4 });
  }

  /* ---------- Bildrate messen, Automatik nachregeln ---------- */
  const meter = { n: 0, t0: 0, fps: 0, bad: 0, tried: null, lock: false };
  function measure(now) {
    if (!meter.t0 || now - meter.lastF > 400) { meter.t0 = now; meter.n = 0; } meter.lastF = now; meter.n++; const d = now - meter.t0; if (d < 1500) return;
    meter.fps = Math.round((meter.n - 1) * 1000 / d); meter.t0 = 0; $('fps').textContent = meter.fps + ' Bilder/s, ' + G.name;
    if (save.gfx !== 'auto' || mode !== 'play' || meter.lock) return;
    if (meter.tried) { const [lv, f] = meter.tried; meter.tried = null; if (meter.fps < f * 1.12) { autoLv = lv; meter.lock = true; regfx(); return; } save.auto = autoLv; store(); }
    meter.bad = meter.fps < 50 ? meter.bad + 1 : 0; const i = Gfx.ORDER.indexOf(autoLv);
    if (meter.bad > 1 && i > 0) { meter.bad = 0; meter.tried = [autoLv, meter.fps]; autoLv = Gfx.ORDER[i - 1]; regfx(); }
  }
  function regfx() { const c = { ...cam }; vault = null; size(); layers = Art.layers(LEVELS[W.li].id, G.bg); follow(true); if (mode === 'menu') Object.assign(cam, c); $('fps').hidden = !save.fps; }
  function graphics(back) {
    const row = (k, n, i) => `<button class="opt" id="g-${k}" aria-pressed="${save.gfx === k}"><b>${n}</b><span>${i}</span></button>`;
    dlg('Grafik', `<div class="opts">${row('auto', 'Automatisch', 'Wählt die Stufe für dein Gerät und schaltet herunter, wenn es ruckelt. Gerade: ' + Gfx.LEVEL[autoLv].name + '.')}${Gfx.ORDER.map(k => row(k, Gfx.LEVEL[k].name, Gfx.LEVEL[k].info)).join('')}</div><p class="chip" id="chip"></p>`, [['Fertig', back, 1], [save.fps ? 'Bildrate ausblenden' : 'Bildrate anzeigen', () => { save.fps = !save.fps; store(); regfx(); graphics(back); }]]);
    Gfx.init($('gl')); $('chip').textContent = Gfx.ok ? 'Grafikchip laut Browser: ' + Gfx.chip.slice(0, 90) : 'WebGL 2 ist hier nicht verfügbar. Hoch und Ultra laufen ohne die Effekte vom Grafikchip.';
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
  function load(li, diff) { W = Sim.make(li, diff); layers = Art.layers(LEVELS[li].id, G.bg); chunks.clear(); parts = []; pops = []; shake = flash = 0; hudKey = ''; follow(true); }
  function follow(snap) {
    const p = W.p, lo = W.room ? W.rx * T : 0, mx = W.room ? Math.max(lo, (W.rx + W.rw) * T - vw) : W.main * T - vw, tx = p.x + 14 - vw * .42 + p.face * Math.min(110, vw * .1), my = H * T - vh + pad, ty = Math.min(my, p.y - vh * .52);
    const X = Math.max(lo, Math.min(mx, tx)), Y = Math.max(Math.min(0, my), Math.min(my, ty));
    if (snap) { cam.x = X; cam.y = Y; } else { cam.x += (X - cam.x) * .09; cam.y += (Y - cam.y) * .08; }
  }
  const isTouch = matchMedia('(pointer:coarse)').matches;
  function show(m) { mode = m; swap(); $('menu').hidden = m !== 'menu'; $('hud').hidden = m === 'menu'; $('touch').hidden = !(isTouch && m === 'play'); release(); }
  function start(li) { audio(); load(li, save.diff); close(); show('play'); hud(true); toast(LEVELS[li].name, 'Level ' + (li + 1) + ' von ' + LEVELS.length + ', ' + DIFF[save.diff].name); }
  function menu() { close(); $('bossbar').hidden = true; load(sel, save.diff); show('menu'); cards(true); }
  function pause() { if (mode !== 'play') return; show('pause'); dlg('Pause', '', [['Weiter', resume, 1], ['Level neu starten', () => start(W.li)], ['Grafik', () => graphics(() => { close(); mode = 'play'; pause(); })], ['Zum Menü', menu]]); }
  function resume() { close(); show('play'); audio(); }
  const close = () => { $('dlg').hidden = true; };
  function dlg(title, body, btns) { const b = $('box'); b.innerHTML = `<h2>${title}</h2>${body}<div class="btns"></div>`; btns.forEach(([l, f, big], i) => { const k = document.createElement('button'); k.textContent = l; if (big) k.className = 'big'; k.onclick = f; b.lastChild.append(k); if (!i) setTimeout(() => k.focus({ preventScroll: true })); }); $('dlg').hidden = false; }
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function won() {
    const L = LEVELS[W.li], g = W.gems.filter(g => g.g).length, s = W.time / 60, k = L.id + ':' + W.diff, old = save.done[k]; save.done[k] = { g: Math.max(g, old?.g || 0), s: Math.min(s, old?.s || 1e9) }; store();
    const last = W.li === LEVELS.length - 1, li = W.li; sel = last ? li : li + 1; show('end');
    dlg(last ? 'Die Sonne scheint wieder' : 'Level geschafft', `<p>${last ? 'Fips hat den letzten Splitter. Alle zehn Welten haben ihr Licht zurück.' : 'Ein Sonnensplitter mehr. Weiter geht es im Level ' + LEVELS[li + 1].name + '.'}</p><dl class="stats"><div><dt>Zeit</dt><dd class="num">${mmss(s)}</dd></div><div><dt>Funken</dt><dd class="num">${W.coins - W.dia}/${W.cs.filter(c => !c.b).length + Object.values(W.q).filter(q => q === 'Q').length}</dd></div><div><dt>Edelsteine</dt><dd class="num">${g}/3</dd></div><div><dt>Diamanten</dt><dd class="num">${W.dia}/${W.cs.filter(c => c.b).length}</dd></div><div><dt>Punkte</dt><dd class="num">${W.score}</dd></div></dl>`, last ? [['Zum Menü', menu, 1], ['Noch einmal', () => start(li)]] : [['Nächstes Level', () => start(li + 1), 1], ['Noch einmal', () => start(li)], ['Zum Menü', menu]]);
  }
  function lost() {
    if (W.lives > 0) { W = Sim.respawn(W); chunks.clear(); parts = []; follow(true); hud(true); if (DIFF[W.diff].time && W.time > (DIFF[W.diff].time - 45) * 60) W.time = (DIFF[W.diff].time - 45) * 60; return; }
    const li = W.li; show('end'); dlg('Keine Leben mehr', `<p>Fips braucht eine Pause.${W.diff !== 'leicht' ? ' Auf einer leichteren Stufe hast du mehr Herzen und mehr Leben.' : ' Versuch es gleich noch einmal.'}</p>`, [['Level neu starten', () => start(li), 1], ['Zum Menü', menu]]);
  }

  /* ---------- Menü ---------- */
  const thumbs = LEVELS.map(() => null);
  function thumb(i) { if (thumbs[i]) return thumbs[i]; const id = LEVELS[i].id, k = Art.cv(384, 240), c = k.getContext('2d'); c.scale(.4, .4); Art.backdrop(c, id, Art.layers(id, .45), 960, 600, 260, 144, 40); const w = Sim.make(i, 'mittel'); c.drawImage(Art.chunk(w, id, 2, 20, .5), 0, 600 - 768 + 70, 960, 768); return thumbs[i] = k; }
  let painting = false;
  function paintThumbs() { const i = thumbs.indexOf(null); if (i < 0) { painting = false; return; } painting = true; if (mode === 'menu') { thumb(i); $('levels').children[i]?.querySelector('canvas').getContext('2d').drawImage(thumbs[i], 0, 0); } setTimeout(paintThumbs, mode === 'menu' ? 30 : 600); }
  function cards(jump) {
    const keep = $('levels').scrollLeft;
    $('levels').replaceChildren(...LEVELS.map((L, i) => { const b = document.createElement('button'), d = save.done[L.id + ':' + save.diff]; b.className = 'lv'; b.id = 'lv-' + L.id; b.setAttribute('aria-pressed', i === sel); const c = Art.cv(384, 240); if (thumbs[i]) c.getContext('2d').drawImage(thumbs[i], 0, 0); else { const g = c.getContext('2d'); g.fillStyle = Art.lin(g, 0, 0, 0, 240, ...TH[L.id].sky); g.fillRect(0, 0, 384, 240); } const s = document.createElement('span'), m = document.createElement('small'); s.textContent = i + 1 + ' ' + L.name.replace('Smaragd', 'Smaragd\u00ad'); m.textContent = d ? `Geschafft, ${d.g}/3 Edelsteine` : 'Noch offen'; b.append(c, s, m); b.onclick = () => { if (sel === i) return start(i); sel = i; load(i, save.diff); for (const k of $('levels').children) k.setAttribute('aria-pressed', k === b); }; return b; }));
    $('levels').scrollLeft = keep; if (jump) { const b = $('levels').children[sel], L = $('levels'); L.scrollLeft = b.offsetLeft - (L.clientWidth - b.offsetWidth) / 2; }
    if (!painting) paintThumbs();
    $('diff').replaceChildren(...Object.entries(DIFF).map(([k, D]) => { const b = document.createElement('button'); b.id = 'd-' + k; b.textContent = D.name; b.setAttribute('aria-pressed', k === save.diff); b.onclick = () => { save.diff = k; store(); cards(); $('d-' + k).focus(); }; return b; }));
    $('dinfo').textContent = { leicht: '5 Herzen, 9 Leben, langsame Gegner. Ein Sturz kostet nur ein Herz.', mittel: '3 Herzen, 5 Leben, mehr Gegner. Ein Sturz kostet ein Leben.', schwer: '2 Herzen, 3 Leben, schnelle Gegner, 3 Minuten Zeit, nur eine Laterne.' }[save.diff];
  }
  function help() {
    dlg('So geht’s', `<dl class="help"><dt>Laufen</dt><dd>Pfeiltasten oder A und D</dd><dt>Springen</dt><dd>Leertaste, W oder Pfeil hoch. Länger halten heißt höher springen. Unter Wasser schwimmst du mit jedem Druck ein Stück nach oben.</dd><dt>Feuern</dt><dd>F, X oder Umschalttaste wirft Feuerbälle. Fünf Treffer schaden einem Endgegner so viel wie ein Sprung auf den Kopf.</dd><dt>Runter</dt><dd>Pfeil runter oder S lässt dich durch Stege fallen.</dd><dt>Pause, Ton</dt><dd>P und M. Am Handy nutzt du die Knöpfe auf dem Bildschirm.</dd>
    <dt><canvas width="80" height="80" data-i="R"></canvas></dt><dd>Leuchtendes Rohr: Spring oben hinein und du rutschst in eine Schatzkammer voller Diamanten.</dd><dt><canvas width="80" height="80" data-i="H"></canvas></dt><dd>Herz: ein Treffer mehr</dd><dt><canvas width="80" height="80" data-i="W"></canvas></dt><dd>Flügel: Doppelsprung bis zum nächsten Treffer</dd><dt><canvas width="80" height="80" data-i="S"></canvas></dt><dd>Stern: neun Sekunden unverwundbar</dd><dt><canvas width="80" height="80" data-i="s"></canvas></dt><dd>Stachelpanzer nie anspringen, hier hilft nur Feuer oder ein Stern. Alle anderen Gegner besiegst du auch mit einem Sprung auf den Kopf.</dd><dt><canvas width="80" height="80" data-i="G"></canvas></dt><dd>Drei Edelsteine sind in jedem Level versteckt. 100 Funken oder Diamanten geben ein Leben.</dd></dl>`, [['Alles klar', close, 1]]);
    for (const c of $('box').querySelectorAll('canvas')) { const g = c.getContext('2d'), i = c.dataset.i; if (i === 's') { g.translate(38, 66); g.scale(1.1, 1.1); Art.foe(g, { t: 's', id: 1 }, 'dschungel', 0); } else if (i === 'R') { g.scale(.72, .72); Art.pipe(g, 'dschungel', 8, 30, 74, 0, false, 40); } else if (i === 'G') Art.shard(g, 40, 40, 32, 9, ['#fff', '#ffb0f0', '#e65ad0', '#8a2fb8']); else { g.scale(1.5, 1.5); Art.item(g, i, 26, 27, 0); } }
  }
  $('start').onclick = () => start(sel); $('bHelp').onclick = help; $('bGfx').onclick = () => graphics(close); $('bPause').onclick = pause; $('bMute').onclick = e => { mute(); e.currentTarget.blur(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); addEventListener('blur', () => { release(); pause(); });

  /* ---------- Schleife ---------- */
  let last = 0, acc = 0;
  const heroC = $('hero').getContext('2d');
  function tick() {
    t++; if (shake) shake = shake > .4 ? shake * .88 : 0; if (flash) flash = Math.abs(flash) < .04 ? 0 : flash * .93;
    for (const q of parts) { q.vy += q.g; q.x += q.vx; q.y += q.vy; q.vx *= .985; q.l -= q.d; } parts = parts.filter(q => q.l > 0); for (const q of pops) { q.y -= .8; q.l--; } pops = pops.filter(q => q.l > 0);
    if (mode === 'play') { Sim.step(W, input()); events(); if (!W.p.dead) follow(); if (W.win > 90) won(); else if (W.over) lost(); }
    else if (mode === 'menu') { const mx = Math.max(1, W.main * T - vw - 100); cam.x = calm ? 300 : (mx / 2) * (1 - Math.cos(t * .0007)); cam.y = Math.min(144, H * T - vh) + (vh > 800 ? 0 : 60); }
  }
  function frame(now) {
    requestAnimationFrame(frame); acc += Math.min(100, now - last); last = now; let n = 0;
    while (acc >= 1000 / 60 - .5 && n < 5) { acc -= 1000 / 60; tick(); n++; } if (acc < 0) acc = 0; if (n >= 5) acc = 0; if (!n) return;
    if (mode === 'pause' || mode === 'end') { if (!parts.length && !pops.length && !shake && !flash && !dirty) return; }
    dirty = false; draw(); if (glOn && mode !== 'menu' && !Gfx.present(cvs, area(), t, G.gl, Math.max(0, flash))) { glOn = false; swap(); } measure(now); music(); if (mode !== 'menu') hud(); else { heroC.setTransform(1, 0, 0, 1, 0, 0); heroC.clearRect(0, 0, 720, 720); heroC.translate(440, 706); heroC.scale(9.6, 9.6); Art.fox(heroC, { t }); }
  }
  size(); load(sel, save.diff); $('fps').hidden = !save.fps; cards(); muteIcon();
  icon($('iFox'), g => { g.translate(24, 108); g.scale(1.75, 1.75); Art.fox(g, { t: 20 }); }); icon($('iCoin'), g => Art.shard(g, 32, 32, 27, 9));
  window.__fips = { get W() { return W; }, set W(v) { W = v; }, start, follow, get mode() { return mode; }, get G() { return G; }, get gl() { return glOn; }, graphics }; /* für die automatischen Tests */
  requestAnimationFrame(frame);
}
