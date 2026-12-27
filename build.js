// Baut index.html aus den Dateien in src/ zusammen. Braucht nur Node.js, keine Pakete.
// Builds index.html from src/. Needs Node.js only, no packages.
// Aufruf / usage: node build.js
const fs = require('fs'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const icon = 'data:image/svg+xml,' + encodeURIComponent(read('docs/images/icon.svg').replace(/>\s+</g, '><').trim());
const scripts = ['sim', 'art', 'gfx', 'main'].map(n => `<script id="${n}">\n${read(`src/${n}.js`)}</script>\n`).join('');
fs.writeFileSync(path.join(__dirname, 'index.html'), read('src/page.html').replace('{{ICON}}', () => icon) + scripts.trimEnd() + '</body></html>\n');
console.log('index.html gebaut / built');
