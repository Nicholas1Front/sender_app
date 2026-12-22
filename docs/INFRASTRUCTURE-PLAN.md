# Plano de infraestrutura e implementação

## 1. Objetivo
Preparar o Sender App para que um clone limpo inicie frontend, backend, PostgreSQL e Redis com Docker Compose. A referência de organização é o services_api, adaptada ao projeto.

Socket.IO, logs estruturados, segurança HTTP, Prisma e cache serão previstos desde o início, mas a implementação funcional ocorrerá por etapas. RabbitMQ fica fora do Compose do MVP.

## 2. Serviços

| Serviço | Responsabilidade |
|---|---|
| frontend | React, TypeScript, Vite |
| backend | Express, REST, Socket.IO e regras |
| postgres | Persistência relacional |
| redis | Cache e dados temporários |
| migrate | Aplicar migrations versionadas e encerrar |

## 3. Estrutura do backend

```text
backend/src/
├── config/
│   ├── env.ts
│   ├── prisma.ts
│   ├── redis.ts
│   └── socket.ts
├── middlewares/
│   ├── authenticate.ts
│   ├── error-handler.ts
│   └── rate-limit.ts
├── modules/
│   ├── auth/
│   ├── users/
│   ├── conversations/
│   └── messages/
├── sockets/
│   ├── socket-auth.ts
│   └── register-socket-handlers.ts
├── shared/
│   ├── errors/
│   └── logger/
├── app.ts
└── server.ts
```

Cada módulo terá somente as camadas necessárias: routes, schemas, controllers, services e repositories.

### app.ts
Configura Express, Helmet, CORS, parsers e limite de payload, pino-http, rate limit, rotas, 404 e middleware central de erros. Não abre portas.

### server.ts
Valida configuração, conecta dependências, cria servidor HTTP a partir do Express, anexa Socket.IO, registra handlers, inicia listener e trata SIGTERM/SIGINT para fechar HTTP, Socket.IO, Redis e Prisma.

### Erros
Classe de erro de aplicação com mensagem pública, status HTTP e código estável. Controllers não repetem try/catch genérico. Middleware central padroniza respostas e registra falhas sem vazar detalhes em produção.

### Logs
Pino + pino-http. Logs JSON com timestamp, nível, requestId, método, rota, status e duração. Redigir Authorization, cookies, senhas, tokens, chaves e conteúdo de mensagens. Não registrar corpos privados por padrão.

### Segurança HTTP
Helmet, CORS com allowlist, rate limit geral e específico para autenticação, Zod, limite de payload, JWT em HTTP e handshake Socket.IO. Toda operação verifica participação, estado da conversa e bloqueios.

## 4. Frontend
Estrutura inicial em frontend/src: app, api, components, modules (auth/users/conversations/messages), hooks, lib e main.tsx.

Axios centralizado para HTTP; TanStack Query para consultas, paginação e invalidação; cliente Socket.IO centralizado e integrado à autenticação. Eventos atualizam/invalidate queries. URLs VITE_API_URL e VITE_SOCKET_URL são públicas e acessíveis pelo navegador; nunca colocar segredos em VITE_*.

## 5. Prisma e migrations
- Schema e migrations em backend/prisma.
- Gerar Prisma Client durante build/desenvolvimento.
- Criar migration com `prisma migrate dev --name nome`.
- Aplicar migrations versionadas com `prisma migrate deploy`.
- Compose terá serviço migrate que aguarda PostgreSQL saudável, aplica migrations e termina.
- Backend depende de migrate concluído com sucesso.
- Não executar migrate dev em todo boot.
- Não usar db push como fluxo permanente.

A migration inicial precisa estar versionada para que um clone novo consiga preparar o banco automaticamente.

## 6. Redis e cache
Configurar cliente centralizado e healthcheck, mas não espalhar cache por todos os repositories. Para cada caso:
1. escolher consulta repetida;
2. justificar benefício;
3. definir chave e TTL;
4. definir invalidação após mutações;
5. testar hit, miss, expiração e indisponibilidade.

Se Redis ficar indisponível, consultas essenciais devem funcionar sem cache sempre que possível. Mensagens nunca existirão exclusivamente no Redis.

Rate limit pode iniciar com store em memória para instância única. Múltiplas instâncias exigem store compartilhado Redis.

## 7. Socket.IO
Anexar ao servidor HTTP do Express; validar JWT no handshake; associar identidade ao socket; validar eventos; autorizar rooms; chamar services; persistir mensagem antes de emitir; usar ACK; recuperar mensagens perdidas pelo histórico REST.

Redis Adapter não será necessário em instância única. Avaliar apenas ao escalar para múltiplas instâncias.

## 8. Docker Compose e clone
Compose deve iniciar PostgreSQL e Redis, aguardar healthchecks, executar migrations, iniciar backend e frontend e persistir dados em volumes nomeados.

```bash
git clone https://github.com/Nicholas1Front/sender_app.git
cd sender_app
cp .env.example .env
docker compose up --build
```

PowerShell:
```powershell
Copy-Item .env.example .env
docker compose up --build
```

Pacotes independentes terão seus próprios lockfiles. Instalação local opcional:
```bash
cd backend && npm ci
cd ../frontend && npm ci
```
Docker Compose será o caminho recomendado; execução local exige PostgreSQL, Redis e variáveis acessíveis.

## 9. Ordem de implementação

### Fase 1 — esqueleto
Criar frontend/backend, package.json e lockfiles, versões compatíveis, .gitignore, .dockerignore, .env.example, Dockerfiles e compose.yaml. Subir serviços vazios e validar healthchecks.

### Fase 2 — backend básico
Configurar TypeScript/scripts, env com Zod, Pino, app.ts/server.ts, Helmet, CORS, rate limit, limite JSON, middleware de erro e healthcheck. Validar logs e encerramento gracioso.

### Fase 3 — banco e Redis
Configurar Prisma 7 com adapter PostgreSQL compatível com a versão escolhida, schema, migration inicial, serviço migrate e cliente Redis.

### Fase 4 — Socket.IO preparado
Anexar ao servidor HTTP, configurar origem e JWT no handshake, criar evento autenticado de teste e testar conexão/desconexão. Sem Redis Adapter nesta etapa.

### Fase 5 — frontend básico
Criar React/Vite/TS, Tailwind, Axios, TanStack Query e cliente Socket.IO isolado. Criar tela inicial ou health/status.

### Fase 6 — validação do clone
Executar `docker compose config`, build, `docker compose up --build`, conferir healthchecks e migrations, testar frontend/API/PostgreSQL/Redis/handshake, reiniciar e verificar persistência. Repetir em clone limpo.

## 10. Critério de conclusão
Clone limpo precisa somente de Docker/Compose e configuração do .env; dependências são instaladas por lockfiles; PostgreSQL e Redis ficam saudáveis; migrations são aplicadas; frontend/backend iniciam; API e Socket.IO são acessíveis pelo navegador; logs não expõem dados sensíveis; dados persistem ao recriar containers sem remover volumes.
