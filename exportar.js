/* Baixar os pontos que estão no mapa do site: GeoJSON, CSV ou KMZ, com as mesmas cores e os mesmos nomes de campo do aplicativo.
   Os arquivos são montados no próprio navegador. O site só consulta: para adicionar ou corrigir um ponto, é o aplicativo, no local. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, bt = $('baixar'), td = $('td'), dg = $('dlg-dados'); if (!bt || !td || !dg || !dg.showModal) return;
  var I = {}; (td.content || td).querySelectorAll('[data-k]').forEach(function (s) { I[s.getAttribute('data-k')] = s.textContent; });
  var ORD = ['wc', 'dw', 'sh', 'tp', 'an', 'ft'], TIPO = { wc: 'Banheiro', dw: 'Bebedouro', sh: 'Chuveiro', tp: 'Torneira', an: 'Para animais', ft: 'Fonte natural' }; /* valor do campo tipo: igual ao do aplicativo e igual em todos os idiomas */
  var COLS = ['osm_id', 'tipo', 'lat', 'lon', 'bairro', 'uf', 'name', 'access', 'fee', 'charge', 'wheelchair', 'opening_hours', 'level', 'female', 'male', 'unisex', 'changing_table', 'bottle', 'cold_water', 'hot_water', 'drinking_water', 'conferido'], M = null, enc = new TextEncoder();
  function fmt(s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return a[+i + 1]; }); }
  function quantos(n) { return n === 1 ? I.qtd1 : fmt(I.qtd, M.num(n)); }

  bt.addEventListener('click', function () { M = window.RNBMapa && window.RNBMapa(); if (!M || !M.baixa) return; $('dd-nome').textContent = M.nome; $('dd-qtd').textContent = quantos(M.pts.length || M.total) + (M.dia ? ' · ' + fmt(I.dados, M.dia) : ''); $('dd-av').textContent = ''; dg.showModal(); });
  dg.addEventListener('click', function (e) { if (e.target === dg) dg.close(); }); /* toque fora da caixa fecha */
  $('dd-x').addEventListener('click', function () { dg.close(); });
  $('dd-ok').addEventListener('click', async function () {
    var b = this, f = dg.querySelector('input[name=fmt]:checked').value, av = $('dd-av'); b.disabled = true; av.textContent = I.preparando;
    try { var p = await pontos(), d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }, nome = 'bica_' + M.nome.split(',')[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '_') + '_' + d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
      if (f === 'kmz') baixa(nome + '.kmz', 'application/vnd.google-earth.kmz', await zipa(await kmz(p)));
      else baixa(nome + '_' + f + '.zip', 'application/zip', await zipa([[nome + '.' + f, f === 'csv' ? csv(p) : geojson(p)], [nome + '.qml', qml()], [I.leiame + '.txt', leiame(p)]]));
      av.textContent = I.pronto;
    } catch (e) { av.textContent = I.erro; }
    b.disabled = false;
  });
  function baixa(nome, tipo, u) { var a = document.createElement('a'), l = URL.createObjectURL(new Blob([u], { type: tipo })); a.href = l; a.download = nome; dg.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(l); }, 60000); }

  /* ----- os pontos da tela; na região e no Brasil, a tela só tem os totais, então os pontos vêm dos arquivos de cada estado ----- */
  async function pontos() {
    var l = M.pts.map(function (p) { return { p: p, uf: M.ufs[0] || '' }; });
    if (!l.length && M.ufs.length) { l = []; for (var i = 0; i < M.ufs.length; i++) (await M.lerUF(M.ufs[i])).forEach(function (p) { l.push({ p: p, uf: M.ufs[i] }); }); }
    if (!l.length) throw new Error('vazio');
    return l.map(function (x) { var p = x.p, b = M.bairros && M.bairros.filter(function (b) { return p.lon >= b.bb[0] && p.lon <= b.bb[2] && p.lat >= b.bb[1] && p.lat <= b.bb[3] && M.inGeom(p.lon, p.lat, b.polys); })[0]; return { id: p.id, t: p.t, lat: p.lat, lon: p.lon, tags: p.tags, bairro: b ? b.n : null, uf: x.uf || null }; });
  }
  function linha(p) { return [p.id, TIPO[p.t], p.lat.toFixed(7), p.lon.toFixed(7), p.bairro, p.uf].concat(COLS.slice(6, -1).map(function (k) { return p.tags[k]; }), M.conferido(p.tags) || null); }

  /* ----- formatos ----- */
  function geojson(l) { return JSON.stringify({ type: 'FeatureCollection', features: l.map(function (p) { return { type: 'Feature', id: p.id, geometry: { type: 'Point', coordinates: [+p.lon.toFixed(7), +p.lat.toFixed(7)] }, properties: Object.assign({ osm_id: p.id, tipo: TIPO[p.t], bairro: p.bairro, uf: p.uf, conferido: M.conferido(p.tags) || null }, p.tags) }; }) }); }
  function csv(l) { var q = function (v, i) { if (v == null) return ''; v = String(v); if (i !== 2 && i !== 3 && /^\s*[=+@-]|^[\t\r\n]/.test(v)) v = "'" + v; /* texto que planilhas leriam como fórmula */ return /[",\n\r;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }; return '\ufeff' + COLS.join(',') + '\n' + l.map(function (p) { return linha(p).map(q).join(','); }).join('\n'); }
  function X(v) { return M.esc(String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')); }
  function qml() { /* estilo do QGIS: com o mesmo nome dos dados e na mesma pasta, é aplicado sozinho */
    var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }).join(',') + ',255'; };
    return "<!DOCTYPE qgis PUBLIC 'http://mrcc.com/qgis.dtd' 'SYSTEM'>\n" + '<qgis version="3.22.0" styleCategories="Symbology">\n <renderer-v2 type="categorizedSymbol" attr="tipo" symbollevels="0" enableorderby="0" forceraster="0">\n  <categories>\n' + ORD.map(function (k, i) { return '   <category symbol="' + i + '" value="' + X(TIPO[k]) + '" label="' + X(M.nomes[k]) + '" render="true"/>\n'; }).join('') + '  </categories>\n  <symbols>\n' + ORD.map(function (k, i) {
      var o = { name: 'circle', color: rgb(M.COLOR[k]), outline_color: '255,255,255,255', outline_style: 'solid', outline_width: '0.4', outline_width_unit: 'MM', size: '3.4', size_unit: 'MM', scale_method: 'diameter', angle: '0', offset: '0,0', offset_unit: 'MM', horizontal_anchor_point: '1', vertical_anchor_point: '1', joinstyle: 'bevel' };
      return '   <symbol type="marker" name="' + i + '" alpha="1" clip_to_extent="1" force_rhr="0"><layer class="SimpleMarker" enabled="1" locked="0" pass="0"><Option type="Map">' + Object.keys(o).map(function (n) { return '<Option type="QString" name="' + n + '" value="' + o[n] + '"/>'; }).join('') + '</Option></layer></symbol>\n'; }).join('') + '  </symbols>\n </renderer-v2>\n</qgis>\n'; }
  function leiame(l) { return '\ufeff' + ['Relaxe na Bica · ' + M.nome, quantos(l.length) + (M.dia ? ' · ' + fmt(I.dados, M.dia) : ''), '', I.fonte, I.pasta, I.coord, I.aviso, '', 'https://relaxenabica.com.br'].join('\r\n') + '\r\n'; }
  async function kmz(l) { /* o KML e um ícone por tipo, na cor do mapa */
    var ts = ORD.filter(function (k) { return l.some(function (p) { return p.t === k; }); }), ic = await Promise.all(ts.map(function (k) { var v = document.createElement('canvas'); v.width = v.height = 64; var g = v.getContext('2d'); g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fillStyle = M.COLOR[k]; g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); return new Promise(function (ok) { v.toBlob(function (b) { b.arrayBuffer().then(function (a) { ok(['icones/' + k + '.png', new Uint8Array(a)]); }); }); }); }));
    var x = '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>' + X('Relaxe na Bica · ' + M.nome) + '</name><description>' + X(I.fonte) + '</description>\n' + ts.map(function (k) { return '<Style id="' + k + '"><IconStyle><scale>0.6</scale><Icon><href>icones/' + k + '.png</href></Icon><hotSpot x="0.5" y="0.5" xunits="fraction" yunits="fraction"/></IconStyle><LabelStyle><scale>0</scale></LabelStyle></Style>\n'; }).join('') + ts.map(function (k) { return '<Folder><name>' + X(M.nomes[k]) + '</name>\n' + l.filter(function (p) { return p.t === k; }).map(function (p) { return '<Placemark><name>' + X(p.tags.name || M.nomes[k]) + '</name><styleUrl>#' + k + '</styleUrl><ExtendedData>' + linha(p).map(function (v, i) { return v == null || v === '' ? '' : '<Data name="' + COLS[i] + '"><value>' + X(v) + '</value></Data>'; }).join('') + '</ExtendedData><Point><coordinates>' + p.lon.toFixed(7) + ',' + p.lat.toFixed(7) + ',0</coordinates></Point></Placemark>\n'; }).join('') + '</Folder>\n'; }).join('') + '</Document></kml>\n';
    return [['doc.kml', x]].concat(ic);
  }

  /* ----- ZIP: comprime quando o navegador sabe; senão, guarda sem compressão ----- */
  async function aperta(u) { if (!window.CompressionStream) return null; try { return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); } catch (e) { return null; } }
  async function zipa(arqs) {
    var tab = Array.from({ length: 256 }, function (_, n) { for (var k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = function (u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = tab[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
    var cab = function (n, campos) { var b = new Uint8Array(n), v = new DataView(b.buffer), o = 0; campos.forEach(function (c) { if (c[0] === 4) v.setUint32(o, c[1], true); else v.setUint16(o, c[1], true); o += c[0]; }); return b; };
    var d = new Date(), hora = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, dia = (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate(), partes = [], indice = [], pos = 0, ti = 0;
    for (var i = 0; i < arqs.length; i++) { var nb = enc.encode(arqs[i][0]), u = typeof arqs[i][1] === 'string' ? enc.encode(arqs[i][1]) : arqs[i][1], z = await aperta(u), w = z && z.length < u.length ? z : u, comum = [[2, 20], [2, 0x800], [2, w === u ? 0 : 8], [2, hora], [2, dia], [4, crc(u)], [4, w.length], [4, u.length], [2, nb.length], [2, 0]], l = cab(30, [[4, 0x04034b50]].concat(comum)), c = cab(46, [[4, 0x02014b50], [2, 20]].concat(comum, [[2, 0], [2, 0], [2, 0], [4, 0], [4, pos]]));
      partes.push(l, nb, w); indice.push(c, nb); pos += l.length + nb.length + w.length; ti += c.length + nb.length; }
    return new Blob(partes.concat(indice, [cab(22, [[4, 0x06054b50], [2, 0], [2, 0], [2, arqs.length], [2, arqs.length], [4, ti], [4, pos], [2, 0]])]));
  }
})();
