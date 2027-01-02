/* ===== Schatzkammern: jede Welt hat eigene Farben, Wandbögen, Säulen und Lichter ===== */
(() => {
  const { TH, PAINT, LH, LW, lin, el, poly, rr, glow, many, anim, solo, flame, shard, crystal, JEWEL } = Art;
  const TAU = Math.PI * 2;
  /* Welt: [dunkel, mittel, hell, Leuchtfarbe, Bogen, Säule, Licht] */
  const ROOM = {
    dschungel: ['#0b2f2c', '#14604a', '#3fa56a', '150,255,150', 'rund', 'wurzel', 'pilz'],
    hoehle: ['#150f3a', '#33247a', '#6f58c8', '150,190,255', 'zacken', 'kristall', 'kristall'],
    wueste: ['#3a1c2a', '#8a4630', '#d98a4a', '255,200,110', 'stufen', 'stein', 'fackel'],
    eis: ['#0e2450', '#245a98', '#78b8e0', '190,240,255', 'spitz', 'kristall', 'kristall'],
    vulkan: ['#1c0a14', '#5a1a22', '#b0442a', '255,130,50', 'zacken', 'stein', 'fackel'],
    riff: ['#06264a', '#0f5f8c', '#35a8c0', '130,240,255', 'kreis', 'stein', 'kugel'],
    wolken: ['#2c4a90', '#5a8ad0', '#b8dcff', '255,245,200', 'rund', 'gold', 'stern'],
    zucker: ['#5a1a4a', '#b84a86', '#ff9cc8', '255,210,230', 'kreis', 'streifen', 'kugel'],
    spuk: ['#120c28', '#3a2458', '#7a4a80', '255,160,70', 'spitz', 'stein', 'laterne'],
    stern: ['#080a28', '#2a2a78', '#6a58c0', '140,230,255', 'sechseck', 'rohr', 'kugel'],
    garten: ['#3a1638', '#8a3a68', '#e890b0', '255,200,220', 'kreis', 'holz', 'laterne'],
    herbst: ['#38180e', '#8a3c18', '#d98030', '255,190,90', 'rund', 'wurzel', 'laterne'],
    pilz: ['#1a1438', '#4a2f78', '#9a5ab8', '170,255,210', 'rund', 'wurzel', 'pilz'],
    uhrwerk: ['#2a1a10', '#6a4420', '#b8843a', '255,210,120', 'zahnrad', 'gold', 'kugel'],
    pirat: ['#1a1c2c', '#4a3a34', '#8a6840', '255,200,110', 'luke', 'holz', 'laterne'],
    neon: ['#12082e', '#3a1470', '#8a2ab0', '255,80,220', 'sechseck', 'rohr', 'rohr'],
    buecher: ['#241022', '#5a2438', '#9a5040', '255,210,130', 'regal', 'holz', 'kerze'],
    spielzeug: ['#1c3a70', '#3a78b8', '#8ac8e8', '255,230,130', 'karten', 'streifen', 'stern'],
    sturm: ['#141c30', '#34486a', '#7088a8', '170,210,255', 'zacken', 'stein', 'kristall'],
    palast: ['#5a1a2a', '#b04a30', '#f0a040', '255,225,130', 'kuppel', 'gold', 'fackel']
  };
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

  /* Umriss der Wandöffnung, 200 breit, Boden bei LH */
  const ARCH = {
    rund: (c, x) => { c.moveTo(x + 24, LH); c.lineTo(x + 24, 260); c.arc(x + 100, 260, 76, Math.PI, 0); c.lineTo(x + 176, LH); },
    spitz: (c, x) => { c.moveTo(x + 24, LH); c.lineTo(x + 24, 300); c.quadraticCurveTo(x + 34, 210, x + 100, 150); c.quadraticCurveTo(x + 166, 210, x + 176, 300); c.lineTo(x + 176, LH); },
    zacken: (c, x) => { [[14, LH], [30, 420], [18, 300], [50, 215], [70, 250], [92, 170], [118, 235], [140, 190], [168, 280], [180, 430], [188, LH]].forEach(([a, b], i) => i ? c.lineTo(x + a, b) : c.moveTo(x + a, b)); },
    stufen: (c, x) => { c.moveTo(x + 16, LH); for (const [a, b] of [[16, 380], [36, 380], [36, 310], [56, 310], [56, 240], [76, 240], [76, 180], [124, 180], [124, 240], [144, 240], [144, 310], [164, 310], [164, 380], [184, 380], [184, LH]]) c.lineTo(x + a, b); },
    kreis: (c, x) => { for (const [y, r] of [[250, 78], [430, 78], [610, 78]]) { c.moveTo(x + 100 + r, y); c.arc(x + 100, y, r, 0, TAU); } },
    sechseck: (c, x) => { for (const y of [220, 400, 580]) for (let i = 0; i < 6; i++) { const a = i * TAU / 6; c[i ? 'lineTo' : 'moveTo'](x + 100 + Math.cos(a) * 86, y + Math.sin(a) * 86); } },
    kuppel: (c, x) => { c.moveTo(x + 40, LH); c.lineTo(x + 40, 360); c.bezierCurveTo(x - 10, 270, x + 80, 250, x + 100, 160); c.bezierCurveTo(x + 120, 250, x + 210, 270, x + 160, 360); c.lineTo(x + 160, LH); },
    luke: (c, x) => { for (const y of [190, 370, 550]) c.roundRect(x + 22, y, 156, 130, 16); },
    regal: (c, x) => { for (let y = 120; y < LH; y += 112) c.rect(x + 8, y, 184, 92); },
    karten: (c, x) => { for (let y = 150, k = 0; y < LH; y += 120, k++) c.roundRect(x + (k % 2 ? 6 : 50), y, 100, 100, 14); },
    zahnrad: () => {} /* die Zahnräder drehen sich, siehe DECO */
  };
  const BOOK = ['#b8433a', '#3f7f86', '#d09a3a', '#6a4a90', '#4f8a50'];
  const DECO = { /* Einzelheiten in den Öffnungen */
    regal: (c, x, q, R) => { for (let y = 120; y < LH; y += 112) for (let a = 14; a < 176;) { const w = 9 + q() * 11, h = 48 + q() * 34; if (q() > .12) rr(c, x + a, y + 92 - h, w - 1.5, h, 2, mix(BOOK[q() * 5 | 0], R[0], .35)); a += w; } },
    karten: (c, x, q, R) => { for (let y = 150, k = 0; y < LH; y += 120, k++) { c.fillStyle = mix(['#ff6a5a', '#ffd04a', '#5ad08a'][k % 3], R[0], .4); c.font = '64px "Lilita One", sans-serif'; c.textAlign = 'center'; c.fillText('FUX'[k % 3], x + (k % 2 ? 56 : 100), y + 73); } },
    zahnrad: (c, x, q, R) => { for (const [y, d] of [[250, 1], [500, -1]]) solo(c, x + 100, 110, ['spin', .007 * d * (x % 400 ? -1 : 1)], g => { /* Nachbarn drehen gegenläufig */
      const X = x + 100; g.hub = [X, y]; g.fillStyle = mix(R[1], R[2], .12); g.beginPath(); for (let i = 0; i < 48; i++) { const a = i * TAU / 48, k = i % 4 < 2 ? 84 : 68; g[i ? 'lineTo' : 'moveTo'](X + Math.cos(a) * k, y + Math.sin(a) * k); } g.fill();
      el(g, X, y, 30, 30, R[0]); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; el(g, X + Math.cos(a) * 48, y + Math.sin(a) * 48, 11, 11, R[0]); } }); },
    luke: (c, x, q, R) => { for (const y of [190, 370, 550]) { c.fillStyle = mix(R[2], R[0], .55); for (let i = 1; i < 4; i++) c.fillRect(x + 22, y + i * 32, 156, 3); c.fillRect(x + 97, y, 6, 130); } }
  };
  const PILLAR = {
    stein: (c, x, R) => { c.fillStyle = lin(c, x - 30, 0, x + 30, 0, mix(R[1], R[2], .35), mix(R[0], R[1], .3)); c.fillRect(x - 27, 0, 54, LH); for (const y of [150, 560]) rr(c, x - 38, y, 76, 20, 5, '#d9a03a'); },
    gold: (c, x, R) => { c.fillStyle = lin(c, x - 26, 0, x + 26, 0, '#ffe08a', '#d9982e', '#8a5418'); c.fillRect(x - 22, 0, 44, LH); c.fillStyle = 'rgba(90,45,10,.3)'; for (const o of [-11, 0, 11]) c.fillRect(x + o - 1.5, 0, 3, LH); for (const y of [130, 560]) rr(c, x - 36, y, 72, 26, 6, mix(R[1], R[2], .4)); },
    holz: (c, x, R) => { c.fillStyle = lin(c, x - 20, 0, x + 20, 0, '#9a6236', '#4a2a18'); c.fillRect(x - 18, 0, 36, LH); rr(c, x - 120, 120, 240, 22, 5, '#6e4224'); rr(c, x - 24, 560, 48, 16, 4, mix(R[2], '#d9a03a', .5)); poly(c, [[x - 18, 142], [x - 70, 142], [x - 18, 200]], '#5a341c'); poly(c, [[x + 18, 142], [x + 70, 142], [x + 18, 200]], '#4a2a18'); },
    wurzel: (c, x, R) => { c.fillStyle = lin(c, x - 40, 0, x + 40, 0, mix('#7a5030', R[1], .35), mix('#2a1a14', R[0], .4)); c.beginPath(); c.moveTo(x - 60, 0); c.bezierCurveTo(x - 10, 180, x - 44, 380, x - 76, LH); c.lineTo(x + 76, LH); c.bezierCurveTo(x + 24, 420, x + 20, 200, x + 66, 0); c.fill(); c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 4; for (const o of [-14, 6]) { c.beginPath(); c.moveTo(x + o, 0); c.bezierCurveTo(x + o + 14, 220, x + o - 14, 420, x + o * 2, LH); c.stroke(); } },
    kristall: (c, x, R) => { const a = mix(R[2], '#ffffff', .25), b = mix(R[1], R[2], .5); for (const [o, w, h] of [[-26, 20, 330], [22, 22, 400], [0, 28, 560]]) { poly(c, [[x + o - w, LH], [x + o - w, LH - h + 50], [x + o, LH - h], [x + o, LH]], a); poly(c, [[x + o + w, LH], [x + o + w, LH - h + 50], [x + o, LH - h], [x + o, LH]], b); } poly(c, [[x - 30, 0], [x, 150], [x, 0]], a); poly(c, [[x + 30, 0], [x, 150], [x, 0]], b); },
    streifen: (c, x, R) => { c.save(); c.beginPath(); c.rect(x - 22, 0, 44, LH); c.clip(); c.fillStyle = '#fff4ea'; c.fillRect(x - 22, 0, 44, LH); c.fillStyle = mix('#f0405a', R[1], .25); for (let y = -60; y < LH + 60; y += 64) poly(c, [[x - 22, y + 44], [x + 22, y], [x + 22, y + 32], [x - 22, y + 76]], c.fillStyle); c.fillStyle = lin(c, x - 22, 0, x + 22, 0, 'rgba(255,255,255,.25)', 'rgba(40,0,40,.4)'); c.fillRect(x - 22, 0, 44, LH); c.restore(); for (const y of [130, 570]) rr(c, x - 34, y, 68, 22, 11, '#ffcf5a'); },
    rohr: (c, x, R) => { c.fillStyle = lin(c, x - 30, 0, x + 30, 0, mix(R[1], R[2], .2), R[0]); c.fillRect(x - 28, 0, 56, LH); for (const o of [-16, 16]) { rr(c, x + o - 7, 0, 14, LH, 0, `rgba(${R[3]},.18)`); rr(c, x + o - 2.5, 0, 5, LH, 0, `rgba(${R[3]},.95)`); } for (const y of [140, 400, 640]) rr(c, x - 34, y, 68, 16, 4, mix(R[0], '#000000', .3)); }
  };
  const orb = (c, x, y, s, R, sp = .05) => anim(c, x, s * 9, (g, t) => { glow(g, 0, y, s * 8, R[3], .55 + Math.sin(t * sp + x) * .2); el(g, 0, y, s, s, `rgba(${R[3]},1)`); el(g, -s * .25, y - s * .25, s * .45, s * .45, '#ffffff'); });
  const LIGHT = {
    fackel: (c, x) => { rr(c, x - 9, 335, 18, 30, 4, '#8a5a1c'); flame(c, x, 318, 15); },
    kerze: (c, x) => { rr(c, x - 44, 352, 88, 8, 3, '#d9a03a'); for (const o of [-34, 0, 34]) { rr(c, x + o - 6, 322, 12, 30, 3, '#fff0d0'); flame(c, x + o, 312, 7); } },
    laterne: (c, x, R) => { c.fillStyle = '#2a1a18'; c.fillRect(x - 1.5, 142, 3, 130); anim(c, x, 110, (g, t) => { g.save(); g.translate(0, 142); g.rotate(Math.sin(t * .02 + x) * .05); glow(g, 0, 158, 105, R[3], .6 + Math.sin(t * .09 + x) * .1); rr(g, -19, 132, 38, 52, 12, `rgba(${R[3]},.95)`); g.fillStyle = 'rgba(70,20,10,.45)'; g.fillRect(-7, 132, 2, 52); g.fillRect(5, 132, 2, 52); rr(g, -15, 125, 30, 9, 3, '#3a2018'); rr(g, -15, 182, 30, 8, 3, '#3a2018'); g.restore(); }); },
    kugel: (c, x, R) => { rr(c, x - 16, 342, 32, 12, 4, '#d9a03a'); orb(c, x, 324, 14, R); },
    pilz: (c, x, R) => { for (const [o, y, s] of [[-26, 350, 1], [22, 410, .8], [-14, 480, .65]]) { rr(c, x + o - 5 * s, y, 10 * s, 26 * s, 4, '#f0e8d0'); glow(c, x + o, y, 70 * s, R[3], .55); c.fillStyle = `rgba(${R[3]},.95)`; c.beginPath(); c.ellipse(x + o, y + 3, 28 * s, 22 * s, 0, Math.PI, 0); c.fill(); for (const k of [-12, 2, 13]) el(c, x + o + k * s, y - 7 * s, 3.5 * s, 3 * s, '#ffffff'); } },
    kristall: (c, x, R) => { glow(c, x, 300, 120, R[3], .5); crystal(c, x, 350, 74, () => .5, '#ffffff', `rgba(${R[3]},1)`); rr(c, x - 26, 346, 52, 12, 4, mix(R[0], '#000000', .2)); },
    stern: (c, x, R) => anim(c, x, 120, (g, t) => { const y = 300 + Math.sin(t * .025 + x) * 8; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-1, 0, 2, y - 24); glow(g, 0, y, 110, R[3], .6); g.save(); g.translate(0, y); g.rotate(Math.sin(t * .02 + x) * .15); g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 20 * 2 - Math.PI / 2, q = i % 2 ? 11 : 26; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = '#ffd84a'; g.fill(); g.restore(); }),
    rohr: (c, x, R) => orb(c, x, 330, 9, R, .12)
  };
  const pile = (x, q, i, c) => { const s = 100 + q() * 60; c.fillStyle = lin(c, 0, LH - s, 0, LH, '#ffd862', '#a8661a'); c.beginPath(); c.moveTo(x - s * 1.4, LH); c.quadraticCurveTo(x - s * .4, LH - s * 1.3, x, LH - s * 1.15); c.quadraticCurveTo(x + s * .5, LH - s * 1.2, x + s * 1.4, LH); c.fill(); for (let k = 0; k < 46; k++) { const u = q() * 2 - 1; el(c, x + u * s, LH - q() * s * .98 * (1 - Math.abs(u) * .85), 9, 5, q() > .5 ? '#fff0a0' : '#e8a42e', q()); } for (let k = 0; k < 4; k++) shard(c, x + (q() - .5) * s, LH - 20 - q() * s * .6, 15, k * 9, JEWEL[k]); };

  let now = '';
  /* Stellt die Schatzkammer auf die Welt um. Die Steintextur wird danach neu gerechnet. */
  Art.vault = world => {
    if (now === world) return; now = world; const R = ROOM[world], w = TH[world], th = TH.schatz; Art.forget('schatz');
    Object.assign(th, { sky: [mix(R[0], '#000000', .25), mix(R[0], R[1], .45), mix(R[0], R[1], .9)], ramp: [mix(R[0], '#000000', .1), mix(R[0], R[1], .75), mix(R[1], R[2], .7)], deep: mix(R[0], '#000000', .45), glow: R[3], cells: w.cells, plate: w.plate, waffle: w.waffle, strata: w.strata, soft: 0, magma: w.magma });
    PAINT.schatz = [
      [.1, 'b', (c, r) => { for (let x = 0; x < LW; x += 200) { c.fillStyle = lin(c, 0, 80, 0, LH, mix(R[1], R[2], .25), mix(R[0], R[1], .35)); c.beginPath(); ARCH[R[4]](c, x); c.fill(); DECO[R[4]]?.(c, x, r, R); glow(c, x + 100, 400, 150, R[3], .22); } }],
      [.25, 'b', (c, r) => { for (let x = 100; x < LW; x += 400) { PILLAR[R[5]](c, x, R); LIGHT[R[6]](c, x, R); } many(c, r, 7, 190, pile); }]];
  };
  Art.vault.ids = Object.keys(ROOM);
})();
