# Números das páginas de cidade que vão escritos no HTML (total por tipo e tabela por bairro), para quem lê a página sem executar o mapa.
# O total por tipo vem da própria página da cidade (contorno do município); a tabela é calculada aqui, com a regra de mapa.js.
# Uso: python3 cidades_num.py <pasta do repositório>   grava cidades_num.json
import json, gzip, sys, os
R = sys.argv[1]
K = ['wc', 'dw', 'sh', 'tp', 'an', 'ft']
TOT = {  # lido nas páginas em 25/12/2026, dados de 24/12/2026 (Salvador: 26/12/2026)
 'salvador-ba': [59, 7, 7, 3, 0, 8], 'rio-de-janeiro-rj': [277, 31, 4, 22, 0, 3], 'recife-pe': [87, 6, 0, 0, 0, 48], 'fortaleza-ce': [94, 17, 3, 3, 0, 0],
 'porto-alegre-rs': [70, 21, 0, 15, 0, 3], 'curitiba-pr': [64, 23, 0, 20, 0, 2], 'belem-pa': [52, 23, 0, 0, 0, 3], 'belo-horizonte-mg': [36, 18, 0, 4, 0, 3],
 'florianopolis-sc': [46, 9, 7, 3, 0, 7], 'sao-paulo-sp': [330, 119, 4, 12, 3, 24]}
def hosp(t): return t.get('toilets') == 'yes' and (t.get('shop') == 'mall' or t.get('amenity') == 'bus_station' or t.get('public_transport') == 'station' or t.get('railway') == 'station' or t.get('aeroway') == 'terminal')
def tipo(t):
    g = lambda k: t.get(k) or t.get('disused:' + k)
    a = g('amenity')
    if a in ('toilets', 'drinking_water', 'shower'): return {'toilets': 'wc', 'drinking_water': 'dw', 'shower': 'sh'}[a]
    if g('man_made') == 'water_tap' or a == 'water_point': return 'tp'
    if a == 'watering_place': return 'an'
    if g('natural') == 'spring': return 'ft'
    return 'wc' if hosp(t) else None
def fora(t): return any(t.get('disused:' + k) for k in ('amenity', 'man_made', 'natural'))
def sem(t):
    if hosp(t) and t.get('amenity') != 'toilets' and t.get('disused:amenity') != 'toilets': return False
    return t.get('access') in ('private', 'no')
def anel(x, y, r):
    d = False; j = len(r) - 1
    for i in range(len(r)):
        if (r[i][1] > y) != (r[j][1] > y) and x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]: d = not d
        j = i
    return d
def dentro(x, y, ps): return any(anel(x, y, p[0]) and not any(anel(x, y, h) for h in p[1:]) for p in ps)
idx = json.load(open(R + '/bairros/idx.json')); datas = json.load(open(R + '/pontos/idx.json')); out = {}
for slug, tot in TOT.items():
    uf = slug[-2:]; e = idx.get(uf + '-' + slug[:-3].replace('-', '')); linhas = []
    if e:
        with open(f'{R}/bairros/{e[0]}.bin', 'rb') as f: f.seek(e[1]); fs = json.loads(gzip.decompress(f.read(e[2])))['features']
        pts = [(p[2], p[1], tipo(p[3])) for p in json.load(open(f'{R}/pontos/{uf}.json')) if tipo(p[3]) and not fora(p[3]) and not sem(p[3])]
        bs = []
        for f in fs:
            g = f['geometry']; ps = [g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']
            xs = [c[0] for p in ps for c in p[0]]; ys = [c[1] for p in ps for c in p[0]]
            bs.append((f['properties']['n'], ps, min(xs), max(xs), min(ys), max(ys), dict.fromkeys(K, 0)))
        for x, y, t in pts:
            for b in bs:
                if b[2] <= x <= b[3] and b[4] <= y <= b[5] and dentro(x, y, b[1]): b[6][t] += 1; break
        linhas = [[b[0]] + [b[6][k] for k in K] for b in bs]
    if slug == 'belo-horizonte-mg':  # dois pontos de Mangabeiras ficam fora do contorno do município no OpenStreetMap, e mapa.js os descarta (conferido na página em 25/12/2026)
        for l in linhas:
            if l[0] == 'Mangabeiras': l[1] -= 1; l[2] -= 1
    out[slug] = {'data': datas[uf], 'tot': tot, 'bairros': linhas}
    print(slug, sum(tot), len(linhas), 'com ponto', sum(1 for l in linhas if sum(l[1:])), 'soma', [sum(l[i] for l in linhas) for i in range(1, 7)])
for s, c in out.items(): assert all(sum(l[i + 1] for l in c['bairros']) <= c['tot'][i] for i in range(6)), 'a tabela de ' + s + ' passa do total'
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cidades_num.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
