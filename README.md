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

## Stack planejada
React, TypeScript, Vite, Tailwind CSS, TanStack Query, Axios, Node.js, Express, Socket.IO, PostgreSQL, Prisma, Redis, Pino e Docker Compose.

Frontend e backend terão dependências independentes. Docker Compose será o caminho recomendado para iniciar o ambiente completo.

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

## Inicialização
O fluxo desejado, após a implementação da infraestrutura e da migration inicial, será:

```bash
git clone https://github.com/Nicholas1Front/sender_app.git
cd sender_app
cp .env.example .env
docker compose up --build
```

No PowerShell, use `Copy-Item .env.example .env`. Consulte [Ambiente de desenvolvimento](docs/DEVELOPMENT-SETUP.md) para detalhes. Esses comandos são o objetivo documentado e só serão considerados prontos após implementação e teste em clone limpo.

## Status
**Planejamento técnico documentado.** Próxima etapa: implementar a infraestrutura base, pacotes, Dockerfiles, Compose, configuração do backend, PostgreSQL, Redis, Prisma e migrations.

## Projeto de estudo relacionado
Este projeto acompanha o laboratório Messenger no repositório [growth-roadmap](https://github.com/Nicholas1Front/growth-roadmap/blob/main/docs/MESSENGER-LAB.md).
