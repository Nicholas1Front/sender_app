# Banco de dados — desenho inicial

Este documento registra o modelo do MVP e as decisões aplicadas ao schema Prisma. O schema é a fonte de verdade para a estrutura; as migrations registram sua evolução no PostgreSQL.

## 1. Estratégia de armazenamento das mensagens

No MVP, o conteúdo das mensagens será armazenado em texto puro no PostgreSQL, sem criptografia de campo ou criptografia no backend. A decisão reduz a complexidade e permite pesquisa textual convencional no conteúdo.

Isso significa que o conteúdo também estará legível em dumps e backups. O acesso ao banco e aos backups deve ser restrito, e o conteúdo das mensagens não deve ser escrito em logs. Em ambientes publicados, HTTPS/TLS protege o transporte, mas não cifra os dados armazenados. E2EE não faz parte do MVP.

Consulte [Segurança e privacidade](SEGURANÇA-E-PRIVACIDADE.md).

## 2. Entidades

### User
Conta e perfil: id UUID, name, username único, email único, passwordHash, avatarUrl opcional, description, statusMessage, lastSeenAt, createdAt e updatedAt. Senhas serão armazenadas somente como hash bcrypt.

### Conversation
Representa o relacionamento único entre duas pessoas: id, participantPairKey única, status, requestedById e datas. A chave do par é formada pelos IDs ordenados deterministicamente. Assim, A+B e B+A representam o mesmo relacionamento.

Os participantes não serão duplicados em colunas userA/userB: a relação ficará em ConversationParticipant.

### ConversationParticipant
Relaciona usuário e conversa: id, conversationId, userId, lastReadAt, archivedAt opcional e joinedAt. Deve existir unique em (conversationId, userId). No MVP o service cria exatamente dois participantes dentro de uma transação.

### Message
Armazena id, conversationId, senderId, content em texto puro, identificador de idempotência opcional, createdAt, updatedAt e deletedAt opcional. A pesquisa textual do MVP pode consultar content diretamente no PostgreSQL.

### UserBlock
Registra blockerId, blockedId e createdAt. Há unique (blockerId, blockedId), proibição de auto bloqueio no service e índice para consultas nos dois sentidos.

## 3. Estados e regras de conversa

Estados iniciais:
- `PENDING`: solicitação aguardando resposta.
- `ACTIVE`: solicitação aceita e mensagens liberadas.
- `REJECTED`: solicitação recusada.

Regras:
- A solicita B: criar relacionamento PENDING e os dois participantes em uma transação.
- B aceita: mudar para ACTIVE.
- B recusa: mudar para REJECTED.
- Solicitação recusada poderá ser refeita após período de espera ainda a definir.
- Se já existir relacionamento, nunca criar outro.
- PENDING: não duplicar pedido; retornar estado existente.
- ACTIVE: abrir conversa existente.
- REJECTED: verificar prazo antes de permitir novo pedido.
- Bloqueio em qualquer direção impede solicitação e mensagens.
- Bloquear não apaga histórico.
- Desbloquear não reativa automaticamente solicitação antiga nem cria nova conversa.

Duas solicitações simultâneas não podem gerar pares duplicados. A unique constraint no banco é a última proteção; service trata conflito de unicidade.

## 4. Leitura e mensagens não lidas
A leitura será individual por participante, inicialmente com lastReadAt em ConversationParticipant.

A home mostra última mensagem, horário e quantidade de mensagens não lidas para o usuário autenticado. O cálculo considera mensagens posteriores ao marcador de leitura que não foram enviadas pelo próprio usuário. Quando lastReadAt for nulo, considerar como não lidas as mensagens recebidas pelo participante.

A ordenação deve ser estável. Se timestamps não forem suficientes, usar cursor composto por createdAt e id.

## 5. Consultas, paginação e índices
Consultas previstas:
1. Home: conversas do usuário, última mensagem e contagem de não lidas.
2. Solicitações recebidas e enviadas.
3. Usuários por nome e username.
4. Mensagens dentro de uma conversa por texto, remetente e intervalo de datas.
5. Pesquisa geral por usuários, conversas, solicitações e mensagens autorizadas.

Preferir paginação por cursor para histórico e listas com novos registros frequentes. Ordenação determinística e índices compatíveis.

Índices definidos inicialmente:
- User.username e User.email únicos.
- Conversation.participantPairKey único.
- ConversationParticipant(conversationId, userId) único e índice por userId/archivedAt.
- Message(conversationId, createdAt, id).
- Message(senderId, createdAt).
- UserBlock(blockerId, blockedId) único e índice inverso.

Índices finais podem ser ajustados conforme consultas reais e EXPLAIN.

## 6. Transações
Usar transações Prisma quando uma operação altera múltiplos registros:
- criar Conversation e seus dois participantes;
- aceitar/recusar solicitação;
- persistir mensagem e atualizar dados auxiliares;
- atualizar marcador de leitura.

Redis não substitui transações nem constraints do PostgreSQL.

## 7. Regras que permanecem no service
Algumas regras não são garantidas apenas pelo schema:
- criar exatamente dois participantes por conversa;
- impedir auto bloqueio;
- verificar se o usuário pode enviar/ler mensagens naquela conversa;
- verificar estado ACTIVE e bloqueios;
- gerar participantPairKey com os IDs ordenados;
- validar conteúdo e limites de tamanho.
