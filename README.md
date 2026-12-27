<p align="center"><img src="docs/images/icon.svg" width="120" alt="Funkenfuchs icon: Fips the fox in front of the sun"></p>

<h1 align="center">Funkenfuchs</h1>

<p align="center"><b><a href="https://schrotty74.github.io/FunkenFuchs/">▶ Play in your browser: schrotty74.github.io/FunkenFuchs</a></b><br><a href="https://github.com/Schrotty74/FunkenFuchs/releases/latest">Download the offline version</a> · <a href="docs/Funkenfuchs-Guide.pdf">Game guide (PDF)</a></p>

<p align="center"><b>English</b> · <a href="README.de.md">Deutsch</a></p>

Funkenfuchs ("spark fox") is a side-scrolling platformer that runs in the browser. You play Fips, a small fox with a teal scarf, and bring the light back to ten worlds. Run, jump, throw fireballs, and drop into pipes to raid the treasure chambers below.

It works on phones, tablets and computers, with nothing to install. The game starts in English, and you can switch to German in the menu or while paused.

![Main menu with all ten levels](docs/images/en/menu.jpg)

| Coral reef | Treasure chamber | Nox, the final boss |
|---|---|---|
| ![Fips on the sea floor among corals and jellyfish](docs/images/en/coral-reef.jpg) | ![Fips collecting diamonds underground](docs/images/en/treasure-chamber.jpg) | ![Fips throwing fireballs at Nox in front of a ringed planet](docs/images/en/boss-nox.jpg) |

## Top 10 features

1. Ten levels, each with its own theme, from jungle and crystal cave to candy valley and space station
2. Easy, medium and hard, which change hearts, lives, enemies and the time limit
3. A pipe in every level that leads to a treasure chamber full of diamonds
4. Fireballs that work on regular enemies and bosses
5. Two boss fights: Magmor in level 5 and Nox in level 10
6. Swimming in the coral reef, slippery ice on the peaks and low gravity in space
7. Playable in English and German, in the browser or offline
8. Graphics settings from Low to Ultra with an automatic mode, and glow and color effects on the graphics chip
9. Touch, keyboard and gamepad controls
10. Characters, scenery, music and sound effects all generated in code

[See the other features](docs/FEATURES.md) or read the [game guide (PDF, 7 pages)](docs/Funkenfuchs-Guide.pdf), which explains every setting, item and enemy.

## Controls

| Action | Keyboard | Touch | Gamepad (Xbox layout) |
|---|---|---|---|
| Move | Arrow keys or A / D | Arrow buttons | Left stick or D-pad |
| Jump, swim up | Space, W or Up | Up arrow button | A or B |
| Throw a fireball | F, X or Shift | Flame button | X, Y or RT |
| Drop through a ledge | Down or S | | D-pad down |
| Pause | P or Esc | Pause button | Menu |
| Sound on or off | M | Speaker button | |

## Verify the download

Each release includes a `SHA256SUMS.txt` file with the checksums of the offline version and both game guides. Use it to check that your downloads are complete and unchanged.

Save the ZIP file and `SHA256SUMS.txt` from the [latest release](https://github.com/Schrotty74/FunkenFuchs/releases/latest) in the same folder and open a terminal there.

**macOS**

```sh
shasum -a 256 --ignore-missing -c SHA256SUMS.txt
```

**Linux**

```sh
sha256sum --ignore-missing -c SHA256SUMS.txt
```

If a file is intact, you'll see `OK` after its name. `--ignore-missing` skips the files you didn't download.

**Windows (PowerShell)**

```powershell
Get-FileHash Funkenfuchs-offline-*.zip -Algorithm SHA256
Get-Content SHA256SUMS.txt
```

The long value for the ZIP file must match the one next to its name in the list. Upper and lower case don't matter.

### Create a checksum

If you share your own version, run this in the folder with your ZIP file:

```sh
shasum -a 256 Funkenfuchs-offline-*.zip > SHA256SUMS.txt
```

On Linux, use `sha256sum` instead of `shasum -a 256`. Create the file again whenever the ZIP file changes.

## Source code

The full source is in [`src/`](src):

| File | Contents |
|---|---|
| `page.html` | Page structure and styles |
| `lang.js` | All in-game text in English and German |
| `sim.js` | Game rules, physics and all levels |
| `art.js` | Characters, textures and backgrounds |
| `gfx.js` | Graphics settings and WebGL effects |
| `main.js` | Game loop, controls and sound |

To change the game, edit these files and rebuild `index.html` with [Node.js](https://nodejs.org):

```sh
node build.js
```

You can then open `index.html` directly in a browser. `node build.js offline` creates the offline version in `dist/`, with the fonts included. The levels are short lines of text in `sim.js`, and the comment above them explains the notation. To add a language, copy one of the blocks in `lang.js` and translate it. The switch in the menu picks it up automatically.

These checks need no extra packages:

```sh
node tests/level.js index.html 0 leicht   # finds a route through level 1 on easy
node tests/kammern.js index.html 0        # treasure chamber of level 1
node tests/gegenstaende.js index.html     # items fall where you can reach them
node tests/feuer.js index.html            # fireballs against all enemies
node tests/sprachen.js                    # every language has all the texts
```

`node tests/browser.js` plays through the menus in a real browser and needs [Playwright](https://playwright.dev).

Playwright is also used to create the screenshots and both game guides:

```sh
node tools/screenshots.js en   # images in docs/images/en, same for de
sh tools/anleitung.sh          # both PDFs in docs/
```

## License

Funkenfuchs is released under the [MIT License](LICENSE). You can copy, change, share and sell it, as long as you keep the copyright and license notice. The Lilita One and Nunito fonts have their own license, the [SIL Open Font License](src/fonts). The web version loads them from Google Fonts, while the offline version includes them.
