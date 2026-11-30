# Fleetcore Web

## 🇧🇷 Descrição em Português

<details>
<summary><strong>Ver detalhes</strong></summary>

Frontend do fleetcore-api com Next.js 16.4.6, React 19.2, TypeScript, Redux Toolkit para autenticação e TanStack Query para os dados da frota. A estrutura existente organiza páginas em `app`, formulários em `features`, recursos em `entities` e composições em `widgets`.

### Executar

```sh
npm ci
npm run dev -- --port 3001
```

A API deve estar acessível pelo navegador em `http://localhost:3000/api`. Use o usuário `aivacol` e a senha definida em `ADMIN_PASSWORD` no backend. O cadastro de usuários é restrito a administradores autenticados pela API; não há cadastro público.

### Configuração

Defina as variáveis em `.env.local` antes do build:

| Variável                        | Finalidade                                              |
| ------------------------------- | ------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`           | URL da API acessível pelo navegador                     |
| `NEXT_PUBLIC_APP_NAME`          | Nome da aplicação                                       |
| `NEXT_PUBLIC_CACHE_TTL_SECONDS` | Tempo em segundos para considerar consultas atualizadas |
| `NEXT_PUBLIC_START_THEME`       | Tema inicial `light` ou `dark`                          |

O Docker Compose passa essas variáveis como argumentos de build. Next.js incorpora variáveis `NEXT_PUBLIC_*` no JavaScript entregue ao navegador; uma mudança exige novo build. Não coloque credenciais nelas. A imagem usa Node.js >=22.13.0, build multistage, saída standalone e usuário sem privilégios. Fontes do sistema permitem compilar sem downloads externos de fontes.

### Requisições e sessão

As consultas repetem no máximo uma vez somente após falha de rede ou erro 5xx. Erros de validação, autorização, cancelamentos e respostas 429 não são repetidos automaticamente. Mutações não têm retry automático, evitando duplicar gravações quando a resposta se perde. As filas RabbitMQ, seus retries e DLQ são responsabilidade do backend.

Um 503 de admissão indica que o broker não confirmou o recibo antes da operação. A interface exibe a falha e mantém os campos; mutations não são repetidas automaticamente.

Um 401 encerra a sessão local. Logout manual e expiração removem o cache de consultas, evitando reutilizar dados de outra sessão. Erros de validação retornados como listas são apresentados em texto.

Após trocar a senha, a sessão atual é encerrada e o usuário volta ao login. Espaços e símbolos fazem parte da senha. Ao escolher um modelo sem marca, o formulário envia `brandId: null`; os seletores acompanham as alterações de marcas e modelos. Excluir um modelo associado a veículos apresenta o conflito 409 retornado pela API.

### Validar

```sh
npm test -- --runInBand
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

Jest e Testing Library verificam componentes, estado de autenticação, retries, limpeza do cache e mensagens de erro. Playwright inicia o frontend e usa respostas HTTP controladas para testar login e listagens; esses testes não substituem a integração com SQL Server, Redis e a API real.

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

Frontend for fleetcore-api with Next.js 16.4.6, React 19.2, TypeScript, Redux Toolkit for authentication, and TanStack Query for fleet data. The existing structure organizes pages in `app`, forms in `features`, resources in `entities`, and compositions in `widgets`.

### Run

```sh
npm ci
npm run dev -- --port 3001
```

The API must be accessible from the browser at `http://localhost:3000/api`. Use the `aivacol` user and the password set in `ADMIN_PASSWORD` on the backend. User registration is restricted to administrators authenticated by the API; there is no public registration.

### Configuration

Set the variables in `.env.local` before building:

| Variable                        | Purpose                                   |
| ------------------------------- | ----------------------------------------- |
| `NEXT_PUBLIC_API_URL`           | API URL accessible from the browser       |
| `NEXT_PUBLIC_APP_NAME`          | Application name                          |
| `NEXT_PUBLIC_CACHE_TTL_SECONDS` | Time in seconds to consider queries fresh |
| `NEXT_PUBLIC_START_THEME`       | Initial theme, `light` or `dark`          |

Docker Compose passes these variables as build arguments. Next.js embeds `NEXT_PUBLIC_*` variables in the JavaScript delivered to the browser; changes require a new build. Do not put credentials in them. The image uses Node.js >=22.13.0, a multistage build, standalone output, and an unprivileged user. System fonts allow builds without external font downloads.

### Requests and session

Queries retry at most once, only after a network failure or a 5xx error. Validation errors, authorization errors, cancellations, and 429 responses are not retried automatically. Mutations have no automatic retry, avoiding duplicate writes when the response is lost. RabbitMQ queues, their retries, and the DLQ are the backend's responsibility.

An admission 503 means the broker did not confirm the receipt before the operation. The interface displays the failure and preserves fields; mutations are not retried automatically.

A 401 ends the local session. Manual logout and expiration clear the query cache, preventing data from another session from being reused. Validation errors returned as lists are displayed as text.

After a password change, the current session ends and the user returns to login. Spaces and symbols are part of the password. Selecting no brand sends `brandId: null`; selectors follow brand and model changes. Deleting a model associated with vehicles displays the 409 conflict returned by the API.

### Validate

```sh
npm test -- --runInBand
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

Jest and Testing Library verify components, authentication state, retries, cache cleanup, and error messages. Playwright starts the frontend and uses controlled HTTP responses to test login and listings; these tests do not replace integration with SQL Server, Redis, and the real API.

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
