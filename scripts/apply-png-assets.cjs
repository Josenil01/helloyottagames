// Troca os SVGs Blockie 3D pelos PNGs da nova identidade visual em utils/visual-manifest.js
// e utils/word-visuals.js, seguindo scripts/blockie-to-png-map.json.
// O caminho Blockie original fica registrado em "blockie" em cada item (rastreabilidade).
// Uso: node scripts/apply-png-assets.cjs
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const map = require('./blockie-to-png-map.json');
const name = file => path.basename(file, '.svg');

function load(rel, global) {
  const text = fs.readFileSync(path.join(root, rel), 'utf8');
  const start = text.indexOf('window.' + global + ' = ');
  const header = text.slice(0, start);
  const json = text.slice(start + ('window.' + global + ' = ').length).trim().replace(/;\s*$/, '');
  return { header, data: JSON.parse(json) };
}
function save(rel, global, header, data) {
  fs.writeFileSync(path.join(root, rel), header + 'window.' + global + ' = ' + JSON.stringify(data) + ';\n');
}
// Converte um caminho Blockie (objects/x.svg, words/x.svg, games/x.svg) no PNG novo.
function png(file) {
  if (!file || !file.endsWith('.svg')) return file;
  const key = name(file);
  if (file.startsWith('objects/')) return key in map.objects ? map.objects[key] : undefined;
  if (file.startsWith('words/')) return key in map.words ? map.words[key] : undefined;
  return undefined;
}
const missing = [];

const art = load('utils/visual-manifest.js', 'HYArtwork');
const A = art.data;
for (const [key, item] of Object.entries(A.assets)) {
  const old = item.blockie || item.file;
  if (!(key in map.objects)) missing.push('asset ' + key);
  item.blockie = old;
  item.file = map.objects[key] || null;
}
for (const [folder, game] of Object.entries(A.games)) {
  const old = game.heroBlockie || game.hero;
  if (!(folder in map.games)) missing.push('game ' + folder);
  game.heroBlockie = old;
  game.hero = map.games[folder] || null;
}
A.version = 3;
A.format = 'png';
A.base = map.base;
A.license = 'Hello Yotta — biblioteca visual da nova identidade (assets/image/Assets/)';
A.generator = 'scripts/apply-png-assets.cjs + scripts/blockie-to-png-map.json';
A.cameraPolicy = 'n/a (ilustrações 2D)';
save('utils/visual-manifest.js', 'HYArtwork', '// Gerado por scripts/apply-png-assets.cjs (PNGs da nova identidade visual em assets/image/Assets/).\n// Mapa: scripts/blockie-to-png-map.json. "blockie"/"heroBlockie" guardam o SVG 3D antigo.\n', A);

const words = load('utils/word-visuals.js', 'HYWordArt');
const W = words.data;
for (const [word, item] of Object.entries(W.words)) {
  const old = item.blockie || item.file;
  const next = png(old);
  if (next === undefined) missing.push('word ' + word + ' ' + old);
  item.blockie = old;
  item.file = next || null;
}
W.version = 2;
W.base = map.base;
W.generator = 'scripts/apply-png-assets.cjs + scripts/blockie-to-png-map.json';
W.license = 'Hello Yotta — biblioteca visual da nova identidade (assets/image/Assets/)';
save('utils/word-visuals.js', 'HYWordArt', '// Gerado por scripts/apply-png-assets.cjs: palavra de utils/words.js -> PNG em assets/image/Assets/.\n// Mapa: scripts/blockie-to-png-map.json. "blockie" guarda o SVG 3D antigo; file null = sem PNG (mantém o emoji).\n', W);

const nulls = Object.values(A.assets).filter(a => !a.file).length + Object.values(W.words).filter(w => !w.file).length;
console.log('ok; sem mapa:', missing.length ? missing : 'nenhum', '; itens sem PNG (mantêm emoji):', nulls);
