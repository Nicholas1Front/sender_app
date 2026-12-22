# Ambiente de desenvolvimento e convenções

## 1. Objetivo
O projeto deverá funcionar em Windows, Linux e macOS com Docker Desktop/Engine e Docker Compose. Não será necessário instalar PostgreSQL ou Redis diretamente na máquina.

## 2. Organização dos pacotes
Frontend e backend serão aplicações independentes:
- `frontend/package.json` e `frontend/package-lock.json`;
- `backend/package.json` e `backend/package-lock.json`.

Não adotaremos npm workspaces inicialmente. Essa escolha segue o padrão conhecido do services_api e mantém cada aplicação simples. Dockerfiles instalarão dependências com `npm ci` usando lockfiles versionados.

## 3. Inicialização desejada

```bash
git clone https://github.com/Nicholas1Front/sender_app.git
cd sender_app
cp .env.example .env
docker compose up --build
```

No PowerShell:
```powershell
Copy-Item .env.example .env
docker compose up --build
```

O fluxo só será considerado pronto após Dockerfiles/Compose implementados, dependências instaladas, PostgreSQL/Redis saudáveis, migrations versionadas aplicadas e frontend/backend iniciados. A migration inicial precisa estar commitada.

## 4. Serviços Docker

| Serviço | Responsabilidade | Porta local sugerida |
|---|---|---:|
| frontend | Vite/React | 5173 |
| backend | Express + Socket.IO | 3000 |
| postgres | Banco de dados | 5432 |
| redis | Cache | 6379 |
| migrate | Aplicar migrations e encerrar | — |

Portas configuráveis. Em produção, não publicar PostgreSQL e Redis na internet.

## 5. Convenções Docker
- `compose.yaml` na raiz.
- Dockerfile próprio para frontend e backend.
- Usar imagem Node LTS explícita e compatível; Node 24 Alpine é referência inicial do services_api, a confirmar.
- Fixar versões de PostgreSQL e Redis, sem usar `latest`.
- Volumes nomeados para dados do PostgreSQL.
- Healthchecks no PostgreSQL e Redis.
- Serviço migrate aguarda PostgreSQL saudável; backend aguarda migrations concluídas.
- Volumes de desenvolvimento não devem ocultar `node_modules`.
- `.dockerignore` exclui node_modules, builds, cobertura, .git e .env.
- Não copiar segredos para imagens.
- Logs em stdout/stderr.

## 6. Variáveis de ambiente previstas

| Variável | Uso |
|---|---|
| `NODE_ENV` | Ambiente do backend |
| `API_PORT` / `WEB_PORT` | Portas |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Banco local |
| `DATABASE_URL` | Conexão Prisma dentro do container |
| `REDIS_URL` | Conexão Redis |
| `JWT_SECRET` | Segredo JWT |
| `MESSAGE_ENCRYPTION_KEY` | Chave de mensagens, se adotada criptografia no backend |
| `CLIENT_ORIGIN` | Origem CORS |
| `VITE_API_URL` | URL API acessível pelo navegador |
| `VITE_SOCKET_URL` | URL Socket.IO acessível pelo navegador |
| `LOG_LEVEL` | Nível Pino |

Variáveis VITE_* são públicas e nunca podem conter segredos. O backend usa hostnames internos do Compose (ex.: postgres); o navegador usa localhost ou host configurado. O navegador não resolve o nome de serviço backend.

O .env real, tokens e chaves nunca serão versionados.

## 7. Scripts esperados
Backend: `dev`, `build`, `start`, `typecheck`, `test`, `prisma:generate`, `db:migrate:dev`, `db:migrate:deploy`, `db:studio`.

Frontend: `dev`, `build`, `lint`, `preview`.

Os scripts definitivos serão documentados depois de implementados; não apresentar comandos inexistentes como funcionais.

## 8. Fluxo de migrations
1. Alterar `backend/prisma/schema.prisma`.
2. Executar `prisma migrate dev --name descricao`.
3. Revisar migration criada.
4. Gerar Prisma Client e testar.
5. Versionar schema e migration juntos.

Clone/ambiente existente aplica migrations versionadas com `prisma migrate deploy`. Não usar `prisma db push` como fluxo normal.

## 9. Comandos úteis
- `docker compose config`: validar Compose.
- `docker compose ps`: estado dos serviços.
- `docker compose logs -f backend`: logs backend.
- `docker compose logs -f frontend`: logs frontend.
- `docker compose down`: parar/remover containers e rede.
- `docker compose down -v`: também remove volumes e apaga dados persistidos; usar com cuidado.

## 10. Checklist de conclusão
- [ ] Compose valida.
- [ ] .env.example contém variáveis obrigatórias.
- [ ] .env e segredos no .gitignore.
- [ ] Dockerfiles independentes e lockfiles.
- [ ] PostgreSQL/Redis com healthchecks.
- [ ] Migrations aplicadas antes do backend.
- [ ] Prisma Client gerado corretamente.
- [ ] Express e Socket.IO compartilham servidor HTTP.
- [ ] CORS e origem Socket.IO configurados.
- [ ] Helmet, rate limit, autenticação e middleware de erro.
- [ ] Logs sem dados sensíveis.
- [ ] Browser alcança API e Socket.IO.
- [ ] Banco persiste ao recriar containers.
- [ ] Clone limpo inicia conforme README.
