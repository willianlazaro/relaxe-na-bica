/* Mapa do site Relaxe na Bica: pontos ao vivo do OpenStreetMap (Overpass), busca de cidade (Nominatim)
   e painel por bairro com os limites do IBGE, Censo 2022. Os textos vêm traduzidos da própria página. */
(function () {
  'use strict';
  var T = {};
  var tx = document.getElementById('tx'); (tx.content || tx).querySelectorAll('[data-k]').forEach(function (s) { T[s.getAttribute('data-k')] = s.textContent; });
  var LANG = document.documentElement.lang || 'pt-BR';
  var $ = function (i) { return document.getElementById(i); };
  var COLOR = { wc: '#7C3AED', dw: '#0284C7', sh: '#0D9488', tp: '#DB2777', an: '#C2570A', ft: '#4D7C0F' };
  var CLS = ['#EFF3FF', '#BDD7E7', '#6BAED6', '#3182BD', '#08519C'];
  var OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
  var SALVADOR = { id: 'ba-salvador', name: 'Salvador, BA', bbox: [-38.6575, -13.0174, -38.3043, -12.7423] };
  var WALK_M = 10 * 80 / 1.3; // 10 minutos a pé, na mesma conta do aplicativo: linha reta + 30%, a 80 m por minuto
  var estado = $('estado'), pts = [], bairros = null, sortK = 'n', sortD = 1, seq = 0;

  var map = L.map('mapa', { preferCanvas: true, scrollWheelZoom: false }).setView([-13.008, -38.51], 15);
  map.on('focus', function () { map.scrollWheelZoom.enable(); }); map.on('blur', function () { map.scrollWheelZoom.disable(); });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">' + esc(T.credito) + '</a>' }).addTo(map);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  map.createPane('bairros').style.zIndex = 350; var rB = L.canvas({ pane: 'bairros' });
  var lyB = L.layerGroup().addTo(map), lyP = L.layerGroup().addTo(map);

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(n, d) { return n.toLocaleString(LANG, { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function dist(a, b, c, d) { var R = 6371000, r = Math.PI / 180; var x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return Math.sqrt(x * x + y * y) * R; }
  function typeOf(t) {
    var g = function (k) { return t[k] || t['disused:' + k]; };
    if (g('amenity') === 'toilets') return 'wc'; if (g('amenity') === 'drinking_water') return 'dw'; if (g('amenity') === 'shower') return 'sh';
    if (g('man_made') === 'water_tap' || t.amenity === 'water_point') return 'tp'; if (g('amenity') === 'watering_place') return 'an'; if (t.natural === 'spring') return 'ft'; return null;
  }
  function fora(t) { return !!(t['disused:amenity'] || t['disused:man_made']); }
  function publico(p) { return !fora(p.tags) && p.tags.access !== 'private' && p.tags.access !== 'no' && p.tags.access !== 'customers'; }

  async function overpass(q) { // servidores públicos: quando estão cheios, espera um pouco e tenta de novo
    var err;
    for (var round = 0; round < 3; round++) {
      if (round) await new Promise(function (ok) { setTimeout(ok, 5000 * round); });
      for (var i = 0; i < OVERPASS.length; i++) {
        try { var r = await fetch(OVERPASS[i], { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }); if (r.ok) { var j = await r.json(); if (j && j.elements) return j; } err = r.status; } catch (e) { err = e; }
      }
    }
    throw new Error('overpass ' + err);
  }
  function parse(j) { return j.elements.map(function (e) { var lat = e.lat != null ? e.lat : e.center && e.center.lat, lon = e.lon != null ? e.lon : e.center && e.center.lon; return { id: e.type[0] + e.id, type: e.type, n: e.id, lat: lat, lon: lon, tags: e.tags || {} }; }).filter(function (p) { p.t = typeOf(p.tags); return p.lat != null && p.t; }); }
  function queryBBox(b) { return '[out:json][timeout:60][bbox:' + b[1] + ',' + b[0] + ',' + b[3] + ',' + b[2] + '];(nwr["amenity"~"^(toilets|drinking_water|shower|water_point|watering_place)$"];nwr["man_made"="water_tap"];nwr["natural"="spring"];nwr["disused:amenity"~"^(toilets|drinking_water|shower|watering_place)$"];nwr["disused:man_made"="water_tap"];);out center;'; }

  function popup(p) {
    var d = document.createElement('div'); d.className = 'pop';
    var add = function (tag, txt, cls) { var e = document.createElement(tag); e.textContent = txt; if (cls) e.className = cls; d.appendChild(e); return e; };
    add('strong', T[p.t]); if (p.tags.name) add('div', p.tags.name).setAttribute('translate', 'no');
    if (fora(p.tags)) add('div', T.fora, 'fora');
    var t = p.tags, fee = t.fee === 'no' ? T.gratis : t.fee === 'yes' ? T.pago : T.ni, wh = t.wheelchair === 'yes' ? T.sim : t.wheelchair === 'no' ? T.nao : t.wheelchair === 'limited' ? T.parcial : T.ni;
    add('div', T.custo + ': ' + fee); add('div', T.horario + ': ' + (t.opening_hours || T.ni)); add('div', T.rodas + ': ' + wh);
    var a = add('a', T.verosm); a.href = 'https://www.openstreetmap.org/' + p.type + '/' + p.n; a.target = '_blank'; a.rel = 'noopener';
    return d;
  }
  function draw() {
    lyP.clearLayers();
    pts.forEach(function (p) { p.mk = L.circleMarker([p.lat, p.lon], { radius: 7, color: '#fff', weight: 2, fillColor: fora(p.tags) ? '#9CA3AF' : COLOR[p.t], fillOpacity: 1 }).bindPopup(function () { return popup(p); }).addTo(lyP); });
  }

  /* ----- geometria dos bairros ----- */
  function rings(g) { return g.type === 'Polygon' ? [g.coordinates] : g.coordinates; }
  function inRing(x, y, r) { var c = false; for (var i = 0, j = r.length - 1; i < r.length; j = i++) { var a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function inGeom(x, y, polys) { for (var i = 0; i < polys.length; i++) { var p = polys[i]; if (inRing(x, y, p[0])) { var h = false; for (var k = 1; k < p.length; k++) if (inRing(x, y, p[k])) { h = true; break; } if (!h) return true; } } return false; }
  function prep(f) {
    var polys = rings(f.geometry), w = 180, s = 90, e = -180, n = -90, area = 0;
    polys.forEach(function (p) { p[0].forEach(function (c) { if (c[0] < w) w = c[0]; if (c[0] > e) e = c[0]; if (c[1] < s) s = c[1]; if (c[1] > n) n = c[1]; }); });
    var kx = 111320 * Math.cos((s + n) / 2 * Math.PI / 180), ky = 110540;
    polys.forEach(function (p) { p.forEach(function (r, ri) { var a = 0; for (var i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] * kx) * (r[i][1] * ky) - (r[i][0] * kx) * (r[j][1] * ky); area += (ri ? -1 : 1) * Math.abs(a / 2); }); });
    return { n: f.properties.n, polys: polys, bb: [w, s, e, n], kx: kx, ky: ky, a: area / 1e6, wc: 0, dw: 0, ou: 0, cw: 0, cd: 0 };
  }
  function cover(b, alvo) { // parte da área do bairro a até WALK_M de algum ponto de alvo, por amostragem em grade
    var step = Math.max(50, Math.sqrt(b.a * 1e6 / 500)), dx = step / b.kx, dy = step / b.ky, tot = 0, ok = 0;
    var perto = alvo.filter(function (p) { return p.lon > b.bb[0] - WALK_M / b.kx && p.lon < b.bb[2] + WALK_M / b.kx && p.lat > b.bb[1] - WALK_M / b.ky && p.lat < b.bb[3] + WALK_M / b.ky; });
    for (var y = b.bb[1] + dy / 2; y < b.bb[3]; y += dy) for (var x = b.bb[0] + dx / 2; x < b.bb[2]; x += dx) {
      if (!inGeom(x, y, b.polys)) continue; tot++;
      for (var i = 0; i < perto.length; i++) if (dist(y, x, perto[i].lat, perto[i].lon) <= WALK_M) { ok++; break; }
    }
    return tot ? ok / tot : 0;
  }
  async function loadBairros(id) { // um arquivo por estado, com os municípios em sequência; o índice diz onde cada um começa e quanto mede
    try {
      var idx = await (await fetch('/bairros/idx.json')).json(); var e = idx[id]; if (!e) return null;
      var r = await fetch('/bairros/' + e[0] + '.bin', { headers: { Range: 'bytes=' + e[1] + '-' + (e[1] + e[2] - 1) } }); if (!r.ok) return null;
      var buf = await r.arrayBuffer(); if (r.status !== 206) buf = buf.slice(e[1], e[1] + e[2]); // servidor sem suporte a trechos devolve o arquivo inteiro
      var j = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).json(); return j.features.map(prep);
    } catch (e) { return null; }
  }
  function indicadores() {
    var wcs = pts.filter(function (p) { return p.t === 'wc' && publico(p); }), dws = pts.filter(function (p) { return p.t === 'dw' && publico(p); });
    bairros.forEach(function (b) { b.wc = b.dw = b.ou = 0; });
    pts.forEach(function (p) { if (fora(p.tags)) return; for (var i = 0; i < bairros.length; i++) { var b = bairros[i]; if (p.lon < b.bb[0] || p.lon > b.bb[2] || p.lat < b.bb[1] || p.lat > b.bb[3]) continue; if (inGeom(p.lon, p.lat, b.polys)) { b[p.t === 'wc' ? 'wc' : p.t === 'dw' ? 'dw' : 'ou']++; break; } } });
    bairros.forEach(function (b) { b.cw = cover(b, wcs); b.cd = cover(b, dws); });
  }
  function tabela() {
    var tb = $('tab').tBodies[0]; tb.textContent = '';
    var rows = bairros.slice().sort(function (a, b) { return sortK === 'n' ? sortD * a.n.localeCompare(b.n, LANG) : sortD * (a[sortK] - b[sortK]) || a.n.localeCompare(b.n, LANG); });
    rows.forEach(function (b) {
      var tr = tb.insertRow(); var th = document.createElement('th'); th.scope = 'row'; var bt = document.createElement('button'); bt.textContent = b.n; bt.setAttribute('translate', 'no'); bt.onclick = function () { map.fitBounds([[b.bb[1], b.bb[0]], [b.bb[3], b.bb[2]]]); $('mapa').scrollIntoView({ block: 'center' }); }; th.appendChild(bt); tr.appendChild(th);
      [num(b.wc), num(b.dw), num(b.ou), num(b.a, 2), num(Math.round(b.cw * 100)) + '%', num(Math.round(b.cd * 100)) + '%'].forEach(function (v) { tr.insertCell().textContent = v; });
    });
    document.querySelectorAll('#tab thead th').forEach(function (th) { var k = th.querySelector('button').getAttribute('data-s'); if (k === sortK) th.setAttribute('aria-sort', sortD > 0 ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort'); });
  }
  function pinta() {
    lyB.clearLayers(); if (!bairros) return; var k = $('cor').value;
    bairros.forEach(function (b) { var c = CLS[Math.min(4, Math.floor(b[k] * 5))]; L.polygon(b.polys.map(function (p) { return p.map(function (r) { return r.map(function (c) { return [c[1], c[0]]; }); }); }), { color: '#1E3A8A', weight: 1, fillColor: c, fillOpacity: .55, interactive: false, pane: 'bairros', renderer: rB }).addTo(lyB); });
  }

  async function abrir(city, foco) {
    var my = ++seq; estado.textContent = T.carregando; $('painel').hidden = true; $('semp').hidden = true; bairros = null; lyB.clearLayers();
    if (!foco) map.fitBounds([[city.bbox[1], city.bbox[0]], [city.bbox[3], city.bbox[2]]]);
    try { pts = parse(await overpass(queryBBox(city.bbox))); } catch (e) { if (my === seq) estado.textContent = T.falhou; return; }
    if (my !== seq) return; draw(); estado.textContent = city.name + ' · ' + num(pts.length) + ' ' + T.pontos;
    if (foco) { var p = pts.filter(function (x) { return x.id === foco; })[0]; if (p) { map.setView([p.lat, p.lon], 18); p.mk.openPopup(); } }
    if (!city.id) return;
    var bs = await loadBairros(city.id); if (my !== seq) return; if (!bs) { $('semp').hidden = !city.br; return; }
    bairros = bs; $('painel').hidden = false; $('resumo').textContent = T.calc;
    setTimeout(function () { if (my !== seq) return; indicadores(); var tw = 0, td = 0; bairros.forEach(function (b) { tw += b.wc; td += b.dw; }); $('resumo').textContent = city.name + ' · ' + num(bairros.length) + ' ' + T.bairros + ' · ' + num(tw) + ' ' + T.banheiros + ' · ' + num(td) + ' ' + T.bebedouros; tabela(); pinta(); }, 30);
  }
  function nomToCity(j) { var a = j.address || {}; var nm = a.city || a.town || a.municipality || a.village || j.name; var uf = (a['ISO3166-2-lvl4'] || '').split('-')[1] || ''; var bb = j.boundingbox; if (!bb || !nm) return null; var br = a.country_code === 'br'; return { id: br ? (uf + '-' + nm).toLowerCase().normalize('NFD').replace(/[^a-z0-9-]/g, '') : null, name: nm + (br && uf ? ', ' + uf : a.country ? ', ' + a.country : ''), bbox: [+bb[2], +bb[0], +bb[3], +bb[1]], br: br }; }

  $('busca').addEventListener('submit', async function (ev) {
    ev.preventDefault(); var q = $('q').value.trim(); if (!q) return; var ul = $('res'); ul.hidden = true; ul.textContent = ''; estado.textContent = T.buscando;
    try {
      var r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&featuretype=city&accept-language=' + encodeURIComponent(LANG) + '&q=' + encodeURIComponent(q)); var list = (await r.json()).map(nomToCity).filter(Boolean);
      var seen = {}; list = list.filter(function (c) { if (seen[c.name]) return false; seen[c.name] = 1; return true; });
      if (!list.length) { estado.textContent = T.nada; return; }
      if (list.length === 1) return abrir(list[0]);
      estado.textContent = ''; list.forEach(function (c) { var li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = c.name; b.setAttribute('translate', 'no'); b.onclick = function () { ul.hidden = true; abrir(c); }; li.appendChild(b); ul.appendChild(li); }); ul.hidden = false; ul.querySelector('button').focus();
    } catch (e) { estado.textContent = T.falhou; }
  });
  document.querySelectorAll('#tab thead button').forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-s'); if (k === sortK) sortD = -sortD; else { sortK = k; sortD = k === 'n' ? 1 : -1; } if (bairros) tabela(); }); });
  $('cor').addEventListener('change', pinta);

  /* link de um ponto, vindo do aplicativo: mapa.html#p=n123 */
  var m = /^#p=([nwr])(\d+)$/.exec(location.hash);
  if (m) {
    (async function () {
      estado.textContent = T.carregando;
      try {
        var tipo = { n: 'node', w: 'way', r: 'relation' }[m[1]]; var one = parse(await overpass('[out:json][timeout:25];' + tipo + '(' + m[2] + ');out center;'))[0];
        if (!one) { estado.textContent = T.pnao; return abrir(SALVADOR); }
        map.setView([one.lat, one.lon], 18); var d = 0.012;
        abrir({ id: null, name: one.tags.name || T[one.t], bbox: [one.lon - d, one.lat - d, one.lon + d, one.lat + d] }, one.id);
      } catch (e) { estado.textContent = T.falhou; }
    })();
  } else abrir(SALVADOR);
})();
