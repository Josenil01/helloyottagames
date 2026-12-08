// Confere scripts/words-3d-map.json contra utils/words.js, o manifesto de SVGs
// e o repositório Kenney do 3DSVG. Uso: node scripts/check-words-3d-map.cjs
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
global.window = {};
require(path.join(ROOT, 'utils/words.js'));
const words = window.HYWords.map(w => w.palavra);
const map = JSON.parse(fs.readFileSync(path.join(__dirname, 'words-3d-map.json'), 'utf8')).words;
const svgAssets = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/image/SVG/manifest.json'), 'utf8')).assets;
const repo = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/3DSVG/Repository/Kenney/repository-manifest.json'), 'utf8'));
const kenney = new Set(repo.entries.map(e => e.pack.replace(/^kenney_/, '') + '/' + e.name));

const errors = [];
const mapped = new Set(map.map(e => e.w));
words.filter(w => !mapped.has(w)).forEach(w => errors.push('Sem entrada no mapa: ' + w));
map.filter(e => !words.includes(e.w)).forEach(e => errors.push('Não está em words.js: ' + e.w));

const STATUS = ['svg', 'exportar', 'aproximado', 'criar'];
for (const e of map) {
  if (!STATUS.includes(e.s)) errors.push(e.w + ': status inválido ' + e.s);
  if (!e.ref) { if (e.s !== 'criar') errors.push(e.w + ': falta ref'); continue; }
  const svgKey = e.s === 'svg' ? e.ref : (e.ref.startsWith('svg:') ? e.ref.slice(4) : null);
  if (svgKey !== null) {
    const asset = svgAssets[svgKey];
    if (!asset) errors.push(e.w + ': SVG inexistente ' + svgKey);
    else if (!fs.existsSync(path.join(ROOT, 'assets/image/SVG', asset.file))) errors.push(e.w + ': arquivo ausente ' + asset.file);
  } else if (e.ref.startsWith('hy/')) {
    const slug = e.ref.slice(3);
    const glb = path.join(ROOT, 'tools/3DSVG/Repository/HelloYotta/palavras', slug, 'GLB format', slug + '.glb');
    if (!fs.existsSync(glb)) errors.push(e.w + ': modelo Hello Yotta inexistente ' + e.ref);
  } else if (!kenney.has(e.ref)) errors.push(e.w + ': modelo Kenney inexistente ' + e.ref);
}

const count = s => map.filter(e => e.s === s).length;
console.log('Palavras em words.js:', words.length);
for (const s of STATUS) console.log('  ' + s.padEnd(11), count(s), '(abstratas: ' + map.filter(e => e.s === s && e.abstrato).length + ')');
const toExport = new Set(map.filter(e => e.ref && e.s !== 'svg' && !e.ref.startsWith('svg:')).map(e => e.ref));
console.log('Modelos distintos a exportar:', toExport.size, '(originais Hello Yotta: ' + [...toExport].filter(r => r.startsWith('hy/')).length + ')');
if (errors.length) { console.error('\nERROS:\n' + errors.join('\n')); process.exit(1); }
console.log('OK');
