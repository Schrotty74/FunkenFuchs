/* ===== Texte in allen Sprachen =====
   Neue Sprache: einen Block (z. B. "en") kopieren, übersetzen, fertig. Der Umschalter im Menü zeigt sie von selbst an.
   New language: copy a block such as "en" and translate it. The switch in the menu picks it up automatically.
   {n} und andere Namen in geschweiften Klammern werden im Spiel ersetzt / are filled in by the game. */
const Lang = {
  en: {
    language: 'English', languageLabel: 'Language',
    dschungel: 'Emerald Jungle', hoehle: 'Crystal Cave', wueste: 'Sun Ruins', eis: 'Aurora Peaks', vulkan: 'Ember Crater',
    riff: 'Coral Reef', wolken: 'Cloud Castle', zucker: 'Candy Valley', spuk: 'Haunted Woods', stern: 'Star Station', schatz: 'Treasure Chamber',
    leicht: 'Easy', mittel: 'Medium', schwer: 'Hard',
    leichtInfo: '5 hearts, 9 lives, slow enemies. A fall costs only one heart.',
    mittelInfo: '3 hearts, 5 lives, more enemies. A fall costs a life.',
    schwerInfo: '2 hearts, 3 lives, fast enemies, 3 minutes, only one lantern.',
    field: 'Game', chooseLevel: 'Choose a level', difficulty: 'Difficulty', graphics: 'Graphics', howTo: 'How to play', go: 'Play',
    open: 'Not cleared yet', cleared: 'Cleared, {n}/3 gems',
    hearts: 'Hearts', lives: 'Lives', sparks: 'Sparks', gems: 'Gems', diamonds: 'Diamonds', time: 'Time', points: 'Points',
    sound: 'Sound on or off', left: 'Move left', right: 'Move right', fire: 'Throw a fireball', jump: 'Jump',
    levelOf: 'Level {n} of {all}, {diff}', schatzInfo: 'Collect all the diamonds. The pipe on the right takes you back.',
    bossInfo: 'Hit him with fireballs, or jump on his head when his flames go out', bossDown: '{boss} is defeated', gateOpen: 'The sun gate is open',
    popGem: 'Gem {n}', popLife: '+1 life', popHeart: '+1 heart', popHurt: '−1 heart', popSaved: 'Checkpoint saved', popWings: 'Double jump', popStar: 'Invincible',
    pause: 'Paused', resume: 'Resume', restart: 'Restart level', toMenu: 'Main menu', again: 'Play again', next: 'Next level',
    won: 'Level cleared', wonInfo: 'One more sun shard. Next stop: {name}.',
    wonAll: 'The sun is shining again', wonAllInfo: 'Fips has the last shard. All ten worlds have their light back.',
    lost: 'Out of lives', lostInfo: 'Fips needs a break. An easier difficulty gives you more hearts and lives.', lostEasy: 'Fips needs a break. Give it another try.',
    gAuto: 'Automatic', gAutoInfo: 'Picks the level for your device and steps down when the game stutters. Current: {name}.',
    gniedrig: 'Low', gniedrigInfo: 'For older devices and longer battery life. Lower resolution, few particles.',
    gmittel: 'Medium', gmittelInfo: 'Sharp image with the standard effects.',
    ghoch: 'High', ghochInfo: 'Full sharpness, plus glow and color grading from the graphics chip.',
    gultra: 'Ultra', gultraInfo: 'For desktop computers only, phones and tablets may stutter. Everything on: light rays, heat haze, underwater waves, animals, shooting stars, a foreground layer and twice the particles.',
    done: 'Done', fpsShow: 'Show frame rate', fpsHide: 'Hide frame rate', fps: '{n} fps, {name}',
    chip: 'Graphics chip reported by the browser: {name}', noChip: 'WebGL 2 is not available here. High and Ultra run without the graphics chip effects.',
    hRun: 'Move', hRunInfo: 'Arrow keys or A and D',
    hJump: 'Jump', hJumpInfo: 'Space, W or the up arrow. Hold it longer to jump higher. Underwater, each press swims up a little.',
    hFire: 'Fire', hFireInfo: 'F, X or Shift throws fireballs. Five hits hurt a boss as much as one jump on the head.',
    hDown: 'Down', hDownInfo: 'The down arrow or S drops you through ledges.',
    hPause: 'Pause, sound', hPauseInfo: 'P and M. On a phone, use the buttons on the screen.',
    hPipe: 'Glowing pipe: jump in from above and slide down to a treasure chamber full of diamonds.', hHeart: 'Heart: take one more hit',
    hWings: 'Wings: double jump until you get hit', hStar: 'Star: invincible for nine seconds',
    hSpiky: 'Never jump on spiky shells. Only fire or a star works on them. You can defeat all other enemies by jumping on their heads too.',
    hGems: 'Three gems are hidden in every level. 100 sparks or diamonds give you a life.', ok: 'Got it'
  },
  de: {
    language: 'Deutsch', languageLabel: 'Sprache',
    /* Welten */
    dschungel: 'Smaragd\u00addschungel', hoehle: 'Kristallhöhle', wueste: 'Sonnenruinen', eis: 'Polarlichtgipfel', vulkan: 'Glutkrater',
    riff: 'Korallenriff', wolken: 'Wolkenschloss', zucker: 'Bonbontal', spuk: 'Spukwald', stern: 'Sternenstation', schatz: 'Schatzkammer',
    /* Schwierigkeit */
    leicht: 'Leicht', mittel: 'Mittel', schwer: 'Schwer',
    leichtInfo: '5 Herzen, 9 Leben, langsame Gegner. Ein Sturz kostet nur ein Herz.',
    mittelInfo: '3 Herzen, 5 Leben, mehr Gegner. Ein Sturz kostet ein Leben.',
    schwerInfo: '2 Herzen, 3 Leben, schnelle Gegner, 3 Minuten Zeit, nur eine Laterne.',
    /* Menü */
    field: 'Spielfeld', chooseLevel: 'Level wählen', difficulty: 'Schwierigkeit', graphics: 'Grafik', howTo: 'So geht’s', go: 'Los geht’s',
    open: 'Noch offen', cleared: 'Geschafft, {n}/3 Edelsteine',
    /* Anzeige und Knöpfe im Spiel */
    hearts: 'Herzen', lives: 'Leben', sparks: 'Funken', gems: 'Edelsteine', diamonds: 'Diamanten', time: 'Zeit', points: 'Punkte',
    sound: 'Ton an oder aus', left: 'Nach links', right: 'Nach rechts', fire: 'Feuerball werfen', jump: 'Springen',
    /* Meldungen im Spiel */
    levelOf: 'Level {n} von {all}, {diff}', schatzInfo: 'Sammle alle Diamanten. Das Rohr rechts bringt dich zurück.',
    bossInfo: 'Triff ihn mit Feuerbällen oder spring ihm auf den Kopf, wenn seine Flammen erlöschen', bossDown: '{boss} ist besiegt', gateOpen: 'Das Sonnentor steht offen',
    popGem: 'Edelstein {n}', popLife: '+1 Leben', popHeart: '+1 Herz', popHurt: '−1 Herz', popSaved: 'Zwischenstand gesichert', popWings: 'Doppelsprung', popStar: 'Unverwundbar',
    /* Pause und Ende */
    pause: 'Pause', resume: 'Weiter', restart: 'Level neu starten', toMenu: 'Zum Menü', again: 'Noch einmal', next: 'Nächstes Level',
    won: 'Level geschafft', wonInfo: 'Ein Sonnensplitter mehr. Weiter geht es im Level {name}.',
    wonAll: 'Die Sonne scheint wieder', wonAllInfo: 'Fips hat den letzten Splitter. Alle zehn Welten haben ihr Licht zurück.',
    lost: 'Keine Leben mehr', lostInfo: 'Fips braucht eine Pause. Auf einer leichteren Stufe hast du mehr Herzen und mehr Leben.', lostEasy: 'Fips braucht eine Pause. Versuch es gleich noch einmal.',
    /* Grafik */
    gAuto: 'Automatisch', gAutoInfo: 'Wählt die Stufe für dein Gerät und schaltet herunter, wenn es ruckelt. Gerade: {name}.',
    gniedrig: 'Niedrig', gniedrigInfo: 'Für ältere Geräte und lange Akkulaufzeit. Geringe Auflösung, wenige Teilchen.',
    gmittel: 'Mittel', gmittelInfo: 'Scharfes Bild mit den normalen Effekten.',
    ghoch: 'Hoch', ghochInfo: 'Volle Schärfe, dazu Leuchten und Farbstimmung vom Grafikchip.',
    gultra: 'Ultra', gultraInfo: 'Nur für Desktop-Computer, auf Handys und Tablets kann es ruckeln. Alles an: Lichtstrahlen, Hitzeflimmern, Wasserwellen, Tiere und Sternschnuppen, Vordergrund, doppelt so viele Teilchen.',
    done: 'Fertig', fpsShow: 'Bildrate anzeigen', fpsHide: 'Bildrate ausblenden', fps: '{n} Bilder/s, {name}',
    chip: 'Grafikchip laut Browser: {name}', noChip: 'WebGL 2 ist hier nicht verfügbar. Hoch und Ultra laufen ohne die Effekte vom Grafikchip.',
    /* So geht’s */
    hRun: 'Laufen', hRunInfo: 'Pfeiltasten oder A und D',
    hJump: 'Springen', hJumpInfo: 'Leertaste, W oder Pfeil hoch. Länger halten heißt höher springen. Unter Wasser schwimmst du mit jedem Druck ein Stück nach oben.',
    hFire: 'Feuern', hFireInfo: 'F, X oder Umschalttaste wirft Feuerbälle. Fünf Treffer schaden einem Endgegner so viel wie ein Sprung auf den Kopf.',
    hDown: 'Runter', hDownInfo: 'Pfeil runter oder S lässt dich durch Stege fallen.',
    hPause: 'Pause, Ton', hPauseInfo: 'P und M. Am Handy nutzt du die Knöpfe auf dem Bildschirm.',
    hPipe: 'Leuchtendes Rohr: Spring oben hinein und du rutschst in eine Schatzkammer voller Diamanten.', hHeart: 'Herz: ein Treffer mehr',
    hWings: 'Flügel: Doppelsprung bis zum nächsten Treffer', hStar: 'Stern: neun Sekunden unverwundbar',
    hSpiky: 'Stachelpanzer nie anspringen, hier hilft nur Feuer oder ein Stern. Alle anderen Gegner besiegst du auch mit einem Sprung auf den Kopf.',
    hGems: 'Drei Edelsteine sind in jedem Level versteckt. 100 Funken oder Diamanten geben ein Leben.', ok: 'Alles klar'
  }
};
