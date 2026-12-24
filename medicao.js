/* Medição de visitas do site Relaxe na Bica (Google Analytics).
   A etiqueta do Google só é carregada depois que a pessoa aceita no aviso. Sem aceite, nada é carregado e nenhum cookie é gravado.
   A escolha fica no navegador (localStorage "rnb_medicao": "sim" ou "nao") e pode ser mudada em Preferências de cookies, no rodapé.
   A recusa vale para todas as abas abertas: as outras percebem a mudança e recarregam sem a medição. */
(function () {
  'use strict';
  var ID = 'GTM-K35TMQQS', K = 'rnb_medicao';
  var aviso = document.getElementById('ck'), pref = document.getElementById('ck-pref');
  var ligado = false, veioDoRodape = false;
  function le() { try { return localStorage.getItem(K); } catch (e) { return null; } }
  /* devolve se a escolha ficou mesmo guardada */
  function grava(v) { try { localStorage.setItem(K, v); return localStorage.getItem(K) === v; } catch (e) { return false; } }
  function esquece() { try { localStorage.removeItem(K); return localStorage.getItem(K) === null; } catch (e) { return false; } }
  /* recusa que não pôde ser guardada: vale ao menos até fechar a aba, para a medição não voltar sozinha ao recarregar */
  function recusouAqui() { try { return sessionStorage.getItem(K) === 'nao'; } catch (e) { return false; } }
  function marcaRecusa(sim) { try { if (sim) sessionStorage.setItem(K, 'nao'); else sessionStorage.removeItem(K); } catch (e) {} }
  /* Eventos do mapa (cidade buscada, ficha aberta): só saem com a medição aceita. Sem aceite, a função não faz nada. */
  window.rnbEv = function (nome, dados) { if (ligado && window.gtag && aceito()) window.gtag('event', nome, dados || {}); };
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
  function mostra(foco) { if (!aviso) return; veioDoRodape = !!foco; aviso.hidden = false; folga(); if (foco) aviso.focus(); }
  function fecha() {
    if (!aviso) return;
    var dentro = aviso.contains(document.activeElement);
    aviso.hidden = true; folga();
    if (!dentro) return;
    /* quem abriu pelo rodapé volta para o botão do rodapé; na primeira visita a página não rola: o foco vai para o começo do conteúdo */
    if (veioDoRodape && pref) { pref.focus(); return; }
    var alvo = document.getElementById('conteudo') || document.querySelector('main');
    if (alvo) { if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1'); try { alvo.focus({ preventScroll: true }); } catch (e) {} }
  }
  function escolhe(v) {
    var antes = le(), ok = grava(v); fecha();
    if (v === 'sim') { marcaRecusa(false); liga(); return; }
    if (!ok) { esquece(); marcaRecusa(true); } else marcaRecusa(false);
    apagaCookies(); if (ligado || antes === 'sim') location.reload();
  }
  function aceito() { return le() === 'sim' && !recusouAqui(); }
  if (aceito()) liga();
  /* a escolha mudou em outra aba, ou a página voltou do histórico: se a medição está ligada aqui e o aceite acabou, recarrega sem ela */
  function confere() { if (ligado && !aceito()) { apagaCookies(); location.reload(); } }
  window.addEventListener('storage', function (e) { if (e.key === K || e.key === null) confere(); });
  window.addEventListener('pageshow', confere);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) confere(); });
  if (!aviso) return;
  document.getElementById('ck-sim').addEventListener('click', function () { escolhe('sim'); });
  document.getElementById('ck-nao').addEventListener('click', function () { escolhe('nao'); });
  if (pref) pref.addEventListener('click', function () { mostra(true); });
  window.addEventListener('resize', folga);
  var v = le();
  if (v !== 'sim' && v !== 'nao' && !recusouAqui()) mostra(false);
})();
