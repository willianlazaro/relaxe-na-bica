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
| `pontos/`, `geo/` | Dados do mapa, gravados por tarefas automáticas: pontos do OpenStreetMap no Brasil, contornos e totais |
| `exemplo-ondina.pdf`, `mapas/` | Mapas de bairros em PDF, gerados pelo site |

O código do aplicativo será publicado aqui no lançamento.

## Como gerar o site

É preciso ter Python 3. Na primeira vez, instale os pacotes que o gerador usa:

```
pip install -r _fonte/requirements.txt
```

Para gerar o site:

```
python3 _fonte/build.py
```

O comando funciona de qualquer pasta, lê os textos de `_fonte/` e grava as páginas na raiz do repositório. Sem mudança na fonte, o `git diff` fica vazio.

Os textos em português ficam em `_fonte/corpo.html`, `_fonte/paginas/` e `_fonte/docs/`. As traduções ficam em `_fonte/i18n/` e em `_fonte/docs/i18n/`. As páginas da raiz e das pastas de idioma não devem ser editadas à mão, porque a próxima geração desfaz a mudança.

Para conferir links internos, títulos e descrições depois de gerar:

```
python3 _fonte/verifica.py
```

Para conferir as regras do mapa com os casos de teste, sem consultar a internet (precisa também de Node):

```
node _fonte/testes/regras.mjs
```

Cada pull request passa por essas conferências e é reprovado se as páginas publicadas forem diferentes das que a fonte gera.

## Dados

O Relaxe na Bica não tem banco de dados próprio. Os pontos vêm do OpenStreetMap (© colaboradores do OpenStreetMap, licença ODbL). Os limites de bairros no Brasil vêm do IBGE, Censo 2022.

O Relaxe na Bica não tem vínculo com o OpenStreetMap, com o IBGE nem com órgãos públicos.

## Como ajudar

Veja o arquivo `CONTRIBUTING.md` e a página <https://relaxenabica.com.br/participe.html>.

## Contato

<contato@relaxenabica.com.br>
