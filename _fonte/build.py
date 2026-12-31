# Gera o site do Relaxe na Bica: páginas em português a partir de corpo.html, paginas/*.html e dos documentos
# legais, e as versões em inglês, espanhol, francês e alemão trocando os textos pelos de i18n/xx.json.
# Uso: python3 _fonte/build.py   (de qualquer pasta). Lê os textos de _fonte/ e grava as páginas na raiz do repositório.
import markdown, re, os, json, sys, html as _html
FONTE=os.path.dirname(os.path.abspath(__file__)); RAIZ=os.path.dirname(FONTE)
def fonte(arq): return os.path.join(FONTE,arq)  # arquivo de _fonte/; caminho sem fonte() é da raiz, onde fica o site publicado
sys.dont_write_bytecode=True; sys.path.insert(0,FONTE); import refs_apa  # sem deixar a pasta __pycache__
E='contato@relaxenabica.com.br'; R='https://github.com/willianlazaro/relaxe-na-bica'; D='30 de dezembro de 2026'
DOCS=os.path.abspath(os.environ.get('RNB_DOCS',fonte('docs')))
os.chdir(RAIZ)
LANGS=['pt','en','es','fr','de','it','ja']
_LG='|'.join(LANGS[1:])  # para as expressões que reconhecem a pasta do idioma no endereço
LOC={'pt':('pt-BR','pt_BR'),'en':('en','en_US'),'es':('es','es_LA'),'fr':('fr','fr_FR'),'de':('de','de_DE'),'it':('it','it_IT'),'ja':('ja','ja_JP')}
# Título e descrição que aparecem na busca: o assunto vem antes da marca. Sem entrada aqui, vale "Nome da página · Relaxe na Bica".
TIT={'acessibilidade':('Acessibilidade do site e do aplicativo · Relaxe na Bica',None),
 'pesquisa':('Protocolo DHAS: avaliação de banheiros públicos · Relaxe na Bica','Recursos para quem pesquisa: protocolo DHAS de avaliação de banheiros públicos, campanhas de mapeamento e exportação de dados.'),
 'dados':('Dados abertos de banheiros públicos e bebedouros · Relaxe na Bica','De onde vêm os dados de banheiros, bebedouros e outros equipamentos públicos, com que licença e como obtê-los em GeoJSON, CSV e KMZ.'),
 'participe':('Como participar do mapeamento colaborativo de banheiros e bebedouros · Relaxe na Bica','Quatro formas de ajudar: testar o aplicativo, revisar traduções, mapear banheiros e bebedouros no OpenStreetMap e contribuir com o código.'),
 'novidades':('Novidades do site e do aplicativo · Relaxe na Bica',None),
 'sobre':('Sobre o projeto: quem faz e por quê · Relaxe na Bica',None),
 'blog':('Blog sobre banheiros e bebedouros públicos · Relaxe na Bica',None)}
PAG=[('acessibilidade','Acessibilidade','O que o site e o aplicativo Relaxe na Bica oferecem em acessibilidade e como relatar uma barreira.'),
     ('pesquisa','Pesquisa','Recursos do Relaxe na Bica para quem pesquisa: avaliação de banheiros públicos, campanhas e exportação de dados.'),
     ('dados','Dados abertos','De onde vêm os dados do Relaxe na Bica, com que licença e como obtê-los.'),
     ('participe','Participe','Como ajudar o Relaxe na Bica: testar o aplicativo, revisar traduções, mapear e contribuir com o código.'),
     ('novidades','Novidades','O que mudou no site e no aplicativo Relaxe na Bica.'),
     ('sobre','Sobre','O que é o Relaxe na Bica, quem faz, como se mantém e de onde vêm os dados.'),
     ('blog','Blog','Tutoriais e relatos de campo sobre banheiros, bebedouros e outros equipamentos públicos de água e saneamento.')]
SLUGS=['privacidade','termos','mapa','mapas']+[p[0] for p in PAG]
# A última parte do endereço acompanha o idioma da página: /en/map, /es/privacidad, /fr/donnees, /de/karte.
# O endereço antigo (com a palavra em português) continua existindo como uma página que só leva ao novo.
TSLUG={'en':{'privacidade':'privacy','termos':'terms','mapa':'map','mapas':'maps','acessibilidade':'accessibility','pesquisa':'research','dados':'data','participe':'participate','novidades':'news','sobre':'about','blog':'blog'},
 'es':{'privacidade':'privacidad','termos':'terminos','mapa':'mapa','mapas':'mapas','acessibilidade':'accesibilidad','pesquisa':'investigacion','dados':'datos','participe':'participa','novidades':'novedades','sobre':'acerca','blog':'blog'},
 'fr':{'privacidade':'confidentialite','termos':'conditions','mapa':'carte','mapas':'cartes','acessibilidade':'accessibilite','pesquisa':'recherche','dados':'donnees','participe':'participer','novidades':'nouveautes','sobre':'a-propos','blog':'blog'},
 'de':{'privacidade':'datenschutz','termos':'nutzungsbedingungen','mapa':'karte','mapas':'karten','acessibilidade':'barrierefreiheit','pesquisa':'forschung','dados':'daten','participe':'mitmachen','novidades':'neuigkeiten','sobre':'ueber','blog':'blog'},
 'it':{'privacidade':'privacy','termos':'termini','mapa':'mappa','mapas':'mappe','acessibilidade':'accessibilita','pesquisa':'ricerca','dados':'dati','participe':'partecipa','novidades':'novita','sobre':'progetto','blog':'blog'},
 'ja':{'privacidade':'privacy','termos':'terms','mapa':'map','mapas':'maps','acessibilidade':'accessibility','pesquisa':'research','dados':'data','participe':'participate','novidades':'news','sobre':'about','blog':'blog'}}
assert all(set(TSLUG[l])==set(SLUGS) and len(set(TSLUG[l].values()))==len(SLUGS) for l in TSLUG)
# Artigos do blog: /blog/<endereço> e, em cada idioma, o endereço traduzido (/en/blog/...).
ARTIGOS=[dict(slug='cadastrar-banheiro-publico-openstreetmap',data='2026-12-24',dabnt='24 dez. 2026',
  titulo='Como cadastrar um banheiro público no OpenStreetMap: um exemplo no Chame-Chame, em Salvador',
  desc='Tutorial prático: como cadastrar, completar e corrigir um banheiro público no OpenStreetMap, a partir de um teste em campo no Chame-Chame, em Salvador, Bahia.',
  loc={'en':'how-to-add-public-toilet-openstreetmap','es':'como-agregar-bano-publico-openstreetmap','fr':'ajouter-toilettes-publiques-openstreetmap','de':'oeffentliche-toilette-openstreetmap-eintragen','it':'aggiungere-bagno-pubblico-openstreetmap','ja':'how-to-add-public-toilet-openstreetmap'}),
 dict(slug='onde-encontrar-banheiros-bebedouros-publicos-salvador',data='2026-12-25',dabnt='25 dez. 2026',
  titulo='Onde encontrar banheiros e bebedouros públicos em Salvador',
  desc='Como localizar banheiros, bebedouros e outros equipamentos públicos de água e saneamento em Salvador, Bahia, com o mapa interativo e os mapas por bairro para imprimir.',
  loc={'en':'where-to-find-public-toilets-drinking-fountains-salvador','es':'donde-encontrar-banos-bebederos-publicos-salvador','fr':'ou-trouver-toilettes-fontaines-publiques-salvador','de':'oeffentliche-toiletten-trinkbrunnen-salvador-finden','it':'dove-trovare-bagni-fontanelle-pubbliche-salvador','ja':'where-to-find-public-toilets-drinking-fountains-salvador'}),
 dict(slug='banheiro-perto-de-mim',data='2026-12-25',dabnt='25 dez. 2026',
  titulo='Banheiro perto de mim: como consultar o mapa pelo celular',
  desc='Como encontrar o banheiro público mais próximo pelo celular, com o botão Perto de mim ou a busca por cidade, sem instalar nada e sem criar conta.',
  loc={'en':'public-toilet-near-me','es':'bano-publico-cerca-de-mi','fr':'toilettes-publiques-pres-de-moi','de':'oeffentliche-toilette-in-der-naehe','it':'bagno-pubblico-vicino-a-me','ja':'public-toilet-near-me'}),
 dict(slug='banheiros-chuveiros-praias-salvador',data='2026-12-25',dabnt='25 dez. 2026',
  titulo='Banheiros e chuveiros nas praias de Salvador: o que já está no mapa',
  desc='Os banheiros e chuveiros já mapeados junto às praias de Salvador, Bahia, praia por praia, com base nos dados do OpenStreetMap de 24 de dezembro de 2026.',
  loc={'en':'toilets-showers-salvador-beaches','es':'banos-duchas-playas-salvador','fr':'toilettes-douches-plages-salvador','de':'toiletten-duschen-straende-salvador','it':'bagni-docce-spiagge-salvador','ja':'toilets-showers-salvador-beaches'}),
 dict(slug='corrigir-erros-openstreetmap',data='2026-12-26',dabnt='26 dez. 2026',
  titulo='Como corrigir erros no OpenStreetMap pelo computador: exemplos em Salvador',
  desc='Tutorial prático: como corrigir nomes, tipos, acessos e contornos no OpenStreetMap pelo computador, com o editor iD, a partir de 17 correções feitas em Salvador.',
  loc={'en':'fix-errors-openstreetmap','es':'corregir-errores-openstreetmap','fr':'corriger-erreurs-openstreetmap','de':'fehler-openstreetmap-korrigieren','it':'correggere-errori-openstreetmap','ja':'fix-errors-openstreetmap'}),
 dict(slug='como-ler-mapa-banheiros-bebedouros-publicos',data='2026-12-27',dabnt='27 dez. 2026',
  titulo='Como ler o mapa de banheiros e bebedouros públicos',
  desc='O que cada cor, número e botão do mapa quer dizer: bairros em azul e laranja, pinos, ficha, tabela, Perto de mim, impressão e os limites da informação.',
  loc={'en':'how-to-read-map-public-toilets-drinking-fountains','es':'como-leer-mapa-banos-bebederos-publicos','fr':'comment-lire-carte-toilettes-fontaines-publiques','de':'karte-oeffentliche-toiletten-trinkbrunnen-lesen','it':'come-leggere-mappa-bagni-fontanelle-pubbliche','ja':'how-to-read-map-public-toilets-drinking-fountains'}),
 dict(slug='frequencia-mapeamento-banheiros-bebedouros-publicos-brasil',data='2026-12-28',dabnt='28 dez. 2026',
  titulo='Com que frequência banheiros e bebedouros públicos são mapeados e conferidos no Brasil?',
  desc='Quantos banheiros e bebedouros públicos estão no mapa do Brasil, em que ritmo entram novos e com que frequência alguém volta ao local para conferir.',
  loc={'en':'how-often-public-toilets-drinking-fountains-mapped-brazil','es':'frecuencia-mapeo-banos-bebederos-publicos-brasil','fr':'frequence-cartographie-toilettes-fontaines-publiques-bresil','de':'wie-oft-oeffentliche-toiletten-trinkbrunnen-kartiert-brasilien','it':'frequenza-mappatura-bagni-fontanelle-pubbliche-brasile','ja':'how-often-public-toilets-drinking-fountains-mapped-brazil'}),
 dict(slug='como-usar-dados-banheiros-bebedouros-publicos-pesquisa',data='2026-12-29',dabnt='29 dez. 2026',
  titulo='Como usar dados de banheiros e bebedouros públicos na sua pesquisa, mesmo tendo poucas noções de geoprocessamento',
  desc='Passo a passo para baixar dados abertos de banheiros, bebedouros e outros equipamentos públicos, escolher o programa certo e conhecer os limites dos dados.',
  loc={'en':'how-to-use-public-toilets-drinking-fountains-data-research','es':'como-usar-datos-banos-bebederos-publicos-investigacion','fr':'comment-utiliser-donnees-toilettes-fontaines-publiques-recherche','de':'daten-oeffentliche-toiletten-trinkbrunnen-forschung-nutzen','it':'come-usare-dati-bagni-fontanelle-pubbliche-ricerca','ja':'how-to-use-public-toilets-drinking-fountains-data-research'}),
 dict(slug='mapeamento-colaborativo-openstreetmap-agua-saneamento',data='2026-12-30',dabnt='30 dez. 2026',
  titulo='Mapeamento colaborativo e OpenStreetMap: como colocar banheiros e bebedouros no mapa',
  desc='O que é mapeamento colaborativo, como funciona o OpenStreetMap e como ajudar a mapear banheiros, bebedouros e outros equipamentos públicos de água e saneamento.',
  loc={'en':'collaborative-mapping-openstreetmap-water-sanitation','es':'mapeo-colaborativo-openstreetmap-agua-saneamiento','fr':'cartographie-collaborative-openstreetmap-eau-assainissement','de':'gemeinschaftliche-kartierung-openstreetmap-wasser-sanitaer','it':'mappatura-collaborativa-openstreetmap-acqua-servizi-igienici','ja':'collaborative-mapping-openstreetmap-water-sanitation'}),
 dict(slug='banheiros-carnaval-salvador',data='2026-12-31',dabnt='31 dez. 2026',
  titulo='Banheiros no Carnaval de Salvador: o que dá para planejar desde já',
  desc='Onde ficaram os banheiros químicos e a água gratuita no Carnaval de Salvador em 2026 e o que já está no mapa perto dos circuitos, para planejar 2027.',
  loc={'en':'toilets-salvador-carnival','es':'banos-carnaval-salvador','fr':'toilettes-carnaval-salvador','de':'toiletten-karneval-salvador','it':'bagni-carnevale-salvador','ja':'toilets-salvador-carnival'})]
_ART={a['slug']:a for a in ARTIGOS}
def nome(l,s):
    if s.startswith('mapa/cidades/'): return CSLUG[l]+s[len('mapa/cidades'):]
    if s.startswith('blog/'): return 'blog/'+_ART[s[5:]]['loc'].get(l,s[5:])
    return TSLUG.get(l,{}).get(s,s)
ICO_ACES='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10.25" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="6.6" r="1.6" fill="currentColor"/><path d="M6.6 9.6c3.6 1 7.2 1 10.8 0M12 10.4v4.2m0 0l-2.6 4.4m2.6-4.4l2.6 4.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
NAV='<a href="/mapa.html">Mapa</a><a href="/#como">Como funciona</a><a href="/#recursos">Recursos</a><a href="/sobre.html">Sobre</a><a href="/blog.html">Blog</a><a href="/#perguntas">Perguntas</a>'
ICO_GLOBO='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2.8 12h18.4M12 2.8c3 3 3 15.4 0 18.4M12 2.8c-3 3-3 15.4 0 18.4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
ICO_SETA='<svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true" focusable="false"><path d="M2 4.2l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
NOMES={'pt':'Português','en':'English','es':'Español','fr':'Français','de':'Deutsch','it':'Italiano','ja':'日本語'}
HEAD='''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
<meta name="theme-color" content="#2563EB">
<link rel="canonical" href="https://relaxenabica.com.br/{u}">
{alt}
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{t}"><meta property="og:description" content="{d}">
<meta property="og:url" content="https://relaxenabica.com.br/{u}"><meta property="og:image" content="https://relaxenabica.com.br/img/social.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icone.svg" type="image/svg+xml">
<link rel="preload" href="/outfit-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
</head>
<body data-pg="{pg}">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
{ck}<header class="topo"><div class="w"><a class="marca" href="/"><img src="/icone.svg" width="32" height="32" alt="">Relaxe na Bica</a>
<nav class="larga" aria-label="Principal">'''+NAV+'''</nav>
<div class="acoes">{idi}<a class="aces" href="/acessibilidade.html" aria-label="Acessibilidade">'''+ICO_ACES+'''</a>
<details class="menu"><summary aria-label="Abrir o menu"><span></span><span></span><span></span></summary><nav aria-label="Principal, no celular">'''+NAV+'''</nav></details></div></div></header>
'''
CK='''<div id="ck" class="ck" role="region" aria-label="Aviso de cookies" tabindex="-1" hidden><div class="w"><p>Este site usa cookies do Google Analytics para contar os acessos, só se você aceitar. <a href="/privacidade.html">Política de Privacidade</a></p><div class="ck-b"><button type="button" id="ck-nao">Recusar</button><button type="button" id="ck-sim">Aceitar</button></div></div></div>
'''
def _fl(href,txt): return f'<a href="{href}">{txt}</a>' if href.startswith(('/','mailto:')) else f'<a href="{href}" target="_blank" rel="noopener">{txt}</a>'  # página do próprio site abre na mesma aba
PREF='<p><button type="button" id="ck-pref" class="ck-pref">Preferências de cookies</button></p>\n'
# Rodapé: Mapa, Sobre e Blog já estão no menu do topo. Primeira linha, conteúdo; segunda, informações do site.
def _pg(*q): d={s:t for s,t,_ in PAG}; return ''.join(_fl(f'/{s}.html',d[s]) for s in q)
FOOT='''<footer><div class="w">
<nav aria-label="Rodapé"><div>'''+_fl('/mapas.html','Mapas para imprimir')+_pg('pesquisa','dados','participe','novidades')+'</div><div>'+_pg('acessibilidade')+_fl('/privacidade.html','Política de Privacidade')+_fl('/termos.html','Termos de Uso')+_fl(R,'Código-fonte')+_fl('mailto:'+E,E)+'''</div></nav>
<p>Dados do mapa © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores do OpenStreetMap</a>, licença ODbL. Limites de bairros: IBGE, Censo 2022.</p>
<p>O Relaxe na Bica é uma iniciativa independente, mantida de forma voluntária pelo autor. Não tem vínculo com o OpenStreetMap, com o IBGE, com a UFBA nem com outros órgãos públicos.</p>
@@PREF@@</div></footer>
<script src="/medicao.js" defer></script>
<script>document.addEventListener("DOMContentLoaded",function(){var ds=[].slice.call(document.querySelectorAll(".topo details"));document.querySelectorAll("details.menu nav a").forEach(function(a){a.addEventListener("click",function(){a.closest("details").removeAttribute("open")})});ds.forEach(function(d){d.addEventListener("toggle",function(){if(d.open)ds.forEach(function(o){if(o!==d)o.removeAttribute("open")})})});document.addEventListener("click",function(e){ds.forEach(function(d){if(d.open&&!d.contains(e.target))d.removeAttribute("open")})});document.addEventListener("keydown",function(e){if(e.key!=="Escape")return;ds.forEach(function(d){if(d.open){d.removeAttribute("open");if(d.contains(document.activeElement))d.querySelector("summary").focus()}})})})</script>
</body>
</html>'''
FOOT=FOOT.replace('@@PREF@@',PREF)
def url(l,u): return ('' if l=='pt' else l+'/')+u
# Páginas de cidade: /mapa/cidades/salvador-ba e, em cada idioma, o caminho traduzido (/en/map/cities/salvador-ba).
CSLUG={'pt':'mapa/cidades','en':'map/cities','es':'mapa/ciudades','fr':'carte/villes','de':'karte/staedte','it':'mappa/citta','ja':'map/cities'}
CIDADES=[dict(slug='salvador-ba',nome='Salvador',art='',uf='Bahia',rot='Salvador, BA',bairros=170,pdf=True,obs='A divisão oficial da prefeitura tem alguns bairros a mais.'),
 dict(slug='rio-de-janeiro-rj',nome='Rio de Janeiro',art='o',uf='',rot='Rio de Janeiro, RJ',bairros=162,pdf=False,obs='A divisão oficial da prefeitura tem alguns bairros a mais, criados depois do Censo.'),
 dict(slug='recife-pe',nome='Recife',art='',uf='Pernambuco',rot='Recife, PE',bairros=94,pdf=False,obs='É o mesmo número de bairros da divisão oficial da prefeitura.'),
 dict(slug='fortaleza-ce',nome='Fortaleza',art='',uf='Ceará',rot='Fortaleza, CE',bairros=121,pdf=False,obs='É o mesmo número de bairros da divisão oficial da prefeitura.'),
 dict(slug='porto-alegre-rs',nome='Porto Alegre',art='',uf='Rio Grande do Sul',rot='Porto Alegre, RS',bairros=94,pdf=False,obs='É o mesmo número de bairros da divisão oficial da prefeitura.'),
 dict(slug='curitiba-pr',nome='Curitiba',art='',uf='Paraná',rot='Curitiba, PR',bairros=75,pdf=False,obs='É o mesmo número de bairros da divisão oficial da prefeitura.'),
 dict(slug='belem-pa',nome='Belém',art='',uf='Pará',rot='Belém, PA',bairros=71,pdf=False,obs='A divisão oficial da prefeitura tem um bairro a mais.'),
 dict(slug='belo-horizonte-mg',nome='Belo Horizonte',art='',uf='Minas Gerais',rot='Belo Horizonte, MG',bairros=476,pdf=False,obs='A divisão oficial da prefeitura tem alguns bairros a mais.'),
 dict(slug='florianopolis-sc',nome='Florianópolis',art='',uf='Santa Catarina',rot='Florianópolis, SC',bairros=87,pdf=False,obs=''),
 dict(slug='sao-paulo-sp',nome='São Paulo',art='',uf='',rot='São Paulo, SP',bairros=0,pdf=False,obs='',suj='A cidade de São Paulo')]
_ctx={}; exec(open(fonte('cidades_tx.py'),encoding='utf-8').read(),_ctx); CID_PT=_ctx['PT']  # parágrafos próprios de cada cidade
# português pede artigo em algumas cidades (no Rio de Janeiro, do Recife); o estado some quando tem o mesmo nome da cidade
def c_em(c): return ('no ' if c['art'] else 'em ')+c['nome']
def c_de(c): return ('do ' if c['art'] else 'de ')+c['nome']+(', '+c['uf'] if c['uf'] else '')
def c_suj(c): return c['suj'] if c.get('suj') else ('O ' if c['art'] else '')+c['nome']+(', '+c['uf']+',' if c['uf'] else '')
def c_obj(c): return ('o ' if c['art'] else '')+c['nome']
# hreflang: "pt" vale para quem lê português em qualquer país; quem não tem idioma na lista (x-default) recebe a versão em inglês
def alts(u): return ''.join(f'<link rel="alternate" hreflang="{l}" href="https://relaxenabica.com.br/{url(l,u)}">' for l in LANGS)+f'<link rel="alternate" hreflang="x-default" href="https://relaxenabica.com.br/{url("en",u)}">'
def idi(u,cur='pt',rot='Idioma'):  # seletor de idioma: menu suspenso ao lado do botão de acessibilidade
    return f'<details class="lg notranslate" translate="no"><summary>{ICO_GLOBO}<span class="lgr">{rot}: </span><span class="lgn" lang="{cur}">{NOMES[cur]}</span><span class="lgc" aria-hidden="true">{cur.upper()}</span>{ICO_SETA}</summary><div class="idiomas" role="group" aria-label="{rot}">'+''.join(f'<a href="/{url(l,u)}" lang="{l}" hreflang="{l}"'+(' aria-current="true"' if l==cur else '')+f'>{NOMES[l]}</a>' for l in LANGS)+'</div></details>'
# Código da página para a medição: o mesmo em todos os idiomas (mapa, participe, cidade-salvador-ba, artigo-<endereço em português>).
def _pg(u): u=u[:-5] if u.endswith('.html') else u; return 'inicio' if u in ('','index') else 'erro404' if u=='404' else 'cidade-'+u.split('/')[-1] if u.startswith('mapa/cidades/') else 'artigo-'+u[5:] if u.startswith('blog/') else u
def page(t,d,u,body,multi=True): return HEAD.format(t=t,d=d,u=u,pg=_pg(u),alt=alts(u) if multi else '',idi='@@IDI@@' if multi else '',ck=CK)+body+FOOT  # a página de erro também traz o aviso e as preferências de cookies
def tabelas(h):  # tabela larga rola para o lado, também pelo teclado
    n=[0]
    def f(m): n[0]+=1; return f'<div class="rolagem" tabindex="0" role="region" aria-label="Tabela {n[0]}"><table>'
    return re.sub('<table>',f,h).replace('</table>','</table></div>')
def nb(v,l): return re.sub(r' ([?!:;»])','\u00a0\\1',v).replace('« ','«\u00a0') if l=='fr' else v

# lista em texto do exemplo de Ondina (mesmo conteúdo do PDF de 30/12/2026); os nomes e os endereços vêm do OpenStreetMap e não são traduzidos
ONDINA=[('Bebedouro', 'A 60 m da Rua Barão de Jeremoabo', 1),
        ('Bebedouro', 'Rua Barão de Jeremoabo', 0),
        ('Bebedouro', 'Rua Barão de Jeremoabo', 0),
        ('Torneira', 'Rua Barão de Jeremoabo', 0),
        ('Bebedouro', 'A 80 m da Rua Barão de Jeremoabo', 1),
        ('Bebedouro', 'A 60 m da Rua Barão de Jeremoabo', 1),
        ('Torneira', 'A 60 m da Rua Barão de Jeremoabo', 0, 'Água imprópria para beber'),
        ('Bebedouro', 'A 50 m da Rua Barão de Jeremoabo', 0),
        ('*Salto 15', 'Rua Professor Sabino Silva, 836', 0),
        ('Banheiro público', 'A 40 m da Rua Jardim Botânico', 1),
        ('Banheiro público', 'A 190 m da Primeira Travessa Corte Grande', 1),
        ('Banheiro público', 'A 130 m da Primeira Travessa Corte Grande', 1),
        ('Banheiro público', 'A 180 m da Rua Raymundo Pereira de Magalhães', 1),
        ('Banheiro público', 'A 90 m da Ladeira do Jardim Zoológico', 1),
        ('*Fonte do Chega Nego', 'Avenida Oceânica', 0, 'Água imprópria para beber'),
        ('Banheiro público', 'Ciclovia Orla Ondina', 0),
        ('Chuveiro', 'Ciclovia Orla Ondina', 1)]
def lista(T=None):
    t=(lambda s: T[s]) if T else (lambda s: s)
    return '<ol>'+''.join('<li>'+(f'<span translate="no">{n[1:]}</span>' if n.startswith('*') else t(n))+f' · <span translate="no">{loc}</span>'+(' · '+t('Gratuito') if g else '')+' · '+t(o[0] if o else 'Horário não informado')+'</li>' for n,loc,g,*o in ONDINA)+'</ol>'

PT={}  # caminho -> (html em português com marcas, depois traduzido)
def guarda(u,h): PT[u]=h
for src,dst,t in [('PRIVACIDADE','privacidade','Política de Privacidade'),('TERMOS','termos','Termos de Uso')]:
    md=open(f'{DOCS}/{src}.md',encoding='utf-8').read().replace('[DATA]',D).replace('**[E-MAIL DE CONTATO]**',f'<{E}>').replace('**[LINK DO REPOSITÓRIO]**',f'<{R}>')
    guarda(dst+'.html',(page(f'{t} · Relaxe na Bica',f'{t} do aplicativo Relaxe na Bica.',dst+'.html','<main id="conteudo" class="doc"><div class="w estreito">@@MIOLO@@</div></main>'),tabelas(markdown.markdown(md,extensions=['tables'])),src))
def lista_blog(b):  # na lista do Blog, cada foto vira uma versão menor (blog/img/lista), e da segunda em diante só carrega quando a pessoa chega perto
    # miniaturas.json guarda o resumo da foto que deu origem a cada miniatura: ela só é refeita quando a foto muda (a data do arquivo não serve, porque muda a cada clone)
    os.makedirs('blog/img/lista',exist_ok=True); n=[0]
    try: antes=json.load(open(fonte('miniaturas.json'),encoding='utf-8'))
    except FileNotFoundError: antes={}
    feitas={}
    def f(m):
        o='blog/img/'+m[1]; d='blog/img/lista/'+m[1].rsplit('.',1)[0]+'.webp'
        feitas[m[1]]=__import__('hashlib').sha1(open(o,'rb').read()).hexdigest()[:12]
        if not os.path.exists(d) or antes.get(m[1])!=feitas[m[1]]:
            from PIL import Image
            im=Image.open(o).convert('RGB'); w=min(960,im.width); im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(d,quality=82,method=6)
        n[0]+=1; return '<img '+('' if n[0]==1 else 'loading="lazy" decoding="async" ')+f'src="/{d}"'
    b=re.sub(r'<img src="/blog/img/([a-z0-9-]+\.jpg)"',f,b)
    if feitas!=antes: json.dump(feitas,open(fonte('miniaturas.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=0,sort_keys=True)
    return b
for s,t,d in PAG:
    b=open(fonte(f'paginas/{s}.html'),encoding='utf-8').read().replace('{E}',E).replace('{R}',R)
    if s=='blog': b=lista_blog(b)
    guarda(s+'.html',(page(TIT.get(s,(f'{t} · Relaxe na Bica',None))[0],TIT.get(s,(None,None))[1] or d,s+'.html',f'<main id="conteudo" class="doc"><div class="w estreito">{b}</div></main>'),None,None))
for A in ARTIGOS:
    b=open(fonte(f'paginas/blog-{A["slug"]}.html'),encoding='utf-8').read()
    guarda(f'blog/{A["slug"]}.html',(page(A['titulo']+' · Relaxe na Bica',A['desc'],f'blog/{A["slug"]}.html',f'<main id="conteudo" class="doc blog"><div class="w estreito">{b}</div></main>'),None,None))
def lista_cid(fora=None): return '<ul>'+''.join(f'<li><a href="/mapa/cidades/{x["slug"]}.html">{x["rot"]}</a></li>' for x in sorted(CIDADES,key=lambda x:__import__('unicodedata').normalize('NFD',x['nome']).encode('ascii','ignore')) if x['slug']!=fora)+'</ul>'
guarda('mapa.html',(page('Mapa de banheiros públicos e bebedouros · Relaxe na Bica','Mapa de banheiros, bebedouros e outros equipamentos públicos de água e saneamento em qualquer cidade do mundo, com a contagem por bairro nas cidades brasileiras.','mapa.html','<main id="conteudo" class="doc mapa-pg"><div class="w">'+open(fonte('paginas/mapa.html'),encoding='utf-8').read().replace('<dialog id="dlg-dados"','<h2 id="lista-cidades">Cidades</h2>\n<p>Estas cidades têm página própria, com o total de pontos, os bairros onde eles se concentram e o mapa.</p>\n'+lista_cid()+'\n<dialog id="dlg-dados"',1)+'</div></main>'),None,None))
# Página de cidade: a mesma página do mapa, com a cidade fixa, um resumo no alto e a busca escondida.
# Os números são preenchidos pelo mesmo script e pelos mesmos dados do mapa; sem os dados, a página não mostra número nenhum.
# Números escritos no HTML da página de cidade (cidades_num.json, feito por cidades_num.py), sempre com a data. Ao abrir, mapa.js troca tudo pelos dados do dia.
CNUM=json.load(open(fonte('cidades_num.json'),encoding='utf-8'))
def numeros(h,l,slug):
    d=CNUM[slug]; ks=['wc','dw','sh','tp','an','ft']; n=sum(d['tot']); a=d['data'].split('-'); dia='/'.join(a if l=='ja' else a[::-1])
    k=lambda x: re.search(r'data-k="'+x+r'">([^<]*)',h[h.index('<template id="tx"'):] if x=='bairros' else h).group(1)
    h=re.sub(r'(id="cid-intro">)[^<]*',lambda m:m.group(1)+k('intro').replace('{n}',str(n)).replace('{d}',dia),h,count=1)
    h=h.replace('<ul class="cartoes" id="cid-cartoes" hidden>','<ul class="cartoes" id="cid-cartoes">',1)
    for t,q in zip(ks,d['tot']): h=h.replace(f'<li data-t="{t}"><b></b>',f'<li data-t="{t}"'+('' if q else ' hidden')+f'><b>{q}</b>',1)
    if d['bairros']:
        rot=re.search(r'class="migalha">.*?<span translate="no">([^<]*)',h).group(1); e=lambda x:_html.escape(x,quote=False)
        h=h.replace('<section id="painel" hidden>','<section id="painel">',1)
        h=h.replace('<p id="resumo"></p>',f'<p id="resumo">{rot} · {len(d["bairros"])} {k("bairros")} {k("censo")} · {sum(b[1] for b in d["bairros"])} {k("banheiros")} · {sum(b[2] for b in d["bairros"])} {k("bebedouros")}</p>',1)
        so=lambda x:__import__('unicodedata').normalize('NFD',x).encode('ascii','ignore').decode().lower()
        h=h.replace('<tbody></tbody>','<tbody>'+''.join(f'<tr><th scope="row" translate="no">{e(b[0])}</th><td>{sum(b[1:])}</td>'+''.join(f'<td class="so-pc">{q}</td>' for q in b[1:])+'</tr>' for b in sorted((x for x in d['bairros'] if sum(x[1:])),key=lambda b:so(b[0])))+'</tbody>',1)
    return h
def cidade_pg(c):
    m=open(fonte('paginas/mapa.html'),encoding='utf-8').read()
    topo=(f'<p class="migalha"><a href="/mapa.html">Mapa</a> › <span translate="no">{c["rot"]}</span></p>\n<h1>Banheiros e bebedouros públicos {c_em(c)}</h1>\n'
     f'<p class="intro" id="cid-intro">Banheiros, bebedouros, chuveiros, torneiras e outros equipamentos públicos de água e saneamento {c_de(c)}, mapeados no OpenStreetMap.</p>\n'
     f'<template id="cid-tx"><span data-k="intro">{c_suj(c)} tem {{n}} pontos públicos mapeados no OpenStreetMap. Eles se dividem em banheiros, bebedouros, chuveiros, torneiras e outros equipamentos públicos de água e saneamento. Dados de {{d}}.</span></template>\n'
     f'<div class="acoes2"><a class="botao" href="/mapa.html?cidade={c["slug"]}">Abrir {c_obj(c)} no mapa</a>{'<a class="botao sec" href="/mapas.html">Mapas dos bairros para imprimir</a>' if c["pdf"] else '<a class="botao sec" href="/participe.html">Seja um mapeador</a>'}</div>\n'
     '<ul class="cartoes" id="cid-cartoes" hidden><li data-t="wc"><b></b><span>Banheiros</span></li><li data-t="dw"><b></b><span>Bebedouros</span></li><li data-t="sh"><b></b><span>Chuveiros</span></li><li data-t="tp"><b></b><span>Torneiras</span></li><li data-t="an"><b></b><span>Bebedouros para animais</span></li><li data-t="ft"><b></b><span>Fontes naturais</span></li></ul>\n'
     '<p class="aviso">Um ponto ausente não prova que o equipamento não existe: pode ser que ninguém o tenha mapeado ainda. As informações são preenchidas por mapeadores e podem estar desatualizadas, então confira sempre no local. Cada ponto adicionado ou conferido melhora o mapa para quem passa depois. <a href="/participe.html">Veja como participar</a>.</p>\n'
     '<h2>Onde estão os pontos</h2>\n'+''.join('<p>'+x+'</p>\n' for x in CID_PT[c["slug"]])+
     f'<h2>{c["nome"]} no mapa</h2>\n'+(f'<p>A área em azul tem pelo menos um equipamento mapeado e a área em laranja não tem nenhum. Ao aproximar, o mapa mostra os pontos. A contagem usa os {c["bairros"]} bairros da base do IBGE (Censo 2022).{" "+c["obs"] if c["obs"] else ""}</p>\n' if c["bairros"] else f'<p>A base do IBGE (Censo 2022) não traz bairros para {c["nome"]}. Por isso o mapa mostra os pontos dentro do contorno do município, sem a tabela por bairro.</p>\n'))
    i=m.index('<h1>'); j=m.index('</p>',m.index('<p class="intro">'))+4
    m=m[:i]+topo+m[j:]
    m=m.replace('<form id="busca"','<form id="busca" hidden',1)
    m=m.replace('<h2>Equipamentos por bairro</h2>','<details class="bairros"><summary>Ver a contagem por bairro</summary>',1)
    k=m.index('</section>',m.index('<details class="bairros">')); m=m[:k]+'</details>'+m[k:]
    a=m.index('<section id="como-ler">'); b=m.index('</section>',a)
    m=m[:a]+'<section id="como-ler"><a id="volta" hidden></a>\n<h2>Como ler</h2>\n<ul>\n<li>Entram os equipamentos de uso público que estão em funcionamento. O que está marcado como privado ou sem acesso não aparece nem é contabilizado. O que está fora de uso aparece em cinza no mapa e não entra na contagem.</li>\n<li>O que está fora do horário de funcionamento também aparece em cinza, com o aviso Fechado agora, e continua na contagem.</li>\n<li>Bebedouro é tratado como fonte de água potável, mas a água em si não foi analisada. Torneiras e fontes naturais ficam fora da presunção de potabilidade.</li>\n<li>Os números mudam conforme o mapa é atualizado. A data no alto da página mostra a última atualização dos dados.</li>\n<li>Fonte dos dados: © colaboradores do OpenStreetMap, licença ODbL. Limites de bairros: IBGE, Censo 2022.</li>\n</ul>\n'+m[b:]
    b=m.index('</section>',m.index('<section id="como-ler">'))+len('</section>')
    m=m[:b]+'\n<h2>Como citar esta página (ABNT)</h2>\n<p class="ref" translate="no">@@CITC@@</p>\n<h2>Outras cidades</h2>\n'+lista_cid(c['slug'])+m[b:]
    return m
for c in CIDADES: guarda(f'mapa/cidades/{c["slug"]}.html',(page(f'Banheiros e bebedouros públicos {c_em(c)} · Relaxe na Bica',f'Onde ficam os banheiros, bebedouros e outros equipamentos públicos de água e saneamento {c_de(c)}, no mapa e por bairro.',f'mapa/cidades/{c["slug"]}.html','<main id="conteudo" class="doc mapa-pg"><div class="w">'+cidade_pg(c)+'</div></main>'),None,None))
# biblioteca de mapas para imprimir: PDFs gerados pelo site, um por bairro (mapas/lista.json)
MAPAS=json.load(open(fonte('mapas/lista.json'),encoding='utf-8'))
def _lin(m):
    q=dict(m['leg']); url=f"/mapas/{m['slug']}.pdf"
    return f'<tr><th scope="row" translate="no">{m["bairro"]}</th><td><a href="{url}" download aria-label="{m["bairro"]} · PDF" translate="no">PDF</a></td><td>{m["tot"]}</td>'+''.join(f'<td class="so-pc">{q.get(k,0)}</td>' for k in ['Banheiro','Bebedouro','Chuveiro','Torneira','Fonte natural'])+'</tr>'
_mp=('<h1>Mapas de Salvador para imprimir</h1>\n<p class="intro">Mapas de 28 bairros de Salvador, Bahia, gerados pelo site em 30 de dezembro de 2026, com os dados do OpenStreetMap de 29 de dezembro de 2026. Por retratarem aquele momento, os números podem ser diferentes dos que o mapa do site mostra hoje.</p>\n<p>Para outro bairro, outra cidade, um estado, uma região ou um país, <a href="/mapa.html">abra o mapa</a> e use o botão Imprimir ou salvar em PDF.</p>\n<ul><li><a href="/mapa/cidades/salvador-ba.html">Banheiros e bebedouros públicos em Salvador</a></li></ul>\n'
 '<p>Cada arquivo traz o mapa do bairro, a legenda e a lista de pontos, em folha A4. Quase todos têm uma página; o de Ondina tem três. Os arquivos estão em português.</p>\n'
 '<div class="rolagem" tabindex="0" role="region" aria-label="Tabela de mapas por bairro"><table class="mapas"><thead><tr><th scope="col">Bairro</th><th scope="col">Arquivo</th><th scope="col">Equipamentos</th><th scope="col" class="so-pc">Banheiros</th><th scope="col" class="so-pc">Bebedouros</th><th scope="col" class="so-pc">Chuveiros</th><th scope="col" class="so-pc">Torneiras</th><th scope="col" class="so-pc">Fontes naturais</th></tr></thead><tbody>'+''.join(_lin(m) for m in MAPAS)+'</tbody></table></div>\n'
 '<h2>Como ler</h2>\n<ul>\n<li>A coluna Equipamentos soma banheiros, bebedouros, chuveiros, torneiras e fontes naturais mapeados no dia. No celular, a tabela mostra só esse total. No computador, mostra também cada tipo.</li>\n<li>Um bairro que não aparece aqui pode não ter pontos mapeados ainda. <a href="/participe.html">Veja como mapear</a>.</li>\n<li>Os dados podem ter mudado desde então. Antes de sair, confira no local.</li>\n<li>Os PDFs não têm marcação para leitores de tela.</li>\n<li>Dados © colaboradores do OpenStreetMap, licença ODbL. Limites de bairros: IBGE, Censo 2022.</li>\n</ul>')
guarda('mapas.html',(page('Mapas de banheiros e bebedouros de Salvador para imprimir (PDF) · Relaxe na Bica','Mapas de 28 bairros de Salvador em PDF, com banheiros, bebedouros e outros equipamentos públicos de água e saneamento, prontos para imprimir em A4.','mapas.html','<main id="conteudo" class="doc"><div class="w">'+_mp+'</div></main>'),None,None))
guarda('',(page('Banheiros públicos e bebedouros no mapa · Relaxe na Bica','Mapa colaborativo e gratuito de banheiros, bebedouros e outros equipamentos públicos de água e saneamento. Consulte no navegador ou imprima por bairro.','',open(fonte('corpo.html'),encoding='utf-8').read()),None,None))

# O navegador guarda site.css e mapa.js por alguns minutos. Com a versão no endereço (os 8 primeiros caracteres do resumo do arquivo),
# toda mudança nesses arquivos muda o endereço, e ninguém recebe página nova com estilo ou script antigo.
def _v(arq): return __import__('hashlib').sha1(open(arq,'rb').read()).hexdigest()[:8]
# Endereços sem ".html": o GitHub Pages entrega /mapa a partir do arquivo mapa.html. Os arquivos continuam com o nome completo;
# só os endereços escritos nas páginas (links, endereço canônico, ligações entre idiomas) e o sitemap usam a forma curta.
_RE_HTML=re.compile(r'((?:href|content)=")((?:https://relaxenabica\.com\.br)?/(?:(?:'+_LG+')/)?(?:'+'|'.join(SLUGS)+r'))\.html(?=["#?])')
def limpa(h): return _RE_HTML.sub(r'\1\2',h)
_RE_LOC=re.compile(r'((?:href|content|data-h)=")((?:https://relaxenabica\.com\.br)?/('+_LG+')/)('+'|'.join(sorted(SLUGS,key=len,reverse=True))+r')(?=["#?])')
def loc(h): return _RE_LOC.sub(lambda m: m.group(1)+m.group(2)+nome(m.group(3),m.group(4)),h)
_RE_CID=re.compile(r'((?:href|content)=")((?:https://relaxenabica\.com\.br)?/)(?:('+_LG+r')/)?mapa/cidades/([a-z0-9-]+)\.html')
def cid(h): return _RE_CID.sub(lambda m: m.group(1)+m.group(2)+((m.group(3)+'/') if m.group(3) else '')+CSLUG[m.group(3) or 'pt']+'/'+m.group(4),h)
_RE_ART=re.compile(r'((?:href|content)=")((?:https://relaxenabica\.com\.br)?/)(?:('+_LG+r')/)?blog/([a-z0-9-]+)\.html')
def art(h): return _RE_ART.sub(lambda m: m.group(1)+m.group(2)+((m.group(3)+'/') if m.group(3) else '')+'blog/'+_ART[m.group(4)]['loc'].get(m.group(3) or 'pt',m.group(4)),h)
# Destino dos links que a medição acompanha (mapa, impressos, participe, blog, artigo, página de cidade), com o mesmo código em todos os idiomas.
_DEST={}
for _l in LANGS:
    for _k,_d in (('mapa','mapa'),('mapas','impressos'),('participe','participe'),('blog','blog')): _DEST['/'+('' if _l=='pt' else _l+'/')+(_k if _l=='pt' else TSLUG[_l].get(_k,_k))]=_d
_RE_A=re.compile(r'<a (?![^>]*(?:hreflang|data-d)=)([^>]*?)href="(/[^"#?]*)(\?cidade=[a-z0-9-]+)?(#[^"]*)?"')
def _dest(m):
    p=m.group(2).rstrip('/') ; d=_DEST.get(p)
    if d=='mapa' and m.group(3): d='mapa_cidade'
    if not d and re.search(r'/blog/[a-z0-9-]+$',p): d='artigo'
    if not d and any(p==('/' if l=='pt' else '/'+l+'/')+CSLUG[l]+'/'+c['slug'] for l in LANGS for c in CIDADES): d='cidade'
    return m.group(0) if not d else '<a data-d="'+d+'" '+m.group(0)[3:]
def marca(h): return _RE_A.sub(_dest,h)
def versao(h): return marca(art(cid(loc(limpa(h))))).replace('href="/site.css"','href="/site.css?v='+_v('site.css')+'"').replace('src="/mapa.js"','src="/mapa.js?v='+_v('mapa.js')+'"').replace('data-js="/impressao.js"','data-js="/impressao.js?v='+_v('impressao.js')+'"').replace('data-js="/exportar.js"','data-js="/exportar.js?v='+_v('exportar.js')+'"').replace('src="/medicao.js"','src="/medicao.js?v='+_v('medicao.js')+'"')
NAOTRAD={'SANTANA, Willian Lázaro Alves Muniz de.',': mapeamento colaborativo de banheiros, bebedouros e outros equipamentos públicos de água e saneamento. Versão 1.0. Salvador, 2026. Aplicativo para dispositivos móveis. Disponível em: https://github.com/willianlazaro/relaxe-na-bica. Acesso em: 22 dez. 2026.','Dados © colaboradores do OpenStreetMap, sob licença ODbL. Extraídos em 22/12/2026.','CARVALHO, Daniela da Silva.','Banheiros públicos em Salvador',': acessibilidade e direitos à água e ao saneamento. 2026. Trabalho de Conclusão de Curso (Bacharelado em Engenharia Sanitária e Ambiental), Escola Politécnica, Universidade Federal da Bahia, Salvador, 2026. Disponível em:','drive.google.com/file/d/1Gwn81-8K4nWpYJaAbJA_zg-XZs-PHlFA','Relaxe na Bica','OpenStreetMap','Google Play','App Store',E,'GitHub','#RelaxeNaBica','404'}
NAOTRAD|={'https://drive.google.com/file/d/1Gwn81-8K4nWpYJaAbJA_zg-XZs-PHlFA','. Acesso em: 22 dez. 2026.','OPENSTREETMAP.','Dados geográficos de Salvador, BA','. © colaboradores do OpenStreetMap, sob licença ODbL. [S. l.]: OpenStreetMap Foundation, 2026. Disponível em:','https://www.openstreetmap.org',': mapeamento colaborativo de banheiros, bebedouros e outros equipamentos públicos de água e saneamento. Versão 1.0. Salvador, 2026. Aplicativo para dispositivos móveis. Disponível em:','https://github.com/willianlazaro/relaxe-na-bica'} # referências ABNT ficam em português
NAOTRAD|={'. Acesso em:','22 dez. 2026','OPENSTREETMAP (OSM).','Dados geográficos de [local do estudo]','. © colaboradores do OpenStreetMap, sob licença ODbL. [S. l.]: OpenStreetMap Foundation,','. Disponível em:'}
NAOTRAD|={'Centro-Oeste','Nordeste','Norte','Sudeste','Sul'} # regiões do Brasil são nomes próprios
NAOTRAD|={m['bairro'] for m in MAPAS}|{m['bairro']+' · PDF' for m in MAPAS}|{'PDF'}
def traduz(h,l,u,T):
    falt=[]
    def tx(m):
        raw=m.group(2); k=re.sub(r'\s+',' ',_html.unescape(raw)).strip()
        if u.startswith('blog/') and k+' [blog]' in T: k=k+' [blog]'  # tradução própria para os artigos do blog
        if k in T: return m.group(1)+(' ' if raw[:1].isspace() else '')+_html.escape(T[k],quote=False)+(' ' if raw[-1:].isspace() else '')+m.group(3)
        if re.search(r'[A-Za-zÀ-ú]{3}',k) and k not in NAOTRAD and '@@' not in k and not k.startswith(('document.','/*')): falt.append(k)
        return m.group(0)
    h=re.sub(r'(>)([^<>]+)(<)',tx,h)
    def at(m):
        k=_html.unescape(m.group(2))
        if k not in T and k not in NAOTRAD and re.search(r'[a-zà-ú]{3}',k): falt.append(k)
        return m.group(1)+_html.escape(T.get(k,k),quote=True)+m.group(3)
    h=re.sub(r'((?:alt|aria-label|placeholder|content)=")([^"]+)(")',lambda m: at(m) if (m.group(1).startswith(('alt','aria','placeholder')) or _html.unescape(m.group(2)) in T) else m.group(0),h)
    h=re.sub(r'(<title>)([^<]+)(</title>)',lambda m: m.group(1)+_html.escape(T.get(_html.unescape(m.group(2)),m.group(2)),quote=False)+m.group(3),h)
    h=h.replace('<html lang="pt-BR">',f'<html lang="{LOC[l][0]}">').replace('content="pt_BR"',f'content="{LOC[l][1]}"')
    h=re.sub(r'href="/(#[a-z]+|(?:'+'|'.join(SLUGS)+r')\.html(?:\?cidade=[a-z0-9-]+)?(?:#[a-z-]+)?|mapa/cidades/[a-z0-9-]+\.html|blog/[a-z0-9-]+\.html)?"',lambda m: f'href="/{l}/{m.group(1) or ""}"',h)
    h=h.replace(f'<link rel="canonical" href="https://relaxenabica.com.br/{u}">',f'<link rel="canonical" href="https://relaxenabica.com.br/{l}/{u}">').replace(f'property="og:url" content="https://relaxenabica.com.br/{u}"',f'property="og:url" content="https://relaxenabica.com.br/{l}/{u}"')
    if l=='ja':  # em japonês não há espaço entre as frases, e o ponto final é 。
        h=re.sub(r'([、。：])\s+(<a )',r'\1\2',h); h=re.sub(r'(</a>)\s+([、。])',r'\1\2',h); h=re.sub(r'([\u3040-\u30ff\u4e00-\u9fff](?:<span aria-hidden="true">&nbsp;↗</span><span class="vh">[^<]*</span>)?</a>)\.(?=\s|<)',r'\1。',h)
    aviso=T['Tradução feita com inteligência artificial. Se você é falante nativo e quer revisar, escreva para']
    h=h.replace('</div></footer>',f'<p class="ia">{aviso} <a href="mailto:{E}">{E}</a>.</p>\n</div></footer>')
    return nb(h,l) if l=='fr' else h, falt

# Data da última mudança de cada página (lastmod do sitemap e dateModified): só muda quando o conteúdo da página muda.
_LM_ARQ=fonte('lastmod.json')
try: _LM=json.load(open(_LM_ARQ,encoding='utf-8'))
except Exception: _LM={}
def lastmod(destino,h):
    s=__import__('hashlib').sha1(re.sub(r'\?v=[0-9a-f]+','',h).encode('utf-8')).hexdigest()[:12]  # a versão do CSS e dos scripts não conta como mudança de conteúdo
    if _LM.get(destino,[None])[0]!=s: _LM[destino]=[s,__import__('datetime').date.today().isoformat()]
    return _LM[destino][1]
# Dados estruturados básicos (schema.org), para os buscadores: que página é, de que site, em que idioma e quando mudou.
def dados_est(h,destino,l,inicio):
    g=lambda r: _html.unescape((re.search(r,h,re.S) or [None,''])[1])
    site='https://relaxenabica.com.br/'; raiz=site+('' if l=='pt' else l+'/'); texto=lambda x: _html.unescape(re.sub(r'<[^>]+>','',x)).strip()
    org={'@type':'Organization','@id':site+'#org','name':'Relaxe na Bica','url':site,'logo':site+'img/social.png','sameAs':[R]}
    d={'@context':'https://schema.org','@type':'WebSite' if inicio else 'WebPage','name':'Relaxe na Bica' if inicio else g(r'<title>(.*?)</title>'),'description':g(r'name="description" content="(.*?)"'),'url':g(r'rel="canonical" href="(.*?)"'),'inLanguage':LOC[l][0] if l!='pt' else 'pt-BR','dateModified':lastmod(destino,h),'author':{'@type':'Person','name':'Willian Lázaro'}}
    d['publisher']=org
    if not inicio: d['isPartOf']={'@type':'WebSite','name':'Relaxe na Bica','url':raiz}
    pg=(re.search(r'data-pg="([^"]+)"',h) or [None,''])[1]; h1=texto((re.search(r'<h1[^>]*>(.*?)</h1>',h,re.S) or [None,''])[1]); blocos=[d]
    if pg.startswith('artigo-'):  # artigo do blog: título, foto e datas próprios
        A=_ART[pg[7:]]; foto=re.search(r'<img src="(/blog/img/[^"]+)"',h)
        d.update({'@type':'BlogPosting','headline':h1,'datePublished':A['data'],'dateModified':max(A['data'],d['dateModified']),'mainEntityOfPage':d['url'],'author':{'@type':'Person','name':'Willian Lázaro','url':site+url(l,nome(l,'sobre'))}}); d.pop('name')
        if foto: d['image']=site[:-1]+foto[1]
    if pg=='dados': blocos.append({'@context':'https://schema.org','@type':'Dataset','name':h1,'description':d['description'],'url':d['url'],'license':'https://opendatacommons.org/licenses/odbl/1-0/','isAccessibleForFree':True,'creator':{'@type':'Organization','name':'OpenStreetMap','url':'https://www.openstreetmap.org/copyright'},'publisher':org,'inLanguage':d['inLanguage']})
    if pg.startswith(('artigo-','cidade-')):  # o caminho que aparece no alto da página
        pai='blog' if pg.startswith('artigo-') else 'mapa'; m=re.search(r'<p class="migalha">\s*<a [^>]*>(.*?)</a>',h,re.S)
        blocos.append({'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':texto(m[1]),'item':site+url(l,nome(l,pai))},{'@type':'ListItem','position':2,'name':h1,'item':d['url']}]})
    return h.replace('</head>',''.join('<script type="application/ld+json">'+json.dumps(x,ensure_ascii=False).replace('</','<\\/')+'</script>\n' for x in blocos)+'</head>',1)
# Página que só leva a outra. O GitHub Pages não faz redirecionamento 301; com atualização imediata e canônica, e sem "noindex",
# os buscadores entendem que o endereço mudou de vez. O script mantém o que vem depois de ? e de # (o link de um ponto do mapa).
def leva(arq,l,novo):
    os.makedirs(os.path.dirname(arq) or '.',exist_ok=True)
    open(arq,'w',encoding='utf-8').write(f'<!doctype html>\n<html lang="{LOC[l][0]}"><head><meta charset="utf-8"><title>Relaxe na Bica</title><link rel="canonical" href="https://relaxenabica.com.br{novo}"><script>location.replace("{novo}"+location.search+location.hash)</script><meta http-equiv="refresh" content="0; url={novo}"></head><body><p><a href="{novo}">Relaxe na Bica</a></p></body></html>\n')
MES={'en':'January February March April May June July August September October November December','es':'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre','fr':'janvier février mars avril mai juin juillet août septembre octobre novembre décembre','de':'Januar Februar März April Mai Juni Juli August September Oktober November Dezember','it':'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'}
def data_apa(iso,l):
    y,m,d=map(int,iso.split('-'))
    if l=='ja': return f'{y}年{m}月{d}日'
    n=MES[l].split()[m-1]
    return f'{y}, '+{'en':f'{n} {d}','es':f'{d} de {n}','de':f'{d}. {n}'}.get(l,f'{d} {n}')
APA=json.load(open(fonte('apa.json'),encoding='utf-8'))
def data_hoje(iso,l):  # data de acesso por extenso, no idioma da página
    y,m,d=map(int,iso.split('-'))
    if l=='ja': return f'{y}年{m}月{d}日'
    n=MES[l].split()[m-1]
    return {'en':f'{n} {d}, {y}','es':f'{d} de {n} de {y}','de':f'{d}. {n} {y}'}.get(l,f'{d} {n} {y}')
def lnk(u): return f'<a href="{u}" target="_blank" rel="noopener">{u}</a>'
def apa_pesquisa(h,l):  # página Pesquisa: nos outros idiomas, as três citações saem em APA
    q=APA[l]; e=lambda x:_html.escape(x,quote=False); G='https://drive.google.com/file/d/1Gwn81-8K4nWpYJaAbJA_zg-XZs-PHlFA'
    ac=e(q['ac']).replace('{d}',f'<span class="hoje">{data_hoje("2026-12-25",l)}</span>').replace('{u}',lnk('https://www.openstreetmap.org'))
    R=[f'Carvalho, D. da S. (2026). <em>Banheiros públicos em Salvador: acessibilidade e direitos à água e ao saneamento</em> [{e(q["tt"])}] [{e(q["tp"])}, Universidade Federal da Bahia]. Google Drive. {lnk(G)}',
       f'{e(q["osm"])}. (<span class="ano">2026</span>). <em>{e(q["dt"].replace("{c}",q["lo"]))}</em> [{e(q["ds"])}]. OpenStreetMap Foundation. {ac}',
       f'Santana, W. L. A. M. de. (2026). <em>{e(q["at"])}</em> ({e(q["v"])} 1.0) [{e(q["mb"])}]. GitHub. {lnk("https://github.com/willianlazaro/relaxe-na-bica")}']
    it=iter(R); h,n=re.subn(r'(<p class="ref"[^>]*>).*?(</p>)',lambda m:m.group(1)+next(it)+m.group(2),h,flags=re.S); assert n==3
    return h
def cita_cidade(h,l,slug,titulo,ender):
    iso=CNUM[slug]['data']; y,m,d=iso.split('-'); a=f'<a href="{ender}">{ender}</a>'; t=_html.escape(titulo,quote=False)
    if l=='pt':
        ab=f'{int(d)} '+'jan. fev. mar. abr. maio jun. jul. ago. set. out. nov. dez.'.split()[int(m)-1]+f' {y}'
        r=f'SANTANA, Willian Lázaro Alves Muniz de. {t}. <strong>Relaxe na Bica</strong>, Salvador, <span data-cit="ano">{y}</span>. Dados de <span data-cit="dados">{ab}</span>. Disponível em: {a}. Acesso em: <span data-cit="hoje">{ab}</span>.'
    else: r=f'Santana, W. L. A. M. de. (<span data-cit="dados">{data_apa(iso,l)}</span>). <em>{t}</em>. Relaxe na Bica. '+_html.escape(APA[l]['ac'],quote=False).replace('{d}',f'<span data-cit="hoje">{data_hoje(iso,l)}</span>').replace('{u}',a)
    return h.replace('@@CITC@@',r)
faltas={}; FALHOU=False
for l in LANGS:
    T=json.load(open(fonte(f'i18n/{l}.json'),encoding='utf-8')) if l!='pt' else None
    if l!='pt': os.makedirs(l,exist_ok=True)
    for u,(h,miolo,src) in PT.items():
        if l!='pt':
            h,falt=traduz(h,l,u,T)
            if u.startswith('blog/'): h=refs_apa.lista(h,l,APA,data_apa,data_hoje,u)  # referências em APA fora do português
            if falt: faltas.setdefault(l,[]).extend(x for x in falt if x not in faltas.get(l,[]))
            if src:
                miolo=tabelas(markdown.markdown(open(f'{DOCS}/i18n/{src}.{l}.md',encoding='utf-8').read(),extensions=['tables']))
                miolo=miolo.replace('aria-label="Tabela ',f'aria-label="{T["Tabela"]} ') if 'Tabela' in T else miolo
                if l=='fr': miolo=nb(miolo,l)
        h=h.replace('@@IDI@@',idi(u,l,T['Idioma'] if T else 'Idioma')).replace('@@MIOLO@@',miolo or '')
        if u=='pesquisa.html' and l!='pt': h=apa_pesquisa(h,l).replace('SINNOTT, R. W. Virtues of the haversine. <strong>Sky and Telescope</strong>, v. 68, n. 2, p. 159, 1984.','Sinnott, R. W. (1984). Virtues of the haversine. <em>Sky and Telescope</em>, <em>68</em>(2), 159.').replace('SHYLAJA, B. S. From navigation to star hopping: forgotten formulae. <strong>Resonance</strong>, v. 20, n. 4, p. 352-359, 2015. Disponível em: ','Shylaja, B. S. (2015). From navigation to star hopping: Forgotten formulae. <em>Resonance</em>, <em>20</em>(4), 352-359. ').replace('0352-0359</a>. Acesso em: <span class="hoje">27 dez. 2026</span>.','0352-0359</a>')
        if '@@CITC@@' in h:
            _k=re.search(r'<h1>([^<]*)',PT[u][0]).group(1); _k=_html.unescape(_k); h=cita_cidade(h,l,u[13:-5],_k if l=='pt' else T[_k],'https://relaxenabica.com.br/'+('' if l=='pt' else l+'/')+CSLUG[l]+'/'+u[13:-5])
        if '@@CITA@@' in h:
            _a=_ART[u[5:-5]]; _t=(T or {}).get(_a['titulo'],_a['titulo']); _c='https://relaxenabica.com.br/'+url(l,nome(l,u[:-5]))
            if l=='pt': _r=f'SANTANA, Willian Lázaro Alves Muniz de. {_html.escape(_t)}. <strong>Relaxe na Bica</strong>, Salvador, {_a["dabnt"]}. Disponível em: <a href="{_c}">{_c}</a>. Acesso em: <span class="hoje">{_a["dabnt"]}</span>.'
            else:  # nos outros idiomas, a citação sai em APA (7ª edição), com a data por extenso no idioma da página
                if l=='en': _t=re.sub(r': ([a-z])',lambda m:': '+m.group(1).upper(),_t)
                _r=f'Santana, W. L. A. M. de. ({data_apa(_a["data"],l)}). <em>{_html.escape(_t,quote=False)}</em>. Relaxe na Bica. <a href="{_c}">{_c}</a>'
            h=h.replace('@@CITA@@',_r.replace('?. ','? ').replace('?</em>. ','?</em> '))
        if '@@LISTA@@' in h: h=h.replace('@@LISTA@@',lista(T) if (not T or all(k in T for k in ['Bebedouro','Torneira','Banheiro público','Gratuito','Horário não informado'])) else lista())
        destino=url(l,(nome(l,u[:-5])+'.html') if u else 'index.html')
        os.makedirs(os.path.dirname(destino) or '.',exist_ok=True)
        if u.startswith('mapa/cidades/'): h=numeros(h,l,u[13:-5])
        open(destino,'w',encoding='utf-8').write(dados_est(versao(h),destino,l,not u))
        if u and destino!=url(l,u) and l not in ('it','ja') and '/' not in u and u not in ('sobre.html','blog.html'):  # páginas novas não têm endereço antigo  # endereço antigo: leva ao novo e mantém o que vem depois de # (o link de um ponto do mapa)
            leva(url(l,u),l,'/'+destino[:-5])
    # com barra no fim (/mapa/, /en/map/), o servidor procura index.html dentro da pasta e respondia 404
    for p in ('mapa','blog')+(('mapas',) if l=='pt' else ()): leva(url(l,nome(l,p))+'/index.html',l,'/'+url(l,nome(l,p)))
    leva(url(l,nome(l,'mapa/cidades/salvador-ba')).rsplit('/',1)[0]+'/index.html',l,'/'+url(l,nome(l,'mapa')))
if faltas:
    json.dump(faltas,open(os.path.join(__import__('tempfile').gettempdir(),'site_faltas.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=0)
    print('FALTA TRADUZIR:',{l:len(v) for l,v in faltas.items()})
    FALHOU=True

# 404: o GitHub Pages serve um arquivo só, então ele traz os cinco idiomas e mostra o do endereço visitado
M404={'pt':('Este ponto não está no mapa.','A página que você procura não existe ou mudou de endereço.','Voltar para o início')}
for l in LANGS[1:]:
    T=json.load(open(fonte(f'i18n/{l}.json'),encoding='utf-8')); M404[l]=tuple(nb(T[x],l) for x in M404['pt'])
MP={'pt':'Abrir o mapa','en':'Open the map','es':'Abrir el mapa','fr':'Ouvrir la carte','de':'Karte öffnen','it':'Apri la mappa','ja':'地図を開く'}
blocos=''.join(f'<div data-l="{l}" lang="{LOC[l][0]}"{" class=on" if l=="pt" else ""}><h1>{a}</h1><p class="lema">{b}</p><p class="bt404"><a class="botao" href="/{url(l,nome(l,"mapa"))}">{MP[l]}</a><a class="botao sec" href="/{"" if l=="pt" else l+"/"}">{c}</a></p></div>' for l,(a,b,c) in M404.items())
_nav=['Mapa','Como funciona','Recursos','Exemplo','Sobre','Perguntas','Pular para o conteúdo','Página não encontrada · Relaxe na Bica','Recusar','Aceitar','Preferências de cookies','Aviso de cookies','Política de Privacidade','Este site usa cookies do Google Analytics para contar os acessos, só se você aceitar.']
_f404=[x for x in dict.fromkeys(_html.unescape(x).strip() for x in re.findall(r'>([^<]+)<',PT['novidades.html'][0][PT['novidades.html'][0].index('<footer'):PT['novidades.html'][0].index('</footer>')])+['Rodapé','Principal','Principal, no celular','Acessibilidade','Abrir o menu']) if x and x!=E]
_nav=list(dict.fromkeys(list(_nav)+_f404))  # rodapé e nomes lidos em voz alta também mudam de idioma no 404
_d404={l:{k:nb(json.load(open(fonte(f'i18n/{l}.json'),encoding='utf-8')).get(k,k),l) for k in _nav} for l in LANGS[1:]}
_d404['en']['Página não encontrada · Relaxe na Bica']='Page not found · Relaxe na Bica'; _d404['es']['Página não encontrada · Relaxe na Bica']='Página no encontrada · Relaxe na Bica'; _d404['fr']['Página não encontrada · Relaxe na Bica']='Page introuvable · Relaxe na Bica'; _d404['de']['Página não encontrada · Relaxe na Bica']='Seite nicht gefunden · Relaxe na Bica'; _d404['it']['Página não encontrada · Relaxe na Bica']='Pagina non trovata · Relaxe na Bica'; _d404['ja']['Página não encontrada · Relaxe na Bica']='ページが見つかりません · Relaxe na Bica'
_js404='(function(){var pb=location.pathname;if(pb.length>4&&/[^\\/]\\/$/.test(pb)){location.replace(pb.slice(0,-1)+location.search+location.hash);return}function f(){var m=location.pathname.match(/^\\/('+_LG+')\\//);if(!m)return;var l=m[1],D='+json.dumps(_d404,ensure_ascii=False)+'[l],N='+json.dumps(TSLUG)+'[l];document.documentElement.lang=l;document.title=D["Página não encontrada · Relaxe na Bica"];document.querySelectorAll("[data-l]").forEach(function(d){d.classList.toggle("on",d.getAttribute("data-l")===l)});var k=document.getElementById("ck");if(k){k.setAttribute("aria-label",D["Aviso de cookies"]);var kp=k.querySelector("p");if(kp&&kp.firstChild&&kp.firstChild.nodeType===3)kp.firstChild.nodeValue=D["Este site usa cookies do Google Analytics para contar os acessos, só se você aceitar."]+" "}document.querySelectorAll(".topo a, .pular, footer nav a, #ck a, #ck button, #ck-pref").forEach(function(a){var t=a.textContent.trim();if(D[t])a.textContent=D[t];var h=a.getAttribute("href");if(h&&h.charAt(0)==="/"&&!/^\\/('+_LG+')\\//.test(h)&&!/\\.(css|svg|pdf)$/.test(h))a.setAttribute("href","/"+l+h.replace(/^\\/([a-z]+)(?=$|[#?])/,function(x,k){return "/"+(N[k]||k)}))});document.querySelectorAll(".topo [aria-label], footer [aria-label]").forEach(function(e){var t=e.getAttribute("aria-label");if(D[t])e.setAttribute("aria-label",D[t])});document.querySelectorAll("footer p").forEach(function(p){[].slice.call(p.childNodes).concat([].slice.call(p.querySelectorAll("a"))).forEach(function(n){if(n.nodeType===1)n=n.firstChild;if(!n||n.nodeType!==3)return;var v=n.nodeValue,t=v.trim();if(D[t])n.nodeValue=v.replace(t,function(){return D[t]})})})}f();document.addEventListener("DOMContentLoaded",f)})()'
open('404.html','w',encoding='utf-8').write(versao(page('Página não encontrada · Relaxe na Bica','Página não encontrada.','404.html',multi=False,body='<main id="conteudo" class="erro"><div class="w"><p class="cod" aria-hidden="true">404</p>'+blocos+'</div></main>\n<script>'+_js404+'</script>')))
# /ponto: endereço dos links de ponto compartilhados pelo aplicativo. No navegador, leva ao mapa do site no mesmo ponto;
# em celular Android com o aplicativo instalado, o sistema abre o aplicativo (ver .well-known/assetlinks.json).
open('ponto.html','w',encoding='utf-8').write('<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8"><title>Ponto no mapa · Relaxe na Bica</title><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/icone.svg" type="image/svg+xml"><script>location.replace("/mapa"+(/^#p=[nwr]\\d+$/.test(location.hash)?location.hash:""))</script></head><body><main><h1>Relaxe na Bica</h1><p><a href="/mapa">Abrir o mapa</a></p></main></body></html>\n')
# /login: volta do login do aplicativo no OpenStreetMap. Com o aplicativo instalado, o Android entrega o endereço direto a ele e esta página nem abre.
# Se ela abrir, o botão chama só o pacote do Relaxe na Bica. A página não carrega medição nem nada de fora, tira o código do endereço e não o mostra.
_LOGIN={"pt": ["Falta um toque para entrar", "O OpenStreetMap já liberou o seu acesso. Toque no botão para voltar ao aplicativo e concluir o login.", "Voltar ao aplicativo", "Esta página conclui o login do aplicativo", "Ela só funciona no celular com o Relaxe na Bica instalado, logo depois de entrar no OpenStreetMap.", "Abrir o mapa", "O login não foi concluído", "Volte ao aplicativo e tente de novo."], "en": ["One tap left to sign in", "OpenStreetMap has granted you access. Tap the button to go back to the app and finish signing in.", "Back to the app", "This page completes the app sign-in", "It only works on a phone with Relaxe na Bica installed, right after signing in to OpenStreetMap.", "Open the map", "Sign-in was not completed", "Go back to the app and try again."], "es": ["Falta un toque para entrar", "OpenStreetMap ya autorizó tu acceso. Toca el botón para volver a la aplicación y completar el inicio de sesión.", "Volver a la aplicación", "Esta página completa el inicio de sesión de la aplicación", "Solo funciona en el celular con Relaxe na Bica instalada, justo después de entrar en OpenStreetMap.", "Abrir el mapa", "El inicio de sesión no se completó", "Vuelve a la aplicación e inténtalo de nuevo."], "fr": ["Encore un geste pour vous connecter", "OpenStreetMap a autorisé votre accès. Touchez le bouton pour revenir à l'application et terminer la connexion.", "Revenir à l'application", "Cette page termine la connexion à l'application", "Elle ne fonctionne que sur un téléphone où Relaxe na Bica est installée, juste après la connexion à OpenStreetMap.", "Ouvrir la carte", "La connexion n'a pas abouti", "Revenez à l'application et réessayez."], "de": ["Noch ein Tippen bis zur Anmeldung", "OpenStreetMap hat den Zugriff erlaubt. Tippe auf die Schaltfläche, um zur App zurückzukehren und die Anmeldung abzuschließen.", "Zurück zur App", "Diese Seite schließt die Anmeldung in der App ab", "Sie funktioniert nur auf einem Handy, auf dem Relaxe na Bica installiert ist, direkt nach der Anmeldung bei OpenStreetMap.", "Karte öffnen", "Die Anmeldung wurde nicht abgeschlossen", "Geh zurück zur App und versuche es noch einmal."], "it": ["Manca un tocco per accedere", "OpenStreetMap ha autorizzato l'accesso. Tocca il pulsante per tornare all'app e completare l'accesso.", "Torna all'app", "Questa pagina completa l'accesso all'app", "Funziona solo sul telefono con Relaxe na Bica installata, subito dopo l'accesso a OpenStreetMap.", "Apri la mappa", "L'accesso non è stato completato", "Torna all'app e riprova."], "ja": ["あと1回のタップでログイン完了", "OpenStreetMapでアクセスが許可されました。ボタンをタップしてアプリに戻り、ログインを完了してください。", "アプリに戻る", "このページはアプリのログインを完了するためのものです", "OpenStreetMapにログインした直後に、Relaxe na Bicaがインストールされているスマートフォンでのみ機能します。", "地図を開く", "ログインが完了しませんでした", "アプリに戻って、もう一度お試しください。"]}
_jsl='(function(){var T='+json.dumps(_LOGIN,ensure_ascii=False)+',M='+json.dumps({l:'/'+url(l,nome(l,'mapa')) for l in LANGS})+',l=(navigator.language||"pt").slice(0,2).toLowerCase();if(!T[l])l="en";var t=T[l],q=location.search,ok=/[?&](code|error)=/.test(q)&&/[?&]state=/.test(q)&&/Android/i.test(navigator.userAgent),$=function(i){return document.getElementById(i)};try{history.replaceState(null,"","/login")}catch(e){}document.documentElement.lang=l==="pt"?"pt-BR":l;var er=ok&&/[?&]error=/.test(q);$("t").textContent=t[er?6:ok?0:3];$("p").textContent=t[er?7:ok?1:4];var b=$("b");b.textContent=t[ok?2:5];b.href=ok?"intent://relaxenabica.com.br/login"+q.replace(/[^\\w?&=%.~-]/g,"")+"#Intent;scheme=https;package=com.willbarril.relaxenabica;end":M[l]})()'
open('login.html','w',encoding='utf-8').write('<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8"><title>Login · Relaxe na Bica</title><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/icone.svg" type="image/svg+xml"><link rel="stylesheet" href="/site.css?v='+_v('site.css')+'"></head><body><main class="erro volta"><div class="w"><img src="/icone.svg" width="72" height="72" alt=""><p class="marca-v" translate="no">Relaxe na Bica</p><h1 id="t">'+_LOGIN['pt'][3]+'</h1><p class="lema" id="p">'+_LOGIN['pt'][4]+'</p><p><a class="botao" id="b" href="/mapa">'+_LOGIN['pt'][5]+'</a></p></div></main><script>'+_jsl+'</script></body></html>\n')
os.makedirs('.well-known',exist_ok=True)
open('.well-known/assetlinks.json','w').write(json.dumps([{"relation":["delegate_permission/common.handle_all_urls"],"target":{"namespace":"android_app","package_name":"com.willbarril.relaxenabica","sha256_cert_fingerprints":["8E:B7:A9:12:60:9B:ED:E8:18:A1:E8:E5:F1:D1:B7:8D:40:9A:E8:C4:28:7F:B6:4D:6A:D0:C3:98:64:E4:6F:22"]}}],indent=1)+'\n')  # impressão digital da assinatura de teste; trocar pela de lançamento quando ela existir
urls=['']+[s+'.html' for s in SLUGS]+[f'mapa/cidades/{c["slug"]}.html' for c in CIDADES]+[f'blog/{a["slug"]}.html' for a in ARTIGOS]
open('sitemap.xml','w',encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>https://relaxenabica.com.br/{url(l,nome(l,u[:-5])) if u else url(l,u)}</loc><lastmod>{_LM[url(l,(nome(l,u[:-5])+".html") if u else "index.html")][1]}</lastmod></url>' for l in LANGS for u in urls)+'</urlset>\n')
# Política de segurança de conteúdo (CSP), igual em todas as páginas: o navegador só roda os scripts do próprio site, os embutidos que têm a impressão digital
# (sha256) calculada aqui e os do Google, que só são pedidos depois do aceite. Script embutido novo entra sozinho; endereço novo de dados precisa entrar na lista.
import base64, glob, hashlib
CSP=("default-src 'self'; script-src 'self' https://www.googletagmanager.com{h}; style-src 'self' 'unsafe-inline'; "
     "img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com; "
     "connect-src 'self' https://mapas.relaxenabica.com.br https://nominatim.openstreetmap.org https://overpass-api.de https://overpass.private.coffee https://overpass.kumi.systems "
     "https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com; "
     "font-src 'self'; object-src 'none'; frame-src 'none'; base-uri 'self'; form-action 'self'")
def csp(h):
    d=sorted({base64.b64encode(hashlib.sha256(m.group(2).encode('utf-8')).digest()).decode() for m in re.finditer(r'<script(?![^>]*(?:\ssrc=|ld\+json))([^>]*)>(.*?)</script>',h,re.S)})
    h=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n?','',h)
    return h.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+CSP.format(h=''.join(" 'sha256-"+x+"'" for x in d))+'">',1)
_np=0
for _f in ['index.html','404.html','ponto.html','login.html']+[x for l in LANGS for x in glob.glob(('' if l=='pt' else l+'/')+('*.html' if l=='pt' else '**/*.html'),recursive=l!='pt')]+[x for p_ in ('mapa','blog') for x in glob.glob(p_+'/**/*.html',recursive=True)]+['mapas/index.html']:
    if _f in ('corpo.html','google8c372fffebed3223.html'): continue
    _h=open(_f,encoding='utf-8').read()
    if '<meta charset="utf-8">' not in _h: print('sem CSP:',_f); continue
    # o menu marca a página atual, na tela e para o leitor de tela; as páginas de cidade contam como Mapa e os artigos, como Blog
    _pb=re.search(r'data-pg="([^"]+)"',_h); _pb=_pb[1] if _pb else ''; _al='mapa' if _pb=='mapa' or _pb.startswith('cidade-') else 'blog' if _pb=='blog' or _pb.startswith('artigo-') else 'sobre' if _pb=='sobre' else None
    if _al:
        _l=_f.split('/')[0] if _f.split('/')[0] in LANGS[1:] else 'pt'; _i=_h.index('<header'); _j=_h.index('</header>')
        _t=re.sub(r'(<a (?:data-d="\w+" )?href="'+re.escape('/'+url(_l,nome(_l,_al)))+r'")>',r'\1 aria-current="page">',_h[_i:_j]); assert _t.count('aria-current="page"')>=2,_f; _h=_h[:_i]+_t+_h[_j:]
    _n=csp(_h)
    if _n!=_h: open(_f,'w',encoding='utf-8').write(_n); _np+=1
print('CSP em',_np,'páginas')
json.dump(_LM,open(_LM_ARQ,'w',encoding='utf-8'),ensure_ascii=False,indent=0,sort_keys=True)
if FALHOU:
    print('SITE COM TEXTO SEM TRADUÇÃO: veja site_faltas.json na pasta temporária'); raise SystemExit(1)
print('site ok:',len(PT),'páginas x',len(LANGS),'idiomas')
