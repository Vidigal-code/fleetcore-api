# fleetcore-api documentation

## 🇧🇷 Descrição em Português

<details>
<summary><strong>Ver detalhes</strong></summary>

Contrato da documentação: **GitPageDocs 0.0.33**. Versão da documentação da aplicação: **1.0.0**.

O workflow existente do Pages compila o visualizador a partir da tag `v0.0.33` e publica por push ou execução manual do workflow.

A configuração raiz mantém a identidade do projeto, o tema e o histórico de versões. Os recursos oficiais de layout estão fixados em `v0.0.33`. Os arquivos Markdown, os catálogos de rotas e os textos da interface permanecem nesta pasta.

As páginas PT/EN/ES descrevem RabbitMQ, recibo confirmado antes da operação, worker MongoDB e geração de cache transacional no SQL Server. Consulte as limitações de entrega no guia do projeto.

### Leitura e edição

- Comece pelo [contexto do projeto](docs/versions/1.0.0/pt/project-guide.md) ou pelo [guia em inglês](docs/versions/1.0.0/en/project-guide.md).
- Consulte a [referência do código-fonte](docs/versions/1.0.0/pt/source-reference.md) para encontrar as dependências declaradas, os scripts, as rotas da API e os nomes das configurações.
- Mantenha as rotas em português, inglês e espanhol sincronizadas em `docs/versions/1.0.0/config.json`.
- Valide o JSON, os links Markdown e os destinos das rotas antes de publicar. Nunca copie arquivos privados de ambiente para a documentação.

### Ferramentas

Node.js 20 ou superior. Consulte a versão exata da CLI sem regenerar o conteúdo do projeto:

```sh
npx --yes --package @gitpagedocs/cli@0.0.33 gitpagedocs version
```

A estrutura genérica gerada serve como modelo, não como atualizador dos textos específicos do projeto. Revise e incorpore os padrões explicitamente. `--push`, `deploy` e `pages deploy` publicam alterações. O workflow existente do Pages também publica por push ou execução manual.

Documentação do runtime: [GitPageDocs v0.0.33](https://github.com/Vidigal-code/git-page-docs/blob/v0.0.33/cli/README.md).

### Família de tema fixa e modo claro/escuro

`HideThemeSelector: true` oculta o seletor completo de temas e mantém a família selecionada por `ThemeDefault`. A alternância entre os modos claro e escuro continua disponível quando essa família possui um par válido. Um tema diferente informado pela URL ou pelo armazenamento do navegador não pode substituir a família fixa.

`ThemeModeDefault` define o modo inicial de fallback. Um modo válido informado por `modetheme=light` ou `modetheme=dark` na URL, um modo salvo ou o controle acionado pelo leitor pode selecionar o modo claro ou escuro dentro dessa família. O modo selecionado é mantido ao recarregar a página e ao navegar pelos documentos. Em telas estreitas, abra Menu para acessar o controle padrão. Sem um par válido, o controle é omitido.

As duas entradas no catálogo de layouts devem habilitar `supportsLightAndDarkModes`, compartilhar o mesmo valor não vazio de `supportsLightAndDarkModesReference` e declarar valores opostos de `mode` (`light` e `dark`). Este projeto usa o catálogo oficial com pares; preserve sua família e suas preferências ao atualizar as versões fixadas do runtime ou dos layouts.

### Configuração dos layouts

As configurações de layout usam o catálogo oficial `gitpagelayouts/config.json`, que contém `base`, `layouts` e `fallbackLayoutIds`. Os recursos originais `gitpagelayouts/templates/`, `gitpagelayouts/docs/` e `gitpagelayouts/README.md` continuam disponíveis. `pnpm run layouts:sync` regenera os templates e a documentação dos layouts a partir desse catálogo.

### Integração SQL Server de teste

Para habilitar os seis cenários reais de migração em `test:cov:all`, configure `SQL_TEST_HOST`, `SQL_TEST_PORT` e `SQL_TEST_PASSWORD_FILE`. O último valor é o caminho absoluto de um arquivo privado contendo somente a senha do usuário `sa` da instância SQL Server de teste; restrinja a leitura desse arquivo e mantenha-o fora do repositório. Sem `SQL_TEST_PASSWORD_FILE`, essa suíte é ignorada, não aprovada. Redis, RabbitMQ e MongoDB de teste continuam necessários conforme as demais variáveis de integração.

Use uma instância dedicada a testes, nunca produção. A suíte cria o banco exclusivo `fleetcore_bonus_model`, recria suas tabelas entre cenários e exclui o banco ao terminar. Ela não reutiliza um banco existente com esse nome. Os workflows já configuram as variáveis e o arquivo privado; localmente, exporte os valores no terminal antes de executar, a partir da raiz do repositório:

```sh
export SQL_TEST_HOST=127.0.0.1
export SQL_TEST_PORT=1433
export SQL_TEST_PASSWORD_FILE=/absolute/private/sql-test-password
npm --prefix backend run test:cov:all
```

</details>

## 🇺🇸 English Description

<details>
<summary><strong>View details</strong></summary>

Documentation contract: **GitPageDocs 0.0.33**. Application documentation version: **1.0.0**.

The existing Pages workflow builds the viewer from tag `v0.0.33` and publishes on push or manual workflow dispatch.

The root configuration retains project identity, theme and version history. Official layout assets are pinned to `v0.0.33`. Markdown, route catalogs and interface strings remain in this folder.

PT/EN/ES pages describe RabbitMQ, confirmed receipts before operations, the MongoDB worker and transactional SQL Server cache generation. See delivery limitations in the project guide.

### Reading and editing

- Start with [project context](docs/versions/1.0.0/pt/project-guide.md) or the [English guide](docs/versions/1.0.0/en/project-guide.md).
- Check [source reference](docs/versions/1.0.0/en/source-reference.md) for declared dependencies, scripts, API routes and configuration names.
- Keep Portuguese, English and Spanish routes synchronized in `docs/versions/1.0.0/config.json`.
- Validate JSON, Markdown links and route destinations before publishing. Never copy private environment files into documentation.

### Toolchain

Node.js 20 or later. Inspect the exact CLI version without regenerating project content:

```sh
npx --yes --package @gitpagedocs/cli@0.0.33 gitpagedocs version
```

The generic scaffold is a template, not an updater for project-specific prose. Review and merge defaults explicitly. `--push`, `deploy` and `pages deploy` publish changes. The existing Pages workflow also publishes on push or manual dispatch.

Runtime documentation: [GitPageDocs v0.0.33](https://github.com/Vidigal-code/git-page-docs/blob/v0.0.33/cli/README.md).

### Fixed theme family and light/dark mode

`HideThemeSelector: true` hides the full theme picker and keeps the family selected by `ThemeDefault`. It still allows light/dark switching when that family has a valid pair. A different theme from the URL or browser storage cannot replace the fixed family.

`ThemeModeDefault` is the initial fallback. A valid mode from `modetheme=light` or `modetheme=dark` in the URL, a saved mode, or the reader’s toggle can select light/dark within that family. The selected mode survives reloads and document navigation. On narrow screens, open Menu to reach the standard control. Without a valid pair, the control is omitted.

Both entries in the layout catalog must enable `supportsLightAndDarkModes`, share the same nonempty `supportsLightAndDarkModesReference`, and declare opposite `mode` values (`light` and `dark`). This project uses the official paired catalog; keep its family and preferences when updating runtime or layout pins.

### Layout configuration

Layout settings use the official `gitpagelayouts/config.json` catalog, which contains `base`, `layouts` and `fallbackLayoutIds`. The upstream `gitpagelayouts/templates/`, `gitpagelayouts/docs/` and `gitpagelayouts/README.md` remain available. `pnpm run layouts:sync` regenerates templates and layout documentation from that catalog.

### SQL Server test integration

To enable the six real migration scenarios in `test:cov:all`, configure `SQL_TEST_HOST`, `SQL_TEST_PORT` and `SQL_TEST_PASSWORD_FILE`. The last value is the absolute path to a private file containing only the test SQL Server instance’s `sa` password; restrict file access and keep it outside the repository. Without `SQL_TEST_PASSWORD_FILE`, this suite is skipped, not passed. Test Redis, RabbitMQ and MongoDB remain required through the other integration variables.

Use an instance dedicated to testing, never production. The suite creates its exclusive `fleetcore_bonus_model` database, recreates its tables between scenarios and drops the database on completion. It does not reuse an existing database with that name. Workflows already configure these variables and the private file; locally, export the values in your terminal before running from the repository root:

```sh
export SQL_TEST_HOST=127.0.0.1
export SQL_TEST_PORT=1433
export SQL_TEST_PASSWORD_FILE=/absolute/private/sql-test-password
npm --prefix backend run test:cov:all
```

</details>
