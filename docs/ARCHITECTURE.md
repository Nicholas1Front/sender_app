# Arquitetura — monólito modular

## 1. Visão geral
A primeira versão será um monólito modular: uma aplicação backend, uma aplicação frontend e serviços de infraestrutura. Módulos organizam o código, mas não são serviços independentes.

```text
Navegador --REST/HTTP------> Backend (Express)
    |                           |
    +------Socket.IO------------+
                                |
                  +-------------+-------------+
                  |             |             |
               Services     Logger/HTTP   Socket handlers
                  |
             +----+-----+
             |          |
        Repositories   Redis
             |
         PostgreSQL
```

REST atende autenticação, consultas, paginação e operações tradicionais. Socket.IO atende eventos em tempo real. Ambos chamam os mesmos services.

## 2. Módulos
- **auth:** cadastro, login, hash de senha, JWT.
- **users:** perfil, descrição, recado/status e pesquisa.
- **conversations:** solicitações, aceite/recusa, conversa única, participantes e bloqueios.
- **messages:** envio, histórico, paginação, pesquisa e leitura.

## 3. Estrutura proposta

```text
sender_app/
├── backend/
│   ├── src/
│   │   ├── config/              # ambiente, Prisma, Redis, Socket.IO
│   │   ├── middlewares/         # autenticação, erros, rate limit
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── conversations/
│   │   │   └── messages/
│   │   ├── sockets/
│   │   ├── shared/
│   │   │   ├── errors/
│   │   │   └── logger/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── Dockerfile
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── api/
│   │   ├── components/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── conversations/
│   │   │   └── messages/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── package.json
│   └── package-lock.json
├── docs/
├── .dockerignore
├── .env.example
├── .gitignore
└── compose.yaml
```

## 4. Responsabilidades do backend
- **routes:** endpoints e associação de middlewares/controllers.
- **schemas:** validação de body, params e query com Zod.
- **controllers:** adaptam HTTP à aplicação; sem regras de negócio.
- **services:** regras de negócio, autorização e transações.
- **repositories:** acesso ao banco via Prisma; sem decisões de domínio.

**app.ts:** configura Express, Helmet, CORS, parsers, logger HTTP, rate limit, rotas e middleware de erros. Não abre portas.

**server.ts:** cria servidor HTTP, anexa Socket.IO, conecta dependências, inicia listener e realiza encerramento gracioso.

**sockets:** autenticam handshake, validam eventos e chamam services. Não acessam repositories diretamente.

**config:** valida ambiente, centraliza clientes Prisma/Redis e configura o logger Pino.

## 5. Erros, logs e segurança HTTP
Pino + pino-http geram logs estruturados. Registrar timestamp, nível, requestId, método, rota, status e duração. Nunca registrar senha/hash, JWT, cookies, Authorization, chaves ou conteúdo de mensagens.

**AppError:** services lançam erros esperados com `message`, `statusCode` e `code` (por exemplo, `throw new AppError("Conversation not found", 404, "CONVERSATION_NOT_FOUND")`). Controllers não precisam de `try/catch`. O Express 5 encaminha automaticamente rejeições de handlers async para o middleware central.\n\nO middleware reconhece AppError, ZodError, JSON inválido e falhas inesperadas. Erros 4xx são registrados como warning e 5xx como error. Respostas públicas não expõem stack trace nem dados de entrada em produção.

- Helmet habilitado.
- CORS com allowlist por ambiente; não combinar wildcard com credenciais.
- Rate limit geral e limites menores para login/cadastro.
- Zod em entradas e configuração.
- JWT validado em HTTP e Socket.IO.
- Toda operação verifica participação, estado ACTIVE e ausência de bloqueio.
- Remetente vem da identidade autenticada, não de um senderId informado pelo cliente.

## 6. Socket.IO
Socket.IO será anexado ao mesmo servidor HTTP do Express. O JWT é validado no handshake e a identidade fica associada ao socket.

Eventos previstos: `message:send`, `message:new`, `message:read`, `user:typing` e eventos de presença. Rooms de usuário/conversa só podem ser acessadas após autorização.

O handler valida o evento e chama o service. A mensagem deve ser persistida antes do ACK e da emissão ao destinatário. Se o destinatário estiver offline ou perder o evento, o histórico REST recupera a mensagem. Socket.IO não é armazenamento durável.

## 7. Redis e cache
Redis terá cliente centralizado. Adicionar cache somente após escolher consulta, TTL e invalidação. Possíveis alvos: resumo da home e perfil. Redis não é fonte oficial de mensagens, solicitações ou permissões.

TanStack Query é cache remoto no navegador; Redis é cache do backend. Eventos Socket.IO devem atualizar/invalidate queries relevantes. Redis Adapter do Socket.IO só será avaliado com múltiplas instâncias.

## 8. Prisma e migrations
- Desenvolvimento: `prisma migrate dev --name nome_da_mudanca`.
- Aplicar migrations existentes: `prisma migrate deploy`.
- Gerar cliente: `prisma generate`.
- Não usar `prisma db push` como fluxo normal.
- Não editar migration já aplicada; criar migration corretiva.
- Compose aguarda PostgreSQL saudável, executa migrations versionadas e só então inicia backend.
- Não executar `migrate dev` automaticamente a cada boot.

## 9. Fluxo de mensagem
1. Cliente envia evento autenticado.
2. Backend valida entrada e obtém usuário autenticado.
3. Service verifica participantes, estado e bloqueios.
4. Conteúdo é protegido conforme a estratégia criptográfica escolhida.
5. Repository persiste no PostgreSQL.
6. Backend confirma ao remetente.
7. Backend emite ao destinatário conectado.
8. Se offline, destinatário recupera pelo histórico REST.

## 10. Microsserviços — etapa futura
Após estabilizar o monólito, uma branch experimental poderá separar Auth Service, Chat Service e Realtime Service. RabbitMQ poderá transportar `MessageCreated` do Chat para Realtime. PostgreSQL permanece como persistência do histórico; RabbitMQ não substitui o banco.

## 11. Decisões pendentes
Registrar ADRs curtos para prazo de nova solicitação após recusa, chave única do par, paginação, criptografia e pesquisa textual, TTL/invalidação do Redis, presença e contrato dos eventos Socket.IO.
