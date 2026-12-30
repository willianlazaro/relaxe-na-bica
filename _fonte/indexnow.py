# Avisa o Bing e os outros buscadores que usam o IndexNow (indexnow.org) sobre as páginas que mudaram.
# Uso: python3 _fonte/indexnow.py [commit anterior]   Sem o commit, envia todas as páginas do sitemap.
# A chave é pública por definição do protocolo: ela só prova que quem avisa também controla o site.
import json, os, re, subprocess, sys, urllib.request
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = 'https://relaxenabica.com.br/'
CHAVE = '550220e919ac3c8d75c082f0a0fa55c9'
paginas = re.findall(r'<loc>(.*?)</loc>', open('sitemap.xml', encoding='utf-8').read())
if len(sys.argv) > 1 and sys.argv[1]:
    r = subprocess.run(['git', 'show', sys.argv[1] + ':_fonte/lastmod.json'], capture_output=True, text=True)
    antes = json.loads(r.stdout) if r.returncode == 0 else {}
    agora = json.load(open('_fonte/lastmod.json', encoding='utf-8'))
    mudou = {SITE + re.sub(r'(^|/)index$', r'\1', a[:-5]) for a, v in agora.items() if antes.get(a, [None])[0] != v[0]}
    paginas = [p for p in paginas if p in mudou]
if not paginas:
    print('Nenhuma página mudou.'); sys.exit(0)
if '--mostra' in sys.argv:
    print('\n'.join(paginas)); sys.exit(0)
corpo = json.dumps({'host': 'relaxenabica.com.br', 'key': CHAVE, 'keyLocation': SITE + CHAVE + '.txt', 'urlList': paginas}).encode()
p = urllib.request.Request('https://api.indexnow.org/indexnow', data=corpo, headers={'Content-Type': 'application/json; charset=utf-8'})
with urllib.request.urlopen(p, timeout=60) as resp:
    print(len(paginas), 'páginas enviadas. Resposta:', resp.status)
