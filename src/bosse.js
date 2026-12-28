/* ===== Die Endgegner der 16 Level ohne Magmor, Nox, Krall und Umbra =====
   Jede Zeichnung ist etwa 108 breit und 104 hoch, Nullpunkt unten in der Mitte, Blick nach rechts.
   o: cool erschöpft · hot greift an · A/B/D Farbe hell, mittel, dunkel · sw Wippen · up Höhe der Arme */
{
  const { lin, el, poly, rr, glow, star, eye, TH } = Art, TAU = Math.PI * 2;
  const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); };
  const curve = (c, col, w, a, b, d) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...b, ...d); c.stroke(); };
  const dome = (c, w, top, bot, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(-w, bot); c.bezierCurveTo(-w * 1.1, top - (bot - top) * .1, w * 1.1, top - (bot - top) * .1, w, bot); c.closePath(); c.fill(); };
  const mix = (h, g, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.substr(i, 2), 16) * (1 - k) + g * k).toString(16).padStart(2, '0')).join('');
  /* Augen: böse, oder Kringel, wenn der Gegner erschöpft ist */
  const eyes = (c, o, a, b, y, r) => { for (const x of [a, b]) if (o.cool) { el(c, x, y, r, r, '#fff'); c.strokeStyle = '#33203c'; c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i < 16; i++) { const q = i * .7 + o.t * .1; c.lineTo(x + Math.cos(q) * i * r * .052, y + Math.sin(q) * i * r * .052); } c.stroke(); } else { eye(c, x, y, r, 1); line(c, o.D, r * .5, x === a ? [x - r, y - r * 1.4] : [x - r, y - r * .6], x === a ? [x + r, y - r * .6] : [x + r, y - r * 1.4]); } };
  const teeth = (c, x, y, w, h, n, f = '#fff') => { for (let i = 0; i < n; i++) poly(c, [[x + w * i / n, y], [x + w * (i + 1) / n, y], [x + w * (i + .5) / n, y + h]], f); };
  const mouth = (c, o, x, y, w) => { if (o.cool) return el(c, x, y + 4, w * .2, 6, o.D); c.fillStyle = '#2a0d1c'; c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y + w * .62, x + w / 2, y); c.closePath(); c.fill(); teeth(c, x - w / 2 + 2, y, w - 4, 8, 5); };

  const BOSSE = {
    /* 1 Dornax, die Dornenpflanze */
    dschungel: ['160,255,90', '#a6e84e', '#3f9a3c', '#14502e', (c, o) => {
      for (const s of [-1, 1]) { curve(c, o.D, 13, [s * 14, -14], [s * 58, -50 + o.up], [s * 52, -8]); poly(c, [[s * 40, -30], [s * 66, -44 + o.up], [s * 56, -20]], o.A); curve(c, o.B, 9, [s * 8, -10], [s * 34, -20], [s * 40, 0]); }
      dome(c, 34, -52, 0, lin(c, -30, 0, 30, 0, o.A, o.D)); const g = o.cool ? 4 : 13 + o.sw; /* Maul */
      c.save(); c.translate(0, -62); c.rotate(.12); for (const s of [-1, 1]) { c.fillStyle = lin(c, 0, 0, 0, s * 42, o.fl ? o.A : '#e0406a', o.B, o.A); c.beginPath(); c.moveTo(-42, s * g * .3); c.bezierCurveTo(-34, s * 54, 34, s * 56, 54, s * g); c.quadraticCurveTo(8, s * g * .6, -42, s * g * .3); c.fill(); for (let i = 0; i < 6; i++) poly(c, [[-16 + i * 11, s * g * .55], [-6 + i * 11, s * g * .65], [-11 + i * 11, -s * 3]], '#fffbe0'); } c.restore();
      eyes(c, o, -6, 20, -92, 9); for (const s of [-1, 0, 1]) poly(c, [[-26 + s * 12, -92], [-34 + s * 20, -114 - (s ? 0 : 8)], [-16 + s * 12, -94]], s ? '#ff8ab8' : '#ffd24a');
    }],
    /* 2 Kristok, der Kristallriese */
    hoehle: ['120,220,255', '#b6f4ff', '#5a90e8', '#30287a', (c, o) => {
      for (const s of [-1, 1]) { poly(c, [[s * 10, -24], [s * 40, -28], [s * 46, 0], [s * 8, 0]], o.D); c.save(); c.translate(s * 50, -46 + o.up); poly(c, [[-14, -20], [4, -30], [18, -8], [10, 22], [-12, 20]], s > 0 ? o.B : o.A); poly(c, [[4, -30], [18, -8], [2, -4]], '#e8fdff'); c.restore(); }
      poly(c, [[-46, -40], [-30, -88], [0, -102], [32, -86], [46, -42], [22, -10], [-24, -10]], o.B); poly(c, [[-46, -40], [-30, -88], [0, -102], [-6, -60]], o.A); poly(c, [[46, -42], [22, -10], [-24, -10], [-6, -60]], o.D); poly(c, [[0, -102], [32, -86], [12, -74]], '#e8fdff');
      for (const [x, y, h, a] of [[-26, -86, 32, -.45], [-6, -98, 42, -.1], [16, -94, 36, .25], [32, -80, 24, .6]]) { c.save(); c.translate(x, y); c.rotate(a); poly(c, [[-8, 6], [-7, -h * .7], [0, -h], [0, 6]], o.A); poly(c, [[8, 6], [7, -h * .7], [0, -h], [0, 6]], o.B); c.restore(); }
      eyes(c, o, -8, 20, -60, 10); mouth(c, o, 8, -40, 34);
    }],
    /* 3 Skarabos, der Goldkäfer */
    wueste: ['255,210,90', '#ffe07a', '#d8902c', '#5a2c1c', (c, o) => {
      for (const s of [-1, 0, 1]) { const k = Math.sin(o.t * .35 + s * 2) * (o.hot ? 6 : 2); line(c, o.D, 9, [s * 26 - 4, -26], [s * 34 - 10, -10], [s * 38 - 6 + k, -1]); }
      dome(c, 48, -88, -14, lin(c, 0, -96, 0, -10, o.fl ? o.A : o.cool ? '#8a9a9c' : '#4fd0c8', o.cool ? '#5a6a78' : '#1f6a94')); c.save(); c.translate(-6, 0); curve(c, o.A, 6, [4, -94], [-8, -50], [0, -16]); curve(c, o.A, 4, [-30, -78], [-44, -48], [-34, -16]); for (const [x, y] of [[-22, -58], [20, -66], [-18, -34]]) el(c, x, y, 7, 9, o.A); c.restore(); rr(c, -52, -20, 100, 12, 6, o.B);
      c.save(); c.translate(34, -30 + o.up * .3); el(c, 0, 0, 26, 25, lin(c, 0, -26, 0, 24, o.A, o.B)); poly(c, [[2, -20], [14, -60 + o.sw], [30, -66 + o.sw], [22, -46], [18, -12]], o.B); poly(c, [[8, 14], [32, 20], [22, 8]], o.D); c.restore();
      eyes(c, o, 26, 46, -34, 8);
    }],
    /* 4 Frostor, der Schneeriese */
    eis: ['150,230,255', '#ffffff', '#b4d8f4', '#4c74b4', (c, o) => {
      for (const s of [-1, 1]) { rr(c, s * 24 - 16, -20, 32, 21, 9, o.D); curve(c, o.B, 24, [s * 36, -66], [s * 62, -52 + o.up], [s * 52, -26 + o.up]); for (let i = -1; i < 2; i++) poly(c, [[s * 52 + i * 8 - 4, -18 + o.up], [s * 52 + i * 9, -4 + o.up], [s * 52 + i * 8 + 4, -18 + o.up]], '#6cc8f0'); }
      c.fillStyle = lin(c, 0, -104, 0, 0, o.A, o.B); c.beginPath(); for (let i = 0; i < 22; i++) { const w = i / 22 * TAU, r = i % 2 ? 1 : 1.14; c.lineTo(Math.cos(w) * 44 * r, -56 + Math.sin(w) * 45 * r); } c.closePath(); c.fill();
      for (const s of [-1, 1]) { c.fillStyle = lin(c, 0, -128, 0, -88, '#e8fcff', '#58b0e4'); c.beginPath(); c.moveTo(s * 16, -92); c.quadraticCurveTo(s * 46, -92, s * 42, -128); c.quadraticCurveTo(s * 60, -92, s * 28, -78); c.fill(); }
      el(c, 6, -62, 30, 25, o.D); el(c, 6, -61, 27, 22, o.cool ? '#8a9cb4' : '#6c9cd8'); eyes(c, o, -5, 19, -68, 9); mouth(c, o, 7, -54, 28);
    }],
    /* 6 Tentako, der Krake */
    riff: ['255,140,220', '#ff9ad0', '#c4489c', '#5a1c64', (c, o) => {
      for (let i = 0; i < 6; i++) { const x = -40 + i * 16, k = Math.sin(o.t * .12 + i * 1.3) * 8, s = i < 3 ? -1 : 1, y = (i === 0 || i === 5) ? -34 + o.up : 0; curve(c, i % 2 ? o.B : o.D, 15 - Math.abs(i - 2.5), [x * .7, -34], [x * 1.1 + k, -12], [x * 1.35 + s * 4, y - 3]); if (i % 2) for (let j = 0; j < 3; j++) el(c, x * (.8 + j * .16) + k * .5, -22 + j * 7, 3, 2.6, '#ffd8ee'); }
      c.fillStyle = lin(c, -40, -110, 36, -20, o.A, o.B, o.D); c.beginPath(); c.moveTo(-36, -30); c.bezierCurveTo(-64, -80, -40, -114, 0, -114); c.bezierCurveTo(42, -114, 62, -80, 36, -30); c.quadraticCurveTo(0, -16, -36, -30); c.fill(); for (const [x, y, r] of [[-30, -88, 8], [-18, -102, 5], [32, -92, 6], [-40, -68, 5]]) el(c, x, y, r, r * .8, 'rgba(255,240,250,.5)');
      eyes(c, o, -10, 22, -64, 13); mouth(c, o, 6, -42, 26); poly(c, [[-14, -108], [-12, -126], [-4, -116], [4, -130], [10, -116], [20, -126], [20, -108]], '#ffd24a');
    }],
    /* 7 Nimbor, die Gewitterwolke */
    wolken: ['190,210,255', '#dce6ff', '#8c9cd4', '#444a8c', (c, o) => {
      if (!o.cool) for (const x of [-26, 2, 28]) { const h = 26 + Math.sin(o.t * .5 + x) * 4; poly(c, [[x - 5, -32], [x + 8, -32], [x + 3, -20], [x + 11, -20], [x - 6, -32 + h + 6], [x - 1, -14], [x - 9, -14]], '#ffe45a'); }
      for (const [f, d] of [[o.D, 6], [o.B, 0], [o.A, -9]]) for (const [x, y, r] of [[-34, -48, 21], [34, -48, 21], [-20, -70, 25], [18, -74, 28], [0, -48, 28]]) el(c, x, y + d, r - (d < 0 ? 7 : 0), r - (d < 0 ? 8 : 0), f);
      for (const s of [-1, 1]) { el(c, s * 58, -52 + o.up + o.sw * s, 13, 12, o.B); el(c, s * 58, -55 + o.up + o.sw * s, 9, 7, o.A); } eyes(c, o, -10, 20, -62, 11); mouth(c, o, 5, -44, 32);
    }],
    /* 8 Karamello, der Fruchtgummi-König */
    zucker: ['255,170,210', '#ffb4d4', '#f0588c', '#8c2458', (c, o) => {
      for (const s of [-1, 1]) { el(c, s * 26, -9, 19, 11, o.D); el(c, s * 50, -50 + o.up + o.sw * s, 14, 18, o.B, s * .5); }
      const q = 1 + Math.sin(o.t * .14) * .03; c.save(); c.scale(q, 2 - q); dome(c, 46, -98, -4, lin(c, 0, -100, 0, 0, o.A, o.B, o.D)); for (let i = 0; i < 16; i++) el(c, Math.sin(i * 2.4) * 34, -20 - i * 4.4, 2.4, 2, 'rgba(255,255,255,.75)'); el(c, -24, -78, 8, 14, 'rgba(255,255,255,.45)', .5); c.restore();
      for (const s of [-1, 1]) { line(c, '#fff', 8, [s * 28, -70], [s * 34, -96], [s * 48, -98]); for (const [x, y] of [[29, -76], [32, -88], [42, -98]]) line(c, '#e8344c', 3, [s * x - 3, y - 3], [s * x + 3, y + 3]); }
      rr(c, -22, -88, 44, 12, 4, '#ffd24a'); teeth(c, -22, -86, 44, -16, 4, '#ffd24a'); eyes(c, o, -10, 18, -62, 11); mouth(c, o, 4, -44, 34);
    }],
    /* 9 Pumpor, der Kürbiskopf */
    spuk: ['255,150,50', '#ffa63c', '#dc6420', '#6a2820', (c, o) => {
      for (const s of [-1, 1]) { curve(c, '#3c6a34', 9, [s * 34, -34], [s * 68, -50 + o.up], [s * 58, -14 + o.up]); for (let i = -1; i < 2; i++) line(c, '#3c6a34', 4, [s * 58, -16 + o.up], [s * 58 + i * 8, -3 + o.up]); curve(c, '#2c4c2c', 10, [s * 14, -12], [s * 32, -14], [s * 30, 0]); }
      for (const [x, w] of [[-32, 22], [32, 22], [-17, 24], [17, 24], [0, 24]]) el(c, x, -50, w, 43, lin(c, x - w, 0, x + w, 0, o.A, o.B, o.D)); curve(c, '#4c7a38', 11, [0, -90], [2, -108], [16, -112]); curve(c, '#4c7a38', 3, [4, -96], [26, -104], [30, -90]);
      const F = o.cool ? '#3c1c1c' : '#fff09a'; if (!o.cool) glow(c, 4, -50, 66, '255,220,80', .7); if (o.cool) eyes(c, o, -12, 20, -62, 10); else for (const [x, s] of [[-14, 1], [22, -1]]) poly(c, [[x - 12 * s, -76], [x + 12 * s, -62], [x - 8 * s, -56]], F); poly(c, [[-30, -40], [-18, -34], [-12, -40], [-4, -32], [4, -40], [12, -32], [20, -40], [36, -44], [22, -20], [10, -24], [2, -16], [-6, -24], [-18, -20]], F);
    }],
    /* 11 Oniro, der Maskendämon */
    garten: ['255,120,110', '#ff7a5c', '#cc2c3c', '#5c1228', (c, o) => {
      for (const s of [-1, 1]) { rr(c, s * 22 - 14, -24, 28, 25, 7, o.D); el(c, s * 50, -48 + o.up + o.sw * s, 15, 17, o.B); } c.save(); c.translate(54, -52 + o.up); c.rotate(.5 + (o.hot ? Math.sin(o.t * .3) * .25 : 0)); rr(c, -8, -56, 18, 66, 7, '#4c3440'); for (let i = 0; i < 6; i++) el(c, i % 2 ? -4 : 7, -50 + i * 7, 3, 3, '#ffd87a'); c.restore();
      rr(c, -42, -100, 84, 88, 26, lin(c, 0, -100, 0, -12, o.A, o.B, o.D)); rr(c, -38, -24, 76, 13, 4, '#ffc44a'); for (let i = 0; i < 5; i++) poly(c, [[-34 + i * 15, -12], [-22 + i * 15, -12], [-28 + i * 15, -2]], '#fff0c0');
      for (const s of [-1, 1]) { c.fillStyle = '#fff0c8'; c.beginPath(); c.moveTo(s * 14, -94); c.quadraticCurveTo(s * 24, -112, s * 20, -130); c.quadraticCurveTo(s * 46, -112, s * 36, -86); c.fill(); } for (let i = 0; i < 5; i++) poly(c, [[-26 + i * 11, -96], [-20 + i * 11, -112 + i % 2 * 6], [-13 + i * 11, -96]], '#2a1828');
      eyes(c, o, -10, 20, -72, 11); el(c, 6, -58, 8, 6, o.D); mouth(c, o, 5, -48, 44); if (!o.cool) for (const x of [-12, 20]) poly(c, [[x - 5, -36], [x + 5, -36], [x + 1, -54]], '#fff8dc');
    }],
    /* 12 Borkan, der alte Baumstumpf */
    herbst: ['255,180,80', '#c8884c', '#80502c', '#3c2018', (c, o) => {
      for (const s of [-1, 1]) { line(c, o.D, 11, [s * 34, -52], [s * 58, -64 + o.up], [s * 60, -34 + o.up]); for (const d of [-8, 1, 10]) line(c, o.D, 4, [s * 60, -36 + o.up], [s * 60 + d, -20 + o.up]); line(c, o.B, 8, [s * 40, -78], [s * 50, -106], [s * 40, -122]); line(c, o.B, 5, [s * 49, -102], [s * 64, -112]); for (const [x, y, f] of [[40, -122, '#ff7a2c'], [64, -112, '#ffc43c'], [52, -108, '#d83c2c'], [32, -116, '#ffc43c']]) el(c, s * x, y + o.sw * .5, 12, 9, f, s * .5); }
      c.fillStyle = lin(c, -44, 0, 44, 0, o.A, o.B, o.D); c.beginPath(); c.moveTo(-36, -92); c.quadraticCurveTo(-32, -36, -56, 0); c.lineTo(-30, -6); c.lineTo(-14, 0); c.lineTo(6, -7); c.lineTo(28, 0); c.lineTo(58, 0); c.quadraticCurveTo(32, -36, 38, -92); c.fill(); el(c, 1, -92, 37, 11, '#eec088'); for (const r of [27, 17, 7]) { c.strokeStyle = '#a86c3c'; c.lineWidth = 2; c.beginPath(); c.ellipse(1, -92, r, r * .3, 0, 0, TAU); c.stroke(); } for (const x of [-26, 30]) curve(c, o.D, 3, [x, -76], [x + 5, -44], [x - 4, -16]);
      eyes(c, o, -9, 20, -60, 11); mouth(c, o, 5, -38, 38);
    }],
    /* 13 Fungor, der Riesenpilz */
    pilz: ['200,140,255', '#ff90c0', '#b43c9c', '#4c1c6c', (c, o) => {
      for (const s of [-1, 1]) { el(c, s * 20, -7, 17, 9, '#a888a8'); el(c, s * 44, -30 + o.up * .7 + o.sw * s, 12, 14, '#e8d4dc'); } c.fillStyle = lin(c, -30, 0, 30, 0, '#fff4ea', '#b898b0'); c.beginPath(); c.moveTo(-24, -60); c.quadraticCurveTo(-42, -16, -28, -4); c.lineTo(28, -4); c.quadraticCurveTo(42, -16, 24, -60); c.fill();
      const q = o.cool ? 5 : o.sw * .5; el(c, 0, -58 + q, 50, 11, o.D); dome(c, 62, -116 + q, -57 + q, lin(c, 0, -116, 0, -56, o.A, o.B)); for (const [x, y, r] of [[-32, -74, 9], [-8, -96, 11], [22, -80, 10], [44, -66, 6], [-48, -63, 5], [24, -101, 5]]) { if (!o.cool) glow(c, x, y + q, r * 2.6, '180,255,220', .5); el(c, x, y + q, r, r * .8, '#d8ffe8'); }
      eyes(c, o, -7, 17, -40, 10); mouth(c, o, 5, -24, 26);
    }],
    /* 14 Tikkor, die Turmuhr */
    uhrwerk: ['255,200,110', '#ffd488', '#c07c34', '#4c2c28', (c, o) => {
      const cog = (x, y, R, a, f) => { c.save(); c.translate(x, y); c.rotate(a); for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.fillStyle = f; c.fillRect(-R * .17, -R * 1.22, R * .34, R); } el(c, 0, 0, R, R, f); el(c, 0, 0, R * .4, R * .4, o.D); c.restore(); }, a = o.cool ? 0 : o.t * .05;
      for (const s of [-1, 1]) { rr(c, s * 24 - 13, -22, 26, 23, 4, o.D); line(c, '#8c94a8', 9, [s * 40, -62], [s * 58, -48 + o.up]); cog(s * 58, -40 + o.up, 14, a * s, o.B); } cog(-34, -98, 13, -a, o.B); cog(-12, -108, 9, a, o.A);
      rr(c, -44, -102, 88, 90, 16, lin(c, 0, -102, 0, -12, o.A, o.B, o.D)); el(c, 2, -60, 38, 37, o.D); el(c, 2, -60, 34, 33, o.cool ? '#b8b0a8' : '#fff4d8'); for (let i = 0; i < 12; i++) { const w = i * TAU / 12; el(c, 2 + Math.cos(w) * 29, -60 + Math.sin(w) * 28, i % 3 ? 1.6 : 3, i % 3 ? 1.6 : 3, '#5c3430'); }
      eyes(c, o, -9, 15, -68, 8); c.save(); c.translate(2, -52); line(c, '#8c2c34', 4, [0, 0], [Math.cos(a) * 20, Math.sin(a) * 20]); line(c, '#3c2430', 5, [0, 0], [Math.cos(a * .2) * 13, Math.sin(a * .2) * 13]); el(c, 0, 0, 4, 4, '#3c2430'); c.restore(); rr(c, 38, -112, 12, 20, 3, o.D);
    }],
    /* 16 Voltaro, der Neonroboter */
    neon: ['80,240,255', '#7c84c8', '#3c3c80', '#14143c', (c, o) => {
      const N = o.cool ? '#6a7090' : '#4ff4ff', P = o.cool ? '#80708c' : '#ff4cc4'; for (const s of [-1, 1]) { rr(c, s * 26 - 15, -18, 30, 18, 6, o.D); line(c, N, 3, [s * 26 - 9, -8], [s * 26 + 9, -8]); line(c, o.D, 12, [s * 36, -64], [s * 58, -54 + o.up]); rr(c, s * 58 - 13, -56 + o.up, 26, 32, 8, o.B); el(c, s * 58, -28 + o.up, 9, 7, P); if (o.hot) glow(c, s * 58, -28 + o.up, 30, '255,80,200', .8); }
      poly(c, [[-46, -76], [-30, -100], [32, -100], [48, -76], [36, -14], [-34, -14]], lin(c, 0, -100, 0, -14, o.A, o.B, o.D)); line(c, N, 3, [-38, -72], [-28, -22], [30, -22], [40, -72]); rr(c, -28, -86, 64, 28, 12, '#0c0c28'); if (o.cool) eyes(c, o, -8, 20, -72, 9); else { const x = Math.sin(o.t * .08) * 6; glow(c, 6, -72, 50, '80,240,255', .7); for (const d of [-10, 16]) poly(c, [[d - 10 + x, -80 + (d > 0 ? 6 : 0)], [d + 10 + x, -80 + (d > 0 ? 0 : 6)], [d + 7 + x, -65], [d - 7 + x, -65]], N); }
      for (let i = 0; i < 5; i++) { const h = o.cool ? 3 : 5 + Math.abs(Math.sin(o.t * .2 + i)) * 11; rr(c, -14 + i * 9, -32 - h / 2, 6, h, 2, P); } line(c, o.B, 5, [-20, -100], [-28, -118]); el(c, -28, -120, 6, 6, o.t % 20 < 10 && !o.cool ? '#fff' : P);
    }],
    /* 17 Grimoor, das Zauberbuch */
    buecher: ['190,140,255', '#b47ce8', '#6c34a4', '#2c1454', (c, o) => {
      for (const s of [-1, 1]) { line(c, o.D, 8, [s * 18, -14], [s * 24, -2]); el(c, s * 26, -3, 11, 5, o.D); curve(c, '#e8d8b0', 8, [s * 44, -54], [s * 66, -60 + o.up], [s * 60, -34 + o.up]); el(c, s * 60, -32 + o.up, 9, 9, '#fff4d8'); }
      const w = o.cool ? 3 : 8 + o.sw * .5; for (const s of [-1, 1]) { poly(c, [[0, -14], [s * 54, -24 - w], [s * 54, -106 - w], [0, -94]], s > 0 ? o.B : o.A); poly(c, [[0, -20], [s * 48, -29 - w], [s * 48, -101 - w], [0, -90]], s > 0 ? '#dcc498' : '#fff0cc'); for (let i = 0; i < 3; i++) line(c, 'rgba(120,80,90,.35)', 2.5, [s * 8, -30 - i * 7], [s * 42, -37 - w - i * 7]); poly(c, [[s * 54, -106 - w], [s * 38, -103 - w], [s * 54, -90 - w]], '#ffd45c'); }
      line(c, o.D, 5, [0, -92], [0, -16]); poly(c, [[6, -20], [18, -22], [18, 2], [12, -5], [6, 2]], '#e8405c'); eyes(c, o, -20, 24, -78, 11); mouth(c, o, 2, -58, 48); if (!o.cool) for (let i = 0; i < 4; i++) star(c, Math.sin(o.t * .03 + i * 1.6) * 46, -118 - i * 5, 6, i % 2 ? '#ffe27a' : '#d8a8ff', o.t * .04);
    }],
    /* 18 Boxo, der Schachtelteufel */
    spielzeug: ['255,220,120', '#ffd44c', '#e8483c', '#7c1c3c', (c, o) => {
      const h = o.cool ? 10 : o.hot ? -8 + o.sw : o.sw * .5; for (let i = 0; i < 4; i++) { c.strokeStyle = i % 2 ? '#98a4bc' : '#d8e0f0'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, -48 - i * 5 + h * i / 4, 17, 5, 0, 0, TAU); c.stroke(); }
      for (const s of [-1, 1]) { curve(c, '#4c8ce8', 9, [s * 14, -60 + h], [s * 46, -78], [s * 56, -54 + o.up]); el(c, s * 56, -50 + o.up, 11, 11, '#fff'); poly(c, [[s * 4, -108 + h], [s * 46, -122 + h], [s * 30, -90 + h]], s > 0 ? '#4c8ce8' : o.B); el(c, s * 47, -122 + h, 6, 6, '#ffd44c'); }
      el(c, 0, -82 + h, 29, 27, o.fl ? o.A : o.cool ? '#d4c8c4' : '#ffe8d4'); el(c, 6, -76 + h, 6, 6, '#e8344c'); eyes(c, o, -7, 18, -88 + h, 9); c.save(); c.translate(0, h); mouth(c, o, 5, -72, 28); c.restore();
      rr(c, -46, -46, 92, 47, 6, o.B); rr(c, -50, -52, 100, 11, 4, o.A); for (const x of [-46, 38]) c.fillStyle = o.A, c.fillRect(x, -42, 8, 43); star(c, 0, -20, 18, o.A, 0); line(c, '#8c94a8', 5, [48, -22], [62, -22], [62, -34 + o.sw]); el(c, 62, -36 + o.sw, 6, 6, '#4c8ce8');
    }],
    /* 19 Tempestor, der Wirbelsturm */
    sturm: ['150,220,255', '#d8f0ff', '#789cc8', '#304470', (c, o) => {
      for (let i = 0; i < 8; i++) { const y = -6 - i * 12.5, w = 13 + i * 6, x = Math.sin(o.t * (o.cool ? .05 : .2) + i * .7) * (9 - i * .6); el(c, x, y, w, 10, i % 2 ? o.B : o.D); c.strokeStyle = o.A; c.lineWidth = 3; c.beginPath(); const a = o.t * .25 + i; c.ellipse(x, y, w - 3, 7, 0, a % TAU, a % TAU + 2.4); c.stroke(); }
      for (const s of [-1, 1]) { curve(c, o.B, 13, [s * 40, -70], [s * 66, -72 + o.up], [s * 60, -42 + o.up]); el(c, s * 60, -40 + o.up, 11, 10, o.A); poly(c, [[s * 20, -98], [s * 50, -128], [s * 42, -88]], o.D); } if (o.hot) for (const s of [-1, 1]) poly(c, [[s * 60, -34 + o.up], [s * 68, -20 + o.up], [s * 62, -20 + o.up], [s * 66, -4 + o.up], [s * 52, -24 + o.up], [s * 58, -24 + o.up]], '#ffe45a');
      eyes(c, o, -12, 20, -80, 12); mouth(c, o, 4, -58, 34);
    }]
  };

  for (const [id, [gl, a, b, d, paint]] of Object.entries(BOSSE)) TH[id].boss = (c, e, t) => {
    const cool = e.st === 'tired', fl = e.inv && t % 8 < 4 || e.sting > 4, f = h => fl ? mix(h, 255, .6) : cool ? mix(h, 120, .45) : h, hot = !cool && e.st !== 'wait' && e.st !== 'walk';
    c.save(); if (e.st === 'aim') c.translate(Math.sin(t * 1.4) * 3, 0); if (e.st === 'charge') c.transform(1, 0, -.16, 1, 0, 0); if (cool) c.scale(1.03, .95 + Math.sin(t * .08) * .015); else glow(c, 0, -56, 130, gl, hot ? .8 : .5);
    paint(c, { t, cool, fl, hot, A: f(a), B: f(b), D: f(d), sw: Math.sin(t * .13) * 5, up: cool ? 14 : hot ? -20 : 0 });
    if (cool) for (let i = 0; i < 3; i++) { const q = t * .06 + i * 2.1; star(c, Math.cos(q) * 40, -130 + Math.sin(q) * 8, 8, '#ffe27a'); } c.restore();
  };
}
