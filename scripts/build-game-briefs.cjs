// Gera docs/jogos/NN-slug.md: a ficha de cada jogo, fonte de verdade para os agentes.
// Junta, para cada jogo, a seção de docs/jogos-mecanicas.md, docs/jogos-pedagogia.md,
// docs/telemetria.md e docs/proximos_passos.md, além de pasta, stack, arquivos e arte.
// Rode de novo sempre que a documentação ou os arquivos de um jogo mudarem:
//   node scripts/build-game-briefs.cjs
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8').replace(/\r\n/g, '\n');
const RISK = ['Canhões de ouro', 'Caçadores de Coletivos', 'Detetives da Ortografia', 'Digitado', 'Escola de Magia VSA',
  'Fabrica de Acentos', 'Fábrica de Rimas', 'Galaxia dos Opostos', 'Maisculo vs Minusculo', 'Matematica Pirata',
  'Organiza Tudo', 'Sinonimos'];

// Seção numerada "## N. Título" (ou "### N." na telemetria) até o próximo título do mesmo nível ou acima.
function sections(text, level) {
  const lines = text.split('\n');
  const head = new RegExp('^' + '#'.repeat(level) + ' (\\d+)\\. (.+)$');
  const stop = new RegExp('^#{1,' + level + '} ');
  const out = {};
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(head);
    if (!m) continue;
    let j = i + 1;
    while (j < lines.length && !stop.test(lines[j])) j++;
    out[+m[1]] = { title: m[2].trim(), body: lines.slice(i + 1, j).join('\n').trim(), line: i + 1 };
  }
  return out;
}
// Seção "## Título" de proximos_passos.md com o nome do jogo.
function pending(text, title) {
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const lines = text.split('\n');
  const i = lines.findIndex(l => /^## /.test(l) && norm(l.slice(3)).trim() === norm(title));
  if (i < 0) return null;
  let j = i + 1;
  while (j < lines.length && !/^#{1,2} /.test(lines[j])) j++;
  return lines.slice(i + 1, j).join('\n').trim();
}
const slugify = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Um título "## N." da documentação vira " ## " dentro da ficha (rebaixa um nível).
const demote = body => body.replace(/^(#{1,5}) /gm, '#$1 ');

const mec = sections(read('docs/jogos-mecanicas.md'), 2);
const ped = sections(read('docs/jogos-pedagogia.md'), 2);
const tel = sections(read('docs/telemetria.md'), 3);
const nextSteps = read('docs/proximos_passos.md');
global.window = {};
require(path.join(root, 'utils/visual-manifest.js'));
const art = window.HYArtwork;

const outDir = path.join(root, 'docs/jogos');
fs.mkdirSync(outDir, { recursive: true });
const index = [];
for (const n of Object.keys(mec).map(Number).sort((a, b) => a - b)) {
  const m = mec[n];
  const folder = (m.body.match(/\*\*Pasta:\*\* `([^`]+)\/`/) || [])[1];
  if (!folder) { console.warn('sem pasta:', m.title); continue; }
  const dir = path.join(root, folder);
  const entry = fs.existsSync(path.join(dir, 'index.html')) ? 'index.html' : 'vowel.html';
  const html = fs.readFileSync(path.join(dir, entry), 'utf8');
  const react = /type="text\/babel"/.test(html);
  const scripts = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(x => x[1].replace(/\?.*$/, ''));
  const files = fs.readdirSync(dir).filter(f => /\.(html|js|css|json)$/.test(f));
  const g = art.games[folder] || {};
  const objects = (g.objects || []).map(k => k + ' → ' + ((art.assets[k] || {}).file || 'sem PNG'));
  const name = String(n).padStart(2, '0') + '-' + slugify(m.title) + '.md';
  const next = pending(nextSteps, m.title);
  const md = [
    `# Ficha do jogo — ${m.title}`,
    '',
    '> Gerada por `node scripts/build-game-briefs.cjs` a partir da documentação em `docs/`. Não edite à mão: corrija a documentação de origem e gere de novo.',
    '> Fonte de verdade para o agente que trabalha neste jogo. Confirme sempre no código: a documentação pode estar atrasada em relação aos arquivos.',
    '',
    '## Identificação',
    '',
    `- **Pasta:** \`${folder}/\` (entrada: \`${entry}\`; URL pública, nunca renomear)`,
    `- **Stack:** ${react ? 'React 18 + Babel standalone' : 'Vanilla JS'}${RISK.includes(folder) ? ' — **GRUPO DE RISCO React+Babel**: ler a seção do grupo de risco no CLAUDE.md antes de editar; nunca alterar `<script type="text/babel" src="main.js">` nem a ordem dos scripts' : ''}`,
    `- **Arquivos do jogo:** ${files.map(f => '`' + f + '`').join(', ')}`,
    `- **Scripts carregados (em ordem):** ${scripts.map(s => '`' + s + '`').join(' → ')}`,
    `- **Arte (utils/visual-manifest.js):** capa \`${g.hero || '—'}\`; objetos da capa/trilhas: ${objects.join('; ') || '—'}`,
    `- **Documentação completa (escrita a partir do código):** \`docs/jogos/documentacao/${name}\` — leia antes de mudar o jogo`,
    `- **Fontes desta ficha:** jogos-mecanicas.md:${m.line}${ped[n] ? ', jogos-pedagogia.md:' + ped[n].line : ''}${tel[n] ? ', telemetria.md:' + tel[n].line : ''}${next ? ', proximos_passos.md' : ''}`,
    '',
    '## Mecânica e implementação',
    '',
    demote(m.body),
    '',
    '## Pedagogia',
    '',
    ped[n] ? demote(ped[n].body) : '_Sem seção em jogos-pedagogia.md._',
    '',
    '## Telemetria (indicadores específicos)',
    '',
    tel[n] ? demote(tel[n].body) : '_Sem seção em telemetria.md._',
    '',
    ...(next ? ['## Pendências registradas (proximos_passos.md)', '', demote(next), ''] : []),
  ].join('\n');
  fs.writeFileSync(path.join(outDir, name), md.replace(/\n{3,}/g, '\n\n'));
  index.push(`| ${n} | ${m.title} | \`${folder}/\` | ${react ? 'React' : 'Vanilla'}${RISK.includes(folder) ? ' ⚠️ risco' : ''} | [${name}](${name.replace(/ /g, '%20')}) |`);
}
fs.writeFileSync(path.join(outDir, 'README.md'), [
  '# Fichas dos jogos',
  '',
  'Uma ficha por jogo, gerada por `node scripts/build-game-briefs.cjs`. Cada agente que trabalha num jogo recebe a ficha desse jogo como fonte de verdade. O fluxo de trabalho com agentes está em `docs/agentes.md`.',
  '',
  '| # | Jogo | Pasta | Stack | Ficha |',
  '| --- | --- | --- | --- | --- |',
  ...index, ''
].join('\n'));
console.log(index.length + ' fichas em docs/jogos/');
