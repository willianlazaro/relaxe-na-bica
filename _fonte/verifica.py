# Confere o site já gerado: links internos (páginas, arquivos e âncoras) e títulos e descrições que ficaram em português
# nas páginas traduzidas. Os textos do corpo sem tradução já interrompem o build.py. Não altera nenhum arquivo.
# Roda em cada pull request (.github/workflows/verificacao.yml).
# Uso: python3 _fonte/verifica.py   (de qualquer pasta, depois de gerar o site)
import os, re, subprocess, sys
from html.parser import HTMLParser
from urllib.parse import unquote

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = 'https://relaxenabica.com.br'
IDIOMAS = ['en', 'es', 'fr', 'de', 'it', 'ja']
# Descrições que já estavam em português quando esta verificação foi criada: página em português -> idiomas. Ao traduzir, tire daqui.
PENDENTES = {
    'sobre.html': 'en es fr de it ja',
    'blog/corrigir-erros-openstreetmap.html': 'en es fr de it ja',
    'blog/como-ler-mapa-banheiros-bebedouros-publicos.html': 'en es fr de it ja',
    'blog/frequencia-mapeamento-banheiros-bebedouros-publicos-brasil.html': 'en es fr de it ja',
    'privacidade.html': 'it ja',
    'termos.html': 'it ja',
}

def publicados():
    # o GitHub Pages não publica o que começa com _ ou . (menos o que está em include) nem o que está em exclude, no _config.yml
    conf = open('_config.yml', encoding='utf-8').read()
    lista = lambda nome: re.findall(r'^\s+- (\S+)', (re.search(r'^' + nome + r':\n((?:\s+- .*\n?)+)', conf, re.M) or ['', ''])[1], re.M)
    inclui, exclui = lista('include'), lista('exclude')
    # arquivos do git e os recém-gerados, desde que existam
    arqs = subprocess.run(['git', 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], capture_output=True, text=True, check=True).stdout.split('\0')
    return {a for a in arqs if a and os.path.exists(a) and a.split('/')[0] not in exclui and (a.split('/')[0] in inclui or not any(p[0] in '_.' for p in a.split('/')))}

class Pagina(HTMLParser):
    def __init__(self, arq):
        super().__init__(); self.ids = set(); self.links = []; self.meta = {}; self.pt = None; self.titulo = ''; self._t = False
        self.feed(open(arq, encoding='utf-8').read()); self.close()
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if d.get('id'): self.ids.add(d['id'])
        for k in ('href', 'src', 'poster', 'action', 'data-js', 'data-h'):
            if d.get(k) is not None: self.links.append(d[k])
        self.links += [x.split()[0] for x in (d.get('srcset') or '').split(',') if x.strip()]
        if tag == 'link' and d.get('hreflang') == 'pt': self.pt = d.get('href')
        if tag == 'meta' and d.get('content'):
            c = d['content']; self.meta[d.get('name') or d.get('property') or d.get('http-equiv')] = c
            if c.startswith(SITE): self.links.append(c)
            if (d.get('http-equiv') or '').lower() == 'refresh' and 'url=' in c: self.links.append(c.split('url=', 1)[1])
        if tag == 'title': self._t = True
    def handle_endtag(self, tag):
        if tag == 'title': self._t = False
    def handle_data(self, dado):
        if self._t: self.titulo += dado

ARQS = publicados()
PAGS = {a: Pagina(a) for a in sorted(ARQS) if a.endswith('.html')}

def arquivo(caminho):
    # a mesma regra do GitHub Pages: /mapa entrega mapa.html, e /en/ entrega en/index.html
    c = unquote(caminho).lstrip('/')
    for x in ([c + 'index.html'] if c == '' or c.endswith('/') else [c, c + '.html', c + '/index.html']):
        if x in ARQS: return x
    return None

def confere(link, origem):
    # devolve o problema do link, ou None; endereços de outros sites não são conferidos
    if link == SITE or link.startswith((SITE + '/', SITE + '#', SITE + '?')): link = link[len(SITE):] or '/'
    if re.match(r'[a-zA-Z][a-zA-Z0-9+.-]*:|//', link): return None
    caminho, _, ancora = link.partition('#'); caminho = caminho.split('?')[0]
    if caminho and not caminho.startswith('/'): return 'endereço relativo (use a partir de /)'
    destino = arquivo(caminho) if caminho else origem
    if not destino: return 'destino não existe no site publicado'
    if ancora and '=' not in ancora and destino in PAGS and unquote(ancora) not in PAGS[destino].ids: return 'âncora não existe em ' + destino  # #p=... é lida pelo mapa.js
    return None

def links():
    erros = []; n = 0
    fontes = [(a, p.links) for a, p in PAGS.items()]
    fontes.append(('sitemap.xml', re.findall(r'<loc>(.*?)</loc>', open('sitemap.xml', encoding='utf-8').read())))
    for a in sorted(ARQS):
        if a.endswith('.css') and not a.startswith('vendor/'):  # no CSS, o endereço relativo parte da pasta do arquivo; o do Leaflet cita ícones que o site não usa
            us = [u.strip('\'" ') for u in re.findall(r'url\(([^)]*)\)', open(a, encoding='utf-8').read())]
            fontes.append((a, [u if re.match(r'/|#|[a-zA-Z]+:', u) else '/' + os.path.normpath(os.path.join(os.path.dirname(a), u)) for u in us]))
    for origem, ls in fontes:
        for x in ls:
            if origem.endswith('.css') and x.startswith('#'): continue
            n += 1; e = confere(x, origem)
            if e: erros.append(f'{origem}: {x} · {e}')
    return n, list(dict.fromkeys(erros))

def traducoes():
    erros = []; achadas = set(); n = 0
    for a, p in PAGS.items():
        l = a.split('/')[0]
        if l not in IDIOMAS or not p.pt: continue  # endereço antigo, que só leva ao novo, não tem as ligações entre idiomas
        o = arquivo(p.pt[len(SITE):]); q = PAGS[o]; n += 1
        campos = [('título', p.titulo, q.titulo)] + [(k, p.meta.get(k), q.meta.get(k)) for k in ('description', 'og:title', 'og:description')]
        for nome, v, pt in campos:
            if v and v != pt: continue
            if v and nome.endswith('description') and l in PENDENTES.get(o, '').split(): achadas.add((o, l)); continue
            erros.append(f'{a}: {nome} ' + (f'em português: {v[:80]}' if v else 'vazio'))
    for o, ls in PENDENTES.items():
        for l in ls.split():
            if (o, l) not in achadas: erros.append(f'{o} em {l}: a descrição não está mais pendente; tire de PENDENTES, em _fonte/verifica.py')
    return n, erros, len(achadas)

if __name__ == '__main__':
    nl, el = links(); nt, et, pend = traducoes()
    if not nl or not nt: raise SystemExit('Nada para conferir: gere o site antes, com python3 _fonte/build.py')
    for t, es in (('Link interno', el), ('Sem tradução', et)):
        for e in es: print(f'{t}: {e}')
    print(f'{len(PAGS)} páginas, {nl} links internos e externos lidos, {len(el)} com problema')
    print(f'{nt} páginas traduzidas, {len(et)} problemas em título ou descrição, {pend} descrições pendentes conhecidas')
    sys.exit(1 if el or et else 0)
