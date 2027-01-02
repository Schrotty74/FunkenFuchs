// Baut index.html aus den Dateien in src/ zusammen. Braucht nur Node.js, keine Pakete.
// Builds index.html from src/. Needs Node.js only, no packages.
// Aufruf / usage: node build.js            index.html
//                 node build.js offline    dist/Funkenfuchs-offline/ (Schriften eingebettet / fonts embedded)
const fs = require('fs'), path = require('path');
const at = f => path.join(__dirname, f), read = f => fs.readFileSync(at(f), 'utf8');
const data = (f, type) => `data:${type};base64,` + fs.readFileSync(at(f)).toString('base64');
const swap = (s, a, b) => { if (!s.includes(a)) throw Error('Nicht gefunden / not found: ' + a); return s.replace(a, () => b); };
const icon = 'data:image/svg+xml,' + encodeURIComponent(read('docs/images/icon.svg').replace(/>\s+</g, '><').trim());
const scripts = ['lang', 'sim', 'art', 'welten', 'kammern', 'bosse', 'gfx', 'demo', 'bench', 'main'].map(n => `<script id="${n}">\n${read(`src/${n}.js`)}</script>\n`).join('');
const html = swap(read('src/page.html'), '{{ICON}}', icon) + scripts.trimEnd() + '</body></html>\n';

if (process.argv[2] === 'offline') {
  const face = (name, weight, file) => `@font-face{font-family:"${name}";font-weight:${weight};src:url(${data('src/fonts/' + file, 'font/woff2')}) format("woff2")}`;
  const fonts = `<style>\n${[face('Lilita One', 400, 'lilita-one-latin-400-normal.woff2'), face('Nunito', 600, 'nunito-latin-600-normal.woff2'), face('Nunito', 800, 'nunito-latin-800-normal.woff2')].join('\n')}\n</style>`;
  let page = swap(html, html.match(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/)[0], fonts);
  page = swap(page, 'href="docs/images/icon-180.png"', `href="${data('docs/images/icon-180.png', 'image/png')}"`);
  const dir = 'dist/Funkenfuchs-offline';
  fs.mkdirSync(at(dir), { recursive: true });
  fs.writeFileSync(at(dir + '/Funkenfuchs.html'), page);
  for (const [from, to] of [['src/offline-readme.txt', 'README.txt'], ['LICENSE', 'LICENSE.txt'], ['src/fonts/LilitaOne-OFL.txt', 'LilitaOne-OFL.txt'], ['src/fonts/Nunito-OFL.txt', 'Nunito-OFL.txt'], ['docs/Funkenfuchs-Guide.pdf', 'Funkenfuchs-Guide.pdf'], ['docs/Funkenfuchs-Anleitung.pdf', 'Funkenfuchs-Anleitung.pdf']]) fs.copyFileSync(at(from), at(dir + '/' + to));
  console.log(dir + ' gebaut / built');
} else {
  fs.writeFileSync(at('index.html'), html);
  console.log('index.html gebaut / built');
}
