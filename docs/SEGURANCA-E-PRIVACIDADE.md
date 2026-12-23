# Segurança e privacidade

## 1. Objetivo
Definir proteções para autenticação, autorização, dados pessoais, mensagens, logs e infraestrutura. O MVP prioriza simplicidade de implementação, sem criptografia específica do conteúdo das mensagens.

## 2. Proteção de conta
- Senhas armazenadas somente como hash bcrypt; nunca em texto puro.
- JWT assinado com segredo forte fora do Git, com expiração definida.
- Rate limit em cadastro, login e operações sensíveis.
- Respostas não devem revelar desnecessariamente se e-mail/username existe.
- Validar entradas com Zod e limitar tamanho.
- Nunca registrar senha, hash, token ou Authorization.

## 3. Autorização
Autenticação identifica o usuário; autorização define o que pode fazer. Toda operação verifica usuário autenticado, participação na conversa, estado ACTIVE e ausência de bloqueio em qualquer direção.

As mesmas regras valem para REST e Socket.IO. Nunca confiar em senderId enviado pelo navegador quando a identidade vem do JWT.

## 4. Armazenamento das mensagens no MVP

**Decisão do MVP: o conteúdo das mensagens será armazenado em texto puro no PostgreSQL, sem criptografia de campo ou criptografia de conteúdo no backend.**

Essa decisão foi tomada para reduzir a complexidade inicial e permitir pesquisa textual convencional no conteúdo das mensagens usando PostgreSQL.

Consequências e limites:
- Quem obtiver acesso autorizado ou indevido ao banco poderá ler o conteúdo armazenado.
- Backups e dumps também conterão o conteúdo legível das mensagens.
- Não chamar essa abordagem de criptografia de mensagens ou criptografia ponta a ponta (E2EE).
- Não registrar o conteúdo das mensagens em logs, erros ou telemetria.
- Restringir acesso ao banco, volumes e backups; não expor PostgreSQL publicamente.
- Usar HTTPS/TLS em ambientes publicados para proteger os dados durante o transporte. TLS não cifra o conteúdo armazenado no banco.

A decisão poderá ser revisada antes de produção ou em uma evolução futura. Criptografia em repouso gerenciada pela infraestrutura e E2EE são assuntos distintos e não fazem parte desta implementação do MVP.

## 5. Criptografia ponta a ponta futura
E2EE exige chaves privadas nos dispositivos e servidor incapaz de descriptografar. Envolve múltiplos dispositivos, recuperação de conta, verificação de identidade, rotação e perda de dispositivos. Não inventar protocolo próprio; se entrar no escopo, estudar uma solução reconhecida e buscar revisão especializada.

## 6. Transporte e infraestrutura
- HTTPS/TLS em ambientes publicados; HTTP apenas em localhost no desenvolvimento.
- Não expor PostgreSQL/Redis publicamente em produção.
- Usar usuários e senhas próprios para os serviços.
- Manter dependências e imagens atualizadas.
- Fazer backups e testar restauração.
- Manter .env e dumps fora do Git.
- Restringir permissões de volumes e arquivos de segredo.

## 7. Logs
Registrar metadados operacionais, não conteúdo privado. Não registrar senhas/hash, JWT/cookies, conteúdo de mensagens, dados pessoais desnecessários ou payloads privados completos. Sanitizar erros antes do logger.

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
- [ ] Acesso ao banco e aos backups restrito.
