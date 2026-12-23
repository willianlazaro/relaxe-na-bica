/* Medição de visitas do site Relaxe na Bica (Google Analytics).
   A etiqueta do Google só é carregada depois que a pessoa aceita no aviso. Sem aceite, nada é carregado e nenhum cookie é gravado.
   A escolha fica no navegador (localStorage "rnb_medicao": "sim" ou "nao") e pode ser mudada em Preferências de cookies, no rodapé. */
(function () {
  'use strict';
  var ID = 'GTM-K35TMQQS', K = 'rnb_medicao';
  var aviso = document.getElementById('ck'), pref = document.getElementById('ck-pref');
  var ligado = false;
  function le() { try { return localStorage.getItem(K); } catch (e) { return null; } }
  function grava(v) { try { localStorage.setItem(K, v); } catch (e) {} }
  function liga() {
    if (ligado) return; ligado = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + ID;
    document.head.appendChild(s);
  }
  function apagaCookies() {
    var partes = location.hostname.split('.'), doms = [''];
    for (var i = 0; i < partes.length - 1; i++) doms.push('.' + partes.slice(i).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (!/^_ga/.test(n)) return;
      doms.forEach(function (d) { document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : ''); });
    });
  }
  function folga() { document.body.style.paddingBottom = aviso && !aviso.hidden ? aviso.offsetHeight + 'px' : ''; }
  function mostra(foco) { if (!aviso) return; aviso.hidden = false; folga(); if (foco) aviso.focus(); }
  function fecha() {
    if (!aviso) return;
    var dentro = aviso.contains(document.activeElement);
    aviso.hidden = true; folga();
    if (dentro && pref) pref.focus();
  }
  function escolhe(v) {
    var antes = le(); grava(v); fecha();
    if (v === 'sim') liga();
    else { apagaCookies(); if (ligado || antes === 'sim') location.reload(); }
  }
  var v = le();
  if (v === 'sim') liga();
  if (!aviso) return;
  document.getElementById('ck-sim').addEventListener('click', function () { escolhe('sim'); });
  document.getElementById('ck-nao').addEventListener('click', function () { escolhe('nao'); });
  if (pref) pref.addEventListener('click', function () { mostra(true); });
  window.addEventListener('resize', folga);
  if (v !== 'sim' && v !== 'nao') mostra(false);
})();
