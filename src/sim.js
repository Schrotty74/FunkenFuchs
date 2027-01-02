/* ===== Spiellogik: reine Daten, ohne Grafik (dadurch automatisch testbar) ===== */
const Sim = (() => {
  const T = 48, H = 16;
  const DIFF = {
    leicht: { hp: 5, lives: 9, spd: .7, tier: 0, safe: true, time: 0, boss: 3, crumble: 60, coyote: 10 },
    mittel: { hp: 3, lives: 5, spd: 1, tier: 1, safe: false, time: 0, boss: 4, crumble: 38, coyote: 7 },
    schwer: { hp: 2, lives: 3, spd: 1.3, tier: 2, safe: false, time: 180, boss: 5, crumble: 24, coyote: 5 }
  };
  /* Level-Sprache. Jede Zeile ist ein Abschnitt:
     "Länge/Bodenhöhe[/Deckendicke] Dinge…"  oder  "~Länge[/Deckendicke] Dinge…" für einen Abgrund.
     Ding = Zeichen, Abstand vom Abschnittsanfang, Höhe über dem Boden, xBreite, yHöhe, rWeg, + ab Mittel, * nur Schwer
     c Funken  a Funkenbogen  G Edelstein  B Kiste  Q Bonusblock  H Herz  W Flügel  S Stern
     P Steg  # Mauer  C Bröckelsteg  M/V Plattform waagrecht/senkrecht  J Feder  ^ Stacheln
     Jedes Level endet mit einem Endgegner (boss). Mit mini hält er einen Treffer weniger aus, mit rain einen mehr.
     moves sind seine Angriffe der Reihe nach, ohne Angabe jump und throw (mit rain: jump und rain):
     jump Sprung mit Bodenwelle  dive Sturzflug  charge Ansturm  throw Würfe  rain Würfe und Regen  roll hüpfende Kugeln
     fan Fächer  geyser Fontäne unter Fips  call ruft Läufer
     w Läufer  h Hüpfer  f Flieger  s Stachelpanzer  t Werfer  I Zapfen  L Feuerball  K Laterne  E Ziel  X Endgegner
     R Fuchsbau: Loch zur Schatzkammer, 2 breit (in der Kammer: Loch zurück)  D Diamantenfeld xBreite yHöhe */
  const LEVELS = [
    { id: 'dschungel', fluid: 'water', mini: 1, boss: 'Dornax', moves: ['throw', 'call'], map: [
      '15/4 c7,0x4 B4,2 B5,2 Q7,4 B8,4',
      '13/4 w8 Q10,3 B8,3 Q6,3',
      '~3 a0,2',
      '9/4 w4 c2,0x2',
      '8/6 c2,0x3 w5+',
      '10/4 P2,2x3 c2,3x3 P6,4x3 G7,6 w5 h8*',
      '~4 a0,2',
      '11/4 h7 c2,0x2 B2,2 B1,3 H3,3 B2,4',
      '8/4 R5',
      '~9 M0,-1x3r6 c3,2x4',
      '12/5 K1 f6,2 c4,0x3 w9+ #11,0x1y1',
      '10/7 h6 w8* Q2,2 Q5,4 B6,4',
      '~3 a0,2',
      '14/4 J2 P4,5x4 c4,6x4 P9,5x3 G10,7 t11 ^6x2+',
      '~4 a0,2 f2,2*',
      '4/5 c1,0x2',
      '~4 a0,2',
      '4/6 c1,0x2 f2,3+',
      '~4 C1,0x2 c1,2x2',
      '12/5 s7 c5,0x2 w10+ W4,4 B5,3 B6,2 B7,3 B8,4',
      '~10 P1,0x2 P4,1x2 P7,0x2 c1,1x2 c4,2x2 c7,1x2',
      '14/4 #3,0x2y2 #5,0x1y3 #7,0x1y1 c4,3 c6,0 c7,2 G5,4 w12 h11+ f6,5*',
      '~3 a0,2',
      '14/4 w6 w9 c5,0x6 w11+ B8,4 S9,4 B10,4 B12,2',
      '8/4 K1 H3,3 c2,0x4',
      '26/4 #0,0x1y1 X15 P4,2x3 P12,3x3 P18,2x3 E23'] },
    { id: 'hoehle', fluid: 'acid', mini: 1, boss: 'Kristok', moves: ['rain', 'jump'], map: [
      '14/4/3 c6,0x4 B13,3 B12,3 B11,3 B10,3 B9,3',
      '12/4/4 w5 w10+ Q4,3 B6,3 Q8,3',
      '~3/3 a0,1',
      '9/5/3 h5 c2,0x3',
      '10/3/4 I3,8 I6,8 c2,0x6 I8,8+',
      '~5/3 C1,0x3 c1,1x3',
      '10/4/3 f6,2 s8+ B8,3 H7,4 B6,4 B5,3',
      '8/4/3 R2',
      '8/7/2 c2,0x4 w5',
      '12/4/5 I2,6 I5,6 G11,0 ^7x2 I10,6*',
      '~9/3 V1,-1x2r3 V6,-1x2r3 c4,2x1 c4,4x1',
      '12/6/2 K1 t9 c4,0x3',
      '~4/2 a0,2',
      '10/4/2 J3 P5,5x4 G7,7 c5,6x2 w7',
      '~11/3 M0,-1x3r3 M6,-1x3r2+ C6,-1x4 c4,2x4',
      '12/4/3 h8 w10 f5,1* W3,3 B4,3 B6,4 B7,4',
      '6/6/3 f3,3 c2,0x2',
      '~3/3 a0,2 f1,3*',
      '11/5/4 ^3x2 ^7x2 I5,6+ c3,3x2 c7,3x2',
      '~7/3 C1,0x2 C4,1x2 c1,1x2 c4,2x2',
      '12/4/3 #2,0x2y1 #4,0x1y3 #6,0x2y2 c3,2 c4,4 c5,0 c6,3 c7,3 G4,4 w9 w9 h9*',
      '~4/3 a0,2',
      '9/6/2 s4 c2,0x2 B5,3 Q6,3 B7,4 B8,4',
      '14/4/3 I4,8 I7,8 t10 c4,0x5',
      '8/4/2 K1 Q3,3 H5,4 c3,0x3',
      '26/4/2 #0,0x1y1 X15 P5,3x4 P17,3x4 E23'] },
    { id: 'wueste', fluid: 'sand', mini: 1, boss: 'Skarabos', moves: ['charge', 'roll'], map: [
      '14/4 c7,0x3',
      '12/4 w9 c5,2x2 B11,4 Q10,4 B9,4 B7,2',
      '~4 a0,2',
      '10/5 s5 c3,3x4 P3,2x4',
      '~8 C1,0x2 C4,0x2 c1,1x2 c4,1x2 C6,1x2',
      '11/4 t8 w5+ H3,3 B5,3 B7,3',
      '8/4 R3',
      '6/7 h3 c1,0x3',
      '12/4 ^2x3 P2,2x3 G3,3 f8,2 w9',
      '~10 M0,-1x3r3 M6,-1x2r2 a4,2',
      '12/5 K1 w7 w9 h10+ B3,2 S5,3 B7,4 B8,4',
      '~4 a0,2',
      '5/6 s2+ c1,0x2',
      '~4 a0,2',
      '14/4 #2,0x3y2 #7,0x3y2 w5 w6* t11 c2,2x3 c7,2x3 G8,6 J4',
      '~12 P1,0x2 C4,1x2 P7,2x2 C10,1x1 c1,1x2 c4,2x2 c7,3x2',
      '10/6 h4 f7,2 c2,0x3',
      '~5 V1,-1x3r3 c1,4x3',
      '8/8 t6 W2,3 B3,3 B5,5 B6,5',
      '13/4 c1,4x3 w4 s8 w10+ ^6x1* B8,2 B10,3 Q11,3 B12,4',
      '~9 M0,-1x2r3 M7,-1x2r-1 c3,1x3',
      '10/5 G6,0 h7 c5,0x1 B1,0 B4,0 B4,1 Q2,4 B3,4',
      '~4 a0,2 f2,2+',
      '14/4 ^4x2 w8 s11+ c6,0x4 B6,4 B7,3 B8,2 B9,3 B10,4',
      '8/4 K1 Q2,3 B3,3 H4,3 c2,0x4',
      '26/4 #0,0x1y1 X15 P10,3x5 E23'] },
    { id: 'eis', fluid: 'ice', ice: 1, mini: 1, boss: 'Frostor', moves: ['roll', 'jump'], map: [
      '14/4 c6,0x4 B9,2 Q10,2 B12,4 Q13,4',
      '11/4 w6 Q8,2 Q5,4 B4,4',
      '~3 a0,2',
      '8/6 c2,0x3 h5',
      '8/8 f4,2 c2,0x3',
      '10/5 I4,8 ^6x2 c6,3x2 G1,5 P0,2x2',
      '~5 C1,0x3 c1,1x3',
      '12/4 w6 w8 s10+ H1,3 B3,3 B5,3',
      '8/4 R4',
      '~9 M0,-1x3r6 c3,2x4',
      '6/5 K2 c3,0x2 f4,4*',
      '~4 a0,2',
      '5/6 h3+ c1,0x2',
      '~4 a0,2',
      '14/4 J3 P5,5x3 c5,6x3 P9,6x3 G10,8 t11 w8',
      '~8 V1,-1x2r4 V5,1x2r3 c3,3x2',
      '12/7 s6 w9 f8,3+ B3,2 B2,3 W4,3 B3,4',
      '~3 a0,2',
      '10/5 ^3x1 ^6x2 c3,2x1 c6,3x2 h8*',
      '~11 C1,0x2 C4,1x2 C7,2x2 c1,1x2 c4,2x2 c7,3x2 P9,1x1',
      '12/6 t9 w4 #6,0x1y2 G6,5 c7,0x2',
      '~5 M0,-1x2r3 f2,3*',
      '9/4 w4 h6 c5,0x3 B1,2 S3,3 B5,4 Q6,4',
      '~4 a0,2',
      '14/5 w5 s8 w11+ c5,0x5',
      '8/5 K1 B3,0 B4,0 B4,1 H5,5 c1,1x2',
      '26/5 #0,0x1y1 X15 P3,2x2 P8,4x2 P17,2x4 E23'] },
    { id: 'vulkan', fluid: 'lava', boss: 'Magmor', map: [
      '13/4 c6,0x3 B5,2 B7,4 Q8,4 B9,4',
      '~3 a0,3 L1',
      '10/4 w4 w7 H1,3 B3,3 Q5,3',
      '~4 a0,2',
      '8/6 s4 c2,0x2 c5,0x2',
      '~9 M0,-1x3r6 L4 c3,2x4',
      '11/4 t8 ^4x2 c4,3x2 B10,4 B9,3 B8,2 B7,3 B6,4',
      '8/4 R4',
      '~7 C1,0x2 C4,0x2 L3+ c1,1x2 c4,1x2',
      '9/5 h5 f6,2 P2,2x2 G2,5',
      '~4 a0,2 L1* L2*',
      '4/6 c1,0x2',
      '~4 C1,0x2 c1,1x2',
      '10/7 K1 w7 h8+ B9,4 W8,4 B7,4 Q5,2',
      '12/4 ^1x3 ^7x2 #5,0x1y2 G5,5 c7,3x2 f9,3',
      '~12 V1,-1x2r3 P5,1x2 V9,-1x2r3 L3 L7+ L8 c5,2x2',
      '11/5 s4 t8 c2,0x2 w6+ S7,2 B4,4 B3,4',
      '~4 a0,2 f2,3+',
      '9/4 J2 P4,5x3 G5,7 c4,6x3 h6 w7+',
      '~10 C1,0x2 C4,1x2 C7,0x2 L3 L6+ c1,1x2 c4,2x2 c7,1x2',
      '10/5 K1 c4,0x3 H7,3 B6,3 B4,4 H3,4',
      '26/4 #0,0x1y1 X15 P6,2x2 P11,4x3 P17,2x2 E23'] },
    { id: 'riff', fluid: 'ink', swim: 1, mini: 1, boss: 'Tentako', moves: ['geyser', 'fan'], map: [
      '14/4 c6,1x4 B8,2 Q10,3 B12,4 B13,4',
      '12/4/2 f6,3 w8 c3,4x4 B11,3 Q10,3 B9,3 Q10,6',
      '~5/2 a0,2 f2,5+',
      '9/7/3 c2,1x4 s5',
      '10/3/5 ^2x6 c2,2x6 f6,4',
      '11/8/3 t8 c1,1x3 H6,3 B8,3 B10,3',
      '8/4/2 R3',
      '~8/3 c1,3x6 f4,4 f6,1+',
      '10/4/7 ^4x2 G8,0 c2,2x5 f5,2*',
      '12/6/2 K1 t9 Q7,3 B6,3 B4,5 Q3,5',
      '12/9/2 c2,1x6 w6 s9+',
      '~6/2 C1,0x2 f3,3 c1,4x4',
      '10/4/3 #2,0x1y2 #5,0x2y1 #7,0x1y3 c3,0 c4,0 G7,4 f5,5',
      '11/3/6 f3,2 f8,4 c2,1x8 s6+ B6,2 B9,4 B10,4',
      '~9/2 V2,-1x2r4 f5,3 f7,6+ a0,3',
      '12/7/3 h8 c6,0x4 w10+ B9,2 B10,3 W8,3 B9,4',
      '9/4/6 ^1x7 c1,3x7 G4,1 f5,4*',
      '10/6/2 w6 w8 f5,5 S1,3 B3,3 B5,3',
      '~4/2 a0,3',
      '14/4 t8 c3,2x8 s11+ B9,3 B8,3 Q7,3 B6,3 B5,3',
      '8/4 K1 B4,3 H5,3 B6,3 c2,0x4',
      '26/4 #0,0x1y1 X15 P4,3x3 P18,2x4 E23'] },
    { id: 'wolken', fluid: 'sky', mini: 1, boss: 'Nimbor', moves: ['dive', 'rain'], map: [
      '14/4 c7,0x4',
      '~3 a0,2',
      '10/5 w5 Q4,2 Q7,4 B8,4',
      '~9 M0,-1x3r6 c3,2x4',
      '8/6 J2 P4,5x4 c4,6x4 G6,7',
      '~5 C1,0x3 c1,1x3',
      '9/4 h5 f7,3+ B2,3 B3,3 H4,3 B5,3 B6,3',
      '8/4 R3',
      '~10 P1,0x2 P4,1x2 P7,2x2 c1,1x2 c4,2x2 c7,3x2 f5,4*',
      '9/7 s4 c2,0x2 f6,3',
      '~4 a0,2',
      '12/5 K1 t9 c5,0x3 B8,2 B9,3 W7,3 B8,4',
      '~12 V1,-1x2r3 P5,1x2 V9,-1x2r3 c5,2x2',
      '10/7 w4 w7 P3,2x4 c3,3x4 P3,5x3 G4,6',
      '~4 a0,2 f2,3+',
      '6/8 c1,0x3',
      '~8 C1,0x2 C4,-1x2 c1,1x2 c4,0x2 C6,-2x1',
      '11/5 ^3x2 h7 c3,3x2 s9*',
      '~9 M0,-1x2r3 M7,-1x2r-1',
      '10/4 J3 P5,5x3 G6,7 c5,6x3 w7',
      '~4 a0,2',
      '14/5 w6 w8 t11+ c5,0x5 B6,4 S7,4 B8,4 B10,2',
      '8/5 K1 B2,3 B5,3 H6,3 c2,0x5',
      '26/5 #0,0x1y1 X15 P7,2x3 P12,2x3 P17,2x3 E23'] },
    { id: 'zucker', fluid: 'syrup', mini: 1, boss: 'Karamello', moves: ['jump', 'roll'], map: [
      '14/4 c6,0x5 B8,3 B7,3 B6,3 B5,3 B4,3',
      '12/4 w8 B3,4 H4,4 B5,4 Q7,2',
      '~4 a0,3',
      '9/6 h5 c2,0x3',
      '~6 C1,0x2 C4,0x1 c1,1x2',
      '12/4 #2,0x1y1 #4,0x2y2 #8,0x1y2 c2,2 c3,0 c4,3 c5,3 G4,3 w10',
      '8/4 R4',
      '~9 M0,-1x3r6 c3,2x4',
      '10/5 J2 P4,5x5 c4,6x5 s6 w8+',
      '7/8 h3',
      '~4 a0,2 f2,3+',
      '12/5 K1 t9 B8,0 B7,0 B7,1 W5,4 Q4,4',
      '~10 P1,0x2 C4,1x2 P7,0x2 c1,1x2 c4,2x2 c7,1x2',
      '11/4 ^3x5 P3,2x5 c3,3x5 G5,5 f6,5*',
      '~3 a0,2',
      '13/6 w4 w6 w8 h11+ c5,0x5 S1,3 B3,3 B5,3',
      '~5 V1,-1x3r3 c1,4x3',
      '8/9 c2,0x4 s5',
      '~4 a0,2',
      '10/4 J4 P5,5x4 G7,7 t8 ^6x1+',
      '~8 C1,0x2 C4,1x2 c1,1x2 c4,2x2 f6,3*',
      '14/4 h6 w8 w11+ c5,0x6 B13,2 B11,3 B9,4 Q8,4',
      '8/4 K1 H2,2 B3,2 c1,0x5',
      '26/4 #0,0x1y1 X15 P5,2x5 P15,3x5 E23'] },
    { id: 'spuk', fluid: 'swamp', mini: 1, boss: 'Pumpor', moves: ['call', 'fan'], map: [
      '13/4 c6,0x4',
      '11/4 w6 f8,2 B7,3 B6,3 Q5,3 B4,3 B3,3',
      '~3 a0,2',
      '10/5 #3,0x1y3 #6,0x3y1 c2,0 c3,4 c4,0 c5,0 c6,2 c7,2 h9',
      '9/3/6 ^2x2 ^6x2 c2,3x2 c6,3x2',
      '~4 a0,2',
      '11/5 t8 s5 B2,2 B1,3 H3,3 B2,4',
      '8/5 R5',
      '~9 M0,-1x3r6 c3,2x4',
      '8/7 w4 P5,2x3 G6,4 f3,3+',
      '10/4/4 I3,7 I6,7 c2,0x6 w8+',
      '12/5 K1 f8,2 h9+ B4,3 W5,3 B6,4 B7,4',
      '~11 C1,0x2 C4,1x2 C7,0x2 C9,0x1 c1,1x2 c4,2x2 c7,1x2',
      '10/6 f3,3 f7,3 s5 c2,0x3',
      '~4 a0,2',
      '13/4 #3,0x1y3 #6,0x3y1 c3,4 c4,0 c5,0 G3,4 ^5x3 w11+',
      '~8 V1,-1x2r3 V5,1x2r2 c3,3x2',
      '10/8 t7 h4 B1,4 B2,3 B3,2 B4,3 Q5,4',
      '11/4 P2,2x3 P6,4x3 c6,5x3 G7,7 w8',
      '~4 a0,2 f2,3*',
      '14/4 w6 h9 f8,3 s12+ c5,0x5 S9,3 B11,3 B13,3',
      '8/4 K1 B2,0 H3,4 c4,0x3',
      '26/4 #0,0x1y1 X15 P3,3x3 P9,2x2 P16,3x3 E23'] },
    { id: 'stern', fluid: 'plasma', low: 1, rain: 1, boss: 'Nox', map: [
      '14/4 c6,0x4',
      '~4 a0,3',
      '10/5 w5 H5,2 Q2,4 B1,4',
      '~7 P2,1x3 c2,2x3 f5,4+',
      '9/7 t6 c2,0x3',
      '10/4 ^3x4 c3,4x4 G5,5',
      '~11 M0,-1x3r3 M6,-1x3r2 c4,3x4',
      '8/4 R3',
      '12/4 s6 h10+ B3,0 B4,0 B5,0 B4,1 Q4,5',
      '~9 C1,0x2 C4,1x2 C7,0x1 c1,1x2 c4,2x2',
      '11/6 K1 f7,3 t9+ B3,2 B2,3 W4,3 B3,4',
      '~5 V1,-1x3r4 c1,5x3',
      '8/9 w3 w5 c2,0x4',
      '~6 P2,0x2 c2,1x2 f3,4*',
      '11/4 J3 P5,5x4 G7,8 c5,6x4 h8',
      '~10 P1,0x2 V4,0x2r3 P8,1x1 c1,1x2',
      '10/6 t7 s4 c2,0x3 B3,4 S4,4 B5,4 B7,2',
      '~4 a0,3 f2,4+',
      '9/4/4 I3,7 I6,7 c2,0x5 G7,4',
      '~9 M0,-1x3r6 c3,3x4 f5,5*',
      '10/5 K1 c4,0x3 H9,2 H6,4 B5,4',
      '26/4 #0,0x1y1 X15 P3,2x2 P8,4x2 P17,2x4 E23'] },
    { id: 'garten', fluid: 'water', mini: 1, boss: 'Oniro', moves: ['charge', 'jump'], map: [
      '14/4 c6,0x5 B11,4 Q10,4 B9,4 B7,2',
      '~3 a0,2',
      '11/5 w5 c7,0x3 B7,3 Q6,4 Q5,4 B4,3',
      '~4 a0,2',
      '9/6 J2 P4,5x4 c4,6x4 h6',
      '12/4 #3,0x2y2 #5,0x1y3 #7,0x1y1 c2,0 c3,3 c4,3 c5,4 c7,2 G5,4 w10',
      '~8 P1,0x2 P5,1x2 c1,1x2 c5,2x2 f3,4+',
      '10/5 w6 s8+ H2,3 B3,3 B5,5 B6,5',
      '8/4 R3',
      '~9 M0,-1x3r6 c3,2x4',
      '12/6 K1 t9 c4,0x3 f6,3*',
      '~4 a0,2',
      '6/7 c1,0x4 h4+',
      '~9 C1,0x2 C4,0x2 C7,-1x1 c1,1x2 c4,1x2',
      '12/4 P2,2x3 P6,4x3 c2,3x3 G7,6 w5 w9+',
      '~4 a0,2',
      '11/5 h7 c6,0x3 W2,3 B4,3 B6,3',
      '~7 V2,-1x3r3 c2,3x3',
      '9/7 s4 f6,3 c2,0x2',
      '10/5 ^3x3 P3,2x3 c3,3x3 w8',
      '~4 a0,2 f2,3+',
      '11/4 J3 P5,5x4 G8,7 c5,6x3 t9',
      '~3 a0,2',
      '14/5 w6 w8 h11+ c5,0x6 S11,2 B8,4 B7,4',
      '8/5 K1 H3,3 c2,0x4',
      '26/5 #0,0x1y1 X15 P4,2x2 P7,4x2 P15,4x2 P19,2x2 E23'] },
    { id: 'herbst', fluid: 'water', mini: 1, boss: 'Borkan', moves: ['geyser', 'throw'], map: [
      '14/4 c7,0x4',
      '12/4 w6 s9+ Q10,2 Q7,4 B6,4',
      '~4 a0,2',
      '8/6 c2,0x4 h5',
      '~6 C1,0x3 C4,0x2 c1,1x4',
      '11/5 w8 f7,3+ B3,3 H4,3 B5,3 B4,6',
      '10/7 P3,2x4 c3,3x4 G5,4 w6',
      '~4 a0,2',
      '8/5 R2',
      '~10 M0,-1x3r3 M6,-1x2r2 c4,2x4',
      '12/4 K1 t9 ^5x2 c5,3x2',
      '~3 a0,2',
      '9/6 s5 c2,0x3 w7*',
      '~8 P1,0x2 V4,-1x2r3 c1,1x2 c4,3x2',
      '12/7 w6 h9 c5,0x4 W1,4 B2,3 B3,2 B4,3 B5,4',
      '~4 a0,2 f2,3+',
      '12/4 J2 P4,5x4 G6,8 c4,6x4 w7 w10+',
      '~11 C1,0x2 P4,1x2 C7,2x2 P9,1x1 c1,1x2 c4,2x2 c7,3x2',
      '10/6 f3,3 f7,3+ s5 c2,0x3 B6,2 B4,3 B2,4 Q1,4',
      '~4 a0,2',
      '13/4 #3,0x3y1 #4,1x1y1 #7,0x1y2 c3,2 c4,3 c5,2 c6,0 c7,3 G4,3 w9 t11*',
      '~5 V1,-1x3r3 c1,3x3',
      '14/6 w6 s9 w11+ c5,0x5 S4,3 B5,3 B7,4 B8,4',
      '8/6 K1 Q3,3 H5,4 c3,0x3',
      '26/6 #0,0x1y1 X15 P6,3x2 P10,2x4 P17,3x2 E23'] },
    { id: 'pilz', fluid: 'acid', mini: 1, boss: 'Fungor', moves: ['jump', 'fan'], map: [
      '13/4 c6,0x4 B7,3 B6,3 Q5,3 B4,3 B3,3',
      '10/4 J4 P6,5x3 c6,6x3 w7',
      '~4 a0,3',
      '9/6 h3 h6+ c2,0x3',
      '~7 P2,1x3 c2,2x3 f5,4+',
      '12/4 w7 t10 B8,2 B9,3 Q7,3 Q8,4',
      '10/6 J2 P4,5x4 G6,7 c4,6x3 w6',
      '~4 a0,2',
      '8/4 R3',
      '~9 M0,-1x3r6 c3,2x4',
      '12/5 K1 h7 w9+ c5,0x3 H3,2 B6,4 B7,4',
      '~8 C1,0x2 C4,1x2 c1,1x2 c4,2x2',
      '10/7 J5 P2,5x3 P6,5x3 G3,7 c6,6x3 s7',
      '~4 a0,2 f2,3+',
      '9/4/4 I3,7 I6,7 c2,0x5',
      '12/5 t9 h6 c5,0x3 B9,4 W8,4 B7,4 B5,2',
      '~10 V1,-1x2r3 V6,-1x2r3 c4,3x2',
      '8/8 h4 c2,0x3',
      '~4 a0,2',
      '12/4 ^4x3 J2 P5,5x4 G7,7 w9',
      '~7 C1,0x2 C4,0x2 c1,1x2 c4,1x2 f3,4*',
      '14/4 h6 h9 w12+ c5,0x5 S7,3 B5,3 B3,3',
      '8/4 K1 Q2,3 B3,3 H4,3 c2,0x4',
      '26/4 #0,0x1y1 X15 P5,4x3 P6,2x1 P16,2x4 E23'] },
    { id: 'uhrwerk', fluid: 'sand', mini: 1, boss: 'Tikkor', moves: ['throw', 'charge'], map: [
      '14/4 c6,0x5 B6,3 B4,3 B2,3',
      '~9 M0,-1x3r6 c3,2x4',
      '11/5 w5 w8+ B6,4 Q5,4 B4,4 Q2,2',
      '~8 V1,-1x2r3 V5,1x2r3 c3,3x2',
      '10/7 t7 c2,0x4',
      '12/4 #3,0x1y2 w6 #9,0x1y2 G6,5 P5,3x3',
      '~5 M0,-1x2r3 c1,2x3',
      '11/6 s6 h8+ B7,0 B10,0 B10,1 H8,4 B9,4',
      '8/4 R5',
      '~11 M0,-1x3r3 M6,-1x3r2 c4,2x4 f5,4+',
      '12/5 K1 t9 ^4x2 c4,3x2',
      '~4 a0,2',
      '8/7 w3 w5+ c2,0x3',
      '~10 C1,0x2 V4,0x2r3 C8,1x1 c1,1x2',
      '12/6 P5,2x3 c5,3x3 G6,4 s8 B1,0 B2,0 B3,0 B2,1 W2,5',
      '~4 a0,2',
      '13/4 J3 P5,5x3 P9,6x3 c5,6x3 G10,8 t11 w7',
      '~9 M0,-1x2r3 M7,-1x2r-1 c3,1x3',
      '10/6 ^2x2 ^6x2 c2,3x2 c6,3x2 B8,2 B5,4 B4,4',
      '~8 P1,0x2 V4,-1x2r3 c1,1x2 f6,4*',
      '11/7 w4 h7 f8,3+ c3,0x4',
      '~4 a0,2',
      '14/5 w6 t10 w8+ c5,0x5 B7,2 S5,3 B3,4 B2,4',
      '8/5 K1 B3,0 B4,0 B4,1 H5,5 c1,1x2',
      '26/5 #0,0x1y1 X15 P12,2x4 P6,3x3 E23'] },
    { id: 'pirat', fluid: 'water', boss: 'Krall', map: [
      '14/4 c6,0x4 Q9,4 B10,3 B11,2 B12,3 B13,4',
      '~4 a0,2',
      '10/5 w5 w7+ B2,4 Q3,4 B4,4 Q6,2',
      '~9 M0,-1x3r6 c3,2x4',
      '11/4 P3,2x3 P7,4x3 c3,3x3 G8,6 w5 t9',
      '~4 a0,2',
      '9/6 s5 c2,0x3',
      '~8 C1,0x2 C4,1x2 c1,1x2 c4,2x2 f6,4+',
      '11/5 w6 h8+ H3,2 B6,4 B7,4',
      '8/4 R4',
      '~10 M0,-1x3r3 M6,-1x2r2 a4,2',
      '12/5 K1 t9 B7,3 W6,4 B5,4 B4,3',
      '~4 a0,2 f2,3*',
      '12/4 #3,0x3y1 #4,1x1y1 #7,0x1y2 c3,2 c4,3 c6,0 c7,3 G4,3 w10',
      '~7 P1,0x2 P4,1x2 c1,1x2 c4,2x2',
      '9/7 f3,3 s5 f7,3+ c2,0x3',
      '~5 V1,-1x3r3 c1,3x3',
      '11/4 J2 P4,5x4 c4,6x4 G6,8 ^7x2',
      '~4 a0,2',
      '10/6 w5 w7 h8+ c3,0x4 B1,0 B2,0 B2,1 S4,4 B5,4',
      '~9 C1,0x2 C4,1x2 C7,0x1 c1,1x2 c4,2x2',
      '10/5 K1 c4,0x3 B3,2 H5,3 B7,4 H8,4',
      '26/4 #0,0x1y1 X15 P4,2x4 P10,4x2 P16,2x4 E23'] },
    { id: 'neon', fluid: 'plasma', mini: 1, boss: 'Voltaro', moves: ['dive', 'fan'], map: [
      '14/4 c6,0x4 B9,3 B8,3 B6,4 B5,4',
      '~4 a0,2',
      '9/6 w5 c2,0x3',
      '~4 a0,2',
      '9/8 t6 f7,3+ B3,3 Q4,3 B5,4 Q6,4',
      '~7 P1,0x2 C4,-1x2 c1,1x2 c4,0x2',
      '12/5 ^3x2 ^7x2 P3,2x2 c3,3x2 c7,3x2 G4,5 w10',
      '~5 C1,0x3 c1,1x3',
      '11/6 s6 w8+ B1,3 B2,3 H3,3 B4,3 B5,3',
      '8/4 R3',
      '~9 M0,-1x3r6 c3,2x4 f5,4*',
      '12/5 K1 t9 c4,4x2 B8,3 B9,4 B10,4 B11,3',
      '~8 V1,-1x2r4 V5,1x2r3 c3,3x2',
      '10/8 w4 h6 c2,0x4 B9,0 B8,0 B8,1 B6,4 Q5,4',
      '~4 a0,2 f2,3+',
      '12/6 J2 P4,5x4 G6,7 c4,6x3 t9',
      '~10 C1,0x2 C4,1x2 C7,0x2 c1,1x2 c4,2x2 c7,1x2',
      '11/5 s6 f7,3 c5,0x3 B4,0 B3,0 B2,0 B3,1 W3,5',
      '~4 a0,2',
      '9/6 h4 w6+ c2,0x3',
      '~9 M0,-1x2r3 M7,-1x2r-1 c3,1x3',
      '11/4 #3,0x1y2 #7,0x1y2 G5,0 P4,3x3 c4,4x3 w9',
      '~4 a0,2 f2,3*',
      '14/5 w6 s9 t12+ c5,0x5 B5,2 S7,3 B9,4 B10,4',
      '8/5 K1 B4,3 H5,3 B6,3 c2,0x4',
      '26/5 #0,0x1y1 X15 P7,3x6 P17,2x2 E23'] },
    { id: 'buecher', fluid: 'ink', mini: 1, boss: 'Grimoor', moves: ['fan', 'rain'], map: [
      '14/4/2 c6,0x4 B10,4 Q9,4 B8,4 Q6,2',
      '12/4/2 w9 Q10,2 B7,4 B6,4',
      '~4/2 a0,2',
      '10/6/2 h5 c2,0x3 f7,3+ B5,3 B4,3 B2,4 Q1,4',
      '~6/2 C1,0x3 C4,0x1 c1,1x3',
      '12/4/2 P2,2x3 P6,4x3 c2,3x3 c6,5x3 G7,6 w8',
      '~4/2 a0,2',
      '9/5/3 t6 c4,0x2 B4,2 B6,3 H7,3 B8,3',
      '8/4/2 R5',
      '~9/2 M0,-1x3r6 c3,2x4',
      '12/5/2 K1 w7 w9+ W4,3 B6,3 B8,3',
      '10/7/2 s5 c2,0x3 f7,3 B4,4 Q5,4 B6,4 Q8,2',
      '~4/2 a0,2',
      '13/4/2 #2,0x2y1 #4,0x1y3 #6,0x2y2 c2,2 c3,2 G4,4 w9 t11',
      '~8/2 V1,-1x2r3 V5,1x2r2 c3,3x2',
      '10/7/3 I4,6 I7,6 c2,0x5 h8+',
      '~4/2 a0,2 f2,3+',
      '11/5/2 J2 P4,5x4 c4,6x3 G6,7 s8',
      '~10/2 P1,0x2 C4,1x2 P7,0x2 c1,1x2 c4,2x2 c7,1x2',
      '9/6/2 w3 w6 f5,4* c2,0x3',
      '~4/2 a0,2',
      '14/4/2 h6 w8 t11+ c5,0x5 S11,2 B8,4 B7,4',
      '8/4/2 K1 B3,0 B4,0 B4,1 H5,5 c1,1x2',
      '26/4/2 #0,0x1y1 X15 P3,2x2 P8,4x2 P17,2x4 E23'] },
    { id: 'spielzeug', fluid: 'syrup', mini: 1, boss: 'Boxo', moves: ['roll', 'call', 'jump'], map: [
      '14/4 c6,0x5 B13,4 B12,3 B11,2 B10,3 B9,4',
      '13/4 #3,0x4y1 #5,1x2y1 c2,0 c3,2 c4,2 c5,3 c6,3 c7,0 w10',
      '~4 a0,2',
      '10/5 w7 B5,0 B2,0 B2,1 Q4,4 Q3,4',
      '~9 M0,-1x3r6 c3,2x4',
      '9/6 J2 P4,5x4 G6,7 c4,6x3 h6',
      '12/4 #3,0x1y3 w5 w7 #9,0x1y3 J2 J8 c4,0x4',
      '~4 a0,2',
      '10/6 s6 w8+ H9,2 B6,4 B5,4',
      '8/4 R4',
      '~8 C1,0x2 C4,1x2 c1,1x2 c4,2x2',
      '12/5 K1 t9 G5,4 B7,3 B9,3 B11,3',
      '~5 V1,-1x3r3 c1,4x3',
      '9/8 h3 h6 c2,0x4',
      '~11 P1,0x2 C4,0x2 P7,1x2 C9,0x1 c1,1x2 c4,1x2 c7,2x2',
      '12/4 s6 f8,2 w10+ c5,0x3 B3,3 W4,4 B5,4 B6,3',
      '~4 a0,2 f2,3+',
      '10/6 ^3x4 P3,2x4 c3,3x4 G4,4',
      '~8 M0,-1x2r3 M6,-1x2r-1 c3,1x3',
      '12/4 J3 P5,5x4 c5,6x4 t9 w7+',
      '~4 a0,2',
      '14/5 w6 w8 h11+ c5,0x6 B6,4 S7,4 B8,4 B10,2',
      '8/5 K1 H2,2 B3,2 c1,0x5',
      '26/5 #0,0x1y1 X15 P5,2x2 P9,3x2 P13,4x2 P18,2x2 E23'] },
    { id: 'sturm', fluid: 'sky', mini: 1, boss: 'Tempestor', moves: ['geyser', 'dive'], map: [
      '13/4 c6,0x4 B4,0 B3,0 B2,0 B3,1 B3,5',
      '~4 a0,2',
      '9/6 w5 c2,0x3 f6,3',
      '~8 C1,0x2 C4,1x2 c1,1x2 c4,2x2',
      '9/8 t6 H2,4 B3,3 B4,2 B5,3 Q6,4',
      '~4 a0,2 f2,3+',
      '11/5 ^3x2 ^7x2 c3,3x2 c7,3x2 G5,4 Q6,2 Q9,4 B10,4',
      '~9 M0,-1x3r6 c3,2x4 f5,5*',
      '8/5 R2',
      '~10 C1,0x2 C4,1x2 C7,1x2 c1,1x2 c4,2x2 c7,2x2',
      '12/6 K1 s6 w9 h10+ c4,0x3',
      '~8 V1,-1x2r4 V5,1x2r3 c3,3x2',
      '10/8 f6,3 t7 c4,0x3 B1,0 B2,0 B2,1 W4,4 B5,4',
      '~4 a0,2',
      '12/5 J2 P4,5x3 P8,6x3 c4,6x3 G9,8 w7',
      '~10 M0,-1x3r3 M6,-1x2r2 a0,2 f5,4+',
      '9/7 s4 h6 c2,0x3',
      '~9 C1,0x2 P4,1x2 C7,0x1 c1,1x2 c4,2x2',
      '12/4 #2,0x2y1 #4,0x1y3 #6,0x2y2 c4,4 c5,0 c6,3 c7,3 G4,4 w9 t11+',
      '~4 a0,2',
      '9/6 w5 w7+ f7,3* c2,0x3 B2,2 B4,3 S5,3 B6,4',
      '~7 C1,0x2 C4,0x2 c1,1x2 c4,1x2',
      '14/5 s6 w8 t11 h12+ c5,0x5 B10,3 B9,3 Q8,3 B7,3 B6,3',
      '8/5 K1 B4,3 H5,3 B6,3 c2,0x4',
      '26/5 #0,0x1y1 X15 P4,3x3 P18,2x4 E23'] },
    { id: 'palast', fluid: 'lava', rain: 1, boss: 'Umbra', map: [
      '14/4 c6,0x4',
      '~4 a0,2 L1*',
      '10/6 w5 w7+ B3,0 B6,0 B6,1 H4,4 Q5,4',
      '~8 P1,0x2 C4,1x2 c1,1x2 c4,2x2 L3',
      '12/4 #2,0x1y1 #4,0x2y2 #8,0x1y2 c2,2 c4,3 c5,3 c6,0 G4,3 t11',
      '~9 M0,-1x3r6 L4 c3,2x4',
      '11/5 s5 h8 c2,0x3 Q6,4 B7,3 B8,2 B9,3 Q10,4',
      '8/4 R4',
      '~7 C1,0x2 C4,0x2 L3+ c1,1x2 c4,1x2 f3,4*',
      '12/5 K1 t9 w7+ B7,2 W5,3 B3,4 B2,4',
      '~12 V1,-1x2r3 P5,1x2 V9,-1x2r3 L3 L7+ c5,2x2',
      '10/7 J2 P4,5x4 c4,6x4 G6,8 w6',
      '~4 a0,2 f2,3+',
      '12/4 ^2x3 ^7x3 #5,0x1y2 G5,5 c7,3x3 f9,3',
      '~10 M0,-1x3r3 M6,-1x2r2 L4+ a0,2',
      '11/6 s4 t8 c5,0x2 h6+ S4,2 B7,4 B8,4',
      '~4 a0,2 L1+',
      '9/7 w4 w6 f7,3* c2,0x3',
      '~10 C1,0x2 C4,1x2 C7,0x2 L3 L6* c1,1x2 c4,2x2 c7,1x2',
      '10/5 K1 c4,0x3 B4,2 B3,3 H5,3 H4,4',
      '26/4 #0,0x1y1 X15 P8,2x2 P15,2x2 P11,4x3 E23'] }
  ];
  /* Schatzkammern unter der Erde: Eingang links aus der Decke, Loch zurück ganz rechts */
  const ROOMS = [
    ['2/16', '6/3/3', '22/3/3 D0,0x8y3 P9,2x4 D9,3x4y3 D9,0x4y2 D14,0x8y3', '8/3/3 R4', '2/16'],
    ['2/16', '6/3/3', '5/4/3 D0,0x5y3', '5/6/3 D0,0x5y3', '4/7/3 D0,0x4y2', '5/6/3 D0,0x5y3', '5/4/3 D0,0x5y3', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '24/3/3 J1 P3,5x6 D3,6x6y3 D3,0x6y3 P11,2x3 D11,3x3y2 J16 P18,5x5 D18,6x5y3 D18,0x5y3', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '23/3/3 #1,0x3y1 #4,0x3y2 #7,0x3y3 D1,1x3y2 D4,2x3y2 D7,3x3y3 D11,0x5y4 #17,0x3y3 #20,0x3y1 D17,3x3y3 D20,1x3y3', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '24/3/3 D0,0x4y4 P5,2x3 D5,3x3y2 P9,4x5 D9,5x5y3 D9,0x5y2 P15,2x3 D15,3x3y2 D19,0x5y4', '6/3/3 R2', '2/16'],
    ['2/16', '6/3/3', '24/3/3 P2,2x4 D2,3x4y3 D2,0x4y2 P8,2x4 D8,3x4y3 D8,0x4y2 P14,2x4 D14,3x4y3 D14,0x4y2 D20,0x3y3', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '4/4/3 D0,0x4y3', '4/5/3 D0,0x4y3', '4/6/3 D0,0x4y3', '4/7/3 D0,0x4y3', '5/3/3 D0,0x5y4', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '24/3/3 #5,0x13y1 #7,1x9y1 #9,2x5y1 D0,0x5y3 D5,1x2y2 D7,2x2y2 D9,3x5y4 D14,2x2y2 D16,1x2y2 D18,0x5y3', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '24/3/3 P1,2x4 D1,3x4y2 P6,4x4 D6,5x4y3 P12,2x4 D12,3x4y2 P17,4x4 D17,5x4y3 D4,0x14y2', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '24/3/3 J2 P5,5x3 D5,6x3y3 D4,0x4y3 J9 P12,5x3 D12,6x3y3 D11,0x4y3 J16 P19,5x3 D19,6x3y3 D18,0x4y3', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '24/3/3 P5,2x13 D5,3x13y2 D5,0x13y2 D1,0x3y3 D19,0x4y3', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '6/6/3 D0,0x6y3', '11/3/3 D1,0x9y4', '6/6/3 D0,0x6y3', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '25/3/3 P2,2x3 D2,3x3y2 P7,4x5 D7,5x5y3 D7,1x5y2 P14,2x3 D14,3x3y2 P19,5x4 D19,6x4y2 D1,0x23y1', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '23/3/3 #2,0x2y1 #6,0x2y2 #10,0x2y3 #14,0x2y2 #18,0x2y1 D2,1x2y3 D6,2x2y3 D10,3x2y4 D14,2x2y3 D18,1x2y3 D4,0x2y4 D8,0x2y4 D12,0x2y4 D16,0x2y4', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '25/3/3 P3,2x6 D3,3x6y3 D3,0x6y2 P12,2x3 P16,5x5 D16,6x5y3 D12,0x8y2 D22,0x2y4', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '5/5/3 D0,0x5y3', '4/3/3 D0,0x4y3', '5/6/3 D0,0x5y3', '4/3/3 D0,0x4y3', '5/5/3 D0,0x5y3', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '24/3/3 P1,2x10 D1,3x10y2 P3,5x8 D3,6x8y3 D1,0x10y1 P14,2x9 D14,3x9y2', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '25/3/3 #1,0x3y1 #4,0x3y2 #7,0x3y3 P12,5x4 #18,0x3y2 D1,1x3y2 D4,2x3y2 D7,3x3y3 D12,6x4y3 D11,0x6y3 D18,2x3y3 D21,0x3y3', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '4/5/3 D0,0x4y3', '4/7/3 D0,0x4y3', '8/4/3 D0,0x8y4', '4/7/3 D0,0x4y3', '4/5/3 D0,0x4y2', '7/3/3 R3', '2/16'],
    ['2/16', '6/3/3', '24/3/3 P2,2x4 D2,3x4y2 P7,5x10 D7,6x10y2 D11,8x2y1 D7,0x10y3 P18,2x4 D18,3x4y2', '7/3/3 R3', '2/16']
  ];
  const RX = /^(.)(-?\d+)(?:,(-?\d+))?(?:x(\d+))?(?:y(\d+))?(?:r(-?\d+))?([+*])?$/;
  const SIZE = { w: [38, 32], h: [36, 32], f: [38, 28], s: [42, 32], t: [40, 44] };

  function make(li, diff) {
    const L = LEVELS[li], D = DIFF[diff], segs = L.map.map(s => s.split(' '));
    const wide = q => q.reduce((n, s) => n + parseInt(s[0].replace('~', '')), 0);
    const main = wide(segs), room = ROOMS[li % ROOMS.length].map(s => s.split(' ')), rx = Math.ceil(main / 12) * 12 + 24, rw = wide(room), w = rx + rw + 12;
    const W = { li, diff, w, main, rx, rw, room: false, dens: [], dia: 0, g: new Uint8Array(w * H), q: {}, es: [], ps: [], cs: [], gems: [], cps: [], js: [], ex: null, shots: [], fires: [], items: [], bumps: [],
      t: 0, time: 0, coins: 0, lives: D.lives, score: 0, win: 0, over: 0, bossDead: false, hasBoss: false, ev: [], p: null, cp: null, ice: !!L.ice, combo: 0 };
    const set = (x, y, v) => { if (x >= 0 && x < w && y >= 0 && y < H) W.g[y * w + x] = v; };
    for (let x = main; x < w; x++) for (let y = 0; y < H; y++) set(x, y, 1);
    let sx = 0, h = 4, id = 1;
    for (const s of [...segs, null, ...room]) {
      if (!s) { sx = rx; for (let x = rx; x < rx + rw; x++) for (let y = 0; y < H; y++) set(x, y, 0); continue; }
      const gap = s[0][0] === '~', n = s[0].replace('~', '').split('/').map(Number), len = n[0], ceil = gap ? n[1] || 0 : n[2] || 0;
      if (!gap) h = n[1];
      for (let x = sx; x < sx + len; x++) {
        for (let k = 0; k < (gap ? 2 : h); k++) set(x, H - 1 - k, gap ? 7 : 1);
        for (let k = 0; k < ceil; k++) set(x, k, 1);
      }
      for (const op of s.slice(1)) {
        const m = RX.exec(op); if (!m) throw Error('Levelfehler: ' + op);
        if (m[7] === '+' && D.tier < 1 || m[7] === '*' && D.tier < 2) continue;
        const c = m[1], x = sx + +m[2], y = H - h - 1 - (+m[3] || 0), nx = +m[4] || 1, ny = +m[5] || 1, r = +m[6] || 0, X = x * T, Y = y * T;
        if (c === 'c') for (let i = 0; i < nx; i++) W.cs.push({ x: X + i * T + 24, y: Y + 24, g: 0 });
        else if (c === 'a') for (let i = 0; i < len + 1; i++) { const u = i / len * 2 - 1; W.cs.push({ x: X + i * T, y: Y + 24 + 40 * u * u, g: 0 }); }
        else if (c === 'D') { for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) W.cs.push({ x: X + i * T + 24, y: Y - k * T + 24, g: 0, b: 1 + (i + k * 2) % 4 }); }
        else if (c === 'R') { for (let i = 0; i < 2; i++) set(x + i, y, 10); /* 10: begehbar, hält nur Pflanzen fern */ W.dens.push({ x: X, y: Y + T, used: 0, back: sx >= rx }); }
        else if (c === 'G') W.gems.push({ x: X + 24, y: Y + 24, g: 0 });
        else if (c === 'B') for (let i = 0; i < nx; i++) set(x + i, y, 2);
        else if ('QHWS'.includes(c)) { set(x, y, 3); W.q[y * w + x] = c; }
        else if (c === '#') for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) set(x + i, y - k, 9);
        else if (c === 'P') for (let i = 0; i < nx; i++) set(x + i, y, 5);
        else if (c === '^') for (let i = 0; i < nx; i++) set(x + i, y, 6);
        else if ('CMV'.includes(c)) W.ps.push({ id: id++, k: c, x: X, y: Y, bx: X, by: Y, w: nx * T, r: r * T, ph: 0, st: 0, dx: 0, dy: 0 });
        else if (c === 'J') W.js.push({ x: X, y: Y, a: 0 });
        else if (c === 'K') { if (diff !== 'schwer' || !W.cps.length) W.cps.push({ x: X, y: Y, on: 0 }); }
        else if (c === 'E') W.ex = { x: X, y: Y };
        else if (c === 'I') W.es.push({ id: id++, t: 'I', x: X + 14, y: Y, w: 20, h: 44, vx: 0, vy: 0, st: 0, c: 0 });
        else if (c === 'L') W.es.push({ id: id++, t: 'L', x: X + 8, y: H * T, w: 32, h: 32, vx: 0, vy: 0, c: (x * 37) % 100 });
        else if (c === 'X') { W.hasBoss = true; W.es.push({ id: id++, t: 'X', x: X, y: (H - h) * T - 104, w: 108, h: 104, vx: 0, vy: 0, dir: -1, hp: D.boss + (L.rain || 0) - (L.mini || 0), max: D.boss + (L.rain || 0) - (L.mini || 0), nox: !!L.rain, moves: L.moves || ['jump', L.rain ? 'rain' : 'throw'], gy: (H - h) * T - 104, look: L.id, st: 'wait', c: 0, inv: 0, lo: (sx + 3) * T, hi: (sx + 22) * T, n: 0 }); }
        else if (SIZE[c]) { const [ew, eh] = SIZE[c]; W.es.push({ id: id++, t: c, x: X + 24 - ew / 2, y: Y + T - eh, w: ew, h: eh, vx: 0, vy: 0, dir: -1, c: (x * 13) % 60, by: Y, on: false }); }
        else throw Error('Unbekannt: ' + op);
      }
      sx += len;
    }
    W.cp = { x: 3 * T, y: (H - 4) * T - 42 };
    W.p = hero(W);
    return W;
  }
  const hero = W => ({ x: W.cp.x, y: W.cp.y, w: 28, h: 42, vx: 0, vy: 0, on: true, coy: 0, buf: 0, face: 1, inv: 0, star: 0, wing: 0, fcd: 0, cast: 0, dj: 0, hp: DIFF[W.diff].hp, dead: 0, ride: 0, sx: W.cp.x, sy: W.cp.y, run: 0, jumpT: 0 });

  function respawn(W) {
    const N = make(W.li, W.diff);
    for (const k of ['g', 'q', 'cs', 'gems', 'cps', 'coins', 'lives', 'score', 'time', 'cp', 'dia', 'dens']) N[k] = W[k];
    N.p = hero(N); return N;
  }
  const at = (W, x, y) => x < 0 || x >= W.w ? 1 : y < 0 ? (x >= W.main ? 1 : 0) : y >= H ? 0 : W.g[y * W.w + x];
  const solid = v => v === 1 || v === 2 || v === 3 || v === 4 || v === 9;
  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function moveX(W, e) {
    e.x += e.vx; let wall = 0;
    const y0 = Math.floor(e.y / T), y1 = Math.floor((e.y + e.h - 1) / T);
    if (e.vx > 0) { const tx = Math.floor((e.x + e.w - .01) / T); for (let y = y0; y <= y1; y++) if (solid(at(W, tx, y))) { e.x = tx * T - e.w; wall = 1; } }
    else if (e.vx < 0) { const tx = Math.floor(e.x / T); for (let y = y0; y <= y1; y++) if (solid(at(W, tx, y))) { e.x = (tx + 1) * T; wall = -1; } }
    return wall;
  }
  function moveY(W, e, drop) {
    const ob = e.y + e.h; e.y += e.vy; e.on = false; let head = null;
    const x0 = Math.floor((e.x + 1) / T), x1 = Math.floor((e.x + e.w - 1.01) / T);
    if (e.vy >= 0) {
      const ty = Math.floor((e.y + e.h) / T);
      for (let x = x0; x <= x1; x++) { const v = at(W, x, ty); if (solid(v) || v === 5 && !drop && ob <= ty * T + .5) { e.y = ty * T - e.h; e.vy = 0; e.on = true; } }
    } else {
      const ty = Math.floor(e.y / T); let best = 1e9;
      for (let x = x0; x <= x1; x++) if (solid(at(W, x, ty))) { const d = Math.abs(x * T + 24 - e.x - e.w / 2); if (d < best) { best = d; head = [x, ty]; } }
      if (head) { e.y = (ty + 1) * T; e.vy = 0; }
    }
    return head;
  }
  const ev = (W, k, x, y, v) => W.ev.push({ k, x, y, v });
  function coin(W, x, y) { W.coins++; W.score += 50; ev(W, 'coin', x, y); if (W.coins % 100 === 0) { W.lives++; ev(W, 'life', x, y); } }
  function hurt(W, n, fromX) {
    const p = W.p; if (p.inv || p.star || p.dead || W.win) return;
    if (p.wing) { p.wing = 0; p.inv = 100; ev(W, 'hurt', p.x, p.y); }
    else { p.hp -= n; p.inv = 100; ev(W, 'hurt', p.x + 14, p.y + 20); if (p.hp <= 0) return die(W); }
    p.vy = -7; p.vx = fromX > p.x + 14 ? -5 : 5;
  }
  function die(W) { const p = W.p; if (p.dead) return; p.hp = 0; p.dead = 1; p.vy = -12; p.vx = 0; W.lives--; ev(W, 'die', p.x, p.y); }
  function kill(W, e, how) { e.dead = 1; e.how = how; W.combo++; const s = 100 * Math.min(8, W.combo); W.score += s; ev(W, 'kill', e.x + e.w / 2, e.y + e.h / 2, s); }

  /* Durch den Fuchsbau: hinein, aus der Decke der Kammer fallen, wieder heraus */
  function crawl(W) {
    const p = W.p, q = p.den, go = k => { p.den = { k, c: 0 }; p.vx = p.vy = 0; }; q.c++;
    if (q.k === 'in') {
      p.x += (q.x - p.x) * .25; p.y += 1.6; if (q.c < 42) return;
      if (q.back) { const P = W.dens[0]; W.room = false; p.x = P.x + 34; p.y = P.y + 24; go('out'); }
      else { W.dens[0].used = 1; W.room = true; p.x = (W.rx + 4) * T + 34; p.y = 3 * T - 44; p.face = 1; go('drop'); }
      ev(W, 'room', p.x, p.y, W.room);
    } else if (q.k === 'drop') { p.y += 2; if (q.c >= 38) { p.den = null; p.on = false; } }
    else { p.y -= 66 / 36; if (q.c >= 36) { p.den = null; p.vy = -6; p.vx = 4; p.face = 1; p.inv = 70; p.on = false; p.jumpT = 0; } }
  }

  function step(W, I) {
    const D = DIFF[W.diff], p = W.p; W.t++;
    if (p.dead) { p.dead++; p.vy += .5; p.y += p.vy; if (p.dead > 85) W.over = 1; return; }
    if (W.win) { W.win++; p.vx *= .85; p.vy = 0; return; }
    if (p.den) return crawl(W);
    if (!W.room) W.time++;
    if (D.time && W.time >= D.time * 60) return die(W);

    /* Plattformen */
    for (const f of W.ps) {
      const ox = f.x, oy = f.y;
      if (f.k === 'C') {
        if (f.st === 1) { if (++f.ph > D.crumble) { f.st = 2; f.ph = 0; ev(W, 'crumble', f.x + f.w / 2, f.y); } }
        else if (f.st === 2) { f.ph++; f.y += Math.min(12, f.ph * .5); if (f.ph > 170) { f.st = 0; f.ph = 0; f.y = f.by; } }
      } else {
        const per = Math.max(100, Math.abs(f.r) / 2.3) * 2 / (W.diff === 'schwer' ? 1.2 : 1), u = .5 - .5 * Math.cos(W.t / per * 2 * Math.PI);
        if (f.k === 'M') f.x = f.bx + f.r * u; else f.y = f.by - f.r * u;
      }
      f.dx = f.x - ox; f.dy = f.y - oy;
    }
    if (p.ride) {
      const f = W.ps.find(f => f.id === p.ride);
      if (f && f.st !== 2) { const v = p.vx; p.vx = f.dx; moveX(W, p); p.vx = v; p.y = f.y - p.h; }
    }

    /* Bewegung */
    const dir = (I.r ? 1 : 0) - (I.l ? 1 : 0), L = LEVELS[W.li], swim = L.swim && !W.room, low = L.low && !W.room, slip = W.ice && p.on && !W.room, MAX = swim ? 4.2 : 5;
    if (dir) { p.face = dir; const a = slip ? .2 : p.on ? .5 : .4; const v0 = Math.abs(p.vx); p.vx += dir * a; if (Math.abs(p.vx) > MAX) p.vx = Math.sign(p.vx) * Math.max(MAX, v0 - .3); }
    else p.vx *= slip ? .965 : p.on ? .78 : .92;
    if (Math.abs(p.vx) < .05) p.vx = 0;
    p.buf = I.jp ? 8 : Math.max(0, p.buf - 1);
    p.coy = p.on ? D.coyote : Math.max(0, p.coy - 1);
    if (p.on) p.dj = p.wing;
    if (swim) { if (I.jp) { p.vy = p.on ? -6.4 : -5.2; p.on = false; p.ride = 0; ev(W, 'swim', p.x + 14, p.y + 10); } p.buf = 0; }
    else if (p.buf && p.coy) { p.vy = low ? -11.6 : -13.2; p.buf = p.coy = 0; p.on = false; p.ride = 0; p.jumpT = 1; ev(W, 'jump', p.x + 14, p.y + p.h); }
    else if (I.jp && !p.on && p.dj) { p.vy = -11.5; p.dj = 0; p.buf = 0; p.jumpT = 1; ev(W, 'flap', p.x + 14, p.y + p.h); }
    if (p.vy >= 0) p.jumpT = 0;
    p.vy = swim ? Math.min(3.8, p.vy + .2) : Math.min(low ? 10 : 13, p.vy + (p.vy < 0 && !I.j && p.jumpT ? (low ? .85 : 1.15) : low ? .36 : .5));
    p.run += Math.abs(p.vx);
    moveX(W, p);
    const was = p.on, ob = p.y + p.h, fall = p.vy, head = moveY(W, p, I.d);
    if (head) bump(W, head[0], head[1]);
    if (swim && p.y < 6) { p.y = 6; p.vy = Math.max(0, p.vy); }
    p.ride = 0;
    if (p.vy >= 0 && !p.on || p.on) for (const f of W.ps) {
      if (f.st === 2 || p.vy < 0) continue;
      if (p.x + p.w > f.x + 2 && p.x < f.x + f.w - 2 && ob <= f.y - f.dy + 6 && p.y + p.h >= f.y - 1) {
        p.y = f.y - p.h; p.vy = 0; p.on = true; p.ride = f.id;
        if (f.k === 'C' && f.st === 0) { f.st = 1; f.ph = 0; ev(W, 'crack', f.x + f.w / 2, f.y); }
      }
    }
    if (p.on && !p.ride) for (const P of W.dens) if (!P.used && Math.abs(p.x + 14 - P.x - 48) < 27 && Math.abs(p.y + p.h - P.y) < 2) { p.den = { k: 'in', c: 0, x: P.x + 34, back: P.back }; p.vx = p.vy = 0; ev(W, 'den', P.x + 48, P.y); return; }
    if (p.on && !was && fall > 6) ev(W, 'land', p.x + 14, p.y + p.h);
    if (p.on && !p.star) W.combo = 0;
    if (p.inv) p.inv--; if (p.star) p.star--;
    /* Feuerball: höchstens zwei gleichzeitig */
    if (p.fcd) p.fcd--; if (p.cast) p.cast--;
    if (I.f && !p.fcd && W.fires.length < 2) { p.fcd = 16; p.cast = 12; W.fires.push({ x: p.x + 14 + p.face * 16 - 9, y: p.y + 10, w: 18, h: 18, vx: p.face * 8.2, vy: swim ? 0 : 1, c: 0 }); ev(W, 'fire', p.x + 14 + p.face * 20, p.y + 18); }

    /* Gefahren in den Kacheln */
    const cx = Math.floor((p.x + 14) / T), fy = Math.floor((p.y + p.h + 1) / T);
    if (p.on && !p.ride && at(W, cx, fy) === 1 && W.t % 6 === 0 && at(W, cx - 1, fy) === 1 && at(W, cx + 1, fy) === 1 && at(W, cx, fy - 1) === 0) { p.sx = p.x; p.sy = p.y; }
    const x0 = Math.floor((p.x + 6) / T), x1 = Math.floor((p.x + p.w - 6) / T), yb = Math.floor((p.y + p.h - 2) / T);
    let wet = p.y > H * T + 20;
    for (let x = x0; x <= x1; x++) {
      const v = at(W, x, yb);
      if (v === 6 && p.y + p.h > yb * T + 22) hurt(W, 1, p.x + 14 + p.vx);
      if (v === 7 && p.y + p.h > yb * T + 20) wet = true;
    }
    if (wet) {
      ev(W, 'splash', p.x + 14, (H - 2) * T);
      if (D.safe && p.hp > 1) { p.hp--; p.x = p.sx; p.y = p.sy; p.vx = p.vy = 0; p.inv = 120; p.ride = 0; ev(W, 'back', p.x, p.y); }
      else return die(W);
    }

    /* Sammeln */
    for (const c of W.cs) if (!c.g && Math.abs(c.x - p.x - 14) < 30 && Math.abs(c.y - p.y - 21) < 36) { c.g = 1; if (c.b) W.dia++; coin(W, c.x, c.y); if (c.b) W.ev[W.ev.length - 1].v = c.b; }
    W.gems.forEach((c, i) => { if (!c.g && Math.abs(c.x - p.x - 14) < 34 && Math.abs(c.y - p.y - 21) < 40) { c.g = 1; W.score += 1000; ev(W, 'gem', c.x, c.y, i); } });
    for (const c of W.cps) if (!c.on && Math.abs(c.x + 24 - p.x - 14) < 34 && Math.abs(c.y - p.y) < 100) { c.on = 1; W.cp = { x: c.x + 10, y: c.y + 6 }; ev(W, 'check', c.x + 24, c.y); }
    for (const j of W.js) { if (j.a) j.a--; if (p.vy > 0 && Math.abs(j.x + 24 - p.x - 14) < 34 && p.y + p.h > j.y + 20 && p.y + p.h < j.y + 52 || p.on && Math.abs(j.x + 24 - p.x - 14) < 22 && Math.abs(p.y + p.h - j.y - 48) < 4) { p.vy = -18.6; p.on = false; p.jumpT = 0; p.dj = p.wing; j.a = 20; ev(W, 'spring', j.x + 24, j.y + 24); } }
    if (W.ex && (!W.hasBoss || W.bossDead) && Math.abs(W.ex.x + 24 - p.x - 14) < 26 && Math.abs(W.ex.y - p.y) < 70) { W.win = 1; W.score += p.hp * 500; ev(W, 'win', W.ex.x + 24, W.ex.y); return; }

    for (const i of W.items) {
      if (i.rise > 0) { i.rise--; i.y -= 1.4; continue; }
      i.vy = Math.min(9, i.vy + .4); if (moveX(W, i)) i.vx *= -1; moveY(W, i);
      if (i.k === 'S' && i.on) i.vy = -7;
      if (i.k !== 'S' && i.on && i.y > i.y0 + T) i.vx = 0; /* unten angekommen: liegen bleiben */
      if (i.y > H * T) i.dead = 1;
      if (hit(i, p)) { i.dead = 1; W.score += 200; if (i.k === 'H') p.hp = Math.min(p.hp + 1, D.hp + 1); if (i.k === 'W') p.wing = p.dj = 1; if (i.k === 'S') p.star = 540; ev(W, 'power', i.x + 15, i.y, i.k); }
    }
    for (const b of W.bumps) b.t--;

    for (const e of W.es) if (!e.dead && Math.abs(e.x - p.x) < 950) foe(W, e, D);
    for (const s of W.shots) {
      if (s.wait) { s.wait--; continue; }
      s.vy += s.gr || 0; s.x += s.vx; s.y += s.vy; if (++s.c > 260) s.dead = 1;
      if (s.bo && s.vy > 0) { const r = Math.floor((s.y + s.h) / T); if (solid(at(W, Math.floor((s.x + s.w / 2) / T), r))) { s.y = r * T - s.h; s.vy = -s.bo; } }
      if (solid(at(W, Math.floor((s.x + s.w / 2) / T), Math.floor((s.y + s.h / 2) / T)))) { s.dead = 1; ev(W, 'puff', s.x + s.w / 2, s.y + s.h / 2); }
      if (!s.dead && hit(s, p)) { hurt(W, 1, s.x); if (p.star) s.dead = 1; }
    }
    for (const f of W.fires) flame(W, f, swim, low);
    W.fires = W.fires.filter(f => !f.dead);
    W.es = W.es.filter(e => !e.dead); W.shots = W.shots.filter(e => !e.dead); W.items = W.items.filter(e => !e.dead); W.bumps = W.bumps.filter(b => b.t > 0);
  }

  /* Seite, auf der ein Gegenstand vom Würfel auf festen Boden fällt; bevorzugt zu Fips hin */
  function offDir(W, x, y) {
    const near = W.p.x + 14 < x * T + 24 ? -1 : 1;
    const safe = d => { let c = x; while (solid(at(W, c, y)) && Math.abs(c - x) < 9) c += d; for (const k of [c, c + d]) { let ok = false; for (let r = y + 1; r < H; r++) { const v = at(W, k, r); if (v === 6 || v === 7) break; if (solid(v)) { ok = true; break; } } if (!ok) return false; } return true; };
    return safe(near) ? near : safe(-near) ? -near : near;
  }
  function bump(W, x, y) {
    const i = y * W.w + x, v = at(W, x, y), X = x * T, Y = y * T;
    if (v === 2) { W.g[i] = 0; W.score += 20; ev(W, 'break', X + 24, Y + 24); }
    else if (v === 3) {
      W.g[i] = 4; W.bumps.push({ x, y, t: 12 }); const q = W.q[i];
      if (q === 'Q') { coin(W, X + 24, Y - 20); ev(W, 'pop', X + 24, Y - 10); }
      else { W.items.push({ k: q, x: X + 9, y: Y + 8, w: 30, h: 30, y0: Y, vx: offDir(W, x, y) * (q === 'S' ? 1.8 : 1.4), vy: 0, rise: 28 }); ev(W, 'item', X + 24, Y); }
    } else { if (x >= 0 && x < W.w) ev(W, 'bonk', X + 24, Y + 48); return; }
    for (const e of W.es) if ('whs'.includes(e.t) && Math.abs(e.x + e.w / 2 - X - 24) < 40 && Math.abs(e.y + e.h - Y) < 6) kill(W, e, 'flip');
  }

  function foe(W, e, D) {
    const p = W.p; e.c++;
    if (e.t === 'w' || e.t === 's') {
      e.vx = e.dir * (e.t === 'w' ? 1.5 : 1) * D.spd; e.vy = Math.min(10, e.vy + .5);
      if (moveX(W, e)) e.dir *= -1; moveY(W, e);
      const fx = Math.floor((e.dir > 0 ? e.x + e.w : e.x) / T), fy = Math.floor((e.y + e.h + 4) / T), below = at(W, fx, fy);
      if (e.on && (!solid(below) && below !== 5 || at(W, fx, fy - 1) === 6)) e.dir *= -1;
    } else if (e.t === 'h') {
      e.vy = Math.min(10, e.vy + .42);
      if (e.on) { e.vx = 0; if (e.c > 60 / D.spd) { e.dir = p.x > e.x ? 1 : -1; const nx = Math.floor((e.x + e.w / 2 + e.dir * 90) / T), ny = Math.floor((e.y + e.h + 4) / T); let ok = false; for (let k = 0; k < 4; k++) if (solid(at(W, nx, ny + k))) ok = true; e.vx = ok ? e.dir * 2 * D.spd : 0; e.vy = -8.5; e.c = 0; } }
      if (moveX(W, e)) e.vx = 0; moveY(W, e);
    } else if (e.t === 'f') { e.dir = p.x > e.x ? 1 : -1; e.bx ??= e.x; e.x = e.bx + Math.sin(e.c * .02 * D.spd) * 80; e.y = e.by + Math.sin(e.c * .05) * 34; }
    else if (e.t === 't') {
      e.dir = p.x > e.x ? 1 : -1; const per = Math.round(130 / D.spd);
      if (e.c >= per) e.c = 0;
      if (e.c === per - 1 && Math.abs(p.x - e.x) < 560) { W.shots.push({ x: e.x + (e.dir > 0 ? e.w : -18), y: e.y + 6, w: 18, h: 18, vx: e.dir * 3.4 * D.spd, vy: 0, c: 0 }); ev(W, 'shot', e.x + 20, e.y + 14); }
      e.ch = Math.max(0, (e.c - per + 36) / 36);
    } else if (e.t === 'I') {
      if (e.st === 0 && Math.abs(p.x + 14 - e.x - 10) < 60 && p.y > e.y) { e.st = 1; e.c = 0; ev(W, 'crack', e.x + 10, e.y); }
      if (e.st === 1 && e.c > 26 / D.spd) e.st = 2;
      if (e.st === 2) { e.vy = Math.min(12, e.vy + .5); e.y += e.vy; if (solid(at(W, Math.floor((e.x + 10) / T), Math.floor((e.y + e.h) / T))) || e.y > H * T) { e.dead = 1; ev(W, 'shatter', e.x + 10, e.y + e.h); } }
      if (e.st === 2 && !e.dead && hit(e, p)) { e.dead = 1; ev(W, 'shatter', e.x + 10, e.y + e.h); hurt(W, 1, e.x); }
      return;
    } else if (e.t === 'L') {
      if (e.vy === 0 && e.c > 120 / D.spd) { e.vy = -15.5; e.c = 0; ev(W, 'geyser', e.x + 16, (H - 2) * T); }
      if (e.vy !== 0) { e.vy += .36; e.y += e.vy; if (e.y > H * T) { e.y = H * T; e.vy = 0; e.c = 0; } }
      if (hit({ x: e.x + 5, y: e.y + 5, w: 22, h: 22 }, p)) hurt(W, 1, e.x);
      return;
    } else if (e.t === 'X') return boss(W, e, D);
    if (e.y > H * T) { e.dead = 1; return; }
    if (hit(e, p) && !p.dead) {
      if (p.star) kill(W, e, 'star');
      else if (e.t !== 's' && p.vy > 0 && p.y + p.h - p.vy <= e.y + e.h * .55) { kill(W, e, 'stomp'); p.vy = -9.5; p.y = e.y - p.h; p.dj = p.wing; }
      else hurt(W, 1, e.x + e.w / 2);
    }
  }

  /* Fünf Feuertreffer schaden einem Endgegner so viel wie ein Sprung auf den Kopf */
  const FIRE = 5;
  function flame(W, f, swim, low) {
    const out = () => { f.dead = 1; ev(W, 'fizz', f.x + 9, f.y + 9); };
    if (++f.c > 75) return out();
    if (!swim) f.vy = Math.min(9, f.vy + (low ? .3 : .5));
    const wall = moveX(W, f); moveY(W, f);
    if (f.on) f.vy = low ? -4.5 : -5.5;
    if (wall || f.y > (H - 2) * T + 8) return out();
    for (const e of W.es) {
      if (e.dead || e.t === 'I' || e.t === 'L' || !hit(f, e)) continue;
      if (e.t === 'X') {
        if (e.st === 'wait' || e.inv) return out();
        e.fire = (e.fire || 0) + 1; e.sting = 8; ev(W, 'singe', f.x + 9, f.y + 9);
        if (e.fire >= FIRE) { e.fire = 0; e.hp--; e.inv = 40; wound(W, e); }
      } else kill(W, e, 'fire');
      return out();
    }
  }
  function wound(W, e) {
    const mid = e.x + e.w / 2; W.score += 500; ev(W, 'bosshit', mid, e.y);
    if (e.hp <= 0) { e.dead = 1; W.bossDead = true; W.score += 5000; W.shots = []; ev(W, 'bossdie', mid, e.y + 50); }
  }

  /* Angriffe im Stehen, k zählt die Schüsse ab 1 */
  const CAST = {
    roll: (W, e, D, k) => W.shots.push({ x: e.x + 41, y: e.y + 60, w: 26, h: 26, vx: e.dir * (2 + k * .9) * D.spd, vy: 0, gr: .3, bo: 6.5, c: 0, big: 1 }),
    fan: (W, e, D, k) => { if (k % 2) for (const a of [-.62, -.3, .03]) W.shots.push({ x: e.x + 45, y: e.y + 44, w: 18, h: 18, vx: e.dir * Math.cos(a) * 3.6 * D.spd, vy: Math.sin(a) * 3.6 * D.spd, c: 0 }); },
    geyser: (W, e, D) => { const x = Math.max(e.lo - 90, Math.min(e.hi, W.p.x + 1)); W.shots.push({ x, y: e.gy + 78, w: 26, h: 26, vx: 0, vy: -10, gr: .3, wait: Math.round(46 / D.spd), c: 0, big: 1 }); },
    call: (W, e, D, k) => { if (k > 1 && k !== 3 || W.es.filter(o => o.boss && !o.dead).length > 1) return; const [w, h] = SIZE.w; W.es.push({ id: 9000 + W.t, t: 'w', boss: 1, x: e.x + 54 - w / 2, y: e.y + e.h - h, w, h, vx: 0, vy: -6, dir: e.dir, c: 0, by: e.y, on: false }); }
  };
  const skyY = (W, e) => { let r = Math.max(0, Math.floor((e.gy - 330) / T)); while (solid(at(W, Math.floor(e.x / T), r))) r++; return Math.max(e.gy - 330, r * T); };
  function boss(W, e, D) {
    const p = W.p, go = (s) => { e.st = s; e.c = 0; }, mid = e.x + e.w / 2;
    if (e.inv) e.inv--; if (e.sting) e.sting--;
    if (e.st === 'wait') { if (p.x > e.lo + 60) { go('walk'); ev(W, 'roar', mid, e.y); } return; }
    if (e.st !== 'jump' && e.st !== 'charge') e.dir = p.x + 14 > mid ? 1 : -1;
    e.vy = Math.min(14, e.vy + .5);
    if (e.st === 'walk') { e.vx = e.dir * 1.3 * D.spd; if (e.c > 90) { const m = e.m = e.moves[e.n++ % e.moves.length]; go(m === 'jump' || m === 'dive' ? m : m === 'charge' ? 'aim' : 'throw'); if (m === 'jump') { e.vy = -14; e.vx = Math.max(-6, Math.min(6, (p.x - mid) / 56)); } } }
    else if (e.st === 'throw') { e.vx = 0; const gap = Math.round(26 / D.spd), k = e.c / gap; if (Number.isInteger(k) && k <= 2 + D.tier) { if (CAST[e.m]) CAST[e.m](W, e, D, k); else if (e.m === 'rain' && k > 1) W.shots.push({ x: p.x + (k - 2) * 110 - 10, y: skyY(W, e), w: 26, h: 26, vx: 0, vy: 3.2 * D.spd, c: 0, big: 1 }); else W.shots.push({ x: mid - 13, y: e.y + 10, w: 26, h: 26, vx: e.dir * (2 + k * 1.5), vy: -9, gr: .28, c: 0, big: 1 }); ev(W, 'shot', mid, e.y); } if (e.c > gap * (3 + D.tier)) go('tired'); }
    else if (e.st === 'tired') { e.vx = 0; if (e.c > 150 / D.spd) go('walk'); }
    else if (e.st === 'aim') { e.vx = 0; if (e.c > 40 / D.spd) go('charge'); }
    else if (e.st === 'charge') { e.vx = e.dir * 6.5 * D.spd; if (e.dir < 0 ? e.x <= e.lo : e.x >= e.hi - e.w) { e.vx = 0; go('tired'); ev(W, 'slam', mid, e.y + e.h); } }
    else if (e.st === 'dive') { /* aufsteigen, Fips folgen, kurz stehen, fallen */
      if (e.c < 80) { e.vy = e.y > e.gy - 240 ? -5 : 0; e.vx = Math.max(-4, Math.min(4, (p.x + 14 - mid) / 14)) * D.spd; } else { e.vx = 0; e.vy = e.c < 96 ? 0 : 14; if (e.on && e.c > 98) { go('tired'); ev(W, 'slam', mid, e.y + e.h); } }
    }
    moveX(W, e); e.x = Math.max(e.lo, Math.min(e.hi - e.w, e.x)); moveY(W, e, true);
    if (e.st === 'jump' && e.on && e.c > 5) { e.vx = 0; go('tired'); for (const s of [-1, 1]) W.shots.push({ x: mid + s * 50 - 14, y: e.y + e.h - 30, w: 28, h: 28, vx: s * 4 * D.spd, vy: 0, c: 0, wave: 1 }); ev(W, 'slam', mid, e.y + e.h); }
    if (hit({ x: e.x + 10, y: e.y + 6, w: e.w - 20, h: e.h - 6 }, p) && !p.dead) {
      const top = p.vy > 0 && p.y + p.h - p.vy < e.y + 46;
      if (top && e.st === 'tired' && !e.inv) { e.hp--; e.inv = 60; p.vy = -12; p.vx = p.x + 14 > mid ? 6 : -6; e.fire = 0; wound(W, e); if (!e.dead) go('walk'); }
      else if (top && e.inv) { p.vy = -10; }
      else if (!e.inv) { hurt(W, 1, mid); }
    }
  }
  return { T, H, DIFF, LEVELS, ROOMS, make, respawn, step, at, solid };
})();
