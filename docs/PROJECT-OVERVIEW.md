# Sender App — visão do projeto

## 1. Propósito

Construir um aplicativo de mensagens privadas, inspirado na experiência de WhatsApp, Messenger e Telegram, com escopo deliberadamente reduzido. O objetivo é aprender construindo um produto minimamente funcional como **monólito modular** e, depois, usar essa implementação como referência para uma evolução experimental para **microsserviços**.

O projeto também é um laboratório de aprendizado: cada etapa deve ajudar a entender melhor comunicação em tempo real, arquitetura, cache, containers, contratos e operação.

## 2. Escopo do produto

### MVP funcional
- cadastro e login de usuários;
- autenticação com JWT;
- busca/listagem simples de outros usuários;
- iniciar e listar conversas privadas entre exatamente duas pessoas;
- enviar e receber mensagens de texto;
- consultar histórico de mensagens;
- atualização em tempo real usando Socket.IO;
- indicador simples de mensagens lidas/não lidas e presença/conexão, se couber sem aumentar demais o escopo.

### Fora do escopo inicial
- grupos;
- status/stories;
- chamadas de áudio ou vídeo;
- envio de imagens, arquivos e anexos;
- bots e recursos de IA;
- criptografia ponta a ponta (E2EE).

Não declarar que o sistema possui E2EE. HTTPS/TLS, JWT e autorização não equivalem a criptografia ponta a ponta.

## 3. Estratégia de evolução

### Etapa 0 — preparação
Documentar requisitos, decisões, estrutura, stack e forma de executar o projeto. Manter o início simples, com exemplos de ambiente e comandos previsíveis.

### Etapa 1 — monólito modular
Desenvolver a primeira versão funcional em uma branch própria, planejada como `monolith`. Um backend e um frontend, com módulos de domínio bem separados. HTTP e Socket.IO devem reutilizar as mesmas regras de negócio.

### Etapa 2 — estabilização
Completar o MVP, adicionar testes, documentar os fluxos e registrar uma versão estável (tag sugerida: `v1-monolith`). Não começar a divisão distribuída antes de o fluxo principal funcionar.

### Etapa 3 — microsserviços
Criar a branch `microservices` a partir da versão monolítica estável. Reorganizar os limites de execução e introduzir comunicação entre processos. Preservar as funcionalidades do monólito e comparar as duas abordagens.

A versão distribuída é um experimento didático, não uma afirmação de que microsserviços são melhores para este produto.

## 4. Stack planejada

| Área | Tecnologia | Responsabilidade |
|---|---|---|
| Frontend | React + TypeScript + Vite | Interface web |
| Estilos | Tailwind CSS | Estilização |
| Estado remoto | TanStack Query | Cache de dados HTTP, consultas e invalidação |
| Backend | Node.js + Express + TypeScript | API HTTP e regras de aplicação |
| Tempo real | Socket.IO | Eventos em tempo real entre navegador e servidor |
| Banco | PostgreSQL + Prisma | Persistência de usuários, conversas e mensagens |
| Cache | Redis | Cache simples com caso de uso definido |
| Containers | Docker + Docker Compose | Ambiente reproduzível |
| Testes | Vitest/Jest, Supertest e testes de Socket.IO (a definir) | Confiabilidade |
| CI | GitHub Actions (etapa posterior) | Build e testes automatizados |

As versões e dependências exatas serão escolhidas durante a inicialização, verificando compatibilidade entre Node.js, Vite, Tailwind, TanStack Query, Prisma e Socket.IO. Esta documentação registra a stack pretendida, não uma lista de versões já instaladas.

## 5. Princípios de implementação

1. **Começar pequeno:** implementar o menor fluxo vertical funcional antes de adicionar recursos.
2. **Fácil de iniciar:** priorizar um comando documentado para subir o ambiente com Docker Compose.
3. **Fácil de modificar:** configuração explícita, pastas previsíveis, poucos scripts mágicos e dependências justificadas.
4. **Configuração segura:** manter apenas arquivos `.env.example` versionados; nunca enviar segredos reais ao Git.
5. **Camadas com responsabilidade clara:** routes, controllers/handlers, services e repositories.
6. **Regras compartilhadas:** HTTP e Socket.IO chamam os mesmos services; não duplicar validações ou regras de envio.
7. **Persistência antes da entrega:** confirmar a gravação da mensagem antes de notificar o destinatário.
8. **Banco como fonte da verdade:** Redis é descartável e não substitui PostgreSQL nem o histórico.
9. **Evolução gradual:** não introduzir RabbitMQ no MVP monolítico; estudá-lo na etapa distribuída.
10. **Commits pequenos:** mudanças focadas, com mensagens claras e histórico Git que permita acompanhar a evolução.

## 6. Critérios de sucesso

- Uma pessoa consegue clonar o repositório, copiar os exemplos de ambiente e iniciar o ambiente seguindo o README.
- Dois usuários conseguem autenticar, iniciar uma conversa privada e trocar mensagens em tempo real.
- Mensagens persistem e podem ser recuperadas depois de desconectar.
- Há testes para autenticação, autorização, envio e recebimento de mensagens.
- A arquitetura e as decisões estão documentadas o suficiente para orientar a evolução.
- A versão distribuída mantém o comportamento essencial e permite demonstrar HTTP, Socket.IO, RabbitMQ, consumidores e tratamento de falhas.

## 7. Relação com o growth-roadmap

O Sender App é o projeto prático do laboratório Messenger definido no repositório [growth-roadmap](https://github.com/Nicholas1Front/growth-roadmap/blob/main/docs/MESSENGER-LAB.md). O roadmap organiza o estudo; este repositório é a fonte de verdade para decisões, implementação e documentação técnica do próprio aplicativo.
