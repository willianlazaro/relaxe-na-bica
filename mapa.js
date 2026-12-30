/* Mapa do site Relaxe na Bica: fundo e pinos iguais aos do aplicativo, pontos ao vivo do OpenStreetMap (Overpass), busca de cidade (Nominatim)
   e contagem por bairro com os limites do IBGE, Censo 2022. Os textos vêm traduzidos da própria página. */
(function () {
  'use strict';
  var T = {};
  var tx = document.getElementById('tx'); (tx.content || tx).querySelectorAll('[data-k]').forEach(function (s) { T[s.getAttribute('data-k')] = s.textContent; });
  var LANG = document.documentElement.lang || 'pt-BR';
  var $ = function (i) { return document.getElementById(i); };
  var COLOR = { wc: '#7C3AED', dw: '#0284C7', sh: '#0D9488', tp: '#DB2777', an: '#C2570A', ft: '#4D7C0F' };
  var OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
  var SALVADOR = { id: 'ba-salvador', name: 'Salvador, BA', bbox: [-38.6575, -13.0174, -38.3043, -12.7423], br: true, uf: 'ba' };
  var estado = $('estado'), pts = [], bairros = null, sortK = 'n', sortD = 1, seq = 0;

  var map = L.map('mapa', { preferCanvas: true, scrollWheelZoom: false, zoomControl: false }).setView([-13.008, -38.51], 15);
  L.control.zoom({ zoomInTitle: T.mais, zoomOutTitle: T.menos }).addTo(map); /* os nomes dos botões seguem o idioma da página */
  (function () { var c = map.getContainer(), at = function (v) { map.scrollWheelZoom[v ? 'enable' : 'disable'](); c.classList.toggle('ativo', v); }; c.addEventListener('focusin', function () { at(true); }); c.addEventListener('focusout', function (e) { if (e.relatedTarget && !c.contains(e.relatedTarget)) at(false); }); document.addEventListener('pointerdown', function (e) { at(c.contains(e.target)); }, true); })(); /* clicou dentro (no mapa, em um pino ou em um botão dele): a rolagem mexe no zoom e o contorno fica azul; clicou fora: a rolagem volta a ser da página */
  /* mapa de fundo igual ao do aplicativo: Protomaps, nos mesmos arquivos (armazenamento do projeto no Cloudflare R2) */
  var MAP_BASE = 'https://mapas.relaxenabica.com.br', FILES = { brasil: 'brasil-20261208.pmtiles', mundo: 'mundo-z8-20261208.pmtiles' };
  var BR = { south: -33.8, west: -74.0, north: 5.3, east: -34.7 }, WORLD_MAX_Z = 8;
  function tileInBrazil(c) { var n = Math.pow(2, c.z), w = c.x / n * 360 - 180, e = (c.x + 1) / n * 360 - 180; var lat = function (y) { return Math.atan(Math.sinh(Math.PI * (1 - 2 * y / n))) * 180 / Math.PI; }; return w >= BR.west && e <= BR.east && lat(c.y) <= BR.north && lat(c.y + 1) >= BR.south; }
  function camadas(flavor, cred, dpr) {
    var o = function (x) { x.flavor = flavor; x.lang = 'pt'; x.maxZoom = 21; if (cred) x.attribution = cred; if (dpr) x.devicePixelRatio = dpr; return x; };
    var world = protomapsL.leafletLayer(o({ url: MAP_BASE + '/' + FILES.mundo, maxDataZoom: WORLD_MAX_Z }));
    var vw = world._isValidTile; world._isValidTile = function (c) { if (c.z > WORLD_MAX_Z && tileInBrazil(c)) return false; return vw.call(this, c); };
    var brazil = protomapsL.leafletLayer(o({ url: MAP_BASE + '/' + FILES.brasil, maxDataZoom: 15, minZoom: WORLD_MAX_Z + 1, bounds: L.latLngBounds([BR.south, BR.west], [BR.north, BR.east]) }));
    return [world, brazil];
  }
  function fundo() {
    var flavor = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light', cred = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">' + esc(T.credito) + '</a>';
    var c = camadas(flavor, cred), world = c[0], brazil = c[1];
    world.addTo(map); brazil.addTo(map); brazil.setZIndex && brazil.setZIndex(2);
  }
  fetch(MAP_BASE + '/mapas.json').then(function (r) { return r.json(); }).then(function (f) { if (f && f.brasil && f.mundo) FILES = f; }).catch(function () {}).then(fundo); /* sem a lista, valem os nomes de arquivo acima */
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a> | <a href="https://protomaps.com" target="_blank" rel="noopener">Protomaps</a>');
  map.createPane('bairros').style.zIndex = 350; var rB = L.canvas({ pane: 'bairros' });
  /* botão de tela cheia, logo abaixo do zoom: o mapa ocupa a janela inteira; Esc ou o mesmo botão voltam */
  var Cheia = L.Control.extend({ options: { position: 'topleft' }, onAdd: function () {
    var c = L.DomUtil.create('div', 'leaflet-bar'), b = L.DomUtil.create('a', 'cheia', c); b.href = '#'; b.setAttribute('role', 'button'); b.setAttribute('aria-pressed', 'false'); b.title = T.cheia; b.setAttribute('aria-label', T.cheia);
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    var fora = []; /* o que fica atrás do mapa em tela cheia sai do teclado e do leitor de tela, e volta ao sair */
    var isola = function (on) { fora.forEach(function (e) { e.inert = false; }); fora = []; if (!on) return; for (var n = $('mapa'); n && n !== document.body; n = n.parentElement) { Array.prototype.forEach.call(n.parentElement.children, function (i) { if (i !== n && !i.inert && i.tagName !== 'SCRIPT' && i.tagName !== 'TEMPLATE') { i.inert = true; fora.push(i); } }); } };
    var troca = function (on) { var m = $('mapa'); isola(on); m.classList.toggle('cheio', on); document.documentElement.classList.toggle('mapa-cheio', on); b.setAttribute('aria-pressed', String(on)); b.title = on ? T.sair : T.cheia; b.setAttribute('aria-label', b.title); setTimeout(function () { map.invalidateSize(); }, 60); };
    L.DomEvent.on(b, 'click', function (e) { L.DomEvent.preventDefault(e); L.DomEvent.stopPropagation(e); troca(!$('mapa').classList.contains('cheio')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('mapa').classList.contains('cheio')) { troca(false); b.focus(); } });
    return c; } });
  map.addControl(new Cheia());
  var lyB = L.layerGroup().addTo(map), lyL = L.layerGroup().addTo(map), lyP = L.layerGroup().addTo(map);

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(n, d) { return n.toLocaleString(LANG, { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  /* local de entretenimento adulto não aparece, como no aplicativo. No Brasil, motel é um deles; em outros países, é hotel de estrada */
  function adulto(t, br) { return /^(brothel|stripclub|swingerclub|love_hotel)$/.test(t.amenity || '') || t.shop === 'erotic' || (!!br && t.tourism === 'motel'); }
  function tipoDe(a, m, n) { return a === 'toilets' ? 'wc' : a === 'drinking_water' ? 'dw' : a === 'shower' ? 'sh' : m === 'water_tap' || a === 'water_point' ? 'tp' : a === 'watering_place' ? 'an' : n === 'spring' ? 'ft' : null; }
  /* lugar com banheiro confirmado dentro dele (shopping, rodoviária, estação, terminal): entra como banheiro, igual ao aplicativo; a marcação de acesso é do lugar, não do banheiro */
  function hospeda(t) { return t.toilets === 'yes' && (t.shop === 'mall' || t.amenity === 'bus_station' || t.public_transport === 'station' || t.railway === 'station' || t.aeroway === 'terminal'); }
  /* vale o que o lugar é hoje; o uso antigo (disused:) só conta quando não há um uso atual no lugar dele, e aí o ponto está fora de uso */
  function proprio(t) { return tipoDe(t.amenity, t.man_made, t.natural); }
  function emUso(t) { return proprio(t) || (hospeda(t) ? 'wc' : null); }
  function typeOf(t) { var v = function (k) { return t[k] ? null : t['disused:' + k]; }; return emUso(t) || tipoDe(v('amenity'), v('man_made'), v('natural')); }
  function fora(t) { return !emUso(t); } /* de um ponto que aparece no mapa */
  function dentro(t) { return !proprio(t) && hospeda(t); } /* o ponto é o lugar, e o banheiro fica dentro dele */
  /* cadeira de rodas: banheiro feito para ela (designated) vale como sim. Num shopping ou estação, wheelchair fala do prédio, e o banheiro de dentro só tem resposta com toilets:wheelchair */
  function rodas(t) { var v = dentro(t) ? t['toilets:wheelchair'] : t.wheelchair || t['toilets:wheelchair']; return v === 'designated' ? 'yes' : v === 'yes' || v === 'limited' || v === 'no' ? v : null; }
  function restrito(t) { return { customers: T.clientes, disabled: T.acdef, permit: T.acaut, residents: T.acmor }[t.access] || ''; }
  /* aviso de saúde: a água que o mapa diz não ser para beber, na ficha e na folha impressa */
  function aguaRuim(p) { return p.t === 'dw' || p.t === 'tp' || p.t === 'ft' ? { no: T.agno, untreated: T.agst, conditional: T.agco }[p.tags.drinking_water] || '' : ''; }
  function semAcesso(t) { return !dentro(t) && (t.access === 'private' || t.access === 'no'); } /* a mesma regra do aplicativo: privado ou sem acesso não aparece */

  async function overpass(q) { // servidores públicos: quando estão cheios, espera um pouco e tenta de novo
    var err;
    for (var round = 0; round < 3; round++) {
      if (round) await new Promise(function (ok) { setTimeout(ok, 5000 * round); });
      for (var i = 0; i < OVERPASS.length; i++) {
        try { var r = await fetch(OVERPASS[i], { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }); if (r.ok) { var j = await r.json(); var base = Date.parse((j && j.osm3s || {}).timestamp_osm_base || ''); if (j && Array.isArray(j.elements) && !(j.remark && /timed out|runtime error|out of memory|error/i.test(j.remark)) && !(base && Date.now() - base > 24 * 36e5)) return j; /* servidor com dados de mais de um dia atrás vale como falha, igual ao aplicativo */ } err = r.status; /* resposta com aviso de erro ou de tempo esgotado pode estar pela metade */ } catch (e) { err = e; }
      }
    }
    throw new Error('overpass ' + err);
  }
  /* só entra o que tem forma de ponto do mapa: tipo e número válidos, posição possível e etiquetas em texto (a mesma conferência do aplicativo) */
  function numEm(v, a, b) { return typeof v === 'number' && isFinite(v) && v >= a && v <= b; }
  function soTexto(t) { var o = {}; Object.keys(t && typeof t === 'object' ? t : {}).forEach(function (k) { if (typeof t[k] === 'string') o[k] = t[k]; }); return o; }
  function validos(j) { return j.elements.filter(function (e) { return e && (e.type === 'node' || e.type === 'way' || e.type === 'relation') && Number.isSafeInteger(e.id) && e.id > 0; }).map(function (e) { var lat = e.lat != null ? e.lat : e.center && e.center.lat, lon = e.lon != null ? e.lon : e.center && e.center.lon; return { id: e.type[0] + e.id, type: e.type, n: e.id, lat: lat, lon: lon, tags: soTexto(e.tags) }; }).filter(function (p) { return numEm(p.lat, -90, 90) && numEm(p.lon, -180, 180); }); }
  function parse(j, br) { return validos(j).filter(function (p) { p.t = typeOf(p.tags); return p.t && !semAcesso(p.tags) && !adulto(p.tags, br); }); }
  /* espelho diário: um arquivo por estado, gravado no próprio site por uma tarefa automática; devolve null se não houver */
  var espIdx = null;
  async function espelho(city) {
    try {
      if (!espIdx) espIdx = await (await fetch('/pontos/idx.json')).json();
      var dia = espIdx[city.uf]; if (!dia) return null;
      var r = await fetch('/pontos/' + city.uf + '.json'); if (!r.ok) return null;
      var b = city.bbox, TP = { n: 'node', w: 'way', r: 'relation' }, lista = (await r.json()).filter(function (e) { return e[2] >= b[0] && e[2] <= b[2] && e[1] >= b[1] && e[1] <= b[3]; }).map(function (e) { return { id: e[0], type: TP[e[0][0]], n: e[0].slice(1), lat: e[1], lon: e[2], tags: e[3] || {} }; }).filter(function (p) { p.t = typeOf(p.tags); return p.t && !semAcesso(p.tags); });
      return { pts: lista, dia: dataBr(dia) };
    } catch (e) { return null; }
  }
  function queryBBox(b) { return '[out:json][timeout:60][bbox:' + b[1] + ',' + b[0] + ',' + b[3] + ',' + b[2] + '];(nwr["amenity"~"^(toilets|drinking_water|shower|water_point|watering_place)$"];nwr["man_made"="water_tap"];nwr["natural"="spring"];nwr["disused:amenity"~"^(toilets|drinking_water|shower|water_point|watering_place)$"];nwr["disused:man_made"="water_tap"];nwr["disused:natural"="spring"];nwr["toilets"="yes"]["shop"="mall"];nwr["toilets"="yes"]["amenity"="bus_station"];nwr["toilets"="yes"]["public_transport"="station"];nwr["toilets"="yes"]["railway"="station"];nwr["toilets"="yes"]["aeroway"="terminal"];);out center;'; }

  /* Horário em frase, no idioma da página (o mapa guarda "Mo-Fr 08:00-17:00"). */
  var OHL = {
    pt: { Mo: 'seg', Tu: 'ter', We: 'qua', Th: 'qui', Fr: 'sex', Sa: 'sáb', Su: 'dom', PH: 'feriados', SH: 'férias escolares', a: ' a ', as: ' às ', e: ' e ', todo: 'todo dia', off: 'fechado', sempre: 'Sempre aberto' },
    en: { Mo: 'Mon', Tu: 'Tue', We: 'Wed', Th: 'Thu', Fr: 'Fri', Sa: 'Sat', Su: 'Sun', PH: 'holidays', SH: 'school holidays', a: ' to ', as: ' to ', e: ' and ', todo: 'every day', off: 'closed', sempre: 'Always open' },
    es: { Mo: 'lun', Tu: 'mar', We: 'mié', Th: 'jue', Fr: 'vie', Sa: 'sáb', Su: 'dom', PH: 'festivos', SH: 'vacaciones escolares', a: ' a ', as: ' a ', e: ' y ', todo: 'todos los días', off: 'cerrado', sempre: 'Siempre abierto' },
    fr: { Mo: 'lun', Tu: 'mar', We: 'mer', Th: 'jeu', Fr: 'ven', Sa: 'sam', Su: 'dim', PH: 'jours fériés', SH: 'vacances scolaires', a: ' au ', as: ' à ', e: ' et ', todo: 'tous les jours', off: 'fermé', sempre: 'Toujours ouvert' },
    de: { Mo: 'Mo', Tu: 'Di', We: 'Mi', Th: 'Do', Fr: 'Fr', Sa: 'Sa', Su: 'So', PH: 'Feiertage', SH: 'Schulferien', a: ' bis ', as: ' bis ', e: ' und ', todo: 'täglich', off: 'geschlossen', sempre: 'Immer geöffnet' },
    it: { Mo: 'lun', Tu: 'mar', We: 'mer', Th: 'gio', Fr: 'ven', Sa: 'sab', Su: 'dom', PH: 'festivi', SH: 'vacanze scolastiche', a: ' a ', as: '–', e: ' e ', todo: 'tutti i giorni', off: 'chiuso', sempre: 'Sempre aperto', cl: 1 },
    ja: { Mo: '月', Tu: '火', We: '水', Th: '木', Fr: '金', Sa: '土', Su: '日', PH: '祝日', SH: '学校休暇', a: '〜', as: '〜', e: '、', todo: '毎日', off: '休み', sempre: '24時間', h: '時', m: '分', dl: '・', dt: ' ' }
  };
  function ohTxt(o) { return ohExtenso(o, OHL[LANG.slice(0, 2)] || OHL.pt, LANG.slice(0, 2) === 'pt' ? 'pt-BR' : LANG); }
  /* Aberto ou fechado agora: a mesma leitura do aplicativo. A hora é a do estado do ponto (o Brasil tem quatro fusos). Fora do Brasil só vale em Perto de mim,
     quando a hora do aparelho é a do lugar; nas outras cidades do mundo o fuso não é conhecido e nada é dito. */
  var FUSO = null, FUSOS = { ac: 'America/Rio_Branco', am: 'America/Manaus', ro: 'America/Porto_Velho', rr: 'America/Boa_Vista', mt: 'America/Cuiaba', ms: 'America/Campo_Grande' };
  function fusoDe(uf) { return uf ? FUSOS[uf] || 'America/Sao_Paulo' : null; }
  function agora() { if (!FUSO) return null; var d = new Date(); if (FUSO === 'aqui') return d; try { var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: FUSO, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(d).forEach(function (x) { p[x.type] = +x.value; }); return new Date(p.year, p.month - 1, p.day, p.hour % 24, p.minute); } catch (e) { return null; } }
  /* HORÁRIO: a mesma leitura no site e no aplicativo, usada para dizer se está aberto agora e para escrever o horário por extenso.
     Entende dias, meses e datas (Jan-Mar, Dec 24-26, 2026 Dec 20-2027 Jan 10), vários intervalos, intervalo que vira a noite, "off" no dia inteiro ou em parte dele, comentários entre aspas e "||". */
  var OHD = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], OHM = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], OHR = (function () {
    var d1 = '(?:' + OHD.join('|') + '|PH|SH)', m1 = '(?:' + OHM.join('|') + ')', est = '(off|closed|open|unknown)', hh = '\\d{1,2}:\\d\\d-\\d{1,2}:\\d\\d', re = function (s, f) { return new RegExp(s, f || ''); };
    return { est: re('\\b' + est + '\\b', 'gi'), nome: re('\\b(' + d1 + '|' + m1 + ')\\b', 'gi'), dois: re('\\b(' + d1 + '|' + m1 + ')\\s*:\\s*(?=\\d)', 'g'), virg: re('\\b(' + d1 + ')\\s*,\\s*(?=' + d1 + '\\b)', 'g'), outra: re('(\\d:\\d\\d\\+?)\\s*,\\s*(?=(?:' + d1 + '|' + m1 + ')\\b)', 'g'),
      data: re('^(?:(\\d{4}) )?(' + m1 + ')(?: (\\d{1,2}))?(?:-(?:(?:(\\d{4}) )?(' + m1 + ')(?: (\\d{1,2}))?|(\\d{1,2})))?(?=[ ,]|$)'), dias: re('^' + d1 + '(?:[-,]' + d1 + ')*(?= |$)'), hora: re('^(24\\/7|' + hh + '(?:\\s*,\\s*' + hh + ')*)?\\s*' + est + '?$') }; })();
  /* separa o texto em regras. Cada uma traz datas, dias, horas, estado e comentários; ok falso quer dizer que sobrou algo que a leitura não entende */
  var OHG = {}, OHN = 0; /* o mesmo texto se repete em muitos pontos e é lido a cada movimento do mapa: a leitura fica guardada */
  function ohRegras(o) {
    var chave = '=' + o; if (OHG[chave]) return OHG[chave]; if (OHN++ > 3000) { OHG = {}; OHN = 0; }
    var com = [], l = OHG[chave] = []; o = String(o).replace(/"([^"]*)"?/g, function (a, c) { return ' "' + (com.push(c.trim()) - 1) + '" '; }).replace(/\s*[-–]\s*/g, '-').replace(OHR.est, function (x) { return x.toLowerCase(); })
      .replace(OHR.nome, function (x) { return /^[ps]h$/i.test(x) ? x.toUpperCase() : x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); }).replace(OHR.dois, '$1 ').replace(OHR.virg, '$1,').replace(/\|\|/g, ';+');
    /* vírgula depois de uma hora e antes de um dia (Mo-Fr 08:00-18:00, Sa 08:00-12:00) começa outra regra, que se soma às anteriores em vez de trocá-las; "||" também soma */
    o.split(';').forEach(function (s) { var mais = s.charAt(0) === '+'; s.replace(/^\+/, '').replace(OHR.outra, '$1\n').replace(/(off|closed|open|unknown|24\/7|"\d+")\s*,\s*/g, '$1\n').split('\n').forEach(function (x, k) {
      if (!x.trim()) return; var g = { soma: mais || k > 0, datas: [], dias: null, horas: null, est: '', com: [], ok: true, vazia: false }, p;
      var r = x.replace(/"(\d+)"/g, function (a, n) { if (com[+n]) g.com.push(com[+n]); return ' '; }).replace(/\s+/g, ' ').trim(); g.txt = r; l.push(g); if (!r) { g.vazia = true; return; } /* só um comentário ("ligue antes") */
      while ((p = OHR.data.exec(r))) { g.datas.push(p); r = r.slice(p[0].length).trim(); if (r.charAt(0) !== ',') break; r = r.slice(1).trim(); }
      var dm = OHR.dias.exec(r); if (dm) { g.dias = dm[0].split(','); r = r.slice(dm[0].length).trim(); }
      var h = OHR.hora.exec(r); if (!h || (!h[1] && !h[2])) { g.ok = false; return; } g.est = h[2] || ''; g.horas = h[1] ? h[1].split(/\s*,\s*/) : null; }); });
    return l;
  }
  /* ABERTO AGORA? true aberto, false fechado, null quando o horário tem algo que a leitura não entende: melhor não dizer nada do que afirmar errado */
  function abertoAgora(o, q) {
    if (!o || !q) return null; if (String(o).trim() === '24/7') return true;
    var ontem = new Date(q.getFullYear(), q.getMonth(), q.getDate() - 1), mins = q.getHours() * 60 + q.getMinutes(), res = null, sabe = false, duvida = false, regras = ohRegras(o);
    /* um período de datas vale no dia x? Sem o ano, vale todo ano, e pode virar o ano (Dec 31-Jan 01) */
    var naData = function (p, x) {
      var ma = OHM.indexOf(p[2]), da = +p[3] || 1, faixa = p[5] || p[7], mb = p[5] ? OHM.indexOf(p[5]) : ma, db = +(p[6] || p[7]) || (p[5] || !p[3] ? 31 : da), k = x.getMonth() * 100 + x.getDate(), a = ma * 100 + da, b = mb * 100 + db;
      if (!p[1]) return a <= b ? k >= a && k <= b : k >= a || k <= b;
      var ya = +p[1], yb = +p[4] || (faixa && b < a ? ya + 1 : ya), n = x.getFullYear() * 1e4 + k; return n >= ya * 1e4 + a && n <= yb * 1e4 + b; };
    for (var i = 0; i < regras.length; i++) {
      var g = regras[i], datas = g.datas, dias = g.dias; if (g.vazia) { duvida = true; continue; } if (!g.ok || g.est === 'unknown') return null;
      if (dias && dias.every(function (y) { return /^[PS]H(-[PS]H)?$/.test(y); })) continue; /* regra só de feriado ou de férias: a leitura não sabe os feriados */
      var vale = function (x) { if (datas.length && !datas.some(function (y) { return naData(y, x); })) return false; if (!dias) return true; var k = x.getDay(); return dias.some(function (y) { var ab = y.split('-'), a = OHD.indexOf(ab[0]), b = ab[1] ? OHD.indexOf(ab[1]) : a; return a >= 0 && b >= 0 && (a <= b ? k >= a && k <= b : k >= a || k <= b); }); };
      var hoje = vale(q), vesp = vale(ontem), fecha = g.est === 'off' || g.est === 'closed', ab = false;
      if (fecha && !g.horas) { if (datas.length && !dias) { if (hoje) return false; continue; } /* fechado nestas datas: vale em qualquer posição do texto */ sabe = true; if (hoje) res = false; continue; }
      (!g.horas || g.horas[0] === '24/7' ? ['00:00-24:00'] : g.horas).forEach(function (x) { var t = /(\d+):(\d+)-(\d+):(\d+)/.exec(x), a = (+t[1] % 24) * 60 + +t[2], b = +t[3] * 60 + +t[4];
        if (b > a ? (hoje && mins >= a && mins < b) || (b > 1440 && vesp && mins < b - 1440) : (hoje && mins >= a) || (vesp && mins < b)) ab = true; }); /* horário que vira a noite: a madrugada pertence ao dia anterior */
      if (fecha) { if (ab) res = false; continue; } /* fechado só em parte do dia: o resto do dia segue a regra anterior */
      sabe = true; if (ab) res = true; else if (hoje && !(g.soma && res)) res = false;
    }
    /* há horário escrito, mas nenhuma regra vale para hoje (Mo-Fr num sábado): está fechado, e não "sem informação" */
    if (duvida && res !== true) return null; return res == null && sabe ? false : res;
  }
  /* O horário por extenso, no idioma W (palavras em OHL); loc é o idioma das datas. O que a leitura não entende sai como está no mapa, só com os dias traduzidos. */
  function ohExtenso(o, W, loc) {
    if (!o) return null; o = String(o); if (o.trim() === '24/7') return W.sempre;
    var hora = function (h, m) { h = +h > 24 ? +h - 24 : +h; if (W.cl) return h + ':' + m; /* italiano: 6:00–22:00 */ return h + (W.h || 'h') + (m === '00' ? '' : m + (W.m || '')); }, dia = function (d) { return W[d] || d; };
    var data = function (y, m, d) { var f = d ? { day: 'numeric', month: 'short' } : { month: 'long' }; if (y) f.year = 'numeric'; return new Intl.DateTimeFormat(loc, f).format(new Date(+y || 2024, OHM.indexOf(m), +d || 1)); };
    var min = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };
    return ohRegras(o).map(function (g) {
      var com = g.com.length ? g.com.join(', ') : ''; if (g.vazia) return com; com = com ? ' (' + com + ')' : '';
      if (!g.ok) return g.txt.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)-(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, function (a, x, y) { return dia(x) + W.a + dia(y); }).replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)\b/g, dia) + com;
      var q = []; if (g.datas.length) q.push(g.datas.map(function (p) { return data(p[1], p[2], p[3]) + (p[5] || p[7] ? W.a + data(p[4] || p[1], p[5] || p[2], p[6] || p[7]) : ''); }).join(W.dl || ', '));
      if (g.dias) q.push(g.dias.map(function (x) { var ab = x.split('-'); return x === 'Mo-Su' ? W.todo : dia(ab[0]) + (ab[1] ? W.a + dia(ab[1]) : ''); }).join(W.dl || ', '));
      var fecha = g.est === 'off' || g.est === 'closed', hs = g.horas ? (g.horas[0] === '24/7' ? min(W.sempre) : g.horas.map(function (x) { var t = /(\d+):(\d+)-(\d+):(\d+)/.exec(x); return hora(t[1], t[2]) + W.as + hora(t[3], t[4]); }).join(W.e)) : fecha || g.est === 'unknown' ? '' : min(W.sempre);
      if (!q.length && hs && !fecha && g.horas && g.horas[0] !== '24/7') q.push(W.todo); if (hs) q.push(hs);
      return q.join(W.dt || ', ') + (fecha ? (q.length ? W.dt || ': ' : '') + W.off : '') + com;
    }).filter(Boolean).join(' · ').replace(/^./, function (c) { return c.toUpperCase(); }) || null;
  }
  function fechado(t) { if (fora(t) || !t.opening_hours) return false; var q = agora(); return !!q && abertoAgora(t.opening_hours, q) === false; }
  /* largura da ficha: 400 no computador; no celular, o que couber no mapa */
  function popOpt() { var m = map.getContainer(); var w = Math.max(220, Math.min(400, ((m && m.clientWidth) || 400) - 64)); var largo = ((m && m.clientWidth) || 400) >= 520; return { maxWidth: w, minWidth: w, autoPanPaddingTopLeft: [largo ? 60 : 10, 10], autoPanPaddingBottomRight: [10, 10] }; }
  /* no mapa estreito (celular) a ficha ocupa a largura toda: os botões de zoom saem da frente enquanto ela está aberta */
  map.on('popupopen', function (e) { var c = map.getContainer(); if (c.clientWidth < 520) c.classList.add('com-ficha'); var s = e.popup && e.popup._source; if (s && s.rnbT && !autoF) { var tg = s.rnbG || {}, sn = function (v) { return v ? 'sim' : 'nao'; }; mede('abrir_ficha', { tipo: s.rnbT, tem_horario: sn(tg.opening_hours), tem_custo: sn(tg.fee), tem_acessibilidade: sn(tg.wheelchair || tg['toilets:wheelchair']) }); } }); /* conta cada abertura feita pela pessoa, inclusive reabrir o mesmo ponto; a ficha que abre sozinha pelo link do ponto não entra aqui */
  map.on('popupopen', function (e) { var x = e.popup._closeButton; if (x) x.setAttribute('aria-label', T.fecharf); });
  map.on('popupclose', function () { map.getContainer().classList.remove('com-ficha'); });
  /* Ficha do ponto no mapa, em duas colunas: à esquerda o essencial, sempre; à direita o que mais estiver informado no mapa. */
  /* data da última conferência, ou vazio: a mesma leitura do aplicativo. Só mês e ano valem como o dia 1º; data que não existe (mês 13, 31 de fevereiro) não vale */
  function conferido(t) { var c = t.check_date || t['survey:date'] || t['check_date:opening_hours'] || ''; if (/^\d{4}-\d{2}$/.test(c)) c += '-01'; if (!/^\d{4}-\d{2}-\d{2}$/.test(c)) return ''; var d = new Date(c + 'T00:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === c ? c : ''; }
  function popup(p) {
    var d = document.createElement('div'); d.className = 'pop';
    var el = function (tag, txt, cls, pai) { var e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; (pai || d).appendChild(e); return e; };
    el('strong', T[p.t]); var t = p.tags;
    if (dentro(t)) el('div', (t.name ? T.dentrode.replace('{0}', function () { return t.name; }) : T.dentro) + (t.shop === 'mall' ? ' ' + T.consumo : ''), 'nm'); /* em comércio pode ser preciso consumir; estação, rodoviária e aeroporto não levam esse aviso */
    else if (t.name) el('div', t.name, 'nm').setAttribute('translate', 'no');
    if (aguaRuim(p)) el('div', aguaRuim(p), 'nm fora');
    var sn = function (v) { return v === 'yes' ? T.sim : v === 'no' ? T.nao : null; };
    var fee = t.fee === 'no' ? T.gratis : t.fee === 'yes' ? T.pago : T.ni, wh = { yes: T.sim, no: T.nao, limited: T.parcial }[rodas(t)] || T.ni;
    var quem = restrito(t) || ((t.access === 'yes' || t.access === 'permissive' || t.access === 'public') ? T.todos : T.ni);
    var esq = [[T.quem, quem], [T.custo, fee], [T.horario, (ohTxt(t.opening_hours) || T.ni) + (fechado(t) ? ' · ' + T.fechado : '')], [T.rodas, wh]];
    var inop = fora(t), dir = [[T.status, inop ? T.inoperante : T.operante, inop ? 'fora' : '']];
    var lv = t.level != null && String(t.level).trim() !== '' ? (String(t.level).trim() === '0' ? T.terreo : String(t.level).trim()) : null; if (p.t !== 'an' && p.t !== 'ft') dir.push([T.andar, lv || T.ni]); /* a coluna da direita é fixa, como a da esquerda: o que falta aparece como não informado */
    if (p.t === 'wc') { var g = t.unisex === 'yes' ? T.unissex : (t.female === 'yes' && t.male === 'yes') ? T.femmasc : t.female === 'yes' ? T.fem : t.male === 'yes' ? T.masc : null; dir.push([T.paraquem, g || T.ni]); dir.push([T.fraldario, sn(t.changing_table) || T.ni]); }
    if (p.t === 'dw') { dir.push([T.garrafa, sn(t.bottle) || T.ni]); dir.push([T.gelada, sn(t.cold_water) || T.ni]); }
    if (p.t === 'tp') dir.push([T.garrafa, sn(t.bottle) || T.ni]);
    if (p.t === 'sh') dir.push([T.quente, sn(t.hot_water) || T.ni]);
    dir = dir.slice(0, 4);
    var dl = el('dl', null, 'cols'); dl.style.gridTemplateRows = 'repeat(4,auto)';
    esq.concat(dir).forEach(function (x) { var w = el('div', null, '', dl); el('dt', x[0], '', w); el('dd', x[1], x[2] || '', w); });
    var pe = el('div', null, 'pe'), cd = conferido(t) ? dataBr(conferido(t)) : '';
    el('span', cd ? T.conferido + ' ' + cd : '', '', pe);
    var a = el('a', T.verosm, '', pe); a.href = 'https://www.openstreetmap.org/' + p.type + '/' + p.n; a.target = '_blank'; a.rel = 'noopener';
    return d;
  }
  /* pinos iguais aos do aplicativo; pontos muito próximos viram um pino só, com a quantidade */
  function pin(p, n) { if (n > 1) return '<div class="pinw grupo"><div class="b"></div><span class="qt"' + (n > 999 ? ' style="font-size:10px;top:8px"' : '') + '>' + (n > 999 ? num(n / 1000, n > 9999 ? 0 : 1) + 'k' : n) + '</span></div>'; /* grupo: símbolo neutro com a quantidade, porque pode ter tipos diferentes */
    var fc = fechado(p.tags); /* cinza com rótulo: fechado agora; cinza sem rótulo: fora de uso */
    return '<div class="pinw"><div class="b" style="background:' + (fora(p.tags) || fc ? '#9CA3AF' : COLOR[p.t]) + '"></div><svg class="ic"><use href="#' + p.t + '"/></svg>' + (fc ? '<span class="fech">' + esc(T.fechado) + '</span>' : '') + '</div>'; }
  /* A mesma regra de zoom do aplicativo: numa cidade com bairros, de longe (zoom abaixo de 15) o mapa mostra os bairros pintados, com nome e quantidade, e nenhum pino; de perto mostra só os pinos. Cidade sem bairros mostra os pinos sempre. */
  function deLonge() { return !!(bairros && bairros.length && !rotG && map.getZoom() < zB); }
  var zB = 15; /* em Perto de mim, se o banheiro mais perto só couber na tela de mais longe, os pinos continuam à vista nessa escala e os bairros entram ao se afastar dela */
  /* Bairro escolhido na tabela ou no mapa: o mapa se aproxima até ele caber na tela, com o contorno em destaque e os pinos dele à vista, mesmo que a escala ainda seja a dos bairros. */
  var selB = null, selZ = 0;
  function noBairro(p, b) { return p.lon >= b.bb[0] && p.lon <= b.bb[2] && p.lat >= b.bb[1] && p.lat <= b.bb[3] && inGeom(p.lon, p.lat, b.polys); }
  function foca(b) { mede('selecionar_bairro', { bairro: b.n, faixa_pontos: faixa(b.tot) }); focoId = null; map.closePopup(); selB = null; cabe([[b.bb[1], b.bb[0]], [b.bb[3], b.bb[2]]], 24); selB = b; selZ = map.getZoom(); draw(); pinta(); }
  map.on('click', function (e) { if (!deLonge()) return; var x = e.latlng.lng, y = e.latlng.lat, b = bairros.filter(function (b) { return noBairro({ lon: x, lat: y }, b); })[0]; if (b && b !== selB) foca(b); });
  function draw() {
    lyP.clearLayers(); var lista = atual && atual.aqui ? pts.concat(atual.vizinhos || []) : pts; legendas(); if (deLonge()) { if (!selB) return; lista = pts.filter(function (p) { return noBairro(p, selB); }); } var z = map.getZoom(), cell = 38, groups = {};
    lista.forEach(function (p) { var q = map.project([p.lat, p.lon], z), k = Math.floor(q.x / cell) + ':' + Math.floor(q.y / cell); (groups[k] = groups[k] || []).push(p); });
    Object.keys(groups).forEach(function (k) {
      var g = groups[k], p = g[0], one = g.length === 1 || z >= 19;
      (one ? g : [p]).forEach(function (x) {
        var mk = L.marker([x.lat, x.lon], { icon: L.divIcon({ className: '', html: pin(x, one ? 1 : g.length), iconSize: [34, 42], iconAnchor: [17, 40], popupAnchor: [0, -36] }), title: one ? T[x.t] + (fechado(x.tags) ? ', ' + T.fechado : '') : g.length + ' ' + T.npts, alt: one ? T[x.t] + (fechado(x.tags) ? ', ' + T.fechado : '') : g.length + ' ' + T.npts, keyboard: true }).addTo(lyP);
        if (one) { mk.bindPopup(function () { return popup(x); }, popOpt()); x.mk = mk; mk.rnbT = x.t; mk.rnbI = x.id; mk.rnbG = x.tags; }
        else { var abre = function () { map.fitBounds(L.latLngBounds(g.map(function (y) { return [y.lat, y.lon]; })).pad(0.3), { maxZoom: 19 }); }; mk.on('click', abre); var el = mk.getElement(); if (el) { el.setAttribute('role', 'button'); el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abre(); } }); } }
      });
    });
    if (focoId) { var f = pts.filter(function (x) { return x.id === focoId; })[0]; if (f && f.mk) { autoF = true; try { f.mk.openPopup(); } finally { autoF = false; } } }
  }
  /* Duas legendas: a dos pinos aparece quando há pinos no mapa; a das áreas, quando há áreas pintadas. */
  function legendas() { var ar = !!(rotG || (bairros && bairros.length && deLonge()) || areaU), sd = !!rotG && rotG.some(function (a) { return a.c == null; }); LEG.hidden = pinosNao || (!!(bairros && bairros.length) && deLonge() && !selB); LEG2.hidden = !ar; LEG2.lastElementChild.hidden = !sd; }
  var pinosNao = false, areaU = false; // pinosNao: telas só com áreas (região, Brasil, mundo, país); areaU: município ou estado pintado por inteiro
  var focoId = null, autoF = false; // ponto aberto por link: o balão fica aberto até a pessoa mexer no mapa
  map.on('zoomend', function () { if (selB && map.getZoom() < selZ - 0.6) selB = null; draw(); if (bairros) pinta(); }); /* ao se afastar, o bairro deixa de estar escolhido */
  $('mapa').addEventListener('pointerdown', function () { focoId = null; });

  /* ----- geometria dos bairros ----- */
  function rings(g) { return g.type === 'Polygon' ? [g.coordinates] : g.coordinates; }
  function inRing(x, y, r) { var c = false; for (var i = 0, j = r.length - 1; i < r.length; j = i++) { var a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function inGeom(x, y, polys) { for (var i = 0; i < polys.length; i++) { var p = polys[i]; if (inRing(x, y, p[0])) { var h = false; for (var k = 1; k < p.length; k++) if (inRing(x, y, p[k])) { h = true; break; } if (!h) return true; } } return false; }
  /* ponto do rótulo, como no aplicativo: média dos vértices do maior anel, puxada para dentro se cair fora */
  function pontoRotulo(polys) {
    var ring = polys[0][0], best = 0; polys.forEach(function (p) { var r = p[0], a = 0; for (var i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); if (Math.abs(a) > best) { best = Math.abs(a); ring = r; } });
    var x = 0, y = 0; ring.forEach(function (c) { x += c[0]; y += c[1]; }); x /= ring.length; y /= ring.length;
    if (!inRing(x, y, ring)) { var xs = []; for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) { var a = ring[i], b = ring[j]; if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]); } xs.sort(function (p, q) { return p - q; }); var bw = -1; for (var k = 0; k + 1 < xs.length; k += 2) if (xs[k + 1] - xs[k] > bw) { bw = xs[k + 1] - xs[k]; x = (xs[k] + xs[k + 1]) / 2; } }
    return [y, x];
  }
  function prep(f) {
    var polys = rings(f.geometry), w = 180, s = 90, e = -180, n = -90, area = 0;
    polys.forEach(function (p) { p[0].forEach(function (c) { if (c[0] < w) w = c[0]; if (c[0] > e) e = c[0]; if (c[1] < s) s = c[1]; if (c[1] > n) n = c[1]; }); });
    var kx = 111320 * Math.cos((s + n) / 2 * Math.PI / 180), ky = 110540;
    polys.forEach(function (p) { p.forEach(function (r, ri) { var a = 0; for (var i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] * kx) * (r[i][1] * ky) - (r[i][0] * kx) * (r[j][1] * ky); area += (ri ? -1 : 1) * Math.abs(a / 2); }); });
    return { n: f.properties.n, polys: polys, lp: pontoRotulo(polys), bb: [w, s, e, n], kx: kx, ky: ky, a: area / 1e6, wc: 0, dw: 0, sh: 0, tp: 0, an: 0, ft: 0, tot: 0 };
  }
  async function loadBairros(id) { // um arquivo por estado, com os municípios em sequência; o índice diz onde cada um começa e quanto mede. Devolve null se a cidade não tem bairros no IBGE e 'erro' se a leitura falhou
    var e;
    try { var ri = await fetch('/bairros/idx.json'); if (!ri.ok) return 'erro'; e = (await ri.json())[id]; } catch (x) { return 'erro'; }
    if (!e) return null;
    try {
      var r = await fetch('/bairros/' + e[0] + '.bin', { headers: { Range: 'bytes=' + e[1] + '-' + (e[1] + e[2] - 1) } }); if (!r.ok) return 'erro';
      var buf = await r.arrayBuffer(); if (r.status !== 206) buf = buf.slice(e[1], e[1] + e[2]); // servidor sem suporte a trechos devolve o arquivo inteiro
      var j = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).json(); return j.features.map(prep);
    } catch (x) { return 'erro'; }
  }
  function indicadores() {
    bairros.forEach(function (b) { b.wc = b.dw = b.sh = b.tp = b.an = b.ft = b.tot = 0; });
    pts.forEach(function (p) { if (fora(p.tags)) return; for (var i = 0; i < bairros.length; i++) { var b = bairros[i]; if (p.lon < b.bb[0] || p.lon > b.bb[2] || p.lat < b.bb[1] || p.lat > b.bb[3]) continue; if (inGeom(p.lon, p.lat, b.polys)) { b[p.t]++; b.tot++; break; } } });
  }
  var todosB = false; /* a tabela abre só com os bairros que têm pontos; o botão mostra os demais */
  function tabela() {
    var tb = $('tab').tBodies[0]; tb.textContent = ''; var com = bairros.filter(function (b) { return b.tot; }), vt = $('vt');
    vt.hidden = com.length === bairros.length || (!com.length && bairros.length <= 5); vt.textContent = !todosB ? T.vtodos : com.length ? T.vcom : T.vprim;
    var rows = (todosB || !com.length ? bairros : com).slice().sort(function (a, b) { return sortK === 'n' ? sortD * a.n.localeCompare(b.n, LANG) : sortD * (a[sortK] - b[sortK]) || a.n.localeCompare(b.n, LANG); });
    if (!todosB && !com.length) rows = rows.slice(0, 5); /* cidade sem nenhum ponto: só os primeiros, para não abrir uma tabela comprida de zeros */
    rows.forEach(function (b) {
      var tr = tb.insertRow(); var th = document.createElement('th'); th.scope = 'row'; var bt = document.createElement('button'); bt.textContent = b.n; bt.setAttribute('translate', 'no'); bt.onclick = function () { foca(b); $('mapa').scrollIntoView({ block: 'center' }); }; th.appendChild(bt); tr.appendChild(th);
      tr.insertCell().textContent = num(b.tot); ['wc', 'dw', 'sh', 'tp', 'an', 'ft'].forEach(function (k) { var c = tr.insertCell(); c.textContent = num(b[k]); c.className = 'so-pc'; }); /* no celular aparece só o total; no computador, cada tipo */
    });
    document.querySelectorAll('#tab thead th').forEach(function (th) { var k = th.querySelector('button').getAttribute('data-s'); if (k === sortK) th.setAttribute('aria-sort', sortD > 0 ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort'); });
  }
  $('vt').addEventListener('click', function () { todosB = !todosB; tabela(); if (!todosB) $('vt').scrollIntoView({ block: 'center' }); });
  function pinta() { // bairros como no aplicativo: azul onde há equipamento, laranja onde não há, e o nome com a quantidade
    lyB.clearLayers(); lyL.clearLayers(); if (!bairros) return; if (!deLonge()) { if (selB) L.polygon(selB.polys.map(function (p) { return p.map(function (r) { return r.map(function (c) { return [c[1], c[0]]; }); }); }), { color: selB.tot ? '#2563EB' : '#C2410C', weight: 3, fill: false, interactive: false, pane: 'bairros', renderer: rB }).addTo(lyB); legendas(); return; }
    bairros.forEach(function (b) { var n = b.tot; L.polygon(b.polys.map(function (p) { return p.map(function (r) { return r.map(function (c) { return [c[1], c[0]]; }); }); }), { color: n ? '#2563EB' : '#C2410C', weight: b === selB ? 3 : 1, fillOpacity: n ? 0.06 : 0.16, fillColor: n ? '#2563EB' : '#F97316', interactive: false, pane: 'bairros', renderer: rB }).addTo(lyB); });
    rotulos(); legendas();
  }
  function rotulos() { // aparecem a partir do zoom 13; os bairros maiores ganham o rótulo quando não cabe tudo
    if (rotG) return rotulosG();
    lyL.clearLayers(); if (!bairros || !deLonge() || map.getZoom() < 13) return;
    var vb = map.getBounds(), sz = map.getSize(), boxes = [];
    bairros.slice().sort(function (a, b) { return b.a - a.a; }).forEach(function (b) {
      if (!vb.contains(b.lp) || (b === selB && b.tot)) return; var pt = map.latLngToContainerPoint(b.lp), w = Math.min(110, b.n.length * 6.2 + 14), h = 34, bx = [pt.x - w / 2 - 3, pt.y - h / 2 - 3, pt.x + w / 2 + 3, pt.y + h / 2 + 3];
      if (bx[0] < 4 || bx[2] > sz.x - 4 || bx[1] < 4 || bx[3] > sz.y - 22) return;
      if (boxes.some(function (o) { return bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1]; })) return; boxes.push(bx);
      var d = document.createElement('div'); d.className = 'bairrolab' + (b.tot ? '' : ' zero'); d.setAttribute('aria-hidden', 'true'); d.setAttribute('translate', 'no'); var q = document.createElement('b'); q.textContent = num(b.tot); d.appendChild(q); d.appendChild(document.createTextNode(b.n)); /* a tabela abaixo traz os mesmos números para o leitor de tela */
      L.marker(b.lp, { icon: L.divIcon({ className: 'blabw', html: d, iconSize: [0, 0] }), interactive: false, keyboard: false, pane: 'rotulos' }).addTo(lyL);
    });
  }
  map.createPane('rotulos').style.zIndex = 450; map.getPane('rotulos').style.pointerEvents = 'none';
  map.on('moveend', rotulos);

  /* Página de cidade (/mapa/cidades/...): o resumo do alto usa os mesmos pontos do mapa. Sem dados, não mostra número nenhum. */
  /* "Como citar" da página de cidade: a data dos dados e a de hoje, em ABNT no português e por extenso (APA) nos outros idiomas */
  function citaDatas(dia) {
    var p = String(dia).split('/').map(Number), D = LANG === 'ja' ? new Date(p[0], p[1] - 1, p[2]) : new Date(p[2], p[1] - 1, p[0]), H = new Date(), L = LANG === 'en' ? 'en-US' : LANG, PT = LANG.slice(0, 2) === 'pt'; 
    var ab = function (d) { return d.getDate() + ' ' + ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'][d.getMonth()] + ' ' + d.getFullYear(); }, ext = function (d) { return d.toLocaleDateString(L, { day: 'numeric', month: 'long', year: 'numeric' }); };
    var tem = !isNaN(D), v = { hoje: PT ? ab(H) : ext(H) }; if (tem) { v.ano = String(D.getFullYear()); v.dados = PT ? ab(D) : LANG === 'ja' ? ext(D) : D.getFullYear() + ', ' + D.toLocaleDateString(L, { day: 'numeric', month: 'long' }); }
    [].forEach.call(document.querySelectorAll('[data-cit]'), function (e) { var t = v[e.getAttribute('data-cit')]; if (t) e.textContent = t; });
  }
  citaDatas(''); /* a data de acesso vale mesmo antes de os dados chegarem */
  function cidadePg(dia) {
    citaDatas(dia);
    var ul = $('cid-cartoes'); if (!ul) return; var c = {}, n = 0;
    pts.forEach(function (p) { if (fora(p.tags)) return; c[p.t] = (c[p.t] || 0) + 1; n++; });
    [].forEach.call(ul.children, function (li) { var q = c[li.getAttribute('data-t')] || 0; li.hidden = !q; li.querySelector('b').textContent = num(q); });
    ul.hidden = !n; var tx = $('cid-tx'), s = tx && tx.content.querySelector('[data-k=intro]');
    if (n && s) $('cid-intro').textContent = s.textContent.replace('{n}', num(n)).replace('{d}', dia);
  }
  var atual = null, poeCidade = false, doEndereco = false;
  /* Endereço próprio da busca por cidade: /mapa?cidade=salvador-ba. Quem recebe o link abre a mesma cidade.
     Sem o parâmetro, a página abre como sempre. O endereço canônico continua sendo o da página do mapa. */
  function falha() { return navigator.onLine === false && T.semnet ? T.semnet : T.falhou; } /* sem internet, a culpa não é dos servidores */
  function un(n, k) { return num(n) + ' ' + (n === 1 && T[k + '1'] || T[k]); } /* um ponto, dois pontos */
  function slugC(n) { return String(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function cidadeDoEndereco() { try { var c = new URLSearchParams(location.search).get('cidade'); if (!c) { var pg = document.body.getAttribute('data-pg') || ''; if (pg.indexOf('cidade-') === 0 && pg !== 'cidade-salvador-ba') c = pg.slice(7); } /* a página de uma cidade abre a própria cidade */ return c && /^[a-z0-9-]{2,80}$/.test(c) ? c : null; } catch (e) { return null; } }
  function endCidade(s, nova) { try { var q = s ? '?cidade=' + s : ''; if (q === location.search) return; history[nova ? 'pushState' : 'replaceState'](null, '', location.pathname + q + location.hash); endAntes = location.pathname + location.search; idi.forEach(function (a) { a.setAttribute('data-q', q); }); idiomas(location.hash); } catch (e) {} }
  /* medição: só registra se a pessoa aceitou no aviso de cookies (ver medicao.js) */
  function mede(n, d) { try { if (window.rnbEv) window.rnbEv(n, d); } catch (e) {} }
  /* Cada consulta ao mapa tem um começo e um único desfecho (resultado_mapa). "orig" diz de onde veio o pedido; quem não disser nada é a abertura padrão.
     Uma consulta trocada por outra antes de terminar não gera desfecho. O que vai é a cidade reconhecida pelo mapa, nunca o texto digitado. */
  var op = null, pend = null, orig = null;
  function ini(o, e) { op = { o: o, e: e, t0: Date.now(), f: false }; return op; }
  function fim(c, res, d) { if (!c || c.f || c !== op) return; c.f = true; var x = { resultado: res, escala: c.e, origem: c.o, tempo_ms: Date.now() - c.t0 }, k; for (k in (d || {})) if (d[k] != null) x[k] = d[k]; mede('resultado_mapa', x); }
  function faixa(n) { return !n ? 'zero' : n <= 5 ? '1_5' : n <= 20 ? '6_20' : '21_mais'; }
  /* O município vale pelo contorno dele, não pelo retângulo em volta: ponto do município vizinho não entra no mapa nem na contagem.
     O contorno vem do OpenStreetMap (Nominatim) e fica guardado no navegador, para não ser pedido de novo a cada visita.
     As dez cidades com página própria têm o contorno guardado no site (pontos/contornos, gravado pela tarefa diária), então a contagem delas não depende do Nominatim.
     Se não der para obter o contorno, o mapa mostra os pontos da região em volta, sem número nenhum, e avisa. */
  var CONT = { 'ba-salvador': 'Salvador, BA', 'rj-riodejaneiro': 'Rio de Janeiro, RJ', 'pe-recife': 'Recife, PE', 'ce-fortaleza': 'Fortaleza, CE', 'rs-portoalegre': 'Porto Alegre, RS', 'pr-curitiba': 'Curitiba, PR', 'pa-belem': 'Belém, PA', 'mg-belohorizonte': 'Belo Horizonte, MG', 'sc-florianopolis': 'Florianópolis, SC', 'sp-saopaulo': 'São Paulo, SP' }, CONTN = Object.keys(CONT).map(function (k) { return CONT[k]; });
  var GEOS = {};
  function poligono(g) { /* tipo certo e, em cada parte, anéis com pelo menos quatro pares de coordenadas possíveis */
    if (!g || !/^(Multi)?Polygon$/.test(g.type) || !Array.isArray(g.coordinates)) return null; var ps = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    return ps.length && ps.every(function (p) { return Array.isArray(p) && p.length && p.every(function (r) { return Array.isArray(r) && r.length >= 4 && r.every(function (c) { return Array.isArray(c) && numEm(c[0], -180, 180) && numEm(c[1], -90, 90); }); }); }) ? g : null; }
  /* contornos guardados há mais de 30 dias saem do navegador */
  try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('geo_') !== 0) return; var c = null; try { c = JSON.parse(localStorage.getItem(k)); } catch (e) {} if (!c || !(Date.now() - c.t < 30 * 864e5)) localStorage.removeItem(k); }); } catch (e) {}
  async function contorno(city) {
    if (city.id && GEOS[city.id]) return (city.geo = GEOS[city.id]);
    if (city.id && CONT[city.id]) { try { var rc = await fetch('/pontos/contornos/' + city.id + '.json'); if (rc.ok) { var gc = await rc.json(); if (poligono(gc)) return (city.geo = GEOS[city.id] = gc); } } catch (e) {} }
    if (poligono(city.geo)) return city.geo; if (!city.id) return null;
    try { var c = JSON.parse(localStorage.getItem('geo_' + city.id) || 'null'); if (c && Date.now() - c.t < 30 * 864e5 && poligono(c.g)) return (city.geo = GEOS[city.id] = c.g); } catch (e) {}
    try { var r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&polygon_geojson=1&polygon_threshold=0.0001&limit=5&featuretype=city&accept-language=' + encodeURIComponent(LANG) + '&q=' + encodeURIComponent(city.name)); if (!r.ok) return null;
      var a = (await r.json()).map(nomToCity).filter(function (c) { return c && c.id === city.id && poligono(c.geo); })[0]; if (!a) return null;
      city.geo = GEOS[city.id] = a.geo; if (city.aqui) return a.geo; /* cidade achada pela localização: o contorno vale só nesta página e não fica guardado */ try { localStorage.setItem('geo_' + city.id, JSON.stringify({ t: Date.now(), g: a.geo })); } catch (e) {} return a.geo;
    } catch (e) { return null; }
  }
  /* Perto de mim: o navegador só pergunta pela localização depois do toque no botão. A posição fica nesta página, não vai para as estatísticas nem para o endereço.
     No Brasil, os pontos vêm só dos arquivos do próprio site, sem o botão Atualizar pontos; fora do Brasil, o Overpass recebe só uma área de uns 10 km, com o centro arredondado. */
  var eu = null, lyE = L.layerGroup().addTo(map);
  function metros(p) { return map.distance([eu.lat, eu.lon], [p.lat, p.lon]); }
  function dist(m) { return m < 950 ? num(Math.max(10, Math.round(m / 10) * 10)) + ' m' : num(m / 1000, 1) + ' km'; }
  /* estados em volta da posição (até uns 11 km): perto da divisa entram os dois lados, e a praia que o contorno simplificado deixa de fora ainda vale. Dentro de outro país, nenhum. */
  function distPoli(x, y, g) { var m = 9, k = Math.cos(y * Math.PI / 180); rings(g).forEach(function (p) { var r = p[0]; for (var i = 1; i < r.length; i++) { var x1 = (r[i - 1][0] - x) * k, y1 = r[i - 1][1] - y, dx = (r[i][0] - x) * k - x1, dy = r[i][1] - y - y1, t = Math.max(0, Math.min(1, -(x1 * dx + y1 * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x1 + t * dx, y1 + t * dy)); } }); return m; }
  async function ufsPerto(lat, lon) {
    var u = await pega('ufs', '/geo/ufs.json'), dentro = false, l = u.ufs.filter(function (x) { if (inGeom(lon, lat, rings(x.g))) { dentro = true; return true; } return distPoli(lon, lat, x.g) < 0.1; }).map(function (x) { return x.s.toLowerCase(); });
    if (l.length && !dentro) { try { var w = await pega('mundo', '/geo/mundo.json'); if (w.paises.some(function (p) { return p.i && p.i !== 'BR' && inGeom(lon, lat, rings(p.g)); })) return []; } catch (e) {} } return l;
  }
  async function espelhoPerto(city) { var r = await Promise.all(city.ufs.map(function (f) { return espelho({ uf: f, bbox: city.bbox }); })); if (r.some(function (x) { return !x; })) return null; return { pts: [].concat.apply([], r.map(function (x) { return x.pts; })), dia: r[0].dia }; }
  /* município em que a pessoa está, achado no próprio navegador com os contornos simplificados do IBGE (geo/mun). Fora de todos (praia, píer), vale o mais próximo, até uns 5 km. */
  async function municipioDe(lat, lon, ufs) {
    var l = await Promise.all(ufs.map(function (f) { return pega('mun-' + f, '/geo/mun/' + f + '.json').then(function (j) { return j.map(function (m) { return { uf: f, n: m[0], g: m[1] }; }); }); })), a = [].concat.apply([], l);
    var m = a.filter(function (x) { return inGeom(lon, lat, x.g); })[0];
    if (!m) { var d = 0.045; a.forEach(function (x) { if (!x.g.some(function (p) { return p[0].some(function (c) { return Math.abs(c[0] - lon) < 0.5 && Math.abs(c[1] - lat) < 0.5; }); })) return; var q = distPoli(lon, lat, { type: 'MultiPolygon', coordinates: x.g }); if (q < d) { d = q; m = x; } }); }
    if (!m) return null; var U = m.uf.toUpperCase();
    return { uf: m.uf, br: true, aqui: true, id: (m.uf + '-' + m.n).toLowerCase().normalize('NFD').replace(/[^a-z0-9-]/g, ''), name: m.n + ', ' + U, bbox: caixaDe(m.g, 0.05) };
  }
  function caixaDe(ps, f) { var w = 180, s = 90, e = -180, n = -90; ps.forEach(function (p) { p[0].forEach(function (c) { w = Math.min(w, c[0]); e = Math.max(e, c[0]); s = Math.min(s, c[1]); n = Math.max(n, c[1]); }); }); return [w - f, s - f, e + f, n + f]; }
  function marcaEu() { lyE.clearLayers(); if (!eu) return; if (eu.ac < 6000) L.circle([eu.lat, eu.lon], { radius: eu.ac, color: '#2563EB', weight: 1, fillOpacity: 0.1, interactive: false }).addTo(lyE); L.marker([eu.lat, eu.lon], { icon: L.divIcon({ className: '', html: '<div class="eu"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }), title: T.voce, alt: T.voce, interactive: false, keyboard: false, zIndexOffset: 1000 }).addTo(lyE); }
  function textoPerto(dia, city, manter, semTotal) { /* city: no Brasil, o município em que a pessoa está, com o total dele; os pontos vizinhos, de outros municípios, valem para a distância e não entram na conta */
    var ini0 = city && semTotal ? city.name : city ? city.name + ' · ' + un(pts.filter(function (p) { return !fora(p.tags); }).length, 'pontos') : T.perto;
    var uso = (city ? pts.concat(city.vizinhos || []) : pts).filter(function (p) { return !fora(p.tags); }).map(function (p) { return { p: p, d: metros(p) }; }).filter(function (x) { return x.d <= 10000; }).sort(function (a, b) { return a.d - b.d; });
    if (!uso.length) { if (!manter) map.setView([eu.lat, eu.lon], 14, { animate: false }); return ini0 + ' · ' + T.pertonada; }
    var wcs = uso.filter(function (x) { return x.p.t === 'wc'; }), wc = wcs.filter(function (x) { return !fechado(x.p.tags); })[0] || wcs[0], /* o fechado só vale se não houver outro */ n2 = uso.filter(function (x) { return x.d <= 2000; }).length, alvo = wc || uso[0];
    if (!manter) map.fitBounds(L.latLngBounds([[eu.lat, eu.lon], [alvo.p.lat, alvo.p.lon]]).pad(0.35), { maxZoom: 17, animate: false });
    return ini0 + (n2 ? ' · ' + un(n2, 'pertoraio') : '') + (wc ? ' · ' + T.pertowc + ' ' + dist(wc.d) + (fechado(wc.p.tags) ? ' (' + T.fechado.toLowerCase() + ')' : '') : '') + (eu.ac > 500 ? ' · ' + T.aprox : '') + dia;
  }
  function pedeLocal(inicio) { /* inicio: a pessoa tocou em Perto de mim na página inicial. Sem a localização, o mapa abre em Salvador, como sempre, e o aviso fica na tela */
    inicio = inicio === true; function semLocal() { if (!inicio) { estado.textContent = T.semloc; return; } var vez = busca; abrir(SALVADOR).then(function () { if (vez === busca) estado.textContent = T.semloc; }); }
    if (!navigator.geolocation) { semLocal(); return; }
    var b = $('perto'); b.disabled = true; estado.textContent = T.localizando; var minha = ++busca; ++seq; poeCidade = false; /* uma busca que não achou a cidade não pode levar o município da pessoa para o endereço */
    navigator.geolocation.getCurrentPosition(async function (g) {
      b.disabled = false; if (minha !== busca) return; soltaPonto(); endCidade(null, true); $('q').value = ''; $('se').value = ''; $('sr').value = ''; $('sp').value = ''; $('res').hidden = true;
      eu = { lat: g.coords.latitude, lon: g.coords.longitude, ac: g.coords.accuracy || 0 }; var ufs; try { ufs = await ufsPerto(eu.lat, eu.lon); } catch (e) { ufs = null; } if (minha !== busca) return; if (!ufs) { eu = null; if (inicio) abrir(SALVADOR); else estado.textContent = falha(); return; }
      var c = Math.round(eu.lat * 100) / 100, d = Math.round(eu.lon * 100) / 100, dy = 0.1, dx = 0.1 / Math.max(0.2, Math.cos(eu.lat * Math.PI / 180));
      var volta = [d - dx, c - dy, d + dx, c + dy], mun = null;
      if (ufs.length) { /* no Brasil, abre o município inteiro, como na busca pelo nome, com o ponto azul e a distância */
        try { mun = await municipioDe(eu.lat, eu.lon, ufs); if (mun) { var gm = await contorno(mun); if (gm) mun.bbox = caixaDe(rings(gm), 0); } } catch (e) { mun = null; } if (minha !== busca) return;
        if (mun) { mun.volta = volta; mun.ufs = ufs; orig = 'vizinhanca'; return abrir(mun); }
      }
      orig = 'vizinhanca'; abrir({ id: null, perto: true, name: T.perto, ufs: ufs, br: ufs.length > 0, bbox: volta });
    }, function () { b.disabled = false; if (minha !== busca) return; semLocal(); if (!inicio && atual) $('atualizar').hidden = !!(atual.perto && atual.br); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  }
  $('perto').addEventListener('click', pedeLocal);
  function soDentro(lista, g) { if (!poligono(g)) return lista; var rg = rings(g); return lista.filter(function (p) { return inGeom(p.lon, p.lat, rg); }); }
  function minhaPg(city) { var m = /^cidade-(.+)-([a-z]{2})$/.exec(document.body.getAttribute('data-pg') || ''); return !!m && city.id === m[2] + '-' + m[1].replace(/-/g, ''); } /* o resumo do alto da página de uma cidade não muda quando a pessoa abre outra no mapa */
  async function abrir(city, foco, manter, vivo) { var aqui = !!city.aqui, viz = !aqui && (orig === 'vizinhanca' || !!city.viz), ctx = viz || aqui || city.extra ? null : (pend || ini(orig || 'padrao', 'municipio')); /* a área de um ponto aberto por link não é medida, nem em "Atualizar pontos": o nome dela é o do ponto */ pend = null; orig = null; city.viz = viz; if (poeCidade) { poeCidade = false; if (!aqui && !city.perto) endCidade(city.slug === undefined ? slugC(city.name) : city.slug, true); } var extra = city.extra, gp = contorno(city);
    var antes = manter ? prt : null; atual = city; $('atualizar').hidden = true; imp(null);
    $('painel2').hidden = true; $('falhag').hidden = true; rotG = null; pinosNao = false; areaU = false; selB = null; legendas(); if (!city.perto && !aqui) eu = null; if (!manter) zB = 15; marcaEu(); FUSO = city.perto ? 'aqui' : city.uf ? fusoDe(city.uf) : viz ? FUSO : null;
    var my = ++seq; estado.textContent = T.carregando; $('falhab').hidden = true;
    if (!manter) { pts = []; bairros = null; lyP.clearLayers(); lyB.clearLayers(); lyL.clearLayers(); $('painel').hidden = true; } /* trocou de cidade: a tabela e os pinos da anterior saem na hora */
    if ((city.perto || aqui) && !manter) map.setView([eu.lat, eu.lon], 15, { animate: false }); else if (!foco && !manter) map.fitBounds([[city.bbox[1], city.bbox[0]], [city.bbox[3], city.bbox[2]]]);
    var esp = city.perto ? (city.br ? await espelhoPerto(city) : null) : (!vivo && !foco && city.uf) ? await espelho(city) : null, dia = '', novos;
    if (my !== seq) return;
    if (aqui && !city.vizinhos) { try { city.volta10 = null; city.volta10 = await espelhoPerto({ ufs: city.ufs, bbox: city.volta }); } catch (e) {} if (my !== seq) return; }
    if (esp) { novos = esp.pts; dia = ' · ' + T.dadosde + ' ' + esp.dia; }
    else {
      try { if (city.perto && city.br) throw new Error('espelho'); /* no Brasil, a área em volta da pessoa não vai para o Overpass */ var resp = await overpass(queryBBox(city.bbox)); if (manter && pts.length >= 5 && !validos(resp).length) throw new Error('vazio'); /* lista vazia onde já havia pontos é falha do servidor: ficam os que estão na tela, como no aplicativo */ novos = parse(resp, city.br || city.pais === 'br'); }
      catch (e) { if (my !== seq) return; if (!ctx) mede('erro_componente', { componente: 'vizinhanca', escala: 'ponto' }); else fim(ctx, 'erro', { etapa_erro: 'pontos', cidade: city.name }); estado.textContent = falha(); $('atualizar').hidden = !!(city.perto && city.br); if (!manter) { pts = []; bairros = null; draw(); lyB.clearLayers(); lyL.clearLayers(); $('painel').hidden = true; } else if (antes) imp(antes); /* os pontos de antes continuam na tela: dá para baixar e imprimir */ /* falhou ao trocar de cidade: não deixa na tela os pontos da cidade anterior */ return; }
    }
    var geoC = await gp; if (my !== seq) return; /* chegou depois de outra busca: não mexe em nada */
    pts = soDentro(novos, geoC); if (extra && !pts.some(function (x) { return x.id === extra.id; })) pts.push(extra); /* ponto do link que a busca da área não traz */ bairros = null; lyB.clearLayers(); lyL.clearLayers(); $('painel').hidden = true;
    if (city.perto) { draw(); $('atualizar').hidden = city.br; estado.textContent = textoPerto(dia); return; }
    if (aqui && !city.vizinhos) { var dele = {}; pts.forEach(function (p) { dele[p.id] = 1; }); city.vizinhos = city.volta10 ? city.volta10.pts.filter(function (p) { return !dele[p.id]; }) : []; }
    if (!viz && !poligono(geoC)) { draw(); $('atualizar').hidden = false; estado.textContent = (aqui && eu ? textoPerto(dia, city, manter, true) : city.name) + ' · ' + (city.id ? T.semcont : T.semcont2); fim(ctx, 'com_pontos', { cidade: city.name, fonte: esp ? 'espelho' : 'overpass' }); return; } /* sem o contorno, entrariam pontos de municípios vizinhos: nenhum número aparece */
    draw(); $('atualizar').hidden = false; if (aqui && eu) { estado.textContent = textoPerto(dia, city, manter); if (!manter) zB = Math.min(15, map.getZoom()); } else estado.textContent = city.name + ' · ' + un(pts.filter(function (p) { return !fora(p.tags); }).length, 'pontos') + dia; /* fora de uso aparece em cinza no mapa, mas não entra na conta */ if (minhaPg(city)) cidadePg(esp ? esp.dia : hojeBr()); fim(ctx, pts.length ? 'com_pontos' : 'sem_pontos', { cidade: city.name, faixa_pontos: faixa(pts.length), fonte: esp ? 'espelho' : 'overpass' });
    if (foco && !manter) { var p = pts.filter(function (x) { return x.id === foco; })[0]; if (p) { focoId = p.id; map.setView([p.lat, p.lon], 19, { animate: false }); draw(); } } /* com o ponto do link já na tela, o mapa não volta para ele se a pessoa já saiu dali */
    if (!viz) prt = { tipo: 'cidade', ufs: city.br && city.uf ? [city.uf.toUpperCase()] : [], nome: city.name, br: city.br, geo: geoC, dia: esp ? esp.dia : hojeBr(), vivo: !esp };
    if (!city.id) { if (!viz) imp(prt); return; }
    var bs = await loadBairros(city.id); if (my !== seq) return;
    if (bs === 'erro') { $('falhab').hidden = false; mede('erro_componente', { componente: 'bairros', escala: 'municipio' }); return; } /* falha de leitura não é falta de cobertura */
    if (!bs) { var cont = false; if (city.geo && /Polygon/.test(city.geo.type)) { try { var rg = rings(city.geo), tem = pts.some(function (p) { return !fora(p.tags) && inGeom(p.lon, p.lat, rg); }); L.geoJSON(city.geo, { style: { color: tem ? '#2563EB' : '#C2410C', weight: 1.5, fillOpacity: tem ? 0.06 : 0.16, fillColor: tem ? '#2563EB' : '#F97316' }, interactive: false, pane: 'bairros' }).addTo(lyB); cont = true; areaU = true; legendas(); } catch (e) {} } /* sem bairros no IBGE: o município inteiro vale como área, com a mesma regra de cor dos bairros */ if (city.br) estado.textContent += ' · ' + (cont ? T.semp : T.semp2); /* a observação vai na linha de estado, junto da data */ imp(prt); return; }
    bairros = bs; $('painel').hidden = false;
    imp(prt); indicadores(); var tw = 0, td = 0; bairros.forEach(function (b) { tw += b.wc; td += b.dw; }); $('resumo').textContent = city.name + ' · ' + un(bairros.length, 'bairros') + ' ' + T.censo + ' · ' + un(tw, 'banheiros') + ' · ' + un(td, 'bebedouros'); tabela(); pinta(); draw(); /* com os bairros carregados, vale a regra de zoom: de longe, os pinos saem */
  }
  function nomToCity(j) { var a = j.address || {}; var nm = a.city || a.town || a.municipality || a.village || j.name; var uf = (a['ISO3166-2-lvl4'] || '').split('-')[1] || ''; var bb = j.boundingbox; if (!bb || !nm) return null; var br = a.country_code === 'br', nd = j.namedetails || {}, lat = [nm, nd.name, nd['name:en']].filter(function (x) { return x && slugC(x); })[0] || '', outro = lat !== nm; /* em japonês, o nome vem em outra escrita: o endereço da página e o código do município usam o nome local ou, sem ele, o inglês */ return { slug: outro ? (lat ? slugC(lat + (br && uf ? '-' + uf : '')) : '') : undefined, uf: br && uf ? uf.toLowerCase() : null, id: br ? (uf + '-' + (lat || nm)).toLowerCase().normalize('NFD').replace(/[^a-z0-9-]/g, '') : null, name: nm + (br && uf ? ', ' + uf : (a.state ? ', ' + a.state : '') + (a.country ? ', ' + a.country : '')), bbox: [+bb[2], +bb[0], +bb[3], +bb[1]], br: br, geo: j.geojson || null }; }

  /* nomes das cidades que têm bairros no IBGE; o Nominatim não permite sugerir ao digitar, por isso as listas são do próprio site */
  var APELIDO = { madri: 'Madrid, España' };
  var nomes = [], busca = 0;
  var nomesProntos = fetch('/bairros/nomes.json').then(function (r) { return r.ok ? r.json() : []; }).then(function (l) { if (Array.isArray(l)) nomes = l; }).catch(function () {});
  /* a lista de cidades encontradas fica por cima da página: fecha com Esc, ao tocar fora dela e ao mudar o texto do campo */
  function fechaRes(foco) { var u = $('res'); if (u.hidden) return; u.hidden = true; $('q').setAttribute('aria-expanded', 'false'); $('q').removeAttribute('aria-activedescendant'); if (foco) $('q').focus(); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('res').hidden) { e.preventDefault(); fechaRes(true); } }); /* sem isto, o Esc também apagaria o texto do campo */
  document.addEventListener('click', function (e) { if (!$('res').contains(e.target)) fechaRes(); });
  /* Sugestões ao digitar: as listas ficam no próprio site (municípios do IBGE; cidades de outros países, da Natural Earth, no idioma da página) e só são baixadas quando a pessoa entra no campo.
     Aparecem a partir da terceira letra, com ou sem acento; em japonês, a partir do primeiro caractere. O que é digitado não sai do navegador antes da escolha ou da busca. */
  var CID = null, cidP = null, sel = -1, vez = 0, TROCA = { 'ı': 'i', 'ß': 'ss', 'ø': 'o', 'ł': 'l', 'đ': 'd', 'æ': 'ae', 'œ': 'oe' };
  function chave(t) { return t.toLowerCase().replace(/[ıßøłđæœ]/g, function (c) { return TROCA[c]; }).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/g, ' ').trim(); }
  function doJson(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.json(); }); }
  function carregaCid() {
    return cidP || (cidP = Promise.all([doJson('/geo/municipios.json'), doJson('/geo/cidades-' + LANG.slice(0, 2).toLowerCase() + '.json').catch(function () { return []; })]).then(function (d) {
      CID = d[0].map(function (c) { return { n: c[0] + ', ' + c[1], k: [chave(c[0])] }; }).concat(d[1].map(function (c) { var pa = nomePais(c[1]), al = c[4] ? c[4].split('|') : []; return { n: c[0] + (c[5] ? ', ' + c[5] : '') + (chave(pa).indexOf(chave(c[0])) === 0 ? '' : ', ' + pa), k: [c[0]].concat(al).filter(Boolean).map(chave), lat: c[2], lon: c[3], q: al[0] || c[0] }; }));
    }).catch(function () { cidP = null; }));
  }
  function sugere(v) {
    if (v !== vez) return; var u = $('res'), t = $('q').value, k = chave(t.split(',')[0]), min = /[\u3040-\u30ff\u4e00-\u9fff]/.test(k) ? 1 : 3; sel = -1; fechaRes(); if (k.length < min || !CID) return;
    var tk = chave(t), l = [], m = []; CID.forEach(function (c) { if (t.indexOf(',') > 0 && chave(c.n).indexOf(tk) !== 0) return; if (c.k.some(function (x) { return x.indexOf(k) === 0; })) l.push(c); else if (c.k.some(function (x) { return x.indexOf(' ' + k) > 0; })) m.push(c); });
    l = l.concat(m); var br = l.filter(function (c) { return !c.q; }), mu = l.filter(function (c) { return c.q; }), ig = mu.filter(function (c) { return c.k.indexOf(k) >= 0; }); /* 8 opções: o Brasil primeiro, mas a cidade estrangeira com o nome exato e até duas outras sempre têm lugar */
    var nm = Math.max(Math.min(mu.length, 8 - br.length), Math.min(mu.length, 2)); l = br.slice(0, 8 - nm).concat(ig.concat(mu.filter(function (c) { return ig.indexOf(c) < 0; })).slice(0, nm)); if (!l.length) return;
    u.textContent = ''; u.setAttribute('role', 'listbox'); u.setAttribute('aria-label', document.querySelector('label[for=q]').textContent);
    l.forEach(function (c, i) { var li = document.createElement('li'), b = document.createElement('button'); li.setAttribute('role', 'presentation'); b.type = 'button'; b.id = 'sg' + i; b.tabIndex = -1; b.setAttribute('role', 'option'); b.setAttribute('aria-selected', 'false'); b.setAttribute('translate', 'no'); b.textContent = c.n; b.addEventListener('mousedown', function (e) { e.preventDefault(); }); b.onclick = function (e) { $('q').value = c.n; vez++; fechaRes(); if (e.detail) $('q').blur(); /* no celular, fecha o teclado */ $('busca').dispatchEvent(new Event('submit', { cancelable: true })); }; li.appendChild(b); u.appendChild(li); });
    u.hidden = false; $('q').setAttribute('aria-expanded', 'true');
  }
  $('q').addEventListener('focus', carregaCid); $('q').addEventListener('input', function () { var v = ++vez; carregaCid().then(function () { sugere(v); }); });
  $('q').addEventListener('blur', function () { if ($('q').getAttribute('aria-expanded') === 'true') fechaRes(); });
  $('q').addEventListener('keydown', function (e) {
    var bs = $('res').hidden ? [] : [].slice.call($('res').querySelectorAll('[role=option]')); if (!bs.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = e.key === 'ArrowDown' ? (sel + 1) % bs.length : (sel <= 0 ? bs.length : sel) - 1; bs.forEach(function (b, i) { b.setAttribute('aria-selected', String(i === sel)); }); bs[sel].scrollIntoView({ block: 'nearest' }); $('q').setAttribute('aria-activedescendant', 'sg' + sel); }
    else if (e.key === 'Enter' && sel >= 0 && !e.isComposing) { e.preventDefault(); bs[sel].click(); }
  });
  $('busca').addEventListener('submit', async function (ev) {
    ev.preventDefault(); var q = $('q').value.trim(); var veioEnd = doEndereco; doEndereco = false; poeCidade = !!q && !veioEnd; if (!q) { endCidade(null, true); soltaPonto(); if ($('se').value) return verEstado($('se').value); if ($('sr').value) return verRegiao($('sr').value); var pa = $('sp').value; return !pa ? verMundo() : pa === 'BR' ? verBrasil() : verPais(pa); } /* sem município: vale o estado, depois a região, depois o país */ $('se').value = ''; $('sr').value = ''; $('sp').value = ''; var minha = ++busca; ++seq; soltaPonto(); var ap = APELIDO[q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')]; if (ap) q = ap; /* grafia brasileira que o Nominatim não reconhece */ vez++; var est = CID ? CID.filter(function (c) { return c.n === q; })[0] : null, daLista = nomes.indexOf(q) >= 0 || CONTN.indexOf(q) >= 0 || !!(est && !est.q), alvo = daLista ? q.replace(/^(.*), ([A-Z]{2})$/, function (m, n, u) { return (u + '-' + n).toLowerCase().normalize('NFD').replace(/[^a-z0-9-]/g, ''); }) : null; if (daLista) q += ', Brasil'; var ul = $('res'); fechaRes(); ul.textContent = ''; ul.removeAttribute('role'); ul.removeAttribute('aria-label'); estado.textContent = T.buscando; var cb = ini(veioEnd ? (orig || 'url_cidade') : 'busca', 'municipio'); orig = null; if (!veioEnd) mede('busca_cidade', { entrada: daLista || est ? 'nome_da_lista' : 'outro_nome' }); /* a busca feita pela pessoa conta no envio, ache ou não a cidade */
    try {
      if (alvo && CONT[alvo]) { var gs = await contorno({ id: alvo, name: q }).catch(function () { return null; }); if (minha !== busca) return; if (poligono(gs)) { var cx = [180, 90, -180, -90]; rings(gs).forEach(function (p) { p[0].forEach(function (c) { cx = [Math.min(cx[0], c[0]), Math.min(cx[1], c[1]), Math.max(cx[2], c[0]), Math.max(cx[3], c[1])]; }); }); pend = cb; return abrir({ uf: alvo.split('-')[0], id: alvo, name: q.replace(/, Brasil$/, ''), bbox: cx, br: true, geo: gs }); } } /* pontos e contorno destas cidades estão no próprio site: abrem mesmo com a busca de nomes fora do ar */
      var nom = function (t, extra) { return fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&polygon_geojson=1&polygon_threshold=0.0001&limit=5&featuretype=city&namedetails=1' + (extra || '') + '&accept-language=' + encodeURIComponent(LANG) + '&q=' + encodeURIComponent(t)).then(function (r) { return r.json(); }); }, achados = null;
      if (est && est.q) { achados = (await nom(est.q, '&bounded=1&viewbox=' + [est.lon - 0.7, est.lat + 0.7, est.lon + 0.7, est.lat - 0.7].map(function (v) { return v.toFixed(1); }).join(','))).map(nomToCity).filter(Boolean).slice(0, 1); if (minha !== busca) return; } /* cidade de outro país escolhida na lista: a posição tira a dúvida entre nomes iguais */
      var list = achados && achados.length ? achados : (await nom(q)).map(nomToCity).filter(Boolean); if (minha !== busca) return; /* a pessoa já pediu outra cidade */
      var seen = {}; list = list.filter(function (c) { if (seen[c.name]) return false; seen[c.name] = 1; return true; });
      if (alvo) { var certo = list.filter(function (c) { return c.id === alvo; })[0] || list.filter(function (c) { return c.br && c.uf === alvo.split('-')[0]; })[0]; /* em japonês o nome vem em outra escrita: vale o estado */ if (certo) { certo.id = alvo; certo.slug = slugC(q.replace(/, Brasil$/, '')); pend = cb; return abrir(certo); } }
      if (!list.length) { estado.textContent = T.nada; fim(cb, 'sem_correspondencia'); return; }
      if (list.length === 1) { pend = cb; return abrir(list[0]); }
      estado.textContent = ''; list.forEach(function (c) { var li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = c.name; b.setAttribute('translate', 'no'); b.onclick = function () { ul.hidden = true; if (cb === op) pend = cb; else orig = 'busca'; abrir(c); }; li.appendChild(b); ul.appendChild(li); }); ul.hidden = false; ul.querySelector('button').focus();
    } catch (e) { if (minha === busca) { estado.textContent = falha(); fim(cb, 'erro', { etapa_erro: 'nome' }); } }
  });
  document.querySelectorAll('#tab thead button').forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-s'); if (k === sortK) sortD = -sortD; else { sortK = k; sortD = k === 'n' ? 1 : -1; } if (bairros) tabela(); }); });

  $('volta').addEventListener('click', function () { setTimeout(function () { $('q').focus(); }, 0); }); /* o link de volta deixa o campo pronto para digitar */
  /* no celular, os três botões ficam abaixo do mapa, para o mapa aparecer já na primeira tela; no computador, ficam acima. Mudam de lugar na página, e não só no desenho, para a ordem do teclado e do leitor de tela acompanhar */
  (function () { var mq = window.matchMedia('(max-width:820px)'), pc = $('atualizar').parentNode, pe = $('barra2'); if (!pe) return; function poe() { var alvo = mq.matches ? pe : pc; ['atualizar', 'baixar', 'imprimir'].forEach(function (i) { if ($(i).parentNode !== alvo) alvo.appendChild($(i)); }); } poe(); if (mq.addEventListener) mq.addEventListener('change', poe); })();
  $('atualizar').addEventListener('click', function () { if (atual) { orig = 'atualizar'; abrir(atual, null, true, true); } });

  /* ----- estado, região, Brasil e mundo -----
     Estado: contorno do IBGE e os pontos do espelho diário. Região e Brasil: os estados pintados, com o total de cada um.
     Mundo: os países pintados, só com o total. A cor segue a regra dos bairros (azul com equipamento, laranja sem); cinza é sem dados.
     O zoom se ajusta para a área escolhida caber inteira na tela. */
  var GEO = { ufs: null, tot: null, mundo: null, paises: null }, rotG = null;
  var TIPOS = ['wc', 'dw', 'sh', 'tp', 'an', 'ft'], LEG = document.querySelector('.legenda.pinos'), LEG2 = $('leg2');
  function cabe(b, pad) { map.options.zoomSnap = 0.25; map.fitBounds(b, { padding: [pad, pad], animate: false }); map.options.zoomSnap = 1; } // zoom fracionado só no ajuste, para a área caber inteira e ocupar a tela
  async function pega(k, url) { if (GEO[k]) return GEO[k]; var r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return (GEO[k] = await r.json()); }
  function corArea(c) { return c == null ? { color: '#475569', weight: 1, fillColor: '#94A3B8', fillOpacity: 0.28, dashArray: '4 3' } : c > 0 ? { color: '#2563EB', weight: 1, fillColor: '#2563EB', fillOpacity: 0.08 } : { color: '#C2410C', weight: 1, fillColor: '#F97316', fillOpacity: 0.2 }; }
  /* O que a folha de impressão (impressao.js) precisa saber da tela: a cidade ou o país que está no mapa, com os mesmos pontos e a mesma contagem. O botão só aparece quando há o que imprimir. */
  var BI = $('imprimir'), BD = $('baixar'), prt = null; /* BD: baixar os pontos (exportar.js); num país estrangeiro só há o total, então não aparece */
  function imp(x) { prt = x; if (BI) BI.hidden = !x; if (BD) BD.hidden = !x || !baixavel(x); }
  function baixavel(x) { return x.tipo === 'pais' ? !!(x.br && x.total) : pts.length > 0; }
  async function lerUF(s) { var r = await fetch('/pontos/' + s.toLowerCase() + '.json'); if (r.status === 404) return []; if (!r.ok) throw new Error('uf ' + s); return (await r.json()).map(function (e) { return { id: e[0], lat: e[1], lon: e[2], tags: e[3] || {} }; }).filter(function (p) { p.t = typeOf(p.tags); return p.t && !semAcesso(p.tags); }); }
  /* a impressão pede os pontos direto ao OpenStreetMap, como o botão Atualizar pontos; se não der, o mapa continua com o que tinha */
  async function atualiza() { var c = atual, p = prt, sb = selB && selB.n; if (!c || !p) return false; orig = 'atualizar'; await abrir(c, null, true, true); if (atual !== c) return false; if (!prt) { imp(p); return false; } if (sb && bairros) { selB = bairros.filter(function (b) { return b.n === sb; })[0] || null; selZ = map.getZoom(); draw(); pinta(); } return true; }
  /* a folha de impressão e a exportação só são carregadas no primeiro toque em cada botão; o próprio arquivo abre a janela quando termina de carregar (data-espera) */
  [BI, BD].forEach(function (b) { if (!b || !b.getAttribute('data-js')) return; var pedido = false; b.addEventListener('click', function () {
    if (pedido) return; pedido = true; b.setAttribute('data-espera', '1'); var s = document.createElement('script'); s.src = b.getAttribute('data-js');
    s.onerror = function () { s.remove(); pedido = false; b.removeAttribute('data-espera'); var td = $('td'), er = td && (td.content || td).querySelector('[data-k=erro]'); if (er) estado.textContent = er.textContent; }; document.body.appendChild(s); }); });
  window.RNBMapa = function () {
    if (!prt) return null; var c = prt.tipo === 'cidade', o = { tipo: prt.tipo, regiao: !!prt.regiao, nome: prt.nome, dia: prt.dia, vivo: !!prt.vivo, atualiza: atualiza, br: !!prt.br, areas: prt.areas || [], total: prt.total, porTipo: prt.porTipo || null, caixa: prt.caixa || null, geo: c ? prt.geo : null, bairros: c && bairros && bairros.length ? bairros : null, escolhido: selB ? selB.n : '',
      pts: c || prt.tipo === 'estado' ? pts.filter(function (p) { return !fora(p.tags); }) : [], todos: c || prt.tipo === 'estado' ? pts : [], fora: fora, LANG: LANG, COLOR: COLOR, nomes: {}, plural: nomesTipo(), esc: esc, num: num, aguaCurta: function (p) { return aguaRuim(p) ? { no: T.agnoc, untreated: T.agstc, conditional: T.agcoc }[p.tags.drinking_water] : ''; }, restrito: restrito, ohTxt: ohTxt, inGeom: inGeom, conferido: conferido, overpass: overpass, mede: mede, slug: slugC, baixa: baixavel(prt), ufs: prt.ufs || [], lerUF: lerUF,
      fundo: function (m, dpr) { var l = camadas('light', null, dpr); l.forEach(function (x) { x.addTo(m); }); if (l[1].setZIndex) l[1].setZIndex(2); return l; } };
    TIPOS.forEach(function (k) { o.nomes[k] = T[k]; }); return o;
  };
  function limpa() { ++seq; ++busca; imp(null); pts = []; bairros = null; atual = null; rotG = null; lyP.clearLayers(); lyB.clearLayers(); lyL.clearLayers(); ['painel', 'painel2', 'falhab', 'falhag', 'res', 'atualizar'].forEach(function (i) { $(i).hidden = true; }); estado.textContent = T.carregandog; eu = null; marcaEu(); FUSO = null; pinosNao = true; areaU = false; selB = null; legendas(); return seq; }
  function rotulosG() { // total e nome de cada área; as maiores ganham o rótulo quando não cabe tudo
    lyL.clearLayers(); if (!rotG) return; var vb = map.getBounds(), sz = map.getSize(), boxes = [];
    rotG.forEach(function (a) { if (!a.lp || !vb.contains(a.lp)) return; var pt = map.latLngToContainerPoint(a.lp), w = Math.min(110, a.n.length * 6.2 + 14), h = 34, bx = [pt.x - w / 2 - 3, pt.y - h / 2 - 3, pt.x + w / 2 + 3, pt.y + h / 2 + 3];
      if (bx[0] < 4 || bx[2] > sz.x - 4 || bx[1] < 4 || bx[3] > sz.y - 22) return; if (boxes.some(function (o) { return bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1]; })) return; boxes.push(bx);
      var d = document.createElement('div'); d.className = 'bairrolab' + (a.c == null ? ' sd' : a.c ? '' : ' zero'); d.setAttribute('aria-hidden', 'true'); d.setAttribute('translate', 'no'); var q = document.createElement('b'); q.textContent = a.c == null ? T.sd : num(a.c); d.appendChild(q); d.appendChild(document.createTextNode(a.n));
      L.marker(a.lp, { icon: L.divIcon({ className: 'blabw', html: d, iconSize: [0, 0] }), interactive: false, keyboard: false, pane: 'rotulos' }).addTo(lyL); });
  }
  function areas(lista) { // lista: [{ n, c, g }]: desenha, ajusta o zoom e prepara os rótulos
    var grupo = L.featureGroup(lista.map(function (a) { return L.geoJSON(a.g, { style: corArea(a.c), interactive: false, pane: 'bairros' }); })).addTo(lyB);
    lista.forEach(function (a) { a.lp = pontoRotulo(rings(a.g)); var r = rings(a.g), ar = 0; r.forEach(function (p) { var x0 = 180, x1 = -180, y0 = 90, y1 = -90; p[0].forEach(function (c) { if (c[0] < x0) x0 = c[0]; if (c[0] > x1) x1 = c[0]; if (c[1] < y0) y0 = c[1]; if (c[1] > y1) y1 = c[1]; }); ar += (x1 - x0) * (y1 - y0); }); a.ar = ar; });
    rotG = lista.slice().sort(function (a, b) { return b.ar - a.ar; }); legendas(); return grupo;
  }
  var t2 = null; // tabela das telas de estado, região, Brasil e mundo; cada célula é um texto ou [texto, valor para ordenar]
  function cel(c, i) { return Array.isArray(c) ? c[i] : c; }
  function desenha2() {
    var t = $('tab2'), h = t.tHead, b = t.tBodies[0]; h.textContent = ''; b.textContent = ''; var tr = h.insertRow();
    t2.cab.forEach(function (c, i) { var th = document.createElement('th'), bt = document.createElement('button'); th.scope = 'col'; bt.type = 'button'; bt.textContent = c; bt.title = T.ord + ' ' + c; if (i === t2.k) th.setAttribute('aria-sort', t2.d > 0 ? 'ascending' : 'descending');
      bt.addEventListener('click', function () { if (t2.k === i) t2.d = -t2.d; else { t2.k = i; t2.d = i ? -1 : 1; } desenha2(); $('tab2').tHead.rows[0].cells[i].firstChild.focus(); }); th.appendChild(bt); tr.appendChild(th); });
    var ls = t2.linhas.slice(); if (t2.k >= 0) ls.sort(function (x, y) { var a = cel(x[t2.k], 1), c = cel(y[t2.k], 1); if (a == null || c == null) return a == null ? (c == null ? 0 : 1) : -1; /* sem dados fica sempre no fim */ return (typeof a === 'number' ? a - c : String(a).localeCompare(String(c), LANG)) * t2.d; });
    ls.forEach(function (l) { var r = b.insertRow(), th = document.createElement('th'); th.scope = 'row'; th.textContent = cel(l[0], 0); th.setAttribute('translate', 'no'); r.appendChild(th); l.slice(1).forEach(function (c) { r.insertCell().textContent = cel(c, 0); }); });
  }
  function tabela2(titulo, resumo, cab, linhas, k, d) { $('p2t').textContent = titulo; $('p2r').textContent = resumo; t2 = { cab: cab, linhas: linhas, k: k == null ? -1 : k, d: d || 1 }; desenha2(); $('painel2').hidden = false; }
  function d1(v) { return num(v, v > 0 && v < 0.1 ? 2 : 1); } // abaixo de 0,1 mostra duas casas, para não virar 0,0
  var NP = null; function nomePais(i) { try { NP = NP || new Intl.DisplayNames([LANG], { type: 'region' }); return NP.of(i) || i; } catch (e) { return i; } }
  function dens(c, a) { return c == null || !a ? [T.semd, null] : [d1(c / a * 1000), c / a]; }
  function hojeBr() { var d = new Date(); return dataBr(d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2)); } /* o dia de quem está usando: depois das 21h no Brasil, a data em UTC já é a de amanhã */
  function dataBr(d) { return d ? (LANG === 'ja' ? d.split('-').join('/') : d.split('-').reverse().join('/')) : ''; }
  function nomesTipo() { var o = {}; document.querySelectorAll('#tab thead button').forEach(function (b) { o[b.getAttribute('data-s')] = b.textContent; }); return o; }
  async function base() { var u = await pega('ufs', '/geo/ufs.json'), t = {}; try { t = await pega('tot', '/pontos/totais.json'); } catch (e) {} if (!espIdx) { try { espIdx = await (await fetch('/pontos/idx.json')).json(); } catch (e) { espIdx = {}; } } return u.ufs.map(function (x) { var c = t[x.s.toLowerCase()]; return { s: x.s, n: x.n, r: x.r, a: x.a, g: x.g, c: c ? c.tot : null, t: c || null }; }); }
  function maisVelha(lista) { var d = ''; lista.forEach(function (u) { var x = u.c != null && (espIdx || {})[u.s.toLowerCase()]; if (x && (!d || x < d)) d = x; }); return d; } /* o total soma vários estados: a data é a do mais atrasado, para nenhum parecer mais novo do que é */
  async function verEstado(sig) {
    var my = limpa(); var cg = ini(orig || 'seletor', 'estado'); orig = null;
    try { var ufs = await base(); if (my !== seq) return; var u = ufs.filter(function (x) { return x.s === sig; })[0]; if (!u) throw new Error('uf');
      var g = areas([{ n: u.n, c: u.c, g: u.g }]); rotG = null; pinosNao = false; areaU = true; FUSO = fusoDe(sig.toLowerCase()); legendas(); cabe(g.getBounds(), 12);
      var dia = espIdx[sig.toLowerCase()];
      if (dia) { var r = await fetch('/pontos/' + sig.toLowerCase() + '.json'); if (my !== seq) return; if (r.ok) { var TP = { n: 'node', w: 'way', r: 'relation' }; var lidos = (await r.json()).map(function (e) { return { id: e[0], type: TP[e[0][0]], n: e[0].slice(1), lat: e[1], lon: e[2], tags: e[3] || {} }; }).filter(function (p) { p.t = typeOf(p.tags); return p.t && !semAcesso(p.tags); }); if (my !== seq) return; /* só agora, com a certeza de que a tela ainda é esta, os pontos lidos passam a valer */ pts = lidos; draw(); } }
      estado.textContent = u.n + ' · ' + (u.c == null ? T.semd : un(u.c, 'kpontos') + ' · ' + num(u.a) + ' km² · ' + dens(u.c, u.a)[0] + ' ' + T.pormil + ' · ' + T.dadosde + ' ' + dataBr(dia));
      if (u.t) { var nm = nomesTipo(); tabela2(T.ptipo, u.n + ' · ' + un(u.c, 'kpontos'), [T.ctipo, T.cequip], TIPOS.map(function (k) { return [nm[k], [num(u.t[k]), u.t[k]]]; })); }
      if (u.c != null && pts.length) { var ge = g.getBounds(); imp({ tipo: 'estado', ufs: [sig], nome: u.n, br: true, areas: [{ n: u.n, c: u.c, g: u.g }], total: u.c, porTipo: u.t, caixa: [ge.getWest(), ge.getSouth(), ge.getEast(), ge.getNorth()], dia: dataBr(dia) }); }
      fim(cg, u.c == null ? 'sem_dados' : 'com_totais', { local: sig });
    } catch (e) { if (my === seq) { estado.textContent = ''; $('falhag').hidden = false; fim(cg, 'erro', { etapa_erro: 'totais', local: sig }); } }
  }
  function resumoEst(nome, lista) { var tot = 0, com = 0; lista.forEach(function (u) { if (u.c != null) { tot += u.c; com++; } }); return nome + ' · ' + un(tot, 'kpontos') + ' ' + T.em + ' ' + com + ' ' + T.de + ' ' + lista.length + ' ' + T.estcom + ' · ' + T.dadosde + ' ' + dataBr(maisVelha(lista)); }
  async function verRegiao(reg) {
    var my = limpa(); var cg = ini(orig || 'seletor', 'regiao'); orig = null;
    try { var ufs = (await base()).filter(function (u) { return u.r === reg; }); if (my !== seq) return; var la = ufs.map(function (u) { return { n: u.n, c: u.c, g: u.g }; }), g = areas(la); cabe(g.getBounds(), 12); rotulosG(); var gb = g.getBounds(), pt = {}, st = 0; ufs.forEach(function (u) { if (u.c != null) st += u.c; if (u.t) TIPOS.forEach(function (k) { pt[k] = (pt[k] || 0) + (u.t[k] || 0); }); }); imp({ tipo: 'pais', regiao: true, ufs: ufs.map(function (u) { return u.s; }), nome: T.regiao + ' ' + reg, br: true, areas: la, total: st, porTipo: pt, caixa: [gb.getWest(), gb.getSouth(), gb.getEast(), gb.getNorth()], dia: dataBr(maisVelha(ufs)) });
      estado.textContent = resumoEst(T.regiao + ' ' + reg, ufs);
      tabela2(T.pest, T.regiao + ' ' + reg + ' · ' + ufs.length + ' ' + T.estados, [T.cest, T.cequip, T.carea, T.pormil], ufs.map(function (u) { return [u.n, u.c == null ? [T.semd, null] : [num(u.c), u.c], [num(u.a), u.a], dens(u.c, u.a)]; }), 0, 1);
      fim(cg, 'com_totais', { local: reg });
    } catch (e) { if (my === seq) { estado.textContent = ''; $('falhag').hidden = false; fim(cg, 'erro', { etapa_erro: 'totais', local: reg }); } }
  }
  async function verBrasil() {
    var my = limpa(); var cg = ini(orig || 'seletor', 'brasil'); orig = null;
    try { var ufs = await base(); if (my !== seq) return; var la = ufs.map(function (u) { return { n: u.s, nome: u.n, c: u.c, g: u.g }; }), g = areas(la); cabe(g.getBounds(), 12); rotulosG(); var gb = g.getBounds(), pt = {}, st = 0; ufs.forEach(function (u) { if (u.c != null) st += u.c; if (u.t) TIPOS.forEach(function (k) { pt[k] = (pt[k] || 0) + (u.t[k] || 0); }); }); imp({ tipo: 'pais', ufs: ufs.map(function (u) { return u.s; }), nome: T.brasil, br: true, areas: la, total: st, porTipo: pt, caixa: [gb.getWest(), gb.getSouth(), gb.getEast(), gb.getNorth()], dia: dataBr(maisVelha(ufs)) });
      estado.textContent = resumoEst(T.brasil, ufs); var R = {};
      ufs.forEach(function (u) { var r = R[u.r] = R[u.r] || { c: 0, a: 0, n: 0, t: 0 }; r.a += u.a; r.t++; if (u.c != null) { r.c += u.c; r.n++; } });
      tabela2(T.preg, T.brasil + ' · ' + Object.keys(R).length + ' ' + T.regioes + ' · ' + ufs.length + ' ' + T.estados, [T.creg, T.cequip, T.carea, T.pormil, T.estcom], Object.keys(R).map(function (k) { return [k, R[k].n ? [num(R[k].c), R[k].c] : [T.semd, null], [num(R[k].a), R[k].a], R[k].n ? dens(R[k].c, R[k].a) : [T.semd, null], [R[k].n + ' ' + T.de + ' ' + R[k].t, R[k].n]]; }), 0, 1);
      fim(cg, 'com_totais', { local: 'BR' });
    } catch (e) { if (my === seq) { estado.textContent = ''; $('falhag').hidden = false; fim(cg, 'erro', { etapa_erro: 'totais', local: 'BR' }); } }
  }
  async function verMundo() {
    var my = limpa(); var cg = ini(orig || 'seletor', 'mundo'); orig = null;
    try { var m = await pega('mundo', '/geo/mundo.json'), P = { paises: {}, data: '' }; try { P = await pega('paises', '/geo/paises.json'); } catch (e) {} if (my !== seq) return;
      var lg = LANG.slice(0, 2), porIso = {}; Object.keys(P.paises).forEach(function (k) { k.split('+').forEach(function (i) { porIso[i] = { c: P.paises[k].tot, k: k }; }); });
      var lista = m.paises.map(function (p) { var d = p.i && porIso[p.i]; return { n: p.i ? nomePais(p.i) : (p.n[lg] || p.n.en), c: d ? d.c : null, g: p.g, i: p.i, k: d ? d.k : null }; });
      areas(lista); cabe([[-56, -168], [78, 178]], 0); rotulosG();
      var nomeIso = {}; lista.forEach(function (a) { if (a.i) nomeIso[a.i] = a.n; });
      var linhas = Object.keys(P.paises).map(function (k) { return [k.split('+').map(nomePais).sort(function (a, b) { return a.localeCompare(b, LANG); }).join(', '), P.paises[k].tot]; });
      var tot = linhas.reduce(function (s, l) { return s + l[1]; }, 0);
      estado.textContent = T.mundo + ' · ' + (linhas.length ? un(tot, 'kpontos') + ' · ' + T.totpais + ' · ' + T.dadosde + ' ' + dataBr(P.data) : T.semd);
      if (linhas.length) tabela2(T.ppais, T.mundo + ' · ' + linhas.length + ' ' + T.paises, [T.cpais, T.cequip], linhas.map(function (l) { return [l[0], [num(l[1]), l[1]]]; }), 1, -1);
      fim(cg, linhas.length ? 'com_totais' : 'sem_dados', { local: 'mundo' });
    } catch (e) { if (my === seq) { estado.textContent = ''; $('falhag').hidden = false; fim(cg, 'erro', { etapa_erro: 'totais', local: 'mundo' }); } }
  }
  function cabeGeo(gs) { // ajusta o zoom a um país pelo seu maior pedaço e pelos pedaços próximos: território distante (Guiana Francesa) não encolhe o país na tela; quem cruza a linha de data (Rússia, Fiji) é medido sem dar a volta no mundo
    var ps = [], x0 = 180, x1 = -180; gs.forEach(function (g) { rings(g).forEach(function (p) { ps.push(p[0]); p[0].forEach(function (c) { if (c[0] < x0) x0 = c[0]; if (c[0] > x1) x1 = c[0]; }); }); }); var vira = false; if (x1 - x0 > 180) { var a0 = 540, a1 = -180; ps.forEach(function (r) { r.forEach(function (c) { var x = c[0] < 0 ? c[0] + 360 : c[0]; if (x < a0) a0 = x; if (x > a1) a1 = x; }); }); vira = a1 - a0 < x1 - x0 - 5; /* só vira se assim o país ficar mais estreito; a Antártida dá a volta inteira e fica como está */ }
    var bs = ps.map(function (r) { var b = [180, 90, -180, -90]; r.forEach(function (c) { var x = vira && c[0] < 0 ? c[0] + 360 : c[0]; if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (c[1] < b[1]) b[1] = c[1]; if (c[1] > b[3]) b[3] = c[1]; }); return b; });
    var m = bs.slice().sort(function (a, b) { return (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1]); })[0], lim = Math.max(8, 1.2 * Math.hypot(m[2] - m[0], m[3] - m[1])), f = m.slice();
    bs.forEach(function (b) { if (Math.hypot((b[0] + b[2]) / 2 - (m[0] + m[2]) / 2, (b[1] + b[3]) / 2 - (m[1] + m[3]) / 2) > lim) return; if (b[0] < f[0]) f[0] = b[0]; if (b[1] < f[1]) f[1] = b[1]; if (b[2] > f[2]) f[2] = b[2]; if (b[3] > f[3]) f[3] = b[3]; });
    cabe([[f[1], f[0]], [f[3], f[2]]], 12); return f;
  }
  async function verPais(iso) { // um país: contorno pintado e o total por tipo, sem pinos
    var my = limpa(); var cg = ini(orig || 'seletor', 'pais'); orig = null;
    try { var m = await pega('mundo', '/geo/mundo.json'), P = await pega('paises', '/geo/paises.json'); if (my !== seq) return;
      var k = Object.keys(P.paises).filter(function (x) { return x.split('+').indexOf(iso) >= 0; })[0], d = k ? P.paises[k] : null, isos = k ? k.split('+') : [iso];
      var nome = isos.map(nomePais).sort(function (a, b) { return a.localeCompare(b, LANG); }).join(', '), gs = m.paises.filter(function (p) { return isos.indexOf(p.i) >= 0; });
      var lp = gs.map(function (p) { return { n: nomePais(p.i), c: d ? d.tot : null, g: p.g }; }), cxp = null; if (gs.length) { areas(lp); if (gs.length < 2) { rotG = null; areaU = true; legendas(); } cxp = cabeGeo(gs.map(function (p) { return p.g; })); rotulosG(); } else cabe([[-56, -168], [78, 178]], 0); // país pequeno demais para ter contorno neste mapa
      estado.textContent = nome + ' · ' + (d ? un(d.tot, 'kpontos') + ' · ' + T.dadosde + ' ' + dataBr(P.data) : T.semd);
      if (d && cxp) imp({ tipo: 'pais', nome: nome, areas: lp, total: d.tot, porTipo: d, caixa: cxp, dia: dataBr(P.data) });
      if (d) { var nm = nomesTipo(); tabela2(T.ptipo, nome + ' · ' + un(d.tot, 'kpontos'), [T.ctipo, T.cequip], TIPOS.map(function (t) { return [nm[t], [num(d[t]), d[t]]]; })); }
      fim(cg, d ? 'com_totais' : 'sem_dados', { local: iso });
    } catch (e) { if (my === seq) { estado.textContent = ''; $('falhag').hidden = false; fim(cg, 'erro', { etapa_erro: 'totais', local: iso }); } }
  }
  /* a lista de estados vem do arquivo de contornos; escolher num seletor limpa os de cima, para não ficar dúvida sobre o que vale */
  /* os contornos só são baixados para montar as listas quando a pessoa abre Mais filtros */
  var listas = false; function enche() { if (listas) return; listas = true;
  pega('ufs', '/geo/ufs.json').then(function (u) { var se = $('se'); if (se.options.length > 1) return; u.ufs.slice().sort(function (a, b) { return a.n.localeCompare(b.n, LANG); }).forEach(function (x) { var o = document.createElement('option'); o.value = x.s; o.textContent = x.n; o.setAttribute('translate', 'no'); se.appendChild(o); }); }).catch(function () {});
  Promise.all([pega('paises', '/geo/paises.json'), pega('mundo', '/geo/mundo.json').catch(function () { return { paises: [] }; })]).then(function (r) { var P = r[0], sp = $('sp'), v = sp.value, ls = [], tem = {}; Object.keys(P.paises).forEach(function (k) { k.split('+').forEach(function (i) { tem[i] = 1; ls.push([i, nomePais(i)]); }); });
    r[1].paises.forEach(function (p) { if (p.i && !tem[p.i]) { tem[p.i] = 1; ls.push([p.i, nomePais(p.i)]); } }); // território que está no mapa mas não tem total próprio também entra na lista; a tela dele mostra "sem dados"
    while (sp.options.length > 1) sp.remove(1); ls.sort(function (a, b) { return a[1].localeCompare(b[1], LANG); }).forEach(function (x) { var o = document.createElement('option'); o.value = x[0]; o.textContent = x[1]; sp.appendChild(o); }); sp.value = v; }).catch(function () { listas = false; });
  }
  (function () { var d = $('se').closest('details'); if (!d) return enche(); d.addEventListener('toggle', function () { if (d.open) enche(); }); if (d.open) enche(); })();
  /* escolher num seletor já busca, sem precisar do botão; o botão continua valendo */
  function vai() { var f = $('busca'); if (f.requestSubmit) f.requestSubmit(); else f.querySelector('button[type=submit]').click(); }
  $('se').addEventListener('change', function () { $('q').value = ''; $('sr').value = ''; $('sp').value = 'BR'; vai(); });
  $('sr').addEventListener('change', function () { $('q').value = ''; $('se').value = ''; $('sp').value = 'BR'; vai(); });
  $('sp').addEventListener('change', function () { $('q').value = ''; $('se').value = ''; $('sr').value = ''; vai(); });
  $('q').addEventListener('input', function () { if ($('q').value) { $('se').value = ''; $('sr').value = ''; $('sp').value = ''; } });

  /* link de um ponto, vindo do aplicativo: mapa.html#p=n123 */
  var idi = [].slice.call(document.querySelectorAll('.idiomas a')); idi.forEach(function (a) { a.setAttribute('data-h', a.getAttribute('href')); });
  function idiomas(h) { idi.forEach(function (a) { a.href = a.getAttribute('data-h') + (a.getAttribute('data-q') || '') + (h || ''); }); } /* trocar de idioma mantém o ponto, enquanto ele estiver aberto */
  function soltaPonto() { focoId = null; idiomas(''); if (location.hash) try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} } /* a pessoa foi para outra cidade: o link do ponto deixa de valer */
  function ponto() { var m = /^#p=([nwr])(\d+)$/.exec(location.hash); if (!m) return false; idiomas(location.hash); var my = ++seq; ++busca; $('res').hidden = true; var cp = ini('link_ponto', 'ponto');
    (async function () {
      estado.textContent = T.carregando;
      try {
        var tipo = { n: 'node', w: 'way', r: 'relation' }[m[1]]; var j = await overpass('[out:json][timeout:25];' + tipo + '(' + m[2] + ');out center;'), one = parse(j)[0], ufs = null; /* o link abre o que o mapa mostra: lugar privado ou bar com banheiro não entram */
        if (one) { try { ufs = await ufsPerto(one.lat, one.lon); } catch (e) {} if (adulto(one.tags, !ufs || ufs.length)) one = null; } /* sem saber o país, vale a regra do Brasil */
        if (my !== seq) return; /* a pessoa já pediu outra coisa */
        if (!one) { fim(cp, 'ponto_ausente'); orig = 'retorno_padrao'; await abrir(SALVADOR); if (seq === my + 1) estado.textContent = T.pnao + ' ' + estado.textContent; return; } /* o aviso fica; o mapa abre na cidade padrão */
        FUSO = ufs ? fusoDe(ufs[0]) : null;
        var d = 0.012; pts = [one]; bairros = null; lyB.clearLayers(); lyL.clearLayers(); $('painel').hidden = true; focoId = one.id; map.setView([one.lat, one.lon], 19, { animate: false }); draw(); fim(cp, 'ponto_exibido', { tipo: one.t }); /* o ponto do link aparece na hora, com a ficha aberta; os vizinhos chegam depois */
        orig = 'vizinhanca'; abrir({ id: null, pais: !ufs || ufs.length ? 'br' : '', name: one.tags.name || T[one.t], bbox: [one.lon - d, one.lat - d, one.lon + d, one.lat + d], extra: one }, one.id, true); /* o ponto do link fica guardado com a área, para continuar no mapa em "Atualizar pontos" */
      } catch (e) { if (my === seq) { estado.textContent = falha(); fim(cp, 'erro', { etapa_erro: 'ponto_link' }); } }
    })(); return true; }
  window.addEventListener('hashchange', ponto);
  function abreDoEndereco() {
    var c = cidadeDoEndereco(); if (!c) return false;
    var achou = nomes.concat(CONTN).filter(function (n) { return slugC(n) === c; })[0];
    $('q').value = achou || c.replace(/-/g, ' '); doEndereco = true;
    $('busca').dispatchEvent(new Event('submit', { cancelable: true })); return true;
  }
  /* tocar num link da própria página (#busca, #como-ler) também dispara popstate: só o # mudou, e o mapa fica como está */
  var endAntes = location.pathname + location.search, eraPonto = /^#p=/.test(location.hash);
  window.addEventListener('popstate', function () { var e = location.pathname + location.search, igual = e === endAntes; endAntes = e; if (ponto()) { eraPonto = true; return; } if (igual && (location.hash.length > 1 || !eraPonto)) return; eraPonto = false; orig = 'historico'; idi.forEach(function (a) { a.setAttribute('data-q', location.search); }); idiomas(''); if (!abreDoEndereco()) { $('q').value = ''; ++busca; abrir(SALVADOR); } });
  if (location.hash === '#perto') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} map.fitBounds([[SALVADOR.bbox[1], SALVADOR.bbox[0]], [SALVADOR.bbox[3], SALVADOR.bbox[2]]]); pedeLocal(true); } /* sai do endereço para não pedir a localização de novo ao recarregar */
  else if (!ponto()) { if (cidadeDoEndereco()) { idi.forEach(function (a) { a.setAttribute('data-q', location.search); }); idiomas(''); nomesProntos.then(function () { if (!abreDoEndereco()) abrir(SALVADOR); }); } else abrir(SALVADOR); }
})();
