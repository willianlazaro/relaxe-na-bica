# Política de Privacidade do Relaxe na Bica

**Última atualização: 30 de dezembro de 2026**

O Relaxe na Bica é um aplicativo gratuito, sem anúncios, sem fins lucrativos e de código aberto. Ele mostra e ajuda a mapear banheiros, bebedouros e outros equipamentos públicos de água e saneamento, usando o OpenStreetMap.

Esta política diz quais dados o aplicativo usa, para quê, com quem são compartilhados e quais são os seus direitos, conforme a Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018).

## 1. Resumo

- O aplicativo **não tem cadastro próprio** e **não temos servidor que guarde dados seus**.
- **No aplicativo, não há anúncios, ferramentas de análise de uso nem venda de dados.** Não sabemos quem instalou, quem usa nem o que cada pessoa faz no aplicativo.
- **O site conta as visitas com o Google Analytics, só se você aceitar** no aviso de cookies. Sem o seu aceite, nada é medido.
- **O aplicativo não acompanha os seus trajetos.** A localização é usada só na hora, com o aplicativo aberto.
- O que o aplicativo usa para funcionar **fica no seu celular**.
- O que você envia para o mapa vai para o **OpenStreetMap**, um projeto aberto, e **fica público, de forma permanente**. Isso inclui o seu nome de usuário, o local e o horário de cada edição.
- O aplicativo **não usa fotos e não grava vídeos**, em nenhum momento.
- O aplicativo é **destinado a maiores de 18 anos**.

## 2. Responsável

- **Willian Lázaro Alves Muniz de Santana**, pessoa física, Salvador, Bahia, Brasil.
- Contato, inclusive para assuntos de privacidade: **contato@relaxenabica.com.br**

O projeto é uma iniciativa independente, voluntária e sem fins lucrativos. O propósito do aplicativo é facilitar a visualização de banheiros, bebedouros e outros equipamentos públicos e apoiar o mapeamento colaborativo desses equipamentos.

**O que chega até nós:**

- os e-mails que você decidir nos enviar (item 3.9);
- por meio de um serviço contratado pelo projeto para entregar os arquivos do mapa de fundo (Cloudflare R2, item 4.1), o endereço IP do seu aparelho, como acontece em qualquer acesso à internet. Não usamos esse dado para identificar pessoas.

Todo o resto fica no seu celular ou vai direto do seu aparelho para os serviços de terceiros listados no item 4.2.

## 3. Quais dados o aplicativo usa

### 3.1 Localização

- **O que é:** a posição do celular, precisa ou aproximada, conforme a permissão que você der.
- **Quando:** só com o aplicativo aberto. Não há uso em segundo plano.
- **Para quê:** mostrar o que está perto, calcular distâncias e o tempo estimado a pé e confirmar que você está no local antes de adicionar, conferir ou remover um ponto.
- **Onde fica:** a última posição fica guardada só no celular, para o mapa abrir mais rápido. O aplicativo não mantém histórico de trajetos.
- **Para onde vai:** o aplicativo não traça rotas e não envia a sua posição a nenhum serviço de rotas. A distância e o tempo a pé são estimados no próprio celular. Ao mover o mapa, a região visível é pedida ao serviço que entrega o mapa de fundo (item 4.1).
- **Base legal:** consentimento (LGPD, art. 7º, I).

Você pode negar a permissão. O aplicativo continua funcionando, sem as funções que dependem da sua posição.

### 3.2 Conta do OpenStreetMap (opcional)

Para enviar edições, você entra com a sua conta do OpenStreetMap. O login abre a página do próprio OpenStreetMap no navegador do seu celular. **O aplicativo nunca vê o seu e-mail de login nem a sua senha.**

Depois do login, o OpenStreetMap entrega ao aplicativo uma chave de acesso (token). O aplicativo guarda no celular:

- essa chave de acesso;
- o seu nome de usuário, o número da conta, a data de criação da conta e o total de edições.

**Sair da conta** (Configurações > Conta) apaga a chave de acesso e esses dados do aparelho. Isso **não cancela a autorização no OpenStreetMap**. Para cancelar, entre no site do OpenStreetMap, abra as configurações da sua conta e revogue o acesso do Relaxe na Bica na lista de aplicativos autorizados.

- **Base legal:** execução do serviço pedido por você (LGPD, art. 7º, V).

### 3.3 O que você envia para o mapa

Quando você adiciona, corrige, confere ou remove um ponto, o aplicativo envia ao OpenStreetMap:

- a posição do ponto e as respostas que você deu (por exemplo: gratuito, acessível, horário);
- um registro da edição com o seu **nome de usuário**, **data e hora**, o nome e a versão do aplicativo, o idioma, as marcas (hashtags) do aplicativo, da campanha, se houver, e a sua hashtag pessoal, se você criou uma, e a sua escolha de não aparecer no ranking, se for o caso. Quando você desfaz um envio, a nova edição leva também uma marca que aponta a edição desfeita, para ela não contar no ranking.

**Essas informações são públicas e ficam no histórico do ponto, no OpenStreetMap, de forma permanente**, sob a licença Open Database License (ODbL). Qualquer pessoa pode vê-las e reutilizá-las.

**Atenção:** como o aplicativo pede que você esteja no local para adicionar, conferir ou remover um ponto, as suas edições mostram, juntas, o seu nome de usuário, o lugar e o horário. **Quem olhar o seu histórico público pode deduzir por onde você andou e quando.** Se isso for um problema para você, não envie edições, ou use uma conta do OpenStreetMap que não revele a sua identidade.

- **Base legal:** execução do serviço pedido por você (LGPD, art. 7º, V).

### 3.4 Avisos sem conta

Sem conta, você pode avisar um problema. O aviso vira uma nota pública e anônima no OpenStreetMap, com o texto e a posição do ponto. O OpenStreetMap recebe o endereço IP do aparelho. Não escreva dados pessoais no aviso.

- **Base legal:** execução do serviço pedido por você (LGPD, art. 7º, V).

### 3.5 Câmera

Usada **só** para ler o código QR de um convite de campanha. A leitura é feita no próprio aparelho, com uma biblioteca de código aberto (ZXing). Nenhuma imagem é gravada, guardada ou enviada.

- **Base legal:** consentimento (LGPD, art. 7º, I).

### 3.6 Notificações

Se você ativar, o aplicativo mostra no máximo um lembrete por semana para atualizar os pontos. O lembrete é gerado no próprio celular. Não há servidor de notificações.

- **Base legal:** consentimento (LGPD, art. 7º, I).

### 3.7 Dados que ficam só no celular

- preferências e configurações;
- pontos baixados da cidade e pacotes de mapa para uso sem internet;
- fila de envios pendentes e histórico dos seus envios;
- selos e contagens do seu perfil;
- campanhas de que você participa ou participou;
- avaliações do protocolo DHAS (modo para pesquisa). Elas **não vão para o OpenStreetMap** e só saem do celular se você exportar o arquivo. O arquivo leva a data e o lugar de cada avaliação e, se a sua conta estiver conectada, o seu nome de usuário do OpenStreetMap.

- **Base legal:** legítimo interesse, para o aplicativo funcionar (LGPD, art. 7º, IX).

### 3.8 Ranking

O ranking é montado no próprio aplicativo, com dados **já públicos** do OpenStreetMap: os nomes de usuário de quem contribuiu com a marca do aplicativo, a quantidade de contribuições e quantas delas foram creditadas, isto é, conferidas no local por outra pessoa. Para saber isso, o aplicativo lê o registro e o histórico público dessas edições. Não há servidor de ranking.

Em Configurações > Conta, você pode escolher **não aparecer no ranking**:

- a escolha vale para as edições enviadas **depois** de desligar a opção. Elas levam uma marca, e o aplicativo de todas as pessoas deixa de contá-las no ranking;
- as edições enviadas **antes** continuam contando;
- a escolha não apaga as suas edições públicas no OpenStreetMap.

- **Base legal:** legítimo interesse, com dados tornados públicos por você e com direito de oposição pela opção acima (LGPD, art. 7º, IX e § 4º).

### 3.9 Contato

"Entre em contato" abre o seu aplicativo de e-mail (ou pede que você escolha um) com uma mensagem já preenchida: versão do aplicativo, modelo do aparelho, versão do sistema e cidade selecionada. Você pode apagar esses dados antes de enviar.

Se você enviar, recebemos o seu endereço de e-mail e o que você escreveu. Usamos isso só para responder e, se for o caso, corrigir ou melhorar o aplicativo. As mensagens passam pelo encaminhamento de e-mail da Cloudflare e ficam numa caixa do Gmail (Google).

- **Guarda:** até 12 meses depois do último contato. Depois disso, apagamos.
- **Base legal:** atendimento ao seu pedido (LGPD, art. 7º, V) e legítimo interesse em manter e melhorar o aplicativo (art. 7º, IX).

### 3.10 Permissões do aplicativo no Android

- **Localização precisa e aproximada:** item 3.1.
- **Câmera:** item 3.5.
- **Notificações:** item 3.6.
- **Internet e estado da rede:** para baixar o mapa e os pontos e enviar edições quando houver conexão.
- **Iniciar com o aparelho, manter ativo e serviço em primeiro plano:** permissões técnicas do agendador do Android, usadas só para o lembrete semanal, quando você o ativa.

O aplicativo não pede acesso a contatos, fotos, arquivos, microfone, telefone nem mensagens.

### 3.11 O site relaxenabica.com.br

O site do projeto tem páginas simples, hospedadas no GitHub Pages. Ele não tem formulários nem cadastro e não usa ferramentas de publicidade.

Como em qualquer acesso à internet, o GitHub recebe o endereço IP de quem visita o site e pode registrá-lo por segurança, conforme a [declaração de privacidade do GitHub](https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement). O Relaxe na Bica não recebe nem guarda esses registros.

As páginas com mapa (a página Mapa e as páginas de cidades) são a exceção: para funcionar, elas buscam o mapa de fundo no armazenamento do projeto (Cloudflare R2, o mesmo do aplicativo), os pontos nos servidores do Overpass e a cidade pesquisada no Nominatim, do OpenStreetMap. Esses serviços recebem o endereço IP de quem abre a página, a área vista no mapa e o nome da cidade pesquisada. Para abrir mais rápido, o contorno das cidades buscadas pelo nome fica guardado no seu navegador por até 30 dias.

**Perto de mim.** A página Mapa tem um botão que mostra os pontos perto de você. O navegador só pede a sua localização depois que você toca nele, e você pode recusar. Quando o aparelho oferecer essa opção, você pode escolher entre a localização exata e a aproximada. Nos dois casos, o mapa mostra os pontos mais próximos. A posição é usada na hora, no próprio navegador, e não é guardada nem enviada ao Relaxe na Bica ou ao Google Analytics. No Brasil, o navegador também identifica em que município você está, e o mapa abre os pontos dele, como em uma busca pelo nome. Para isso, o nome do município pode ser enviado ao Nominatim, que devolve o contorno, e a área do município, ao Overpass, quando for preciso buscar os pontos do momento. A região vista no mapa é pedida ao serviço do mapa de fundo. Fora do Brasil, o Overpass recebe uma área aproximada, de cerca de 10 km para cada lado. Base legal: consentimento (LGPD, art. 7º, I).

**Links de pontos.** O link que o aplicativo gera ao compartilhar um ponto abre o mapa do site nesse ponto. Em celulares Android com o aplicativo instalado, o mesmo link abre a ficha no aplicativo. Para isso, o Android confere no site um arquivo público que confirma que o aplicativo é do projeto. Essa conferência é feita pelo sistema do celular e não envia dados seus ao Relaxe na Bica.

**Medição de visitas, só com o seu aceite.** Para saber quantas pessoas visitam o site e quais páginas são mais usadas, o site usa o Google Analytics. Na primeira visita, um aviso pergunta se você aceita. Se você recusar, o Google Analytics não é carregado e nenhum cookie é gravado. O site funciona do mesmo jeito.

Se você aceitar, o Google Analytics grava cookies de medição no seu navegador e recebe: as páginas vistas, os cliques em links de saída (com o endereço aberto, como o de um ponto no OpenStreetMap) e em arquivos baixados e a rolagem da página. Do uso do mapa, recebe a cidade, o estado, a região ou o país consultado, se a consulta encontrou pontos, não encontrou ou falhou, quanto tempo levou, o bairro escolhido na lista de bairros da cidade, o tipo do ponto cuja ficha foi aberta e se essa ficha informa horário, custo e acessibilidade. Do restante do site, recebe o mapa de bairro pedido em PDF, as perguntas e listas abertas, a troca de idioma, os cliques nos principais links e nos links de contato (sem o endereço, o assunto ou o texto da mensagem), a leitura de um artigo até o fim e a chegada a um endereço que não existe. Recebe também de onde veio a visita, o idioma, o tipo de aparelho e de navegador, e o país e a cidade aproximados, estimados pelo endereço IP. O que é enviado é o lugar reconhecido pelo mapa, nunca o texto que você digitou na busca, nem a sua localização, nem o identificador do ponto. O Google informa que não guarda o endereço IP. Não ligamos esses dados ao seu nome nem a uma conta, e eles não são usados para anúncios.

Você pode mudar de ideia a qualquer momento em **Preferências de cookies**, no rodapé do site. Ao recusar, o site apaga os cookies de medição.

O site está cadastrado no Google Search Console e no Bing Webmaster Tools, que mostram ao projeto como o site aparece nas buscas. Esses serviços não colocam nada no site e não recebem dados de quem o visita.

## 4. Com quem os dados são compartilhados

Como em qualquer acesso à internet, cada serviço abaixo recebe o **endereço IP** do seu aparelho.

### 4.1 Serviço contratado pelo projeto

| Serviço | Para quê | O que recebe |
|---|---|---|
| Cloudflare R2 | Guardar e entregar os arquivos do mapa de fundo | A região do mapa que você está vendo e IP |
| Cloudflare (encaminhamento de e-mail) e Gmail | Receber os e-mails de contato | O e-mail que você enviar |

A Cloudflare atua em nome do projeto. Não usamos os dados de acesso para identificar pessoas.

### 4.2 Serviços de terceiros, acessados direto pelo seu aparelho

| Serviço | Para quê | O que recebe |
|---|---|---|
| OpenStreetMap | Login, edições, avisos e consulta de edições | Chave de acesso, edições, avisos e IP |
| Overpass | Buscar os pontos e as ruas da cidade | A área consultada (cidade ou bairro) e IP |
| Nominatim | Buscar uma cidade pelo nome | O texto digitado na busca, a cidade baixada no aplicativo (para obter o contorno dela) ou, em Perto de mim, o nome do município, e IP |
| Google Analytics, só no site e só se você aceitar | Contar as visitas e entender o uso do site | Páginas vistas, lugar consultado no mapa e resultado da consulta, bairro escolhido, tipo do ponto aberto, PDF pedido, cliques em links e contatos, troca de idioma, leitura de artigo, origem da visita, aparelho, navegador, idioma, cookies de medição e IP |
| Seu aplicativo de mapas | "Ir até o ponto", se você escolher | A posição do destino |

**Cada serviço tem a sua própria política de privacidade:**

- OpenStreetMap e Nominatim (OpenStreetMap Foundation): <https://osmfoundation.org/wiki/Privacy_Policy>
- Overpass (overpass-api.de), mantido pela FOSSGIS: <https://www.fossgis.de>
- Overpass, servidores reserva: <https://private.coffee> e <https://kumi.systems>
- Cloudflare: <https://www.cloudflare.com/privacypolicy/>
- Google (Gmail, Google Analytics no site e Google Maps, se for o seu aplicativo de mapas): <https://policies.google.com/privacy>

Não compartilhamos dados com anunciantes, corretores de dados ou redes sociais.

## 5. Transferência internacional

Os serviços do item 4 usam servidores fora do Brasil, principalmente na Europa e nos Estados Unidos. Ao usar as funções que dependem deles, os dados indicados no item 4 vão para esses servidores.

## 6. Bases legais, em resumo (LGPD, art. 7º)

| Uso | Base legal |
|---|---|
| Localização, câmera e notificações | Consentimento (inciso I), revogável nas configurações do celular |
| Login, edições, avisos, busca de cidade e exportação | Execução do serviço pedido por você (inciso V) |
| Preferências, fila de envios e dados guardados no celular | Legítimo interesse (inciso IX) |
| Entrega do mapa de fundo | Execução do serviço pedido por você (inciso V) |
| Ranking | Legítimo interesse, com dados tornados públicos por você (inciso IX e § 4º) |
| E-mails de contato | Atendimento ao seu pedido (inciso V) e legítimo interesse (inciso IX) |
| Medição de visitas ao site | Consentimento (inciso I), revogável em Preferências de cookies, no rodapé do site |

## 7. Por quanto tempo os dados ficam guardados

- **No celular:** até você apagar os dados do aplicativo ou desinstalar. Sair da conta apaga a chave de acesso e os dados da conta. O backup do Android está desligado para este aplicativo: os dados não vão para a nuvem.
- **No OpenStreetMap:** edições e avisos ficam no histórico público, de forma permanente, sob as regras daquele projeto.
- **E-mails de contato:** até 12 meses depois do último contato.
- **Medição de visitas ao site:** os registros de cada visita ficam no Google Analytics por 14 meses, ligados ao cookie de medição do navegador. Esse prazo permite comparar um período com o mesmo período do ano anterior. Depois, o Google Analytics apaga esses registros e mantém só os números somados dos relatórios, como a quantidade de visitas e de vezes que cada página foi vista. Os cookies de medição duram até 2 anos no seu navegador, ou até você recusar ou apagá-los.

## 8. Seus direitos (LGPD, art. 18)

Você pode pedir, a qualquer momento:

- a confirmação de que tratamos dados seus;
- o acesso a esses dados;
- a correção de dados incompletos, errados ou desatualizados;
- a anonimização, o bloqueio ou a eliminação de dados desnecessários ou excessivos;
- a portabilidade dos dados;
- a eliminação dos dados tratados com o seu consentimento;
- a informação sobre com quem compartilhamos dados;
- a informação sobre a possibilidade de não dar consentimento e o que acontece nesse caso;
- a revogação do consentimento;
- a oposição a um tratamento feito sem consentimento.

Você também pode reclamar à **Agência Nacional de Proteção de Dados (ANPD)**.

Na prática:

- o que está no seu celular você controla direto: permissões nas configurações do aparelho, "Sair da conta" no aplicativo, com a opção de apagar também os dados do aparelho, ou a desinstalação;
- o que temos são os e-mails que você nos enviou. Podemos mostrar, corrigir ou apagar;
- para os dados que estão no OpenStreetMap ou nos outros serviços do item 4.2, o pedido deve ser feito a cada um deles, que são os responsáveis por esses dados.

Pedidos para nós: **contato@relaxenabica.com.br**. Respondemos em até 15 dias.

## 9. Idade mínima

O aplicativo é **destinado a maiores de 18 anos** e não é direcionado a crianças nem a adolescentes. **Menores de 18 anos não devem usar o aplicativo.**

O aplicativo não verifica a idade de quem usa. Se soubermos que recebemos um e-mail de uma pessoa menor de 18 anos, apagaremos a mensagem.

## 10. Segurança

- A comunicação com os serviços é feita por conexão cifrada (HTTPS).
- O login usa o padrão OAuth 2.0 com PKCE.
- A chave de acesso entregue pelo OpenStreetMap fica guardada só no seu aparelho, numa área que outros aplicativos não conseguem ler.
- O código é aberto, com licença GNU GPL versão 3. O código do site já está em <https://github.com/willianlazaro/relaxe-na-bica>. O do aplicativo será publicado no mesmo endereço no lançamento, para que qualquer pessoa possa auditá-lo.

Nenhum sistema é totalmente seguro. Se soubermos de um incidente que possa causar risco ou dano relevante, avisaremos pelos canais do projeto e à ANPD, quando a lei exigir.

## 11. Mudanças nesta política

Se a política mudar, a nova versão será publicada nesta mesma página, com a data atualizada. Mudanças importantes serão avisadas nas notas de atualização do aplicativo.

## 12. Contato

Dúvidas, pedidos e reclamações sobre esta política: **contato@relaxenabica.com.br**
