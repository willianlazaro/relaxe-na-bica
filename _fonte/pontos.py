# Espelho diário dos pontos do Brasil, um arquivo por estado, para o mapa do site abrir sem esperar os
# servidores do Overpass. Também grava a lista de nomes dos municípios que têm bairros no IBGE, usada
# nas sugestões da busca. Roda na tarefa automática do GitHub (.github/workflows/pontos.yml).
# Uso: python3 _fonte/pontos.py   (na raiz do repositório)
import json, math, os, re, sys, time, unicodedata, urllib.parse, urllib.request, datetime

UFS = 'ac al am ap ba ce df es go ma mg ms mt pa pb pe pi pr rj rn ro rr rs sc se sp to'.split()
SERVIDORES = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']
CHAVES = ['name', 'amenity', 'man_made', 'natural', 'disused:amenity', 'disused:man_made', 'disused:natural', 'fee', 'charge', 'opening_hours', 'wheelchair', 'toilets:wheelchair', 'access', 'level', 'female', 'male', 'unisex', 'changing_table', 'bottle', 'cold_water', 'hot_water', 'drinking_water', 'check_date', 'survey:date', 'check_date:opening_hours', 'toilets', 'shop', 'public_transport', 'railway', 'aeroway']
LIMITE_RESPOSTA = 80 * 1024 * 1024  # bytes de uma resposta do Overpass
LIMITE_ARQUIVO = 12 * 1024 * 1024  # bytes do arquivo de um estado (o maior, Mato Grosso, tem uns 3 MB)
LIMITE_ETIQUETA = 255  # o OpenStreetMap não aceita valores maiores
ESPERA = 'pontos/espera.json'  # resultados estranhos à espera de confirmação nas próximas execuções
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
                    corpo = r.read(LIMITE_RESPOSTA + 1)
                if len(corpo) > LIMITE_RESPOSTA: raise RuntimeError('resposta grande demais')
                j = json.loads(corpo.decode('utf-8'))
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

def numero(v, a, b): return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) and a <= v <= b

def adulto(t):
    # local de entretenimento adulto não aparece, como no aplicativo. No Brasil, que é o único país deste arquivo, motel é um deles
    return t.get('amenity') in ('brothel', 'stripclub', 'swingerclub', 'love_hotel') or t.get('shop') == 'erotic' or t.get('tourism') == 'motel'

def enxuga(j):
    # só entra o que tem forma de ponto do mapa: tipo e número válidos, posição possível e etiquetas em texto
    out = []
    for e in j['elements']:
        if not isinstance(e, dict) or e.get('type') not in ('node', 'way', 'relation') or not isinstance(e.get('id'), int) or isinstance(e.get('id'), bool) or e['id'] <= 0: continue
        c = e.get('center') if isinstance(e.get('center'), dict) else {}
        lat = e.get('lat', c.get('lat')); lon = e.get('lon', c.get('lon'))
        if not numero(lat, -90, 90) or not numero(lon, -180, 180): continue
        t = e.get('tags') if isinstance(e.get('tags'), dict) else {}
        if adulto(t): continue
        out.append([e['type'][0] + str(e['id']), round(lat, 6), round(lon, 6), {k: t[k][:LIMITE_ETIQUETA] for k in CHAVES if isinstance(t.get(k), str)}])
    out.sort(key=lambda p: p[0])
    return out

def le(arq, padrao):
    try: return json.load(open(arq, encoding='utf-8'))
    except Exception: return padrao

def confirma(chave, valor, vezes):
    # Um resultado muito diferente do anterior pode ser falha do servidor ou vandalismo no mapa, mas também pode ser mudança de verdade.
    # Ele só passa a valer depois de se repetir, parecido (10%), em várias execuções seguidas. Assim nem pontos falsos entram na hora, nem a correção fica presa.
    esp = le(ESPERA, {}); esp = esp if isinstance(esp, dict) else {}
    x = esp.get(chave) or {}; n = x.get('n', 0) + 1 if x and abs(valor - x.get('v', 0)) <= 0.1 * max(valor, x.get('v', 0)) else 1
    passa = n >= vezes
    if passa: esp.pop(chave, None)
    else: esp[chave] = {'v': valor, 'n': n}
    json.dump(esp, open(ESPERA, 'w', encoding='utf-8'), separators=(',', ':'), sort_keys=True)
    return passa

def normal(chave):  # o resultado voltou ao comum: esquece a espera
    esp = le(ESPERA, {})
    if isinstance(esp, dict) and chave in esp: esp.pop(chave); json.dump(esp, open(ESPERA, 'w', encoding='utf-8'), separators=(',', ':'), sort_keys=True)

def por_tipo(lista):  # quantos pontos em uso há de cada tipo
    c = {}
    for x in lista:
        k = tipo(x[3])
        if k: c[k] = c.get(k, 0) + 1
    return c

def pontos():
    os.makedirs('pontos', exist_ok=True); feitos = {}; falhas = []; vistos = set()  # vistos: a segunda tentativa da mesma execução não conta como repetição
    def um(uf):
        p = enxuga(overpass(consulta(uf)))
        arq = 'pontos/%s.json' % uf; antes = 0; sumiu = []
        try:
            velho = json.load(open(arq, encoding='utf-8')); antes = len(velho); ca, cd = por_tipo(velho), por_tipo(p)
            sumiu = [k for k in ca if ca[k] >= 10 and cd.get(k, 0) < ca[k] * 0.5]  # um tipo inteiro pode sumir sem o total cair pela metade
        except Exception: pass
        if antes and not p: raise RuntimeError('lista vazia, antes %d pontos' % antes)
        # menos da metade ou mais que o dobro do que havia: fica o arquivo anterior até o resultado se repetir em quatro execuções (dois dias)
        if antes and (sumiu or len(p) < antes * 0.5 or len(p) > antes * 2 + 30):
            if uf in vistos or not confirma(uf, len(p), 4): vistos.add(uf); raise RuntimeError('resultado suspeito: %d pontos, antes %d%s; espera confirmação' % (len(p), antes, ', menos ' + ', '.join(sumiu) if sumiu else ''))
        else: normal(uf)
        corpo = json.dumps(p, ensure_ascii=False, separators=(',', ':'))
        if len(corpo.encode('utf-8')) > LIMITE_ARQUIVO: raise RuntimeError('arquivo grande demais: %d pontos' % len(p))  # só este estado fica com o arquivo anterior; os outros seguem
        with open(arq + '.novo', 'w', encoding='utf-8') as f: f.write(corpo)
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
    # tipo do que está em uso hoje, ou None. O uso antigo (disused:) está fora de uso e não entra no total
    return proprio(t) or ('wc' if hospeda(t) else None)
def proprio(t):
    a = t.get('amenity')
    if a in ('toilets', 'drinking_water', 'shower'): return {'toilets': 'wc', 'drinking_water': 'dw', 'shower': 'sh'}[a]
    if t.get('man_made') == 'water_tap' or a == 'water_point': return 'tp'
    if a == 'watering_place': return 'an'
    if t.get('natural') == 'spring': return 'ft'
    return None
def hospeda(t):
    # lugar que tem banheiro confirmado dentro dele; a marcação de acesso é do lugar, não do banheiro
    return t.get('toilets') == 'yes' and (t.get('shop') == 'mall' or t.get('amenity') == 'bus_station' or t.get('public_transport') == 'station' or t.get('railway') == 'station' or t.get('aeroway') == 'terminal')
def conta(t):
    # tipo do ponto que entra no total, ou None: só o que está em uso e não é privado nem sem acesso
    if t.get('access') in ('private', 'no') and (proprio(t) or not hospeda(t)): return None
    return tipo(t)

def area(g):
    # área aproximada, em graus corrigidos pela latitude: serve só para comparar um contorno com o anterior
    ps = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']; tot = 0
    for p in ps:
        for i, r in enumerate(p):
            s = sum((r[k][0] * r[k + 1][1] - r[k + 1][0] * r[k][1]) for k in range(len(r) - 1)) / 2
            tot += abs(s) * math.cos(math.radians(r[0][1])) * (1 if i == 0 else -1)
    return tot
def caixa(g):
    xs, ys = [], []
    for p in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
        for c in p[0]: xs.append(c[0]); ys.append(c[1])
    return min(xs), min(ys), max(xs), max(ys)
def contorno_ok(g):
    try: return g.get('type') in ('Polygon', 'MultiPolygon') and all(p and all(len(r) >= 4 and all(numero(c[0], -180, 180) and numero(c[1], -90, 90) for c in r) for r in p) for p in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates'])) and area(g) > 0
    except Exception: return False
def contorno_mudou(a, b):
    # muda demais: mais de 10% de área, ou a caixa em volta anda mais de uns 5 km
    x, y = area(a), area(b)
    return abs(x - y) > 0.1 * max(x, y) or max(abs(p - q) for p, q in zip(caixa(a), caixa(b))) > 0.05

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
                if (a.get('ISO3166-2-lvl4') or '').lower()[3:] == k[:2] and norm(nome) == k[3:] and contorno_ok(g):
                    g = {'type': g['type'], 'coordinates': g['coordinates']}; ant = le(arq, None)
                    # um limite alterado por engano ou vandalismo não troca o contorno na hora: precisa se repetir em três execuções de segunda-feira
                    if contorno_ok(ant or {}) and contorno_mudou(ant, g):
                        if not confirma('contorno:' + k, round(area(g), 6), 3): print('contorno', k, 'mudou demais; espera confirmação'); break
                    else: normal('contorno:' + k)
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
            k = conta(t)
            if k: c[k] += 1; c['tot'] += 1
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
