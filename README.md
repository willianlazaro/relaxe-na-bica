# Relaxe na Bica

Aplicativo gratuito para encontrar e mapear banheiros, bebedouros e outros equipamentos públicos de água e saneamento, com os dados do OpenStreetMap.

- Site: <https://relaxenabica.com.br>
- Situação: versão 1.0 para Android em teste. A versão para iPhone vem depois.
- Licença: GNU GPL versão 3 (arquivo `LICENSE`).
- Idiomas: português, inglês, espanhol, francês, alemão, italiano e japonês. As traduções foram feitas com inteligência artificial, e a revisão de falantes nativos é bem-vinda.

## O que há neste repositório

Por enquanto, o site do projeto.

| Caminho | Conteúdo |
|---|---|
| `index.html`, `privacidade.html`, `termos.html` e as demais páginas | Site publicado, em português |
| `en/`, `es/`, `fr/`, `de/`, `it/`, `ja/` | As mesmas páginas nos outros idiomas |
| `_fonte/` | Arquivos que geram o site: textos, traduções e o programa `build.py` |
| `mapa.js`, `vendor/`, `bairros/` | Página Mapa: programa, biblioteca Leaflet e limites de bairros do IBGE, Censo 2022 |
| `exemplo-ondina.pdf`, `mapas/` | Mapas de bairros em PDF, gerados pelo site |

O código do aplicativo será publicado aqui no lançamento.

## Como gerar o site

É preciso ter Python 3 e o pacote `markdown`.

```
pip install markdown pillow
cd _fonte
python3 build.py
```

As páginas são gravadas na pasta de onde o programa é executado. Os textos em português ficam em `corpo.html`, `paginas/` e `docs/`. As traduções ficam em `i18n/` e em `docs/i18n/`.

## Dados

O Relaxe na Bica não tem banco de dados próprio. Os pontos vêm do OpenStreetMap (© colaboradores do OpenStreetMap, licença ODbL). Os limites de bairros no Brasil vêm do IBGE, Censo 2022.

O Relaxe na Bica não tem vínculo com o OpenStreetMap, com o IBGE nem com órgãos públicos.

## Como ajudar

Veja o arquivo `CONTRIBUTING.md` e a página <https://relaxenabica.com.br/participe.html>.

## Contato

<contato@relaxenabica.com.br>
