# Arquitetura inicial — monólito modular

## 1. Visão geral

Na primeira etapa, o sistema será um monólito modular: um backend implantado como uma aplicação, um frontend web e serviços de infraestrutura locais (PostgreSQL e Redis). A separação em módulos organiza o código, mas não cria serviços independentes.

```text
Browser
  | HTTP (REST)                 | Socket.IO
  v                             v
Frontend (React + Vite) ------> Backend (Express + Socket.IO)
                                  |             |
                                  v             v
                              Services     Socket handlers
                                  |
                     +------------+------------+
                     |                         |
                 Repositories              Redis cache
                     |
                 PostgreSQL
```

O frontend usa HTTP para operações como login, busca de usuários, listagem e histórico. Socket.IO é usado para eventos em tempo real, como envio/recebimento de mensagens e atualizações de leitura/conexão.

## 2. Módulos de domínio

- **auth:** cadastro, login, emissão e validação de identidade.
- **users:** perfil básico e busca de usuários.
- **conversations:** criação e listagem de conversas privadas, participantes e autorização.
- **messages:** envio, histórico, paginação e estado de leitura.

Não criar módulos genéricos antes de existir necessidade concreta.

## 3. Estrutura inicial proposta

A estrutura é uma referência para a implementação; pode ser ajustada com justificativa documentada.

```text
sender_app/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── conversations/
│   │   │   ├── messages/
│   │   │   └── users/
│   │   ├── lib/
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── conversations/
│   │   │   └── messages/
│   │   ├── sockets/
│   │   ├── middlewares/
│   │   ├── shared/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── prisma/
│   ├── Dockerfile
│   └── package.json
├── docs/
├── infrastructure/
│   └── (configurações auxiliares, se necessárias)
├── .dockerignore
├── .env.example
├── compose.yaml
├── package.json
├── package-lock.json
└── README.md
```

### Responsabilidade das camadas do backend

Dentro de cada módulo, usar somente as camadas necessárias:

- `routes`: declara endpoints e associa middlewares/controllers.
- `schemas`: valida formato e conteúdo de entrada.
- `controllers`: adapta HTTP para a aplicação; não contém regras de negócio.
- `services`: concentra regras de negócio e coordena operações.
- `repositories`: concentra acesso ao banco; não decide regras de negócio.

Os handlers do Socket.IO ficam em `sockets/` ou próximos do módulo correspondente. Eles validam o evento, obtêm a identidade autenticada e chamam os mesmos services usados pelos controllers.

## 4. Fluxo de envio de mensagem

1. O cliente estabelece conexão Socket.IO apresentando seu token.
2. O backend valida o token e associa a identidade autenticada à conexão.
3. O cliente solicita o envio com identificador da conversa, conteúdo e uma chave de idempotência simples, quando implementada.
4. O backend verifica se o usuário participa daquela conversa.
5. O service valida a operação e o repository persiste a mensagem no PostgreSQL.
6. Somente após a persistência, o backend emite o evento para o destinatário conectado.
7. Se o destinatário estiver offline, a mensagem permanece armazenada e será obtida pelo endpoint de histórico na próxima consulta.

O servidor nunca deve confiar em um `senderId` enviado livremente pelo cliente: o remetente vem da identidade autenticada.

## 5. Socket.IO e cache

Socket.IO fornece comunicação bidirecional em tempo real entre cliente e servidor. Não substitui a API HTTP, o banco de dados ou uma fila de mensagens.

Redis será introduzido apenas quando houver uma consulta repetida e um benefício mensurável, por exemplo cache curto de dados de perfil ou de listagem de conversas. Definir TTL e estratégia de invalidação junto com o caso de uso. Não armazenar o histórico como dado exclusivamente em cache.

TanStack Query gerencia estado remoto no frontend. Seu cache no navegador é diferente do Redis no backend; ambos precisam de estratégias de atualização/invalidação coerentes após eventos Socket.IO.

## 6. Microsserviços — etapa futura

A divisão será planejada depois do monólito estável. Uma primeira hipótese, ainda não implementada:

- Auth Service: identidade e autenticação.
- Chat Service: conversas, mensagens e histórico.
- Realtime Service: conexões Socket.IO e entrega aos clientes.

RabbitMQ poderá transportar o evento `MessageCreated` do Chat para o Realtime. PostgreSQL continua sendo a fonte persistente do histórico; RabbitMQ não é o banco de mensagens.

Mesmo que o laboratório use uma única instalação PostgreSQL/Redis em Docker Compose, cada serviço deve ter propriedade lógica clara dos dados. Serviços não devem ler diretamente tabelas pertencentes a outro serviço.

## 7. Decisões que precisam ser registradas

Quando forem tomadas, registrar em ADRs curtos:
- estratégia de autenticação do Socket.IO;
- formato e versionamento dos eventos;
- modelo de conversa privada e restrição de participantes;
- paginação e ordenação do histórico;
- caso de uso, TTL e invalidação do Redis;
- estratégia de reconexão e recuperação de mensagens;
- fronteiras e contratos dos serviços na etapa distribuída.
