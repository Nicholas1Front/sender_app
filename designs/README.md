# Sender — Dark Violet

Documentação do design aprovado para a interface do Sender.

## Arquivo de design

O arquivo editável no Canva é a referência visual principal:

- [Abrir design no Canva](https://canva.link/qj4dmb7axbgpvrg)

O documento contém o sistema visual, as versões desktop e mobile das telas, comparativos de responsividade, componentes/estados e notas para implementação.

## Direção visual

A interface segue uma linha familiar a aplicativos de mensagens, com tema escuro confortável e identidade própria. O roxo orienta ações e estados importantes, mas deve aparecer com moderação.

Princípios:
- Simples, intuitiva e amigável, com um toque tecnológico discreto.
- Boa hierarquia visual e leitura confortável.
- Superfícies grafite com separação sutil entre níveis.
- Cantos moderadamente arredondados.
- Sem gradientes chamativos, neon, brilhos, glassmorphism ou elementos decorativos sem função.
- Desktop e mobile fazem parte do mesmo design; não tratar o mobile como uma adaptação de última hora.

## Tokens visuais

Valores de referência para iniciar a implementação. O Canva continua sendo a fonte visual caso algum detalhe precise ser conferido.

| Token | Valor | Uso |
| --- | --- | --- |
| Background | `#111116` | Fundo principal |
| Surface | `#1B1B23` | Superfícies e áreas de conteúdo |
| Surface elevated | `#24242E` | Elementos em destaque sobre uma superfície |
| Accent | `#8B75D7` | Ações primárias, seleção e foco |
| Text primary | `#F1F0F5` | Texto principal |
| Text secondary | `#A5A2B2` | Texto auxiliar e descrições |
| Border | `#30303B` | Bordas e divisores sutis |

### Tipografia

- Utilizar a família Inter já presente no frontend.
- Priorizar legibilidade e hierarquia clara entre títulos, textos auxiliares, campos e ações.
- Evitar excesso de pesos tipográficos ou textos muito pequenos.

## Telas aprovadas

### Login

- Campo de identificação que aceita e-mail ou username.
- Campo de senha.
- Ação principal **Entrar**.
- Ação secundária **Criar conta**.
- Layout responsivo com foco no formulário e sem elementos decorativos desnecessários.

### Perfil

- Avatar, nome e username.
- E-mail.
- Descrição e mensagem de status.
- Estados de visualização e edição, com ações **Editar perfil**, **Salvar** e **Cancelar**.
- A disposição deve preservar a hierarquia e a usabilidade em telas estreitas.

### Pesquisa de usuários

- Campo de pesquisa.
- Resultados em lista vertical, não em grade de cards.
- Cada resultado apresenta avatar, nome, username e breve descrição.
- Ação para abrir o perfil da pessoa.
- Lista adaptável ao espaço disponível, mantendo boa leitura no mobile.

## Ícones

A biblioteca escolhida é [Lucide React](https://lucide.dev/). A dependência `lucide-react` já está declarada em `frontend/package.json` e no `frontend/package-lock.json`; portanto, não foi necessário instalar ou duplicar o pacote nesta etapa.

Diretrizes para uso:
- Preferir ícones simples e reconhecíveis.
- Manter tamanhos e espessuras consistentes dentro de um mesmo contexto.
- Usar o roxo de destaque apenas quando o ícone representar uma ação primária, seleção ou estado relevante.
- Ícones devem complementar rótulos quando a ação não for universalmente óbvia.

## Responsividade

- Considerar desktop e mobile desde a construção de cada tela.
- Em desktop, aproveitar o espaço sem espalhar demais os elementos.
- Em mobile, priorizar uma coluna, áreas de toque confortáveis e conteúdo sem rolagem horizontal.
- Preservar ordem, hierarquia e ações essenciais entre os tamanhos.
- Não criar uma interface mobile separada quando uma composição responsiva resolver o caso.

## Escopo desta etapa

Esta pasta registra a referência visual aprovada e suas decisões principais. Ainda não foram implementadas telas React, componentes compartilhados ou estilos globais.

Antes de começar as telas, será feita uma análise deliberada de reutilização para decidir o que realmente merece ser compartilhado (por exemplo, campos, botões, cabeçalho, rodapé ou overlays). Modais, popovers e outros componentes de interface não devem ser criados preventivamente: cada abstração precisa atender a mais de um uso real ou reduzir complexidade de forma clara.

## Próxima etapa

Usar o design aprovado como referência para planejar a estrutura das telas e revisar, antes de codificar, quais componentes compartilhados são realmente necessários.
