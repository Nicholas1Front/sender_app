# Sender App

Aplicativo web de mensagens privadas entre duas pessoas, inspirado em WhatsApp, Messenger e Telegram, com escopo inicial controlado.

O projeto será desenvolvido primeiro como um **monólito modular** e, depois, utilizado como base para uma experiência didática de migração para **microsserviços**.

## Documentação
- [Visão do projeto e escopo do MVP](docs/PROJECT-OVERVIEW.md)
- [Arquitetura e organização do código](docs/ARCHITECTURE.md)
- [Desenho inicial do banco de dados](docs/DATABASE-DESIGN.md)
- [Plano de infraestrutura e implementação](docs/INFRASTRUCTURE-PLAN.md)
- [Ambiente de desenvolvimento e Docker](docs/DEVELOPMENT-SETUP.md)
- [Segurança, criptografia e privacidade](docs/SEGURANCA-E-PRIVACIDADE.md)

## Stack
React, TypeScript, Vite, Tailwind CSS, TanStack Query, Axios, Node.js, Express, Socket.IO, PostgreSQL, Prisma, Redis, Pino e Docker Compose.

Frontend e backend são aplicações independentes, cada uma com seu próprio `package.json`. O backend segue arquitetura modular em camadas.

## Funcionalidades previstas para o MVP
- Cadastro, login e perfil com descrição e recado/status.
- Pesquisa paginada de usuários.
- Solicitação de conversa com aceite ou recusa.
- Bloqueio e desbloqueio.
- Uma única conversa por par de usuários.
- Mensagens privadas de texto, histórico e paginação.
- Indicador de mensagens não lidas.
- Pesquisa de conversas e mensagens, conforme a estratégia de criptografia.
- Atualização em tempo real com Socket.IO.

Não fazem parte do MVP: grupos, stories, chamadas de áudio/vídeo e anexos.

## Inicialização local

Após clonar, instale as dependências em cada aplicação e gere os lockfiles:

```bash
git clone https://github.com/Nicholas1Front/sender_app.git
cd sender_app
cp .env.example .env
cd backend && npm install
cd ../frontend && npm install
cd ..
docker compose up --build
```

No PowerShell, use `Copy-Item .env.example .env` antes do `npm install`. Consulte [Ambiente de desenvolvimento](docs/DEVELOPMENT-SETUP.md) para validações e comandos úteis.

## Status
**Base de infraestrutura e tratamento de erros criada:** estrutura modular de backend e frontend, manifests de dependências, Dockerfiles, Compose com PostgreSQL/Redis, servidor HTTP com Socket.IO, `AppError`, middleware central de erros e logs estruturados HTTP. Os builds exibem as etapas de geração/compilação. Ainda é necessário validar os builds localmente, atualizar os lockfiles após mudanças nos manifests e completar modelos/migrations Prisma e autenticação dos sockets.

## Projeto de estudo relacionado
Este projeto acompanha o laboratório Messenger no repositório [growth-roadmap](https://github.com/Nicholas1Front/growth-roadmap/blob/main/docs/MESSENGER-LAB.md).
