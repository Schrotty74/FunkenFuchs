<p align="center"><img src="docs/images/icon.svg" width="120" alt="Icon von Funkenfuchs: der Fuchs Fips vor der Sonne"></p>

<h1 align="center">Funkenfuchs</h1>

<p align="center"><b><a href="https://schrotty74.github.io/FunkenFuchs/">▶ Direkt im Browser spielen: schrotty74.github.io/FunkenFuchs</a></b><br><a href="https://github.com/Schrotty74/FunkenFuchs/releases/latest">Offline-Version herunterladen</a> · <a href="docs/Funkenfuchs-Anleitung.pdf">Spielanleitung (PDF)</a></p>

<p align="center"><a href="README.md">English</a> · <b>Deutsch</b></p>

Funkenfuchs ist ein Jump'n'Run für den Browser. Du spielst Fips, einen kleinen Fuchs mit türkisem Schal, und bringst zwanzig Welten ihr Licht zurück. Dabei rennst und springst du, wirfst Feuerbälle und rutschst durch Erdlöcher in unterirdische Schatzkammern.

Das Spiel läuft auf Handy, Tablet und Computer. Installieren musst du nichts. Es startet auf Englisch, im Menü und in der Pause kannst du auf Deutsch umschalten.

![Hauptmenü mit den Levelkarten](docs/images/de/menu.jpg)

<table>
<tr><th width="33%">Korallenriff</th><th width="33%">Schatzkammer</th><th width="33%">Nox, Endgegner in Level 10</th></tr>
<tr>
<td><img src="docs/images/de/coral-reef.jpg" width="100%" alt="Fips auf dem Meeresgrund zwischen Korallen und Quallen"></td>
<td><img src="docs/images/de/treasure-chamber.jpg" width="100%" alt="Fips sammelt unter der Erde Diamanten"></td>
<td><img src="docs/images/de/boss-nox.jpg" width="100%" alt="Fips wirft vor einem Ringplaneten Feuerbälle auf Nox"></td>
</tr>
<tr><th width="33%">Kirschblütengarten</th><th width="33%">Neonstadt</th><th width="33%">Umbra, der letzte Endgegner</th></tr>
<tr>
<td><img src="docs/images/de/blossom-garden.jpg" width="100%" alt="Fips zwischen Kirschbäumen und roten Toren"></td>
<td><img src="docs/images/de/neon-city.jpg" width="100%" alt="Fips auf einem Dach zwischen Neonschildern"></td>
<td><img src="docs/images/de/boss-umbra.jpg" width="100%" alt="Fips wirft vor einer Sonnenfinsternis Feuerbälle auf Umbra"></td>
</tr>
</table>

## Die 10 wichtigsten Funktionen

1. Zwanzig Level mit eigenem Thema und bewegtem Hintergrund, vom Dschungel über das Korallenriff bis zu Piratenbucht und Neonstadt
2. Leicht, Mittel und Schwer mit unterschiedlich vielen Herzen, Leben und Gegnern, auf Schwer auch mit Zeitlimit
3. In jedem Level ein Erdloch, das in eine Schatzkammer voller Diamanten führt, jede mit eigenem Aufbau und Aussehen
4. Feuerbälle gegen normale Gegner und Endgegner
5. Zwanzig Endgegner, am Ende jedes Levels ein anderer
6. Schwimmen im Korallenriff, rutschiges Eis auf den Gipfeln und geringe Schwerkraft im All
7. Spielbar auf Englisch und Deutsch, im Browser oder ohne Internet
8. Grafikstufen von Niedrig bis Ultra mit Automatik, dazu 720p, 1080p oder 4K zur Auswahl und ein Benchmark, der passende Einstellungen empfiehlt
9. Steuerung per Touch, Gamepad oder Tastatur mit frei wählbaren Tasten
10. Figuren, Landschaften, Musik und Geräusche entstehen vollständig im Code

[Alle weiteren Funktionen](docs/FEATURES.de.md) findest du auf einer eigenen Seite. Die [Spielanleitung (PDF, 10 Seiten)](docs/Funkenfuchs-Anleitung.pdf) erklärt jede Einstellung, jeden Gegenstand und jeden Gegner.

## Steuerung

| Aktion | Tastatur | Touch | Gamepad (Xbox-Belegung) |
|---|---|---|---|
| Laufen | Pfeiltasten oder A / D | Pfeilknöpfe | Linker Stick oder Steuerkreuz |
| Springen, nach oben schwimmen | Leertaste, W oder Pfeil hoch | Knopf mit Pfeil nach oben | A oder B |
| Feuerball werfen | F, X oder Umschalttaste | Knopf mit Flamme | X, Y oder RT |
| Durch einen Steg fallen | Pfeil runter oder S | | Steuerkreuz runter |
| Pause | P oder Esc | Pause-Knopf | Menü |
| Ton an oder aus | M | Lautsprecher-Knopf | |

Die Tasten für Fips kannst du am Computer im Menü oder in der Pause unter **Tasten** ändern. P, Esc und M sind fest vergeben.

## Benchmark

![Fips läuft allein durch ein Level, unten rechts steht die Bildrate](docs/images/de/benchmark.jpg)

Unter **Benchmark** im Menü spielt Fips ein Level deiner Wahl von allein durch, während viele zusätzliche Effekte laufen. Das Spiel beginnt mit der besten Grafik und schaltet herunter, bis dein Gerät 60 Bilder pro Sekunde hält. Die Empfehlung am Ende übernimmst du mit einem Klick.

## Download prüfen

Zu jedem Release gehört die Datei `SHA256SUMS.txt` mit den Prüfsummen der Offline-Version und der beiden Anleitungen. Damit kannst du feststellen, ob deine Downloads vollständig und unverändert sind.

Speichere die ZIP-Datei und `SHA256SUMS.txt` aus dem [neuesten Release](https://github.com/Schrotty74/FunkenFuchs/releases/latest) im selben Ordner und öffne dort ein Terminal.

**macOS**

```sh
shasum -a 256 --ignore-missing -c SHA256SUMS.txt
```

**Linux**

```sh
sha256sum --ignore-missing -c SHA256SUMS.txt
```

Ist eine Datei in Ordnung, steht hinter ihrem Namen `OK`. Dateien, die du nicht heruntergeladen hast, überspringt `--ignore-missing`.

**Windows (PowerShell)**

```powershell
Get-FileHash Funkenfuchs-offline-*.zip -Algorithm SHA256
Get-Content SHA256SUMS.txt
```

Der lange Wert der ZIP-Datei muss mit dem übereinstimmen, der in der Liste vor ihrem Namen steht. Groß- und Kleinschreibung spielt dabei keine Rolle.

### Prüfsumme erstellen

Gibst du eine eigene Version weiter, führe diesen Befehl im Ordner mit deiner ZIP-Datei aus:

```sh
shasum -a 256 Funkenfuchs-offline-*.zip > SHA256SUMS.txt
```

Unter Linux nimmst du `sha256sum` statt `shasum -a 256`. Sobald sich die ZIP-Datei ändert, musst du die Prüfsumme neu erstellen.

## Quellcode

Der komplette Quellcode liegt in [`src/`](src):

| Datei | Inhalt |
|---|---|
| `page.html` | Aufbau und Gestaltung der Seite |
| `lang.js` | Alle Texte im Spiel auf Englisch und Deutsch |
| `sim.js` | Spielregeln, Physik und alle Level |
| `art.js` | Figuren, Texturen und Hintergründe |
| `welten.js` | Aussehen der Welten 11 bis 20 samt den Endgegnern Krall und Umbra |
| `kammern.js` | Aussehen der Schatzkammern, eine je Welt |
| `bosse.js` | Aussehen der übrigen Endgegner außer Magmor und Nox |
| `gfx.js` | Grafikstufen und WebGL-Effekte |
| `demo.js` | Aufgezeichnete Durchläufe für den Benchmark |
| `bench.js` | Auswahl und Auswertung der Einstellungen im Benchmark |
| `main.js` | Spielablauf, Steuerung und Ton |

Wenn du das Spiel verändern willst, bearbeite diese Dateien und baue `index.html` mit [Node.js](https://nodejs.org) neu:

```sh
node build.js
```

Danach kannst du `index.html` direkt im Browser öffnen. Mit `node build.js offline` entsteht in `dist/` die Offline-Version, in der die Schriften schon enthalten sind. Die Level stehen als kurze Textzeilen in `sim.js`, der Kommentar darüber erklärt die Schreibweise. Für eine weitere Sprache kopierst du in `lang.js` einen der Blöcke und übersetzt ihn. Der Umschalter im Menü zeigt sie dann von selbst an.

Diese Prüfungen brauchen keine weiteren Pakete:

```sh
node tests/level.js index.html 0 leicht   # sucht einen Weg durch Level 1 auf Leicht
node tests/kammern.js index.html 0        # Schatzkammer von Level 1
node tests/gegenstaende.js index.html     # Gegenstände fallen an erreichbare Stellen
node tests/erreichbar.js index.html       # jeder Block und jeder Funken ist erreichbar
node tests/feuer.js index.html            # Feuerbälle gegen alle Gegner
node tests/sprachen.js                    # jede Sprache enthält alle Texte
node tests/benchmark.js                   # Fips erreicht im Benchmark jedes Ziel
```

Nach Änderungen an Regeln oder Leveln musst du die Durchläufe für den Benchmark mit `node tools/demo.js` neu aufzeichnen und danach `index.html` neu bauen.

`node tests/browser.js` klickt sich in einem echten Browser durch die Menüs und braucht dafür [Playwright](https://playwright.dev). Das gilt auch für `node tests/touch.js`, den Test der Touch-Steuerung.

Mit Playwright entstehen auch die Screenshots und beide Spielanleitungen:

```sh
node tools/screenshots.js de   # Bilder in docs/images/de, ebenso mit en
sh tools/anleitung.sh          # beide PDFs in docs/
```

## Lizenz

Funkenfuchs steht unter der [MIT-Lizenz](LICENSE). Du darfst das Spiel kopieren, verändern, weitergeben und verkaufen, solange der Urheber- und Lizenzhinweis erhalten bleibt. Die Schriften Lilita One und Nunito haben eine eigene Lizenz, die [SIL Open Font License](src/fonts). Die Web-Version lädt sie von Google Fonts, in der Offline-Version sind sie enthalten.
