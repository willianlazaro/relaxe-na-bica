# Relaxe na Bica: site

Repositório **público**. A `main` é publicada em relaxenabica.com.br pelo GitHub Pages. O código do aplicativo Android é privado até o lançamento, quando será publicado neste repositório. Até lá, não entra aqui. Senhas, chaves e dados pessoais não entram nunca.

## Gerar e conferir

```
pip install -r _fonte/requirements.txt   # só na primeira vez
python3 _fonte/build.py                  # gera as páginas, nos 7 idiomas
python3 _fonte/verifica.py               # links internos, títulos e descrições sem tradução
node _fonte/testes/regras.mjs            # regras do mapa, com respostas inventadas
```

- Sem mudança na fonte, o `git diff` depois de gerar tem de ficar vazio.
- Texto novo em português precisa de tradução nos 6 arquivos de `_fonte/i18n/`; sem ela, o `build.py` termina com erro.
- `_fonte/testes/regras.json` tem os casos das regras comuns ao site e ao aplicativo, só com etiquetas de exemplo e o resultado esperado. Regra nova ou mudada ganha caso ali.
- `.github/workflows/verificacao.yml` repete tudo em cada PR.
- `.github/workflows/indexnow.yml` avisa o Bing e outros buscadores sobre as páginas que mudaram, depois que a mudança chega à `main`. O arquivo `.txt` da raiz com nome de 32 caracteres é a chave pública desse aviso: não apague.

## Nunca editar à mão

Mude a fonte em `_fonte/` e gere de novo. São gerados:

- as páginas `.html` da raiz, de `blog/`, de `mapa/` e das pastas `en/`, `es/`, `fr/`, `de/`, `it/` e `ja/`. Exceção: `google8c372fffebed3223.html` (confirmação do Google);
- `sitemap.xml`, `.well-known/assetlinks.json` e `blog/img/lista/`;
- `_fonte/lastmod.json` e `_fonte/miniaturas.json`.

`site.css`, `mapa.js`, `impressao.js`, `exportar.js` e `medicao.js` são editados na raiz. Depois de mudar um deles, gere o site: o endereço nas páginas leva a versão do arquivo.

## Tarefas automáticas

Gravam direto na `main`. Não edite estas pastas nem as inclua em outros commits.

| Workflow | Quando | O que grava |
|---|---|---|
| `pontos.yml` | duas vezes por dia | `pontos/` (pontos do Brasil) e `bairros/` (na prática, `nomes.json`) |
| `geo.yml` | dia 1 de cada mês | `geo/` (contornos e totais por país) |

As páginas geradas não dependem dessas pastas.

## Commits

- Um commit por mudança, com a fonte e as páginas geradas juntas.
- Mensagem em português, dizendo o que mudou para quem usa o site. Exemplo: `Página de erro: rodapé no idioma do endereço`.
- Endereço de página publicada não muda. Arquivo `.md` novo na raiz entra no `exclude` do `_config.yml`, para não virar página.
- Workflow novo prende cada ação a um commit, como os atuais.
