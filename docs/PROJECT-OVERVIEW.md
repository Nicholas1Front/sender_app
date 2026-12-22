# Sender App — visão do projeto

## Propósito
Construir um aplicativo web de mensagens privadas entre duas pessoas, inspirado em WhatsApp, Messenger e Telegram. Primeiro será desenvolvido como **monólito modular**; depois, servirá de base para uma experiência didática de migração para **microsserviços**.

## Escopo do MVP

### Conta e perfil
- Cadastro, login e autenticação JWT.
- Perfil com nome, username único, e-mail, avatar opcional, descrição e recado/status textual.
- Pesquisa paginada de usuários.

### Solicitações e conversas
- Usuários podem localizar e visualizar perfis da plataforma.
- Uma conversa só fica disponível após o destinatário aceitar a solicitação.
- Solicitações podem ser aceitas ou recusadas.
- Uma solicitação recusada poderá ser enviada novamente após um período de espera, ainda a definir.
- Deve existir apenas um relacionamento/conversa por par de usuários.
- Conversas terão exatamente dois participantes no MVP.
- Bloqueio e desbloqueio são ações independentes do estado da conversa.
- Bloqueio impede novas solicitações e envio de mensagens entre os envolvidos.
- O histórico não será apagado automaticamente ao bloquear.

### Mensagens e consultas
- Mensagens textuais, histórico paginado e ordenação estável.
- Indicador e contagem de mensagens não lidas por participante.
- Home com conversas, última mensagem, horário e quantidade de não lidas.
- Solicitações recebidas/enviadas com usuário, data e estado.
- Pesquisa de usuários por nome/username.
- Pesquisa dentro de conversa e pesquisa geral por usuários, conversas, solicitações e mensagens autorizadas.
- A pesquisa por conteúdo depende da estratégia de criptográfica definida em [Segurança e privacidade](SEGURANÇA-E-PRIVACIDADE.md).
- Atualização em tempo real com Socket.IO; persistência sempre no PostgreSQL antes da emissão do evento.

### Fora do MVP
Grupos, stories/status temporários, chamadas de áudio/vídeo, anexos, bots/IA e RabbitMQ na versão monolítica.

## Stack planejada

| Área | Tecnologia | Responsabilidade |
|---|---|---|
| Frontend | React + TypeScript + Vite | Interface web |
| Estilos | Tailwind CSS | Estilização |
| Estado remoto | TanStack Query | Cache HTTP e invalidação |
| Cliente HTTP | Axios | API REST |
| Backend | Node.js + Express + TypeScript | API e regras |
| Tempo real | Socket.IO | Eventos em tempo real |
| Banco | PostgreSQL + Prisma | Persistência |
| Cache | Redis | Dados temporários/cache |
| Logs | Pino + pino-http | Logs estruturados |
| Segurança HTTP | Helmet, CORS e express-rate-limit | Proteções |
| Validação | Zod | Validação de entradas/configuração |
| Senhas | bcrypt | Hash de senhas |
| Containers | Docker + Compose | Ambiente reproduzível |

Versões exatas serão fixadas nos manifests e lockfiles durante a implementação, usando services_api como referência de compatibilidade.

## Estratégia de evolução
1. Documentação e decisões.
2. Infraestrutura local: frontend, backend, PostgreSQL, Redis, Docker e configurações.
3. Persistência e API: migrations, autenticação, usuários, solicitações, bloqueios, conversas e mensagens.
4. Interface e consultas.
5. Socket.IO e cache integrados aos services existentes.
6. Testes, segurança e estabilização.
7. Branch experimental de microsserviços com RabbitMQ em um caso de uso didático.

Socket.IO e Redis entram na infraestrutura desde o início, mas serão aprendidos e implementados gradualmente.

## Princípios
1. Começar com fluxos pequenos e funcionais.
2. Frontend e backend independentes, cada um com package.json e lockfile próprios.
3. Docker Compose como caminho principal para subir o ambiente.
4. Não exigir PostgreSQL/Redis instalados na máquina.
5. .env.example versionado; nunca enviar segredos reais.
6. Separar routes, schemas, controllers, services e repositories sem abstrações desnecessárias.
7. REST e Socket.IO reutilizam os mesmos services.
8. Persistir mensagens antes de notificar em tempo real.
9. PostgreSQL é a fonte da verdade; Redis é descartável.
10. Nunca registrar senhas, tokens, chaves ou conteúdo privado nos logs.
11. Toda alteração do banco é versionada por migration.
12. Commits pequenos e focados.

## Critérios de sucesso
- Clone limpo inicia conforme o README.
- Frontend, backend, PostgreSQL e Redis ficam saudáveis.
- Migrations reproduzíveis.
- Dois usuários conseguem solicitar, aceitar e usar uma conversa.
- Conversas duplicadas são impedidas e bloqueios respeitados.
- Mensagens persistem e são recuperadas após desconexão.
- Home mostra última mensagem e quantidade de não lidas.
- Pesquisa e histórico paginados.
- Testes cobrem autenticação, autorização, conversas, mensagens e eventos.

## Roadmap relacionado
O Sender App acompanha o laboratório Messenger no [growth-roadmap](https://github.com/Nicholas1Front/growth-roadmap/blob/main/docs/MESSENGER-LAB.md). O roadmap organiza estudos; este repositório é a fonte de verdade do aplicativo.
