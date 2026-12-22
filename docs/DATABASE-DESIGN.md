# Banco de dados — desenho inicial

Este documento registra o modelo conceitual do MVP. O schema Prisma definitivo será criado após validar os campos, constraints e a estratégia de criptografia.

## 1. Entidades

### User
Conta e perfil: id, name, username único, email único, passwordHash, avatarUrl opcional, description, statusMessage, lastSeenAt, createdAt e updatedAt. Senhas serão armazenadas somente como hash bcrypt.

### Conversation
Representa o relacionamento único entre duas pessoas: id, participantPairKey única, status, requestedById e datas. A chave do par é formada pelos IDs ordenados deterministicamente. Assim, A+B e B+A representam o mesmo relacionamento.

Os participantes não serão duplicados em colunas userA/userB: a relação ficará em ConversationParticipant.

### ConversationParticipant
Relaciona usuário e conversa: id, conversationId, userId, lastReadAt, archivedAt opcional e joinedAt. Deve existir unique em (conversationId, userId). No MVP o service cria exatamente dois participantes dentro de uma transação.

### Message
Armazena id, conversationId, senderId, conteúdo protegido conforme estratégia criptográfica, identificador de idempotência opcional, createdAt, updatedAt e deletedAt opcional.

Se for adotada criptografia no backend, persistir ciphertext, IV, authentication tag e versão da chave/formato — nunca texto puro. Ver [Segurança e privacidade](SEGURANÇA-E-PRIVACIDADE.md).

### UserBlock
Registra blockerId, blockedId e createdAt. Deve haver unique (blockerId, blockedId), proibição de auto bloqueio e índices para consultas nos dois sentidos.

## 2. Estados e regras de conversa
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

## 3. Leitura e mensagens não lidas
A leitura será individual por participante, inicialmente com lastReadAt em ConversationParticipant.

A home mostra última mensagem, horário e quantidade de mensagens não lidas para o usuário autenticado. Não confundir total de mensagens enviadas com não lidas. O cálculo considera mensagens posteriores ao marcador de leitura que não foram enviadas pelo próprio usuário.

A ordenação deve ser estável. Se timestamps não forem suficientes, usar cursor composto por createdAt e id.

## 4. Consultas e paginação
Consultas previstas:
1. Home: conversas do usuário, última mensagem e contagem de não lidas.
2. Solicitações recebidas e enviadas.
3. Usuários por nome e username.
4. Mensagens dentro de uma conversa por texto (dependente da criptografia), remetente e intervalo de datas.
5. Pesquisa geral por usuários, conversas, solicitações e mensagens autorizadas.

Preferir paginação por cursor para histórico e listas com novos registros frequentes. Ordenação determinística e índices compatíveis.

Índices iniciais a avaliar:
- User.username e User.email únicos.
- Conversation.participantPairKey único.
- ConversationParticipant(conversationId, userId) único e índice por userId.
- Message(conversationId, createdAt, id).
- Message(senderId, createdAt).
- UserBlock(blockerId, blockedId) único e índice por blockedId/blockerId.

Índices finais devem ser confirmados pelas consultas reais e, quando houver dados, por EXPLAIN.

## 5. Diagrama conceitual

```mermaid
erDiagram
    USER ||--o{ CONVERSATION_PARTICIPANT : participa
    CONVERSATION ||--|{ CONVERSATION_PARTICIPANT : possui
    CONVERSATION ||--o{ MESSAGE : contem
    USER ||--o{ MESSAGE : envia
    USER ||--o{ USER_BLOCK : bloqueia
    USER ||--o{ USER_BLOCK : e_bloqueado

    USER {
        uuid id PK
        string name
        string username UK
        string email UK
        string passwordHash
        string description
        string statusMessage
        datetime lastSeenAt
    }
    CONVERSATION {
        uuid id PK
        string participantPairKey UK
        string status
        uuid requestedById
        datetime createdAt
        datetime updatedAt
    }
    CONVERSATION_PARTICIPANT {
        uuid id PK
        uuid conversationId FK
        uuid userId FK
        datetime lastReadAt
        datetime archivedAt
    }
    MESSAGE {
        uuid id PK
        uuid conversationId FK
        uuid senderId FK
        string ciphertext
        string iv
        string authTag
        datetime createdAt
    }
    USER_BLOCK {
        uuid id PK
        uuid blockerId FK
        uuid blockedId FK
        datetime createdAt
    }
```

## 6. Transações
Usar transações Prisma quando uma operação altera múltiplos registros:
- criar Conversation e seus dois participantes;
- aceitar/recusar solicitação;
- persistir mensagem e atualizar dados auxiliares;
- atualizar marcador de leitura.

Redis não substitui transações nem constraints do PostgreSQL.
