/* ===== Benchmark: Einstellungen von oben nach unten durchprobieren, bis die Bildrate hält =====
   Demo (demo.js) enthält je Level die aufgezeichneten Eingaben eines ganzen Durchlaufs, ein Zeichen je sechs Schritte. */
const Bench = (() => {
  const ACT = [{ r: 1 }, { r: 1, j: 1 }, {}, { l: 1 }, { l: 1, j: 1 }, { j: 1 }], N = 6, DIFF = 'mittel';
  /* Eingabe für Schritt f; gegen Endgegner bleibt die Feuertaste gedrückt, wie in tests/level.js */
  function input(path, f, W, mem) {
    const k = Math.floor(f / N), a = ACT[path[k]] || ACT[2], first = f % N === 0; if (first) { const x = W.es.find(e => e.t === 'X'); mem.fire = !!x && x.st !== 'wait'; }
    return { l: !!a.l, r: !!a.r, j: !!a.j, d: false, f: mem.fire, jp: !!a.j && first && !ACT[path[k - 1]]?.j };
  }
  /* Beste Einstellung zuerst. Auflösungen, die der Bildschirm nicht zeigen kann, fallen weg. */
  function ladder(max, touch) {
    const keys = Object.keys(Gfx.RES), top = keys.findIndex(k => Gfx.RES[k] >= max), ok = top < 0 ? keys : keys.slice(0, top + 1);
    return [['ultra', '2160'], ['hoch', '2160'], ['ultra', '1080'], ['hoch', '1080'], ['mittel', '1080'], ['ultra', '720'], ['hoch', '720'], ['mittel', '720'], ['niedrig', '720']].filter(([g, r]) => ok.includes(r) && !(touch && g === 'ultra')); /* Ultra ist nur für Computer gedacht */
  }
  const fps = a => a.length ? a.length * 1000 / a.reduce((s, x) => s + x, 0) : 0;
  const tail = (a, ms) => { let i = a.length, s = 0; while (i > 0 && s < ms) s += a[--i]; return s < ms ? null : a.slice(i); };
  /* schwächste Sekunde */
  function low(a) { let m = Infinity, s = 0, n = 0; for (const g of a) { s += g; n++; if (s >= 1000) { m = Math.min(m, n * 1000 / s); s = n = 0; } } return m === Infinity ? fps(a) : m; }
  /* Reicht es nicht? Deutlich zu langsam nach 2 Sekunden, knapp zu langsam nach 5 Sekunden */
  function fails(a, goal) { const s = tail(a, 2000), l = tail(a, 5000); return !!s && fps(s) < goal * .8 || !!l && fps(l) < goal * .95; }

  /* Zusatzlast: Kometen und kreisende Lichter über der Spielwelt */
  function show(c, vw, vh, t) {
    for (let i = 0; i < 14; i++) { const q = (t * (1.6 + i % 4 * .5) + i * 173) % (vw + 500); Art.fireball(c, vw + 160 - q, 30 + i * 47 % (vh * .5) + q * .24, 6 + i % 4 * 2, t + i * 9, -1); }
    for (let i = 0; i < 18; i++) { const a = t * .012 + i * .349, x = vw / 2 + Math.cos(a) * vw * .44, y = vh * .42 + Math.sin(a * 2) * vh * .3; Art.glow(c, x, y, 70, ['120,220,255', '255,150,230', '255,220,110'][i % 3], .7); Art.star(c, x, y, 9, '#fff', a * 3); }
  }
  return { DIFF, ACT, N, input, ladder, fps, low, fails, show };
})();
