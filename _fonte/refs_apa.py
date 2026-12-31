# Referências do Blog nos outros idiomas, em APA (7ª edição). No português, ficam em ABNT, como estão no texto.
# Cada obra é achada pelo endereço (link). Referência nova no Blog sem entrada aqui interrompe o build.
import re, html, json
E={'en':' & ','es':' y ','fr':' et ','de':' & ','it':' & ','ja':' & '}   # antes do último autor
def autores(L,l):
    if len(L)==1: return L[0]
    return ', '.join(L[:-1])+(',' if l in('en','it','ja') else '')+E[l]+L[-1]
VID={'en':'Video','es':'Video','fr':'Vidéo','de':'Video','it':'Video','ja':'動画'}
MAQ={'en':'Data set','es':'Conjunto de datos','fr':'Jeu de données','de':'Datensatz','it':'Set di dati','ja':'データセット'}
CAR='https://drive.google.com/file/d/1Gwn81-8K4nWpYJaAbJA_zg-XZs-PHlFA'
W='https://wiki.openstreetmap.org/wiki/'; L='https://learnosm.org/pt/'
def tr(en,es,fr,de,it,ja): return dict(en=en,es=es,fr=fr,de=de,it=it,ja=ja)
# tipo: art (revista científica), not (notícia), pag (página, livro, vídeo). data: AAAA ou AAAA-MM-DD. pt=1: título em português. ac=1: página que muda, leva a data de acesso
R={
'https://doi.org/10.1111/tgis.12073':dict(t='art',a=['Barron, C.','Neis, P.','Zipf, A.'],d='2014',n='A comprehensive framework for intrinsic OpenStreetMap quality analysis',v='Transactions in GIS',vol='18',num='6',p='877-895'),
'https://doi.org/10.3390/ijgi4031366':dict(t='art',a=['Camboim, S. P.','Bravo, J. V. M.','Sluter, C. R.'],d='2015',n='An investigation into the completeness of, and the updates to, OpenStreetMap data in a heterogeneous area in Brazil',v='ISPRS International Journal of Geo-Information',vol='4',num='3',p='1366-1388'),
'https://doi.org/10.1371/journal.pone.0288525':dict(t='art',a=['Swayne, M. R. E.','Calzo, J. P.','Felner, J. K.','Welsh Carroll, M.'],d='2023',n='Developing evidence for building sanitation justice: A multi methods approach to understanding public restroom quantity, quality, accessibility, and user experiences',v='PLoS One',vol='18',num='7',p=tr('Article e0288525','Artículo e0288525','Article e0288525','Artikel e0288525','Articolo e0288525','e0288525')),
'https://doi.org/10.1007/s10708-007-9111-y':dict(t='art',a=['Goodchild, M. F.'],d='2007',n='Citizens as sensors: The world of volunteered geography',v='GeoJournal',vol='69',num='4',p='211-221'),
'https://atarde.com.br/salvador/falta-de-banheiros-publicos-dificulta-acesso-as-praias-de-salvador-1412552':dict(t='not',d='2026-12-14',pt=1,n='Falta de banheiros públicos dificulta acesso às praias de Salvador',v='A Tarde',tr=tr('Lack of public toilets makes access to Salvador’s beaches difficult','La falta de baños públicos dificulta el acceso a las playas de Salvador','Le manque de toilettes publiques complique l’accès aux plages de Salvador','Fehlende öffentliche Toiletten erschweren den Zugang zu den Stränden von Salvador','La mancanza di bagni pubblici ostacola l’accesso alle spiagge di Salvador','公衆トイレの不足がサルヴァドールの海岸の利用を難しくしている')),
'https://revistacultivar.com.br/noticias/el-nino-deve-permanecer-muito-forte-no-verao-2026-27':dict(t='not',d='2026-12-02',pt=1,n='El Niño deve permanecer muito forte no verão 2026/27',v='Revista Cultivar',tr=tr('El Niño is expected to remain very strong in the 2026/27 summer','Se espera que El Niño siga muy fuerte en el verano 2026/27','El Niño devrait rester très fort pendant l’été 2026/27','El Niño dürfte im Sommer 2026/27 sehr stark bleiben','El Niño dovrebbe restare molto forte nell’estate 2026/27','エルニーニョは2026/27年の夏も非常に強いままの見込み')),
'https://www.instagram.com/p/DUlpKY6EYcn/':dict(t='not',a=['Limpurb [@limpurb].'],d='2026-02-10',pt=1,n='Principais locais para banheiros nos circuitos',m=tr('Photographs','Fotografías','Photographies','Fotos','Fotografie','写真'),v='Instagram',tr=tr('Main toilet locations on the circuits','Principales lugares de baños en los circuitos','Principaux emplacements de toilettes sur les circuits','Wichtigste Toilettenstandorte an den Strecken','Principali luoghi dei bagni nei circuiti','サーキットの主なトイレの場所')),
'https://atarde.com.br/carnaval/folioes-terao-agua-gratuita-no-carnaval-veja-pontos-de-hidratacao-1379520':dict(t='not',a=['Nascimento, L.'],d='2026-02-12',pt=1,n='Foliões terão água gratuita no Carnaval de Salvador; saiba onde ficam os pontos de hidratação',v='A Tarde',tr=tr('Revelers will have free water at the Salvador Carnival; find out where the hydration points are','Habrá agua gratis en el Carnaval de Salvador; dónde están los puntos de hidratación','De l’eau gratuite au carnaval de Salvador ; où se trouvent les points d’hydratation','Kostenloses Wasser beim Karneval von Salvador; wo die Trinkstellen sind','Acqua gratuita al Carnevale di Salvador; dove sono i punti di idratazione','サルヴァドールのカーニバルで無料の水を提供、給水所の場所は')),
CAR:dict(t='tese'),
'https://metadadosgeo.ibge.gov.br/geonetwork_ibge/srv/api/records/c0a902c4-1e02-43b3-ac7b-1318cc733da5':dict(t='pag',a=['Instituto Brasileiro de Geografia e Estatística [IBGE].'],d='2024',pt=1,n='Malha de Bairros (Censo Demográfico): 2022',m=MAQ,tr=tr('Neighborhood boundaries (Demographic Census): 2022','Límites de barrios (Censo Demográfico): 2022','Limites des quartiers (recensement démographique) : 2022','Stadtteilgrenzen (Volkszählung): 2022','Confini dei quartieri (Censimento demografico): 2022','地区の境界（国勢調査）：2022年')),
'https://biblioteca.ibge.gov.br/visualizacao/livros/liv101802.pdf':dict(t='pag',a=['Instituto Brasileiro de Geografia e Estatística [IBGE].'],d='2021',pt=1,n='Perfil de metadados geoespaciais do Brasil: perfil MGB 2.0',tr=tr('Geospatial metadata profile of Brazil: MGB profile 2.0','Perfil de metadatos geoespaciales de Brasil: perfil MGB 2.0','Profil de métadonnées géospatiales du Brésil : profil MGB 2.0','Geodaten-Metadatenprofil Brasiliens: MGB-Profil 2.0','Profilo dei metadati geospaziali del Brasile: profilo MGB 2.0','ブラジル地理空間メタデータプロファイル：MGB 2.0')),
L+'beginner/id-editor/':dict(t='pag',a=['Humanitarian OpenStreetMap Team.'],d='2019-06-10',pt=1,n='O editor iD',s='LearnOSM',tr=tr('The iD editor','El editor iD','L’éditeur iD','Der iD-Editor','L’editor iD','iD エディター')),
L+'beginner/notes/':dict(t='pag',a=['Humanitarian OpenStreetMap Team.'],d='2026',pt=1,n='Notas',s='LearnOSM',ac=1,tr=tr('Notes','Notas','Notes','Hinweise','Note','メモ')),
L+'mobile-mapping/streetcomplete/':dict(t='pag',a=['Humanitarian OpenStreetMap Team.'],d='2026',n='StreetComplete',s='LearnOSM',ac=1),
L+'mobile-mapping/field-papers/':dict(t='pag',a=['Humanitarian OpenStreetMap Team.'],d='2026',n='Field Papers',s='LearnOSM',ac=1),
W+'Pt-br:Beginners%27_guide':dict(t='pag',a=['OpenStreetMap Wiki.'],d='2021-07-16',n='Pt-br:Beginners’ guide',ac=1),
W+'Good_practice':dict(t='pag',a=['OpenStreetMap Wiki.'],d='2026-12-09',n='Good practice',ac=1),
W+'Key:check_date':dict(t='pag',a=['OpenStreetMap Wiki.'],d='2026-05-18',n='Key:check_date',ac=1),
W+'History_of_OpenStreetMap':dict(t='pag',a=['OpenStreetMap Wiki.'],d='2026-08-12',n='History of OpenStreetMap',ac=1),
W+'Microgrants/Microgrants_2020/Proposal/Water_and_Sanitation_mapping_in_Nairobi%27s_informal_settlements/Report':dict(t='pag',a=['OpenStreetMap Wiki.'],d='2025-04-15',n='Water and sanitation mapping in Nairobi’s informal settlements: Report',ac=1),
'https://www.mypetition.org/petio/sade/agua-sede-bebedouros-pontos-hidrataca-ja/291176':dict(t='pag',a=['Clementino, L.'],d='2026',pt=1,n='Água para quem tem sede: bebedouros e pontos de hidratação já em Salvador!',s='MyPetition',tr=tr('Water for those who are thirsty: Drinking fountains and hydration points now in Salvador!','Agua para quien tiene sed: ¡bebederos y puntos de hidratación ya en Salvador!','De l’eau pour ceux qui ont soif : des fontaines et des points d’hydratation à Salvador, maintenant !','Wasser für alle, die Durst haben: Trinkwasserbrunnen und Trinkstellen in Salvador, jetzt!','Acqua per chi ha sete: fontanelle e punti di idratazione subito a Salvador!','のどが渇いた人に水を：サルヴァドールに今すぐ水飲み場と給水所を！')),
'https://bvsms.saude.gov.br/bvs/saudelegis/gm/2021/prt0888_24_05_2021_rep.html':dict(t='pag',a=['Brasil, Ministério da Saúde.'],d='2021-05-24',pt=1,n='Portaria GM/MS nº 888, de 4 de maio de 2021',s='Diário Oficial da União',tr=tr('Ordinance GM/MS No. 888 of May 4, 2021, on drinking water quality','Ordenanza GM/MS n.º 888, del 4 de mayo de 2021, sobre la calidad del agua para consumo humano','Arrêté GM/MS n° 888 du 4 mai 2021 sur la qualité de l’eau potable','Verordnung GM/MS Nr. 888 vom 4. Mai 2021 zur Trinkwasserqualität','Ordinanza GM/MS n. 888 del 4 maggio 2021 sulla qualità dell’acqua potabile','飲料水の水質に関する2021年5月4日付の省令 GM/MS 第888号')),
'https://opendocs.ids.ac.uk/opendocs/handle/123456789/13244':dict(t='pag',a=['Hagen, E.'],d='2017',n='Open mapping from the ground up: Learning from Map Kibera',s='Institute of Development Studies',m=tr(*['Making All Voices Count Research Report']*6)),
'https://www.youtube.com/watch?v=MmOWAI6xGTU':dict(t='pag',a=['Melhado, P.'],d='2026-12-03',pt=1,n='Mapeamento comunitário e digital no OpenStreetMap',s='SEI Bahia, YouTube',m=VID,tr=tr('Community and digital mapping on OpenStreetMap','Mapeo comunitario y digital en OpenStreetMap','Cartographie communautaire et numérique sur OpenStreetMap','Gemeinschaftliche und digitale Kartierung in OpenStreetMap','Mappatura comunitaria e digitale su OpenStreetMap','OpenStreetMap でのコミュニティとデジタルのマッピング')),
'https://www.youtube.com/watch?v=TgiTPouOBF4':dict(t='pag',a=['Sanches, F.'],d='2026-12-03',pt=1,n='Metadados geoespaciais: conceitos, importância e utilização',s='SEI Bahia, YouTube',m=VID,tr=tr('Geospatial metadata: Concepts, importance and use','Metadatos geoespaciales: conceptos, importancia y uso','Métadonnées géospatiales : concepts, importance et utilisation','Geodaten-Metadaten: Konzepte, Bedeutung und Nutzung','Metadati geospaziali: concetti, importanza e uso','地理空間メタデータ：概念、重要性、利用')),
'https://digitallibrary.un.org/record/687002':dict(t='pag',a=[tr('United Nations, General Assembly.','Naciones Unidas, Asamblea General.','Nations Unies, Assemblée générale.','Vereinte Nationen, Generalversammlung.','Nazioni Unite, Assemblea generale.','国際連合総会.')],d='2010-07-28',n='Resolution 64/292: The human right to water and sanitation'),
'https://planet.openstreetmap.org/statistics/data_stats.html':dict(t='pag',a=['OpenStreetMap.'],d='2026-12-27',n='OpenStreetMap stats',ac=1),
'https://www.openstreetmap.org/copyright':dict(t='pag',a=['OpenStreetMap.'],d='2026',n=tr('Copyright and license','Derechos de autor y licencia','Droit d’auteur et licence','Urheberrecht und Lizenz','Copyright e licenza','著作権とライセンス'),ac=1),
'https://www.openstreetmap.org':dict(t='osm'),
}
LUGAR={'Brasil':tr('Brazil','Brasil','Brésil','Brasilien','Brasile','ブラジル'),'Salvador':tr(*['Salvador']*6)}
MESES={'jan.':1,'fev.':2,'mar.':3,'abr.':4,'maio':5,'jun.':6,'jul.':7,'ago.':8,'set.':9,'out.':10,'nov.':11,'dez.':12}
def uma(p,l,APA,data_apa,data_hoje,onde):
    u=html.unescape(re.search(r'<a href="([^"]*)"',p)[1]); r=R.get(u)
    if not r: raise SystemExit(f'REFERÊNCIA SEM APA em {onde}: {u} (incluir em refs_apa.py)')
    q=APA[l]; e=lambda x:html.escape(x,quote=False); g=lambda x:x[l] if isinstance(x,dict) else x
    abre=re.search(r'<span class="vh">.*?</span>',p,re.S); a=f'<a href="{html.escape(u)}" target="_blank" rel="noopener">{html.escape(u)}<span aria-hidden="true">&nbsp;↗</span>{abre[0] if abre else ""}</a>'
    txt=re.sub('<[^>]+>','',p); let=re.search(r'\b20\d\d([a-z])\b',txt); let=let[1] if let else ''
    ac=re.search(r'Acesso em: (\d+) (\S+) (\d{4})',txt); ac=f'{ac[3]}-{MESES[ac[2]]:02d}-{int(ac[1]):02d}'
    fim=lambda sim: e(q['ac']).replace('{d}',data_hoje(ac,l)).replace('{u}',a) if sim else a
    if r['t']=='tese': return ('Carvalho, D. da S.','<span>'+f'Carvalho, D. da S. (2026). <em lang="pt-BR">Banheiros públicos em Salvador: acessibilidade e direitos à água e ao saneamento</em> [{e(q["tt"])}] [{e(q["tp"])}, Universidade Federal da Bahia]. Google Drive. {a}</span>')
    if r['t']=='osm':
        lug=re.search(r'Dados geográficos d[eo] ?(\w+)',txt)[1]; return ('OpenStreetMap.',f'OpenStreetMap. (2026{let}). <em>{e(q["dt"].replace("{c}",LUGAR[lug][l]))}</em> [{e(q["ds"])}]. OpenStreetMap Foundation. {fim(1)}')
    d=r['d']; d=data_apa(d,l) if '-' in d else d; d=d.replace(r['d'][:4],r['d'][:4]+let,1)
    t=e(g(r['n'])); lg=' lang="pt-BR"' if r.get('pt') else ''; col=f' [{e(r["tr"][l])}]' if r.get('tr') else ''; col+=f' [{e(g(r["m"]))}]' if r.get('m') else ''
    if r['t'] in('not','art') and lg: t=f'<span{lg}>{t}</span>'
    A=e(autores([g(x) for x in r['a']],l)) if r.get('a') else ''
    fs='' if re.search(r'[.!?]$',html.unescape(re.sub('<[^>]+>','',t+col))) else '.'
    if r['t']=='art': return (A,f'{A} ({d}). {t}. <em>{r["v"]}, {r["vol"]}</em>({r["num"]}), {g(r["p"])}. {a}')
    if r['t']=='not':
        c=f'{t}{col}'; return ((A or html.unescape(re.sub('<[^>]+>','',t))),(f'{A} ({d}). {c}{fs} ' if A else f'{c}. ({d}). ')+f'<em>{r["v"]}</em>. {a}')
    return (A,f'{A} ({d}). <em{lg}>{t}</em>{col}{fs} '+(e(r['s'])+'. ' if r.get('s') else '')+fim(r.get('ac')))
def lista(h,l,APA,data_apa,data_hoje,onde):
    P=list(re.finditer(r'<p class="ref" translate="no" lang="pt-BR">(.*?)</p>',h,re.S))
    if not P: return h
    N=[uma(m[1],l,APA,data_apa,data_hoje,onde) for m in P]; N.sort(key=lambda x:re.sub(r'[^\w ]','',x[0]).casefold())   # ordem alfabética de novo, porque alguns autores mudam de nome
    i=iter(N); return re.sub(r'<p class="ref" translate="no" lang="pt-BR">.*?</p>',lambda m:f'<p class="ref" translate="no">{next(i)[1]}</p>',h,flags=re.S)
