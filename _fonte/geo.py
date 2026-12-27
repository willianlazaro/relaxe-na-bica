# Arquivos de geografia e totais usados nas telas de estado, região, Brasil e mundo do mapa do site.
# Roda numa tarefa automática do GitHub (.github/workflows/geo.yml), uma vez por mês e quando acionada à mão.
#   geo/ufs.json     contornos, nomes, regiões e áreas oficiais dos estados brasileiros (IBGE)
#   geo/mun/uf.json  nome e contorno simplificado dos municípios de cada estado (IBGE), para o botão Perto de mim achar o município no próprio navegador
#   geo/paises.json  total de equipamentos mapeados no OpenStreetMap em cada país (taginfo da Geofabrik)
# O contorno dos países (geo/mundo.json, Natural Earth) é fixo e fica guardado no repositório.
# Uso: python3 _fonte/geo.py   (na raiz do repositório)
import json, os, sys, time, datetime, urllib.parse, urllib.request

AGENTE = {'User-Agent': 'RelaxeNaBica-geo/1.0 (https://relaxenabica.com.br; contato@relaxenabica.com.br)'}
IBGE = 'https://servicodados.ibge.gov.br/api'
ETIQUETAS = [('wc', 'amenity', 'toilets'), ('dw', 'amenity', 'drinking_water'), ('sh', 'amenity', 'shower'), ('tp', 'man_made', 'water_tap'),
             ('tp', 'amenity', 'water_point'), ('an', 'amenity', 'watering_place'), ('ft', 'natural', 'spring')]

def baixa(url, espera=120):
    with urllib.request.urlopen(urllib.request.Request(url, headers=AGENTE), timeout=espera) as r:
        return json.loads(r.read().decode('utf-8'))

def grava(arq, obj):
    os.makedirs('geo', exist_ok=True)
    json.dump(obj, open(arq + '.novo', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    os.replace(arq + '.novo', arq)

def hoje(): return datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d')

def estados():
    # a malha do IBGE já vem com as divisas casadas entre os estados, sem lacunas; por isso o contorno não é simplificado aqui
    malha = baixa(IBGE + '/v3/malhas/paises/BR?formato=application/vnd.geo%2Bjson&qualidade=intermediaria&intrarregiao=UF')
    nomes = {str(e['id']): e for e in baixa(IBGE + '/v1/localidades/estados')}
    out = []
    for f in malha['features']:
        c = str(f['properties']['codarea']); e = nomes[c]
        meta = baixa(IBGE + '/v3/malhas/estados/%s/metadados' % c)[0]
        out.append({'c': c, 's': e['sigla'], 'n': e['nome'], 'r': e['regiao']['nome'], 'a': round(float(meta['area']['dimensao']), 1), 'g': f['geometry']})
        time.sleep(0.3)
    if len(out) != 27: raise RuntimeError('esperava 27 estados, vieram %d' % len(out))
    out.sort(key=lambda u: u['s'])
    grava('geo/ufs.json', {'fonte': 'IBGE, malha municipal digital e áreas territoriais', 'data': hoje(), 'ufs': out})
    return len(out)

def municipios():
    # contorno simplificado (qualidade mínima), com três casas decimais: só serve para saber em que município a pessoa está; a contagem usa o contorno completo
    nomes = {str(m['municipio-id']): m['municipio-nome'] for m in baixa(IBGE + '/v1/localidades/municipios?view=nivelado')}
    ufs = {}; total = 0
    for e in baixa(IBGE + '/v1/localidades/estados'):
        malha = baixa(IBGE + '/v3/malhas/estados/%s?intrarregiao=municipio&qualidade=minima&formato=application/vnd.geo%%2Bjson' % e['sigla']); l = []
        for f in malha['features']:
            g = f['geometry']; ps = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
            l.append([nomes[str(f['properties']['codarea'])], [[[[round(c[0], 3), round(c[1], 3)] for c in r] for r in p] for p in ps]])
        ufs[e['sigla'].lower()] = l; total += len(l); time.sleep(0.3)
    if len(ufs) != 27 or total < 5500: raise RuntimeError('vieram %d estados e %d municípios' % (len(ufs), total))
    os.makedirs('geo/mun', exist_ok=True)
    for u, l in ufs.items(): grava('geo/mun/%s.json' % u, l)
    return total

def paises():
    # a Geofabrik publica, para cada país, a contagem de cada etiqueta do OpenStreetMap; aqui entram só os totais, sem os pontos
    regioes = [f['properties'] for f in baixa('https://download.geofabrik.de/index-v1-nogeom.json')['features']]
    alvo = [p for p in regioes if p.get('iso3166-1:alpha2')]
    out = {}; falhas = []
    for p in alvo:
        caminho = (p['parent'] + ':' if p.get('parent') else '') + p['id']
        c = {'wc': 0, 'dw': 0, 'sh': 0, 'tp': 0, 'an': 0, 'ft': 0}
        try:
            for k, chave, valor in ETIQUETAS:
                j = baixa('https://taginfo.geofabrik.de/%s/api/4/tag/stats?key=%s&value=%s' % (urllib.parse.quote(caminho), chave, valor), 60)
                c[k] += next((d['count'] for d in j['data'] if d['type'] == 'all'), 0)
                time.sleep(0.25)
        except Exception as e:
            falhas.append(p['id']); print(p['id'], 'FALHOU', e, flush=True); continue
        c['tot'] = sum(c.values())
        out['+'.join(sorted(p['iso3166-1:alpha2']))] = c  # alguns arquivos reúnem países vizinhos: a chave leva todos
        print(p['id'], c['tot'], flush=True)
    if len(out) < len(alvo) * 0.8: raise RuntimeError('poucos países: %d de %d' % (len(out), len(alvo)))
    # país que falhou nesta rodada não some do mapa: fica com o último total válido, e a tarefa termina avisando que ficou pendência
    mantidos = []
    try: antes = json.load(open('geo/paises.json', encoding='utf-8')).get('paises', {})
    except Exception: antes = {}
    for k, v in antes.items():
        if k not in out and isinstance(v, dict) and isinstance(v.get('tot'), int): out[k] = v; mantidos.append(k)
    grava('geo/paises.json', {'fonte': 'OpenStreetMap, contagens por etiqueta publicadas pela Geofabrik (taginfo)', 'data': hoje(), 'paises': out, 'mantidos': sorted(mantidos)})
    if mantidos: print('mantidos da rodada anterior:', ', '.join(sorted(mantidos)), flush=True)
    return len(out), mantidos

if __name__ == '__main__':
    ok = 0
    try: print('estados', estados()); ok += 1
    except Exception as e: print('estados FALHOU', e)
    try: print('municipios', municipios())
    except Exception as e: print('municipios FALHOU', e); ok -= 1  # os arquivos anteriores continuam valendo
    try:
        n, mantidos = paises(); print('paises', n, 'mantidos', len(mantidos))
        if not mantidos: ok += 1  # país que tinha total e falhou agora: a tarefa grava o que conseguiu e termina com aviso (código 2)
    except Exception as e: print('paises FALHOU', e)
    sys.exit(0 if ok == 2 else (2 if ok > 0 else 1))  # 2: gravou só uma das partes
