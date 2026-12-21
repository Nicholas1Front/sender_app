# Sender App

Aplicativo de mensagens privadas em tempo real, inspirado em WhatsApp, Messenger e Telegram, com escopo inicial reduzido.

O projeto será desenvolvido em duas etapas: primeiro um **monólito modular funcional** e, depois, uma implementação experimental com **microsserviços**, usando a versão monolítica como referência.

## Documentação

- [Visão do projeto, escopo e stack](docs/PROJECT-OVERVIEW.md)
- [Arquitetura inicial e estrutura de pastas](docs/ARCHITECTURE.md)
- [Ambiente de desenvolvimento, Docker e variáveis](docs/DEVELOPMENT-SETUP.md)

## Stack planejada

React, TypeScript, Vite, Tailwind CSS, TanStack Query, Node.js, Express, Socket.IO, PostgreSQL, Prisma, Redis e Docker Compose.

As dependências e versões serão definidas durante a implementação. O setup será projetado para ser simples de iniciar e fácil de modificar.

## Status

<em>Em planejamento — documentação inicial criada. A aplicação e os arquivos de execução Docker serão implementados nas próximas etapas.</em>

## Escopo do MVP

Cadastro/login, busca de usuários, conversas privadas entre duas pessoas, mensagens de texto, histórico e atualização em tempo real. Sem grupos, status/stories, chamadas ou anexos no escopo inicial.

## Roadmap relacionado

Este projeto acompanha o laboratório Messenger documentado no [growth-roadmap](https://github.com/Nicholas1Front/growth-roadmap/blob/main/docs/MESSENGER-LAB.md).
