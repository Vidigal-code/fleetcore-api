# fleetcore-api: Contexto e fluxos do projeto

Node.js 22+, TypeScript 5.9, NestJS 11, TypeORM 0.3, SQL Server, Redis/BullMQ e MongoDB. Frontend Next.js 16/React 19, TanStack Query e Redux. Módulos separam domínio, aplicação, persistência e HTTP. O worker de auditoria é independente da API. Cache de veículos é obrigatório; eventos internos sem consumidores e políticas genéricas de resiliência foram removidos.

GitPageDocs **0.0.33** · 1.0.0 · 2026-11-29

[Rastreabilidade do desafio](02-requisitos.md)

## Contexto

Gestão de frota com marcas, modelos, veículos, usuários, sessão e auditoria. O frontend permite consultar e administrar os registros conforme permissões. SQL Server mantém o domínio relacional; MongoDB mantém auditoria; Redis com BullMQ atendem cache, controles operacionais e mensageria.

## Stack e arquitetura


```mermaid
flowchart LR
  UI[Next.js] --> API[NestJS API]
  API --> SQL[SQL Server]
  API --> Cache[Redis]
  API --> Broker[Redis BullMQ]
  Broker --> Worker[Audit worker]
  Worker --> Mongo[MongoDB]
```

## Fluxos completos

1. /api/auth/register exige JWT de administrador para criar usuário; /api/auth/login valida credenciais e emite JWT com contexto de sessão. /api/auth/me consulta perfil; update/profile e update/password modificam dados; logout invalida sessionId. O JWT não é a única fonte de validade: a sessão também é verificada. Endpoints e decorators de permissão estão na referência do código.

2. Marca e modelo são cadastros independentes; marca é opcional no modelo, e veículo exige modelo. Nomes, placa, chassi e renavam possuem regras de unicidade; restrições do banco protegem gravações concorrentes. Excluir modelo com veículos retorna 409 e preserva a frota. Excluir marca remove apenas o vínculo dos modelos. PATCH de modelo com `brandId: null` remove a marca; campo omitido preserva o vínculo. UUIDs inválidos, nomes acima de 120 caracteres e ano fracionário retornam 400. Ano inteiro: 1900 a 2100.

3. Leituras usam RepositoryCacheService com TTL configurável. Após commit SQL, gravações de veículos trocam as gerações dos caches de lista e detalhe; uma leitura iniciada antes da invalidação não repovoa a geração atual. Entradas antigas expiram pelo TTL, sem SCAN ou locks. Alterar/remover marca também invalida buscas afetadas. SQL e Redis não compartilham transação: falha na invalidação pode ocorrer após o commit; confira o estado antes de repetir uma gravação.

4. Ao finalizar a resposta HTTP, o middleware enfileira auditoria no Redis/BullMQ sem bloquear a resposta. A API não conecta ao MongoDB. O worker inicia o consumo após preparar o índice único e aguarda o upsert por `eventId` antes de concluir o job. Erros transitórios recebem retry exponencial limitado; payload inválido ou erro permanente vai para `failed`, a DLQ retida. Falha antes do enqueue pode perder o evento e gera log; não há transação distribuída nem retry automático da gravação HTTP.

## Dados, segurança e limites

JWT, permissões, sessões e RateLimitGuard Redis protegem as rotas de negócio. Configure rate limiting por `RATE_LIMIT_*`. A API não implementa replay/idempotência HTTP; a deduplicação por `eventId` pertence à auditoria. Senhas preservam seus caracteres e espaços; texto comum é normalizado sem codificação HTML na entrada. React escapa texto na saída. A troca de senha revoga a sessão atual. Contratos e validações canônicos ficam no backend; regenere os schemas do frontend com `npm run export:schemas`.

## Execução, testes e operação

Copie envexample.txt para .env; Compose sobe SQL Server/inicializador, Redis, Mongo, API, audit-worker e frontend. Suba ambos os processos backend para o fluxo assíncrono. Use scripts generate:openapi/export:schemas/generate:client com API disponível; generate:client referencia docs-json em localhost:3000. Rode backend test/test:e2e/build e frontend test/test:e2e/lint/build conforme dependências do harness. Para lista antiga, confira invalidação/TTL; auditoria ausente, worker/Redis/DLQ/Mongo; 401 após login, sessão/Redis/segredo. O exemplo de proxy em infra/nginx é separado do Compose e precisa ser adaptado ao ambiente.

## Referência completa

Dependências, comandos, endpoints, variáveis, contratos e testes estão na [referência do código](?menu=pt&lang=pt&id=19).

## Fontes verificáveis

- [backend/src/modules/fleet/application/vehicles.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/fleet/application/vehicles.service.ts)

- [backend/src/modules/auth/interfaces/http/auth.controller.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/auth/interfaces/http/auth.controller.ts)

- [backend/src/modules/audit/audit.service.ts](https://github.com/Vidigal-code/fleetcore-api/blob/main/backend/src/modules/audit/audit.service.ts)



- [docker-compose.yml](https://github.com/Vidigal-code/fleetcore-api/blob/main/docker-compose.yml)

## Navegação da documentação com GitPageDocs 0.0.33

Este guia descreve o runtime GitPageDocs **0.0.33**. A versão documental deste projeto continua **1.0.0**. Atualizar o texto e a configuração não atualiza, por si só, o runtime publicado pelo workflow.

### Índice por tags

Em `gitpagedocs/docs/versions/1.0.0/config.json`, cada item de `routes-md` usa `RouteguideBrand: true` e `RouteGuideTags: ["h1", "h2", "h3"]`. O índice mantém os três primeiros níveis de títulos; os demais títulos continuam no documento. A grafia das propriedades diferencia maiúsculas e minúsculas.

```json
{ "RouteguideBrand": true, "RouteGuideTags": ["h1", "h2", "h3"] }
```

Omitir `RouteGuideTags` preserva o comportamento legado, com `h1` até `h6`. Uma lista vazia (`[]`) remove as entradas automáticas por tag; marcadores explícitos configurados em `markdownMarkers.items` ainda podem compor o índice.

Para incluir outros elementos, acrescente nomes de tags permitidas pelo sanitizador, por exemplo `"p"`, `"blockquote"`, `"pre"`, `"table"`, `"img"`, `"details"` ou `"summary"`. Não existe curinga: `"*"`, tags perigosas e entradas inválidas são ignorados com diagnóstico. Incluir `p`, `li`, `div` ou `span` pode gerar muitas entradas; prefira somente as tags úteis para a leitura.

Os rótulos usam título, texto alternativo ou texto do elemento. Elementos vazios como `br`, `hr`, `img` e `input` podem usar o nome da tag. IDs automáticos são estáveis, únicos e separados por bloco. Use `markdownMarkers.items` quando precisar escolher uma ocorrência, definir rótulo próprio ou aplicar um destaque específico.

### Rolagem, telas pequenas e dobráveis

Com a rolagem do índice desbloqueada, o item ativo é centralizado, inclusive ao navegar por Anterior/Próximo. O cadeado preserva a posição escolhida manualmente no índice. Isso permite consultar outra parte do índice sem que o acompanhamento automático reposicione a lista.

Ao validar em celular, confira o menu recolhido, alvos de toque, foco por teclado, tabelas e blocos de código com rolagem horizontal. Em dispositivos dobráveis, repita a navegação com a tela dobrada e aberta, nas duas orientações, e confirme que o item ativo permanece acessível após a mudança de largura. Use o controle de pausa quando houver efeitos animados e respeite a preferência de movimento reduzido.

O GitPageDocs 0.0.30 usa `performance.mode: "auto"` nos efeitos dos temas: reduz moderadamente a densidade no desktop e usa um orçamento menor abaixo de 768px, mantendo as camadas do tema. Partículas ocultas ficam pausadas e retomam a mesma fase ao mudar a largura. Para manter a densidade completa, mescle `site.backgroundEffects.overrides.performance: { "mode": "full" }` em `gitpagedocs/config.json`; a mesma opção pode ser definida em `site.backgroundEffects.themes[themeId].performance`. Um override explícito de `layers` mantém a contagem completa quando não há mode definido nos overrides. Use `"auto"` explicitamente para aplicar o orçamento também às camadas personalizadas.

## Família de tema fixa e modo claro/escuro

`HideThemeSelector: true` oculta o seletor completo de temas e mantém a família escolhida por `ThemeDefault`. A alternância claro/escuro continua disponível quando essa família possui um par válido. Um tema diferente vindo da URL ou do armazenamento do navegador não substitui a família fixa.

`ThemeModeDefault` é o fallback inicial. Um modo válido em `modetheme=light` ou `modetheme=dark` na URL, um modo salvo ou o botão do leitor pode selecionar claro/escuro dentro dessa família. O modo escolhido permanece após recarregar e navegar entre documentos. Em telas estreitas, abra Menu para acessar o controle padrão. Sem um par válido, o controle não aparece.

As duas entradas do catálogo de layouts devem habilitar `supportsLightAndDarkModes`, compartilhar o mesmo `supportsLightAndDarkModesReference` não vazio e declarar valores opostos de `mode` (`light` e `dark`). Este projeto usa o catálogo oficial com pares; preserve sua família e preferências ao atualizar os pins do runtime ou dos layouts.

## Altura do guia lateral desktop

Em telas desktop com mais de 1024 pixels CSS, o guia lateral termina após o último item, sem se estender até o fim do artigo. Desde a 0.0.25, ele pode crescer até a altura disponível da janela abaixo do cabeçalho antes de precisar de rolagem interna. Esse layout lateral tem prioridade sobre `TocScrollMaxHeightDesktop`; o guia centralizado acima do conteúdo e os layouts de até 1024 pixels mantêm suas regras anteriores de dimensionamento. Uma pequena barra na cor do item ativo acompanha a seção marcada durante a rolagem. O indicador usa o acompanhamento de seções existente, sem animação contínua. No GitPageDocs 0.0.26, os guias laterais ganham mais 0.5rem de espaço abaixo do cabeçalho (8px com a fonte raiz padrão) e mantêm 1rem abaixo do cartão no limite da viewport. Esse ajuste vale somente acima de 1024 pixels CSS; os layouts menores são preservados.

## Leitura e controles no GitPageDocs 0.0.29

- **0.0.27 — código-fonte:** quando há um contêiner Source code configurado, listas longas de arquivos e prévias rolam dentro dele, limitado à altura disponível da janela. A atualização do runtime não adiciona essa rota automaticamente.
- **0.0.28 — guia do documento:** o espaço entre os itens e a barra de rolagem é de 1.5rem (24 pixels CSS com a fonte raiz padrão). Em Chromium/WebKit compatíveis, a barra lateral tem 4px, trilho transparente e indicador discreto na cor do tema; outros navegadores usam a barra fina nativa, conforme suporte e preferências de acessibilidade.
- **0.0.29 — navegação do Markdown:** Anterior, Próximo e Voltar ao topo ficam dentro do contêiner, após o conteúdo, com 8px de separação no fluxo normal. O texto, tabelas e demais elementos não ficam cobertos. Os controles seguem o padrão visual de copiar/baixar: 36 × 36px no desktop, 6px entre botões e altura mínima de 44px em dispositivos com ponteiro de toque. O botão de topo continua condicionado às opções de `site.backToTop` e à altura da página.

O alinhamento continua configurável em `gitpagedocs/config.json`, por `site.documentNavigation.position`: `left`, `center` ou `right`. Este projeto mantém `center`. O modo foco usa o olho enquadrado `LuScanEye`, distinto de tela cheia; o rótulo acessível permanece disponível e ícones personalizados continuam aceitos em `site.icons.FocusMode`.

Ao validar, abra documentos longos e curtos, navegue até o primeiro e o último, confira os limites desabilitados e use Tab/Enter para voltar ao topo. Repita em desktop e tela de toque, nos três alinhamentos. A versão dos documentos da aplicação continua `1.0.0`.

## Arquivos de código fonte e navegação da árvore no GitPageDocs 0.0.30

Desde a 0.0.30, Código fonte reconhece arquivos UTF-16LE e UTF-16BE pela marca de ordem de bytes (BOM). O visualizador remove a marca inicial e preserva acentos, texto de alfabetos não latinos e emoji. Arquivos sem BOM de UTF-16 continuam sendo decodificados como UTF-8, incluindo arquivos UTF-8 com BOM. Isso corrige a exibição de arquivos como um `.gitignore` em UTF-16 sem alterar o arquivo do repositório.

A árvore de arquivos permite rolagem horizontal e vertical e exibe os nomes completos de arquivos e pastas. Clicar na linha de uma pasta expande ou recolhe seus itens sem trocar o arquivo aberto nem o endereço atual. A listagem central, os caminhos de navegação e os resultados de pastas filtrados continuam permitindo navegar pelos diretórios. Confira nomes longos e pastas com vários níveis nas duas direções de rolagem; abrir e fechar uma pasta repetidamente deve preservar o arquivo selecionado e o endereço.

O visualizador não tenta adivinhar a codificação de arquivos UTF-16 sem BOM nem adiciona rotas de Código fonte automaticamente. Onde essa visualização estiver configurada, abra um `.gitignore` UTF-16 válido pela lista de diretórios e confira se `node_modules/` está legível. Confira também nomes ou conteúdos de arquivo com acentos, emoji e a volta ao diretório no desktop e no celular. A versão documental continua `1.0.0`.

## Operação da auditoria e DLQ

`AUDIT_MAX_ATTEMPTS` inclui a primeira tentativa; `AUDIT_RETRY_DELAY_MS` é a base do backoff exponencial. Jobs definitivos permanecem em `failed` com `removeOnFail: false`: a DLQ é o estado nativo do BullMQ, sem transferência para outra fila. Após corrigir a causa, consulte o job e execute `job.retry()` pela API BullMQ. Não repita o cadastro HTTP para recuperar auditoria. Monitore profundidade, idade dos jobs e capacidade Redis.

Entrega é pelo menos uma vez: índice único e upsert por `eventId` evitam duplicação. Redis usa AOF e `noeviction`; planeje backups e capacidade. AOF padrão não garante perda zero em falha de máquina. SQL e Redis não compartilham transação: eventos não recebidos pela fila não têm entrega garantida. Falhas de publicação precisam permanecer observáveis nos logs.

Copie `envexample.txt` para `.env` e configure `SQLSERVER_PASSWORD`, `JWT_SECRET` e `ADMIN_PASSWORD`. Seed: `aivacol`, com a senha configurada. Fora do Compose use localhost para SQL/Redis/Mongo. `NEXT_PUBLIC_API_URL` precisa ser acessível pelo navegador; as variáveis públicas são definidas no build.

Execute testes, lint, typecheck e build conforme README. SonarQube usa `sonar-project.properties` e LCOV. Análise de snippets não equivale à aprovação do Quality Gate completo.
