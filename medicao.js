/* Medição de visitas do site Relaxe na Bica (Google Analytics).
   A etiqueta do Google só é carregada depois que a pessoa aceita no aviso. Sem aceite, nada é carregado e nenhum cookie é gravado.
   A escolha fica no navegador (localStorage "rnb_medicao": "sim" ou "nao") e pode ser mudada em Preferências de cookies, no rodapé.
   A recusa vale para todas as abas abertas: as outras percebem a mudança e recarregam sem a medição. */
(function () {
  'use strict';
  /* a mesma página responde com e sem .html: o endereço fica sempre na forma curta, na barra, nos links copiados e na contagem */
  if (location.hostname === 'relaxenabica.com.br' && /\.html$/.test(location.pathname)) try { history.replaceState(history.state, '', location.pathname.replace(/index\.html$/, '').replace(/\.html$/, '') + location.search + location.hash); } catch (e) {}
  var GA = 'G-R9J6G5FHWR', K = 'rnb_medicao';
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
  /* Todo evento leva o código da página (igual nos sete idiomas), o idioma do site e a versão do plano de medição.
     A versão muda quando o critério de algum evento muda, para separar o antes e o depois nos relatórios. */
  var PLANO = '1';
  function pg() { return (document.body && document.body.getAttribute('data-pg')) || 'outra'; }
  window.rnbEv = function (nome, dados) {
    if (!(ligado && window.gtag && aceito())) return;
    var d = { pagina_id: pg(), idioma_site: document.documentElement.lang || 'pt-BR', versao_plano: PLANO }, k;
    for (k in (dados || {})) d[k] = dados[k];
    window.gtag('event', nome, d);
  };
  var mede = window.rnbEv;
  /* Onde o link está na página, sem depender do texto (que muda com o idioma). */
  function posicao(a) { return a.closest('.leaflet-popup') ? 'ficha' : a.closest('footer') ? 'rodape' : a.closest('header') ? 'menu' : a.closest('.acoes-hero') ? 'destaque' : 'corpo'; }
  /* Saídas que interessam: o ponto no OpenStreetMap, o histórico da conta, o Every Door, o código e o trabalho de referência. O crédito do mapa fica de fora. */
  function externo(a) {
    var h = a.hostname, p = a.pathname;
    if (/(^|\.)openstreetmap\.org$/.test(h)) return /^\/(node|way|relation)\//.test(p) ? 'osm_ponto' : /^\/user\//.test(p) ? 'osm_historico' : null;
    if (h === 'every-door.app') return 'every_door';
    if (h === 'github.com') return 'github';
    if (h === 'drive.google.com') return 'tcc';
    return null;
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null; if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/^mailto:/i.test(href)) { /* nunca vai o endereço, o assunto nem o texto: só de onde partiu o contato */
      var fim = /subject=Quero/i.test(href) ? 'teste' : a.closest('.ia') ? 'traducao' : (pg() === 'acessibilidade' && a.closest('main')) ? 'acessibilidade' : 'geral';
      mede('contato', { finalidade: fim, posicao: posicao(a) }); return;
    }
    var pdf = /^\/mapas\/([a-z0-9-]+)\.pdf$/.exec(a.pathname || '');
    if (pdf && a.hostname === location.hostname) { mede('solicitar_pdf_bairro', { bairro: pdf[1] }); return; }
    if (a.hasAttribute('hreflang') && a.closest('.lg')) { if (!a.hasAttribute('aria-current')) mede('trocar_idioma', { idioma_destino: a.getAttribute('hreflang') }); return; }
    var d = a.getAttribute('data-d') || (a.hostname && a.hostname !== location.hostname ? externo(a) : null);
    if (d) mede('acionar_link', { destino: d, posicao: posicao(a) });
  }, true);
  /* Blocos que abrem: as sete perguntas, a lista de pontos em texto e a contagem por bairro. Só a abertura conta. */
  var FAQ = ['nome', 'conta', 'confiabilidade', 'cobertura', 'localizacao', 'fotos', 'idade'];
  document.addEventListener('toggle', function (ev) {
    var t = ev.target; if (!t || t.tagName !== 'DETAILS' || !t.open) return;
    var d = null;
    if (t.getAttribute('name') === 'perguntas') { var i = Array.prototype.indexOf.call(document.querySelectorAll('details[name="perguntas"]'), t); d = 'faq_' + (FAQ[i] || i); }
    else if (t.classList.contains('lista-texto')) d = 'lista_ondina';
    else if (t.classList.contains('bairros')) d = 'contagem_bairros';
    if (d) mede('abrir_detalhe', { detalhe: d });
  }, true);
  /* Leitura provável de um artigo: 45 segundos com a aba à vista e a chegada ao fim do texto, uma vez por página. */
  (function () {
    if (pg().indexOf('artigo-') !== 0) return;
    var seg = 0, chegou = false, feito = false, alvo = document.querySelector('main .ref');
    function tenta() { if (!feito && chegou && seg >= 45) { feito = true; mede('leitura_artigo', { artigo: pg().slice(7) }); } }
    setInterval(function () { if (!document.hidden && !feito) { seg++; tenta(); } }, 1000);
    if (alvo && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { chegou = true; tenta(); } }).observe(alvo);
  })();
  /* Endereço que não existe: ajuda a achar links quebrados. O endereço já vai na visualização da página. */
  function erro404() { if (pg() === 'erro404') mede('pagina_nao_encontrada', {}); }
  function liga() {
    if (ligado) return; ligado = true;
    window['ga-disable-' + GA] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    /* o endereço vai sem o que vem depois do #: é ali que fica o identificador do ponto aberto por link */
    var semAlvo = function (u) { try { u = new URL(u || location.href, location.href); window.gtag('set', { page_location: u.origin + u.pathname + u.search }); } catch (e) {} };
    semAlvo();
    window.gtag('config', GA);
    try { ['pushState', 'replaceState'].forEach(function (n) { var f = history[n]; history[n] = function (a, b, u) { semAlvo(u); return f.apply(history, arguments); }; }); } catch (e) {} /* a troca de cidade muda o endereço sem recarregar a página */
    window.addEventListener('popstate', function () { semAlvo(); });
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
    document.head.appendChild(s);
  }
  function apagaCookies() {
    window['ga-disable-' + GA] = true; /* o Google para de gravar antes de os cookies serem apagados */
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
  /* sem aceite, apaga também o cookie que o Google tenha regravado enquanto a página recarregava */
  if (aceito()) { liga(); erro404(); } else apagaCookies();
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
