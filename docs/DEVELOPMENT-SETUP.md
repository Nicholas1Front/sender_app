# Ambiente de desenvolvimento e convenções

## Objetivo

O ambiente deve ser previsível para quem acabou de clonar o projeto. A configuração deve funcionar em Windows, Linux e macOS com Docker Desktop/Engine e Docker Compose instalados, sem exigir instalação local de PostgreSQL ou Redis.

## Experiência de inicialização desejada

A meta é chegar a um fluxo semelhante a:

```bash
git clone https://github.com/Nicholas1Front/sender_app.git
cd sender_app
cp .env.example .env
docker compose up --build
```

Os comandos acima representam a experiência desejada. Eles só serão considerados prontos quando os arquivos de aplicação, Dockerfiles, Compose e exemplos de ambiente forem implementados e testados.

## Convenções de Docker

- Usar um `compose.yaml` na raiz como ponto único de entrada.
- Ter Dockerfile próprio para frontend e backend.
- Preferir builds multi-stage quando fizer sentido, separando dependências de desenvolvimento e runtime.
- Fixar versões de imagens base em versões estáveis explícitas; evitar depender de `latest`.
- Usar volumes nomeados para dados persistentes do PostgreSQL e, se necessário, Redis.
- Configurar healthchecks para serviços de infraestrutura e dependências de inicialização.
- Não embutir segredos no Dockerfile nem copiá-los para imagens.
- Incluir `.dockerignore` para excluir `node_modules`, builds, cobertura, arquivos locais e `.env`.
- Manter logs no stdout/stderr para que `docker compose logs` funcione.
- Documentar portas e comandos úteis.

## Convenções de dependências

A opção inicial a avaliar é **npm workspaces**, com um `package.json` na raiz e pacotes independentes em `frontend/` e `backend/`. Isso permite instalar dependências com um único `npm install` e centralizar scripts comuns, sem esconder que frontend e backend são aplicações distintas.

Evitar adicionar bibliotecas sem necessidade. Registrar a razão de cada dependência relevante. Não instalar ferramentas de microsserviços (como RabbitMQ ou API Gateway dedicado) durante o MVP monolítico.

## Arquivos de ambiente

Manter um `.env.example` com nomes e valores locais fictícios/documentados. O arquivo `.env` real deve estar no `.gitignore`.

Variáveis inicialmente previstas (nomes podem mudar durante a implementação):

| Variável | Uso |
|---|---|
| `NODE_ENV` | Ambiente da aplicação |
| `WEB_PORT` | Porta publicada do frontend |
| `API_PORT` | Porta publicada do backend |
| `DATABASE_URL` | Conexão do backend com PostgreSQL |
| `POSTGRES_DB` | Nome do banco no container |
| `POSTGRES_USER` | Usuário local do banco |
| `POSTGRES_PASSWORD` | Senha local de desenvolvimento |
| `REDIS_URL` | Conexão com Redis |
| `JWT_SECRET` | Segredo local de assinatura/verificação JWT |
| `CLIENT_ORIGIN` | Origem permitida para CORS |
| `VITE_API_URL` | URL HTTP da API acessível pelo navegador |
| `VITE_SOCKET_URL` | URL Socket.IO acessível pelo navegador |

Atenção: URLs usadas dentro de containers e URLs acessadas pelo navegador não são necessariamente iguais. O navegador não resolve nomes internos do Compose como `backend`; configurar explicitamente a URL pública/local que o browser deve acessar.

## Scripts pretendidos

Centralizar scripts comuns na raiz quando workspaces forem adotados. Exemplos de nomes esperados:
- `dev`: iniciar os serviços em modo desenvolvimento;
- `build`: compilar frontend e backend;
- `test`: executar testes;
- `lint`: verificar estilo/erros;
- `db:migrate`: aplicar migrations;
- `db:studio`: abrir Prisma Studio, se utilizado.

Os scripts exatos serão documentados depois de implementados. Não documentar comandos que ainda não funcionam como se já estivessem disponíveis.

## Fluxo de contribuição

1. Criar uma branch para a etapa ou tarefa.
2. Fazer uma alteração pequena e focada.
3. Executar build e testes relevantes.
4. Atualizar documentação quando uma decisão ou comando mudar.
5. Criar commit com prefixo claro, por exemplo `feat(backend): add message persistence`, `feat(frontend): add conversation list` ou `docs: describe socket authentication`.

## Checklist antes de considerar o setup pronto

- [ ] `docker compose config` valida sem erros.
- [ ] `.env.example` contém todas as variáveis necessárias, sem segredos reais.
- [ ] Clone limpo inicia sem depender de arquivos locais não documentados.
- [ ] Banco e Redis ficam saudáveis antes da aplicação depender deles.
- [ ] Migrations podem ser executadas por um comando documentado.
- [ ] Frontend acessa API e Socket.IO pelo endereço correto do navegador.
- [ ] Reiniciar containers não apaga os dados persistidos do banco.
- [ ] README explica inicialização, logs, parada e reset de volumes.
