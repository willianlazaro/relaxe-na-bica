// Confere as regras do mapa com os casos de regras.json: só etiquetas de exemplo e o resultado esperado.
// Roda o próprio mapa.js e o exportar.js fora do navegador, com respostas inventadas: nada é pedido à internet.
// Também confere a cópia da regra que o _fonte/pontos.py usa nos totais. Precisa de Node e de Python 3.
// Uso: node _fonte/testes/regras.mjs
process.env.TZ = 'Asia/Tokyo'; // o aparelho dos casos de horário fica em Tóquio: hora do lugar e hora do aparelho nunca coincidem por acaso
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

const RAIZ = new URL('../../', import.meta.url), le = a => readFileSync(new URL(a, RAIZ), 'utf8');
const CASOS = JSON.parse(le('_fonte/testes/regras.json'));
let n = 0; const erros = [];
function confere(grupo, c, obtido, esperado) { n++; const a = JSON.stringify(obtido), b = JSON.stringify(esperado); if (a !== b) erros.push(`regra ${c.regra} · ${grupo} · ${c.caso || c.metros}: esperado ${b}, veio ${a}`); }

/* página de mentira: aceita qualquer chamada e não desenha nada; os textos são os da página do mapa, em português */
function fantasma() { const f = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'length' ? 0 : k === Symbol.iterator ? function* () {} : k in t && k !== 'name' ? t[k] : f, set: (t, k, v) => { t[k] = v; return true; }, apply: () => f, construct: () => f }); return f; }
const spans = id => { const h = le('_fonte/paginas/mapa.html'), i = h.indexOf(`<template id="${id}">`); return [...h.slice(i, h.indexOf('</template>', i)).matchAll(/<span data-k="([^"]+)">([\s\S]*?)<\/span>/g)].map(m => ({ getAttribute: () => m[1], textContent: m[2] })); };
const rad = Math.PI / 180, metros = (a, b) => { const p = Math.sin((b[0] - a[0]) * rad / 2), q = Math.sin((b[1] - a[1]) * rad / 2), h = p * p + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * q * q; return 2 * 6371000 * Math.asin(Math.sqrt(h)); }; // a mesma conta do Leaflet

function abre({ fetch = async () => ({ ok: false, status: 404 }), instante, hash = '' } = {}) {
  const mapa = fantasma(); mapa.distance = metros; const L = fantasma(); L.map = () => mapa;
  const modelos = { tx: spans('tx'), td: spans('td') }, campos = {};
  const document = fantasma(); document.documentElement = { lang: 'pt-BR' }; document.querySelectorAll = () => []; document.body = { getAttribute: () => '' };
  document.getElementById = i => campos[i] || (campos[i] = modelos[i] ? { querySelectorAll: () => modelos[i] } : fantasma());
  const g = { L, document, fetch, location: { hash, search: '', pathname: '/mapa' }, history: fantasma(), localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, navigator: {}, setTimeout, clearTimeout, URLSearchParams, URL, TextEncoder, console, protomapsL: fantasma(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, Event: function () {} };
  g.window = g; const ctx = vm.createContext(g);
  if (instante) vm.runInContext(`{ const D = Date, t = ${Date.parse(instante)}; globalThis.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(t); } static now() { return t; } }; }`, ctx);
  const gancho = (arq, extra) => { const s = le(arq), i = s.lastIndexOf('})();'); vm.runInContext(s.slice(0, i) + extra + s.slice(i), ctx, { filename: arq }); };
  gancho('mapa.js', ';window.R = { aguaRuim, restrito, extenso: function (o, l) { return ohExtenso(o, OHL[l], l === "pt" ? "pt-BR" : l); }, parse, fora, popup, conferido, fechado, dist, abrir, fusoDe, fuso: function (v) { FUSO = v; }, eu: function (v) { eu = v; }, pts: function () { return pts; }, estado: function () { return estado.textContent; } };');
  gancho('exportar.js', ';window.E = { linha, geojson, csv, COLS, M: function (m) { M = m; } };');
  return g;
}
const no = (id, t, lat = -13, lon = -38.5) => ({ type: 'node', id, lat, lon, tags: t });
const resposta = j => ({ ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(j)) });

/* ficha do ponto, como a pessoa lê: rótulo -> valor, e as linhas de texto */
function ficha(g, p) {
  const linhas = [], pares = {}; let dt = '';
  const cria = tag => ({ tag, style: {}, set textContent(v) { if (tag === 'dt') dt = v; else if (tag === 'dd') pares[dt] = v; else linhas.push(v); }, appendChild() {}, setAttribute() {} });
  const antes = g.document.createElement; g.document.createElement = cria; try { g.R.popup(p); } finally { g.document.createElement = antes; } return { linhas, pares };
}

const g0 = abre();
for (const c of CASOS.pontos) {
  const p = g0.R.parse({ elements: [no(1, c.etiquetas)] }, c.brasil)[0]; let r = null;
  if (p) { const f = ficha(g0, p), d = f.linhas.filter(x => /^Dentro de /.test(x))[0];
    r = { tipo: p.t, operante: f.pares['Status'] === 'Operante', dentro: !d ? null : /consumo/.test(d) ? 'comercio' : 'lugar', acesso: { 'Todos': 'todos', 'Só clientes': 'clientes', 'não informado': null }[f.pares['Quem pode usar']] ?? null }; }
  confere('pontos', c, r, c.esperado);
}
for (const c of CASOS.conferencia) confere('conferência', c, g0.R.conferido(c.etiquetas), c.esperado);
const QUEM = { 'Só clientes': 'clientes', 'Só pessoas com deficiência': 'deficiencia', 'Com autorização': 'autorizacao', 'Só moradores': 'moradores' };
for (const c of CASOS.uso) {
  const f = ficha(g0, g0.R.parse({ elements: [no(1, c.etiquetas)] }, true)[0]), a = f.linhas.find(x => /^No mapa, esta água/.test(x)) || '';
  confere('uso', c, [{ Sim: 'yes', Não: 'no', Parcial: 'limited', 'Em parte': 'limited' }[f.pares['Cadeira de rodas']] || null, /imprópria/.test(a) ? 'no' : /sem tratamento/.test(a) ? 'untreated' : a ? 'conditional' : null, QUEM[f.pares['Quem pode usar']] || null], [c.rodas, c.agua, c.quem]);
}
/* a folha impressa diz o mesmo que a ficha: água imprópria e acesso restrito */
{ const s = le('impressao.js'), i = s.indexOf('  function item('), f = s.slice(i, s.indexOf('\n', i)), item = new Function('M', 'I', 'corta', 'onde', 'preco', f + ';return item')({ COLOR: {}, nomes: {}, esc: x => x, ohTxt: () => '', aguaCurta: p => g0.R.aguaRuim(p) && 'AGUA', restrito: g0.R.restrito }, {}, x => x, () => '');
  for (const c of CASOS.uso) { const p = g0.R.parse({ elements: [no(1, c.etiquetas)] }, true)[0], h = item(p, 0, []); confere('folha impressa', c, [h.includes('<b>AGUA</b>'), Object.keys(QUEM).some(q => h.includes(q))], [!!c.agua, !!c.quem]); } }
for (const c of CASOS.distancia) confere('distância', c, g0.R.dist(c.metros), c.esperado);
for (const c of CASOS.horario) { const g = abre({ instante: c.instante }); g.R.fuso(c.perto ? 'aqui' : g.R.fusoDe(c.uf)); confere('horário', c, g.R.fechado(c.etiquetas), c.fechado); }
for (const c of CASOS.horario_texto) for (const l in c.texto) confere('horário por extenso (' + l + ')', c, g0.R.extenso(c.opening_hours, l), c.texto[l]);
for (const c of CASOS.exportacao) {
  const p = g0.R.parse({ elements: [no(1, c.etiquetas)] }, true)[0], uf = c.uf ? c.uf.toUpperCase() : null, x = { id: p.id, t: p.t, lat: p.lat, lon: p.lon, tags: p.tags, bairro: null, uf }; g0.E.M(g0.R);
  const l = g0.E.linha(x), q = JSON.parse(g0.E.geojson([x])).features[0].properties, tab = {}, geo = {};
  for (const k of Object.keys(c.esperado)) { tab[k] = l[g0.E.COLS.indexOf(k)] ?? ''; geo[k] = q[k] ?? ''; }
  confere('exportação (tabela)', c, tab, c.esperado); confere('exportação (GeoJSON)', c, geo, c.esperado);
}
/* baixar os dados em CSV: texto que uma planilha leria como fórmula leva apóstrofo, também quando há aspas ou espaços antes do sinal.
   Cada caso é o nome de um ponto e a célula esperada no arquivo, já com as aspas do CSV. */
const CSV = [
  ['"=1+1', `"'""=1+1"`], ['x;"=1+1', `"x;'""=1+1"`], // aspas no começo e depois de ponto e vírgula
  ['"+1+1', `"'""+1+1"`], ['"-1+1', `"'""-1+1"`], ['"@a', `"'""@a"`],
  ['x\t"=1+1', `"x\t'""=1+1"`], ['x\n"=1+1', `"x\n'""=1+1"`], ['x\r"=1+1', `"x\r'""=1+1"`],
  [' " "=1+1', `"' "" ""=1+1"`], ['x; "" @a', `"x;' """" @a"`],
  ['"\n=1+1', `"""\n'=1+1"`], ['"\t=1+1', `"""\t'=1+1"`], ['"=1;"=2', `"'""=1;'""=2"`], // cada coluna e cada linha com o seu apóstrofo
  ['=1+1', "'=1+1"], [' =1+1', "' =1+1"], ['x;=1+1', `"x;'=1+1"`], ['-1+1', "'-1+1"],
  ['-5', '-5'], ['"-5"', '"""-5"""'], ['Bar "Sol"', '"Bar ""Sol"""'], ['a "=1"', '"a ""=1"""'], ['Sol', 'Sol'], // não são fórmula: ficam como estão
];
for (const [nome, celula] of CSV) {
  const um = name => g0.E.csv([{ id: 'n1', t: 'wc', lat: -13, lon: -38.5, tags: { amenity: 'toilets', name }, bairro: null, uf: 'BA' }]);
  confere('CSV', { regra: 'fórmula', caso: JSON.stringify(nome) }, um(nome), um('NOME').replace('NOME', () => celula));
}
/* a cidade inteira: contagem, contorno, município vizinho e o banheiro mais perto */
const quadro = q => ({ type: 'Polygon', coordinates: [[[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]], [q[0], q[1]]]] });
const arquivos = pontos => async u => u === '/pontos/idx.json' ? resposta({ ba: '2026-12-29' }) : u === '/pontos/ba.json' ? resposta(pontos.map((p, i) => ['n' + (i + 1), p.lat, p.lon, p.etiquetas])) : u === '/bairros/idx.json' ? resposta({}) : { ok: false, status: 404 };
for (const c of CASOS.cidade) {
  const g = abre({ fetch: arquivos(c.pontos) }), [la, lo] = c.pessoa; g.R.eu({ lat: la, lon: lo, ac: 5 });
  await g.R.abrir({ id: 'ba-teste', uf: 'ba', br: true, aqui: true, name: 'Teste, BA', bbox: c.caixa, geo: c.contorno ? quadro(c.contorno) : null, ufs: ['ba'], volta: [lo - 0.1, la - 0.1, lo + 0.1, la + 0.1] });
  const s = g.R.estado(), t = /^Teste, BA · (\d+) pontos?(?! a até)(?!s)/.exec(s), w = /banheiro mais perto a cerca de ([\d,]+ k?m)/.exec(s);
  confere('cidade', c, { total: t ? +t[1] : null, banheiro: w ? w[1] : null }, c.esperado);
}
/* link de um ponto (#p=n1): abre o mesmo que o mapa mostra */
for (const c of CASOS.pontos) {
  const g = abre({ hash: '#p=n1', fetch: async u => /interpreter$/.test(u) ? resposta({ elements: [no(1, c.etiquetas)] }) : u === '/geo/ufs.json' ? resposta({ ufs: c.brasil ? [{ s: 'BA', g: quadro([-39, -14, -38, -12]) }] : [] }) : { ok: false, status: 404 } });
  await new Promise(f => setTimeout(f, 5)); confere('link', c, g.R.pts().some(p => p.id === 'n1'), !!c.esperado);
}
/* resposta do servidor de consulta ao atualizar os pontos */
for (const c of CASOS.respostas) {
  let k = 0; const base = arquivos(Array.from({ length: c.guardados }, () => ({ lat: -13, lon: -38.5, etiquetas: { amenity: 'toilets' } })));
  const g = abre({ fetch: async (u, o) => /interpreter$/.test(u) ? resposta(c.servidores[Math.min(k++, c.servidores.length - 1)]) : base(u, o) });
  const cid = { id: 'ba-teste', uf: 'ba', br: true, name: 'Teste, BA', bbox: [-38.6, -13.1, -38.4, -12.9], geo: quadro([-38.6, -13.1, -38.4, -12.9]) };
  await g.R.abrir(cid); await g.R.abrir(cid, null, true, true); confere('respostas', c, g.R.pts().length, c.esperado);
}
/* a cópia da regra em Python, usada nos totais dos estados */
const PY = `import json, sys
sys.path.insert(0, sys.argv[1]); sys.dont_write_bytecode = True
import pontos
def um(t):
    t = pontos.enxuga({'elements': [{'type': 'node', 'id': 1, 'lat': -13.0, 'lon': -38.5, 'tags': t}]})
    return pontos.conta(t[0][3]) if t else None
print(json.dumps([um(t) for t in json.load(sys.stdin)]))`;
const br = CASOS.pontos.filter(c => c.brasil), py = JSON.parse(execFileSync('python3', ['-c', PY, new URL('_fonte', RAIZ).pathname], { input: JSON.stringify(br.map(c => c.etiquetas)), encoding: 'utf8' }));
br.forEach((c, i) => confere('totais (pontos.py)', c, py[i], c.esperado && c.esperado.operante ? c.esperado.tipo : null));

erros.forEach(e => console.log(e)); console.log(`${n - erros.length} de ${n} conferências das regras`);
process.exit(erros.length || !n ? 1 : 0);
