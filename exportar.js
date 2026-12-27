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
      else if (f === 'csv') baixa(nome + '_csv.zip', 'application/zip', await zipa([[nome + '.csv', csv(p)], [nome + '.qml', qml()], [I.leiame + '.txt', leiame(p, I.pasta)]]));
      else { var li = limites(), ba = divisoes(), arqs = [[nome + '.qgs', projeto(nome, p, li, ba)], [nome + '.geojson', geojson(p)], [nome + '.qml', qml()]]; if (li) arqs.push([nome + '_limite.geojson', JSON.stringify(li)]); if (ba) arqs.push([nome + '_bairros.geojson', JSON.stringify(ba)]); arqs.push([I.leiame + '.txt', leiame(p, I.projeto, ba)]); baixa(nome + '_geojson.zip', 'application/zip', await zipa(arqs)); }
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
  function qml() { return "<!DOCTYPE qgis PUBLIC 'http://mrcc.com/qgis.dtd' 'SYSTEM'>\n" + '<qgis version="3.22.0" styleCategories="Symbology">\n' + simbolos() + '</qgis>\n'; } /* estilo do QGIS: com o mesmo nome dos dados e na mesma pasta, é aplicado sozinho */
  function simbolos() {
    var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }).join(',') + ',255'; };
    return ' <renderer-v2 type="categorizedSymbol" attr="tipo" symbollevels="0" enableorderby="0" forceraster="0">\n  <categories>\n' + ORD.map(function (k, i) { return '   <category symbol="' + i + '" value="' + X(TIPO[k]) + '" label="' + X(M.nomes[k]) + '" render="true"/>\n'; }).join('') + '  </categories>\n  <symbols>\n' + ORD.map(function (k, i) {
      var o = { name: 'circle', color: rgb(M.COLOR[k]), outline_color: '255,255,255,255', outline_style: 'solid', outline_width: '0.4', outline_width_unit: 'MM', size: '3.4', size_unit: 'MM', scale_method: 'diameter', angle: '0', offset: '0,0', offset_unit: 'MM', horizontal_anchor_point: '1', vertical_anchor_point: '1', joinstyle: 'bevel' };
      return '   <symbol type="marker" name="' + i + '" alpha="1" clip_to_extent="1" force_rhr="0"><layer class="SimpleMarker" enabled="1" locked="0" pass="0"><Option type="Map">' + Object.keys(o).map(function (n) { return '<Option type="QString" name="' + n + '" value="' + o[n] + '"/>'; }).join('') + '</Option></layer></symbol>\n'; }).join('') + '  </symbols>\n </renderer-v2>\n'; }
  /* ----- projeto do QGIS: pontos, bairros, limite e mapa de fundo, já com as cores, os nomes e o crédito -----
     É um arquivo de texto com os caminhos relativos, então a pasta pode ir para qualquer lugar do computador. */
  var CONTA = { wc: 'banheiros', dw: 'bebedouros', sh: 'chuveiros', tp: 'torneiras', an: 'para_animais', ft: 'fontes_naturais' };
  function colecao(l) { return { type: 'FeatureCollection', features: l.map(function (x) { return { type: 'Feature', properties: x[0], geometry: x[1] }; }) }; }
  function limites() { /* a cidade traz o próprio contorno; o estado, a região e o Brasil, o de cada estado */
    if (M.geo && /Polygon/.test(M.geo.type)) return colecao([[{ nome: M.nome }, { type: M.geo.type, coordinates: M.geo.coordinates }]]);
    var l = (M.areas || []).filter(function (a) { return a.g && /Polygon/.test(a.g.type); }); return l.length ? colecao(l.map(function (a) { return [{ nome: a.nome || a.n }, a.g]; })) : null;
  }
  function divisoes() { return M.bairros ? colecao(M.bairros.map(function (b) { var o = { bairro: b.n }; ORD.forEach(function (k) { o[CONTA[k]] = b[k]; }); o.total = b.tot; return [o, { type: 'MultiPolygon', coordinates: b.polys }]; })) : null; }
  function merc(lon, lat) { return [lon * 20037508.342789244 / 180, Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, lat)) * Math.PI / 360)) * 6378137]; }
  function projeto(nome, l, li, ba) {
    var cx = [180, 90, -180, -90], abre = function (c) { if (typeof c[0] === 'number') { cx = [Math.min(cx[0], c[0]), Math.min(cx[1], c[1]), Math.max(cx[2], c[0]), Math.max(cx[3], c[1])]; } else c.forEach(abre); };
    if (li) li.features.forEach(function (f) { abre(f.geometry.coordinates); }); else l.forEach(function (p) { abre([p.lon, p.lat]); });
    var a = merc(cx[0], cx[1]), b = merc(cx[2], cx[3]), fx = Math.max(500, (b[0] - a[0]) * 0.04), fy = Math.max(500, (b[1] - a[1]) * 0.04), cred = '© ' + I.credito;
    var ext = '<xmin>' + (a[0] - fx) + '</xmin><ymin>' + (a[1] - fy) + '</ymin><xmax>' + (b[0] + fx) + '</xmax><ymax>' + (b[1] + fy) + '</ymax>', src = function (n) { return '<spatialrefsys nativeFormat="Wkt"><srsid>' + (n === 4326 ? 3452 : n) + '</srsid><srid>' + n + '</srid><authid>EPSG:' + n + '</authid></spatialrefsys>'; };
    var area = function (cor, larg) { var o = { style: 'no', color: '255,255,255,0', outline_style: 'solid', outline_color: cor + ',255', outline_width: larg, outline_width_unit: 'MM', joinstyle: 'round' }; return ' <renderer-v2 type="singleSymbol" symbollevels="0" enableorderby="0" forceraster="0"><symbols><symbol type="fill" name="0" alpha="1" clip_to_extent="1" force_rhr="0"><layer class="SimpleFill" enabled="1" locked="0" pass="0"><Option type="Map">' + Object.keys(o).map(function (n) { return '<Option type="QString" name="' + n + '" value="' + o[n] + '"/>'; }).join('') + '</Option></layer></symbol></symbols></renderer-v2>\n'; };
    var /* o QGIS só aceita identificador de camada com mais de 10 letras */ osm = 'type=xyz&url=https://tile.openstreetmap.org/{z}/{x}/{y}.png&zmax=19&zmin=0', cam = [];
    cam.push({ id: 'pontos_relaxe_na_bica', nome: I.cpontos, f: './' + nome + '.geojson', g: 'Point', r: simbolos() });
    if (li) cam.push({ id: 'limite_relaxe_na_bica', nome: I.climite + ' · ' + M.nome, f: './' + nome + '_limite.geojson', g: 'Polygon', r: area('17,24,39', '0.6') });
    if (ba) cam.push({ id: 'bairros_relaxe_na_bica', nome: I.cbairros, f: './' + nome + '_bairros.geojson', g: 'Polygon', r: area('107,114,128', '0.2') });
    cam.push({ id: 'fundo_relaxe_na_bica', nome: 'OpenStreetMap', f: osm, p: 'wms' });
    return "<!DOCTYPE qgis PUBLIC 'http://mrcc.com/qgis.dtd' 'SYSTEM'>\n" + '<qgis projectname="' + X('Relaxe na Bica · ' + M.nome) + '" version="3.22.0">\n<title>' + X('Relaxe na Bica · ' + M.nome) + '</title>\n<projectCrs>' + src(3857) + '</projectCrs>\n<layer-tree-group>' +
      cam.map(function (c) { return '<layer-tree-layer id="' + c.id + '" name="' + X(c.nome) + '" source="' + X(c.f) + '" providerKey="' + (c.p || 'ogr') + '" checked="Qt::Checked" expanded="' + (c.g === 'Point' ? 1 : 0) + '"/>'; }).join('') + '</layer-tree-group>\n<mapcanvas name="theMapCanvas" annotationsVisible="1"><units>meters</units><extent>' + ext + '</extent><rotation>0</rotation><destinationsrs>' + src(3857) + '</destinationsrs></mapcanvas>\n<projectlayers>\n' +
      cam.map(function (c) { return '<maplayer ' + (c.p ? 'type="raster"' : 'type="vector" geometry="' + c.g + '"') + ' hasScaleBasedVisibilityFlag="0"><id>' + c.id + '</id><datasource>' + X(c.f) + '</datasource><layername>' + X(c.nome) + '</layername><attribution>' + X(c.id === 'bairros_relaxe_na_bica' ? 'IBGE' : cred) + '</attribution><srs>' + src(c.p ? 3857 : 4326) + '</srs>' + (c.p ? '<provider>wms</provider><pipe><rasterrenderer type="singlebandcolordata" band="1" opacity="1" alphaBand="-1" nodataColor=""/></pipe>' : '<provider encoding="UTF-8">ogr</provider>\n' + c.r) + '</maplayer>\n'; }).join('') +
      '</projectlayers>\n<properties><Paths><Absolute type="bool">false</Absolute></Paths><SpatialRefSys><ProjectionsEnabled type="int">1</ProjectionsEnabled></SpatialRefSys><CopyrightLabel><Enabled type="bool">true</Enabled><Label type="QString">' + X(cred) + '</Label><Placement type="int">3</Placement></CopyrightLabel></properties>\n</qgis>\n';
  }
  function leiame(l, como, ba) { return '\ufeff' + ['Relaxe na Bica · ' + M.nome, quantos(l.length) + (M.dia ? ' · ' + fmt(I.dados, M.dia) : ''), '', I.fonte].concat(ba ? [I.fbairros] : [], [como, I.coord, I.aviso, '', 'https://relaxenabica.com.br']).join('\r\n') + '\r\n'; }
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
