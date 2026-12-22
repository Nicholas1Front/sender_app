# Segurança e privacidade

## 1. Objetivo
Definir proteções desde o início para autenticação, dados pessoais, mensagens, logs e armazenamento. Segurança depende de autenticação, autorização, validação, criptografia, gestão de segredos, operação e testes.

## 2. Proteção de conta
- Senhas armazenadas somente como hash bcrypt.
- JWT assinado com segredo forte fora do Git, com expiração definida.
- Rate limit em cadastro, login e operações sensíveis.
- Respostas não devem revelar desnecessariamente se e-mail/username existe.
- Validar entradas com Zod e limitar tamanho.
- Nunca registrar senha, hash, token ou Authorization.

## 3. Autorização
Autenticação identifica o usuário; autorização define o que pode fazer. Toda operação verifica usuário autenticado, participação na conversa, estado ACTIVE e ausência de bloqueio em qualquer direção.

As mesmas regras valem para REST e Socket.IO. Nunca confiar em senderId enviado pelo navegador quando a identidade vem do JWT.

## 4. Criptografia de mensagens

### Alternativa inicial considerada: criptografia no backend
Uma opção é cifrar o conteúdo no backend antes de salvar no PostgreSQL, usando criptografia autenticada AES-256-GCM pelo módulo nativo `node:crypto`.

Cada mensagem teria:
- ciphertext;
- IV/nonce único;
- authentication tag;
- versão do formato/chave.

Regras:
- Nunca reutilizar IV/nonce com a mesma chave.
- Gerar valores com gerador criptograficamente seguro.
- Validar authentication tag ao descriptografar.
- Manter chaves fora do banco, repositório, logs e imagens Docker.
- Versionar formato/chaves e planejar rotação.
- Não registrar texto puro em logs, erros ou telemetria.
- Não gerar nova chave a cada inicialização: perder a chave torna mensagens antigas ilegíveis.

Em desenvolvimento, a chave pode ser configurada no .env local; em produção, usar secret manager ou mecanismo seguro equivalente.

### Isso não é criptografia ponta a ponta
Na criptografia realizada pelo backend, o servidor recebe texto e tem acesso à chave para descriptografar. Isso protege contra acesso isolado ao dump do banco sem a chave, mas não impede o servidor de ler as mensagens.

**Não anunciar E2EE** enquanto não houver protocolo ponta a ponta implementado e revisado.

### E2EE futura
E2EE exige chaves privadas nos dispositivos e servidor incapaz de descriptografar. Envolve múltiplos dispositivos, recuperação de conta, verificação de identidade, rotação e perda de dispositivos. Não inventar protocolo próprio; se entrar no escopo, estudar solução reconhecida e buscar revisão especializada.

## 5. Impacto na pesquisa
Existe um conflito técnico: se o banco armazena somente ciphertext, PostgreSQL não consegue executar pesquisa textual convencional no conteúdo. AES-GCM não permite filtrar palavras diretamente no texto cifrado.

Opções:
1. **Priorizar privacidade:** cifrar no backend e, no MVP, pesquisar por conversa, remetente e data; pesquisa por conteúdo fica pendente.
2. **Priorizar busca textual:** manter conteúdo legível pelo backend, proteger transporte com HTTPS/TLS e armazenamento com controles de infraestrutura/volumes e backups cifrados. Isso não é criptografia de campo.
3. **Índice protegido:** estudar índices cegos HMAC/tokenização futuramente. Podem revelar padrões e frequência e não devem ser improvisados.

A decisão precisa ser tomada antes da migration definitiva de Message. Não prometer pesquisa textual completa com conteúdo cifrado sem estratégia específica.

## 6. Transporte e infraestrutura
- HTTPS/TLS em ambientes publicados; HTTP apenas em localhost no desenvolvimento.
- Não expor PostgreSQL/Redis publicamente em produção.
- Usuários e senhas próprios para os serviços.
- Dependências e imagens atualizadas.
- Backups e testes de restauração.
- .env, dumps e chaves fora do Git.
- Restringir permissões de volumes e arquivos de segredo.

## 7. Logs
Registrar metadados operacionais, não conteúdo privado. Proibido registrar senhas/hash, JWT/cookies, chave criptográfica, conteúdo puro de mensagens, dados pessoais desnecessários ou payloads privados completos. Sanitizar erros antes do logger.

## 8. Bloqueios e privacidade
- Bloqueios verificados em REST e Socket.IO.
- Bloqueio não apaga histórico.
- Desbloqueio não reativa solicitações antigas.
- Pesquisa geral respeita bloqueios e não expõe conversas/mensagens de terceiros.
- Exibir apenas campos de perfil previstos como públicos.

## 9. Checklist
- [ ] bcrypt para senhas.
- [ ] JWT com segredo forte e expiração.
- [ ] Helmet, CORS allowlist e rate limit.
- [ ] Zod em entradas e configuração.
- [ ] Autorização por participante, estado e bloqueio.
- [ ] Logs sem credenciais/conteúdo privado.
- [ ] Segredos fora do Git e das imagens.
- [ ] TLS em ambientes publicados.
- [ ] Política de backup e restauração.
- [ ] Estratégia de criptografia e impacto na pesquisa decididos e testados.
