# Espelho diário dos pontos do Brasil, um arquivo por estado, para o mapa do site abrir sem esperar os
# servidores do Overpass. Também grava a lista de nomes dos municípios que têm bairros no IBGE, usada
# nas sugestões da busca. Roda na tarefa automática do GitHub (.github/workflows/pontos.yml).
# Uso: python3 _fonte/pontos.py   (na raiz do repositório)
import json, os, re, sys, time, unicodedata, urllib.parse, urllib.request, datetime

UFS = 'ac al am ap ba ce df es go ma mg ms mt pa pb pe pi pr rj rn ro rr rs sc se sp to'.split()
SERVIDORES = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']
CHAVES = ['name', 'amenity', 'man_made', 'natural', 'disused:amenity', 'disused:man_made', 'disused:natural', 'fee', 'charge', 'opening_hours', 'wheelchair', 'access', 'level', 'female', 'male', 'unisex', 'changing_table', 'bottle', 'cold_water', 'hot_water', 'drinking_water', 'check_date', 'survey:date', 'check_date:opening_hours', 'toilets', 'shop', 'public_transport', 'railway', 'aeroway']
AGENTE = {'User-Agent': 'RelaxeNaBica-espelho/1.0 (https://relaxenabica.com.br; contato@relaxenabica.com.br)'}

def consulta(uf):
    return ('[out:json][timeout:300];area["ISO3166-2"="BR-%s"]->.a;('
            'nwr["amenity"~"^(toilets|drinking_water|shower|water_point|watering_place)$"](area.a);'
            'nwr["man_made"="water_tap"](area.a);nwr["natural"="spring"](area.a);'
            'nwr["disused:amenity"~"^(toilets|drinking_water|shower|water_point|watering_place)$"](area.a);'
            'nwr["disused:man_made"="water_tap"](area.a);nwr["disused:natural"="spring"](area.a);'
            # banheiro confirmado dentro de outro lugar (shopping, rodoviária, estação, terminal): o aplicativo mostra, o site também
            'nwr["toilets"="yes"]["shop"="mall"](area.a);nwr["toilets"="yes"]["amenity"="bus_station"](area.a);nwr["toilets"="yes"]["public_transport"="station"](area.a);'
            'nwr["toilets"="yes"]["railway"="station"](area.a);nwr["toilets"="yes"]["aeroway"="terminal"](area.a););out center;') % uf.upper()

def overpass(q):
    erro = None
    for rodada in range(4):
        if rodada: time.sleep(30 * rodada)
        for s in SERVIDORES:
            try:
                req = urllib.request.Request(s, data=('data=' + urllib.parse.quote(q)).encode(), headers=AGENTE)
                with urllib.request.urlopen(req, timeout=360) as r:
                    j = json.loads(r.read().decode('utf-8'))
                if isinstance(j.get('elements'), list):
                    if j.get('remark'): raise RuntimeError('resposta interrompida: ' + str(j['remark'])[:80])  # tempo esgotado ou erro: a lista pode estar pela metade
                    base = (j.get('osm3s') or {}).get('timestamp_osm_base')
                    if base:  # servidor parado no tempo: dados com mais de um dia de atraso valem como falha
                        import datetime
                        t = datetime.datetime.strptime(base[:19], '%Y-%m-%dT%H:%M:%S').replace(tzinfo=datetime.timezone.utc)
                        if (datetime.datetime.now(datetime.timezone.utc) - t).total_seconds() > 86400: raise RuntimeError('servidor com dados atrasados: ' + base)
                    return j
            except Exception as e:
                erro = e
    raise RuntimeError('Overpass não respondeu: %s' % erro)

def enxuga(j):
    out = []
    for e in j['elements']:
        lat = e.get('lat', (e.get('center') or {}).get('lat')); lon = e.get('lon', (e.get('center') or {}).get('lon'))
        if lat is None or lon is None: continue
        t = e.get('tags') or {}
        out.append([e['type'][0] + str(e['id']), round(lat, 6), round(lon, 6), {k: t[k] for k in CHAVES if k in t}])
    out.sort(key=lambda p: p[0])
    return out

def pontos():
    os.makedirs('pontos', exist_ok=True); feitos = {}; falhas = []
    def um(uf):
        p = enxuga(overpass(consulta(uf)))
        arq = 'pontos/%s.json' % uf; antes = 0
        try: antes = len(json.load(open(arq, encoding='utf-8')))
        except Exception: pass
        # lista vazia, ou menos da metade do que havia, é mais provável ser falha do servidor do que mudança real: fica o arquivo anterior
        if antes and len(p) < antes * 0.5: raise RuntimeError('resultado suspeito: %d pontos, antes %d' % (len(p), antes))
        json.dump(p, open(arq + '.novo', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        os.replace(arq + '.novo', arq)
        feitos[uf] = len(p); print(uf, len(p), flush=True)
    for uf in UFS:
        try: um(uf)
        except Exception as e: falhas.append(uf); print(uf, 'FALHOU', e, flush=True)
        time.sleep(5)
    for uf in falhas[:]:  # segunda chance para os estados que falharam; se falhar de novo, o arquivo anterior continua valendo
        try: um(uf); falhas.remove(uf)
        except Exception as e: print(uf, 'FALHOU DE NOVO', e, flush=True)
        time.sleep(5)
    idx = {}
    try: idx = json.load(open('pontos/idx.json', encoding='utf-8'))
    except Exception: pass
    hoje = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=3)).strftime('%Y-%m-%d')  # dia de Brasília: depois das 21h, em UTC já é amanhã
    for uf in feitos: idx[uf] = hoje
    json.dump(idx, open('pontos/idx.json', 'w', encoding='utf-8'), separators=(',', ':'), sort_keys=True)
    return feitos, falhas

def nomes():
    # nomes oficiais dos municípios (IBGE), só para os que têm limites de bairros no site
    idx = json.load(open('bairros/idx.json', encoding='utf-8'))
    req = urllib.request.Request('https://servicodados.ibge.gov.br/api/v1/localidades/municipios?view=nivelado', headers=AGENTE)
    with urllib.request.urlopen(req, timeout=120) as r: m = json.loads(r.read().decode('utf-8'))
    norm = lambda s: re.sub(r'[^a-z0-9-]', '', unicodedata.normalize('NFD', s.lower()))
    por = {norm(x['UF-sigla'] + '-' + x['municipio-nome']): x['municipio-nome'] + ', ' + x['UF-sigla'] for x in m}
    lista = sorted((por[k] for k in idx if k in por), key=lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower())
    if len(lista) < len(idx) * 0.9: raise RuntimeError('poucos nomes: %d de %d' % (len(lista), len(idx)))
    json.dump(lista, open('bairros/nomes.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return len(lista)

def tipo(t):
    g = lambda k: t.get(k) or t.get('disused:' + k)
    if g('amenity') == 'toilets': return 'wc'
    if g('amenity') == 'drinking_water': return 'dw'
    if g('amenity') == 'shower': return 'sh'
    if g('man_made') == 'water_tap' or g('amenity') == 'water_point': return 'tp'
    if g('amenity') == 'watering_place': return 'an'
    if g('natural') == 'spring': return 'ft'
    if hospeda(t): return 'wc'
    return None
def hospeda(t):
    # lugar que tem banheiro confirmado dentro dele; a marcação de acesso é do lugar, não do banheiro
    return t.get('toilets') == 'yes' and (t.get('shop') == 'mall' or t.get('amenity') == 'bus_station' or t.get('public_transport') == 'station' or t.get('railway') == 'station' or t.get('aeroway') == 'terminal')

def contornos():
    # contorno das cidades com página própria, para o total delas no mapa do site não depender do Nominatim na hora da visita.
    # Um pedido por cidade, com intervalo, uma vez por semana ou quando o arquivo falta; se a resposta não servir, fica o arquivo anterior.
    os.makedirs('pontos/contornos', exist_ok=True); n = 0
    cid = {'ba-salvador': 'Salvador, Bahia', 'rj-riodejaneiro': 'Rio de Janeiro, Rio de Janeiro', 'pe-recife': 'Recife, Pernambuco', 'ce-fortaleza': 'Fortaleza, Ceará', 'rs-portoalegre': 'Porto Alegre, Rio Grande do Sul',
           'pr-curitiba': 'Curitiba, Paraná', 'pa-belem': 'Belém, Pará', 'mg-belohorizonte': 'Belo Horizonte, Minas Gerais', 'sc-florianopolis': 'Florianópolis, Santa Catarina', 'sp-saopaulo': 'São Paulo, São Paulo'}
    for k, q in cid.items():
        arq = 'pontos/contornos/%s.json' % k
        if os.path.exists(arq) and datetime.date.today().weekday() != 0: continue
        try:
            u = 'https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&polygon_geojson=1&polygon_threshold=0.0001&limit=5&featuretype=city&accept-language=pt-BR&q=' + urllib.parse.quote(q + ', Brasil')
            with urllib.request.urlopen(urllib.request.Request(u, headers=AGENTE), timeout=60) as r: lista = json.loads(r.read().decode('utf-8'))
            norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()))
            for x in lista:
                a = x.get('address') or {}; nome = a.get('city') or a.get('town') or a.get('municipality') or x.get('name') or ''; g = x.get('geojson') or {}
                if (a.get('ISO3166-2-lvl4') or '').lower()[3:] == k[:2] and norm(nome) == k[3:] and g.get('type') in ('Polygon', 'MultiPolygon'):
                    json.dump(g, open(arq + '.novo', 'w', encoding='utf-8'), separators=(',', ':')); os.replace(arq + '.novo', arq); n += 1; break
            else: print('contorno', k, 'sem resposta que sirva')
        except Exception as e: print('contorno', k, 'FALHOU', e)
        time.sleep(2)
    return n

def totais():
    # total de cada estado por tipo, com as mesmas regras do mapa do site: só o que está em uso e não é privado nem sem acesso.
    # O site usa este arquivo nas telas de estado, região e Brasil, sem precisar abrir os arquivos de pontos.
    out = {}
    for uf in UFS:
        try: lista = json.load(open('pontos/%s.json' % uf, encoding='utf-8'))
        except Exception: continue
        c = {'wc': 0, 'dw': 0, 'sh': 0, 'tp': 0, 'an': 0, 'ft': 0, 'tot': 0}
        for e in lista:
            t = e[3] if len(e) > 3 and e[3] else {}
            k = tipo(t)
            if not k or (t.get('access') in ('private', 'no') and not (hospeda(t) and t.get('amenity') != 'toilets')): continue
            if t.get('disused:amenity') or t.get('disused:man_made') or t.get('disused:natural'): continue
            c[k] += 1; c['tot'] += 1
        out[uf] = c
    json.dump(out, open('pontos/totais.json', 'w', encoding='utf-8'), separators=(',', ':'), sort_keys=True)
    return len(out)

if __name__ == '__main__':
    try: print('nomes', nomes())
    except Exception as e: print('nomes FALHOU', e)
    try: print('contornos', contornos())
    except Exception as e: print('contornos FALHOU', e)
    feitos, falhas = pontos()
    print('estados', len(feitos), 'pontos', sum(feitos.values()), 'falhas', falhas)
    try: print('totais', totais())
    except Exception as e: print('totais FALHOU', e)
    sys.exit(0 if not falhas else (2 if feitos else 1))  # 2: gravou parte dos estados; 1: nenhum
