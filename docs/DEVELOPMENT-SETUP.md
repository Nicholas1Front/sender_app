# Ambiente de desenvolvimento

## Requisitos
- Git.
- Node.js 24 LTS e npm compatível.
- Docker Desktop com Docker Compose v2.
- Acesso à internet na primeira instalação das dependências e imagens.

PostgreSQL e Redis não precisam ser instalados diretamente no Windows: o Compose utiliza imagens oficiais.

## Estrutura inicial
- `backend/`: Express, TypeScript, Prisma, Redis e Socket.IO.
- `frontend/`: React, TypeScript, Vite, Tailwind, TanStack Query, Axios e Socket.IO Client.
- `compose.yaml`: PostgreSQL, Redis, backend e frontend.
- Cada aplicação possui seu próprio `package.json` e lockfile.

O backend segue o padrão modular por camadas: `modules/<dominio>/{controllers,routes,schemas,services,repositories}`. Os módulos iniciais são auth, users, conversations e messages.

## Primeiro clone e instalação

```bash
git clone https://github.com/Nicholas1Front/sender_app.git
cd sender_app

# Criar configuração local antes de instalar (o Prisma lê DATABASE_URL)
cp .env.example .env

# Instalar dependências e gerar os lockfiles de cada aplicação
cd backend
npm install
cd ../frontend
npm install
cd ..
```

No PowerShell, crie o arquivo de ambiente antes de instalar:
```powershell
Copy-Item .env.example .env
```

O `npm install` deve ser executado uma vez em cada pasta. Ele instala as dependências e gera `package-lock.json`; os lockfiles devem ser versionados no Git. Os diretórios `node_modules` não devem ser versionados.

## Subir os containers

Com Docker Desktop aberto:

```bash
docker compose config
docker compose up --build
```

O Compose inicia:
- PostgreSQL 17 em `localhost:5432`;
- Redis 7 em `localhost:6379`;
- API Express + Socket.IO em `localhost:3000`;
- Vite em `localhost:5173`.

PostgreSQL e Redis usam imagens oficiais e volumes nomeados. Só frontend e backend possuem Dockerfiles próprios.

## O que validar

1. `docker compose ps`: os quatro serviços devem estar em execução.
2. Abrir `http://localhost:5173`: deve aparecer a página inicial Sender App.
3. Abrir `http://localhost:3000/api/health`: deve retornar JSON com `status: ok`.
4. `docker compose exec postgres pg_isready -U sender -d sender_app`: deve informar que aceita conexões.
5. `docker compose exec redis redis-cli ping`: deve retornar `PONG`.
6. `docker compose logs -f backend`: deve mostrar PostgreSQL conectado, Redis conectado e servidor HTTP/Socket.IO iniciado.

## Builds e validação de código\n\nExecute os builds fora do Docker para receber os erros diretamente no terminal:\n\n```bash\ncd backend\nnpm run build\n\ncd ../frontend\nnpm run build\nnpm run lint\n```\n\nO build do backend executa `prisma generate` automaticamente antes do TypeScript. O build do frontend verifica os tipos e depois gera o bundle do Vite; ele não executa Prisma. Os scripts exibem mensagens de início e conclusão, e qualquer etapa com erro interrompe o comando com código diferente de zero.\n\nSe o `package.json` mudar, rode `npm install` novamente na aplicação alterada para atualizar seu `package-lock.json` antes de executar `docker compose up --build`, pois os Dockerfiles usam `npm ci`.\n\n## Comandos úteis

```bash
docker compose ps
docker compose logs -f backend
docker compose logs -f frontend
docker compose down
```

`docker compose down` remove containers e rede, mas preserva os volumes. `docker compose down -v` também apaga os dados locais do PostgreSQL e Redis; use somente quando quiser reiniciar o ambiente apagando esses dados.

## Estado atual do Prisma
Prisma 7 e o adapter PostgreSQL estão configurados. O schema contém apenas generator e datasource por enquanto; os modelos do domínio e a primeira migration serão criados na próxima etapa, depois de revisar as entidades. Portanto, ainda não há dados de aplicação nem migrations para executar.

## Observações
- O backend usa os endereços internos `postgres` e `redis` dentro da rede Docker.
- O navegador acessa a API por `localhost:3000`; ele não deve usar o hostname interno `backend`.
- `JWT_SECRET` precisa ter pelo menos 32 caracteres.
- O arquivo `.env` é local e não deve ser enviado ao Git.
- Socket.IO já está anexado ao servidor HTTP, mas ainda não possui autenticação JWT nem eventos de negócio.
- O cache Redis ainda não foi aplicado às consultas; a conexão está preparada.
- Antes de publicar o app, revisar segredos, CORS, TLS, autenticação e configurações de produção.
