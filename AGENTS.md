# ConstruMóveis — Guia do projeto

## 1. Visão geral

Este repositório contém o protótipo institucional responsivo da **ConstruMóveis**, empresa de ferramentas para marcenaria e produção moveleira. A aplicação foi criada no Figma Make e funciona como uma SPA React sem backend.

O produto deve permitir que o visitante:

- conheça a ConstruMóveis e sua proposta;
- navegue entre Home, Catálogo e Detalhe do produto;
- encontre produtos por busca e categoria;
- consulte informações de fresas, brocas e ferramentas;
- solicite contato ou orçamento por formulário;
- inicie uma conversa contextual pelo WhatsApp;
- ajuste o zoom da interface pelo cabeçalho;
- utilize a aplicação em desktop, tablet e celular.

O projeto é um protótipo funcional. Não existe persistência, envio real do formulário, autenticação, painel administrativo ou integração com banco de dados.

## 2. Stack e ambiente

- Runtime: React 19 e React DOM 19.
- Linguagem: TypeScript 5.7.
- Bundler: Vite 8.
- Estilos: Tailwind CSS v4 disponível pelo plugin `@tailwindcss/vite`, além de CSS global em `src/index.css`.
- Fonte: Inter, carregada pelo Google Fonts em `src/index.css`.
- Formatação: oxfmt.
- Gerenciador de pacotes: pnpm.

### Servidor de desenvolvimento

Use Node.js 24 e instale as dependências com `corepack pnpm install --frozen-lockfile`.
Para desenvolvimento local, execute `corepack pnpm dev` e abra `http://localhost:8443`
(ou a porta indicada por `PORT`). Se já houver uma prévia ativa, reutilize-a.
O site não depende do Figma Make.

### Comandos permitidos

```bash
pnpm build
pnpm format
pnpm exec oxfmt <arquivos>
```

Para mudanças localizadas, prefira formatar apenas os arquivos alterados. Execute `pnpm build` quando houver mudança ampla, nova lógica React, alteração de tipos ou risco de quebra de compilação.

## 3. Estrutura canônica

- `src/main.tsx`: entrypoint React; importa `src/index.css` e monta `src/App.tsx`.
- `src/App.tsx`: composição das telas, estados e navegação.
- `src/components/`: telas e componentes de interface.
- `src/catalog.ts`: produtos, categorias e busca.
- `src/index.css`: tokens, estilos globais, componentes e breakpoints responsivos.
- `public/assets/`: logos e imagens locais de produtos.
- `index.html`: shell HTML com o elemento `#root`.
- `package.json`: dependências e scripts.
- `vite.config.ts`: configuração de Vite, React e Tailwind.
- `.mise.toml`: versões de Node.js e pnpm.

Não crie arquivos de configuração Tailwind ou PostCSS; o projeto usa Tailwind v4 pelo plugin do Vite.

## 4. Identidade visual

### Cores

- Azul-marinho principal: `#123d70`.
- Azul-marinho escuro: `#0c294c`.
- Azul auxiliar: `#2678b9`.
- Laranja de destaque: `#ff9100`.
- Verde do WhatsApp: `#25d366`.
- Fundo principal: `#f5fbff`.
- Superfícies secundárias: cinzas e azul-claro definidos em `:root`.

### Tipografia

- Família principal: Inter.
- Textos devem permanecer legíveis nos três breakpoints.
- Tipografias originalmente menores que `20px` foram ampliadas em `3px`; não reverta esse ajuste sem solicitação.
- Títulos devem preservar hierarquia, contraste e comprimentos de linha confortáveis.

### Logos e imagens

- Cabeçalho: `public/assets/logo-horizontal.png`.
- Rodapé: `public/assets/logo-vertical-transparent.png`.
- Famílias de produto:
  - `familia-fresas.webp`;
  - `familia-brocas.webp`;
  - `familia-router.webp`;
  - `familia-acabamento.webp`;
  - `cola-ambar.webp`.
- As imagens de produto são representações por família e não devem ser descritas como fotografias exatas de cada SKU.
- Prefira WebP otimizado para novas imagens rasterizadas.

## 5. Modelo de dados de produto

Os produtos são estáticos e ficam no array `products` em `src/catalog.ts`.

```ts
type Product = {
  id: number
  name: string
  category: string
  size: string
  summary: string
  image: string
  featured?: boolean
}
```

Regras:

1. `id` deve ser único e estável.
2. `name` deve reproduzir o nome comercial aprovado.
3. `category` deve ser uma das categorias disponíveis.
4. `size` deve indicar medida, perfil ou aplicação resumida.
5. `summary` deve ser descritivo e não pode inventar especificações técnicas.
6. `image` deve apontar para um asset válido ou URL HTTPS confiável.
7. `featured: true` inclui o produto na seleção da Home.
8. O array `categories` é derivado de `products`; não mantenha uma lista paralela divergente.

Categorias atuais:

- Fresas;
- Brocas;
- Ferramentas.

## 6. Requisitos funcionais

### RF-01 — Navegação principal

1. A aplicação deve oferecer três telas lógicas: `home`, `catalog` e `detail`.
2. A navegação é controlada por estado React no componente `App`.
3. Toda troca de tela deve rolar suavemente para o topo.
4. Ao voltar para a Home, busca e categoria ativa devem ser limpas.
5. Ao abrir um detalhe, o produto selecionado deve ser resolvido pelo `id`.
6. O CTA “Conhecer produtos” do banner deve abrir o Catálogo, não um detalhe.
7. O botão “Voltar ao topo” deve usar seta apontando para cima.

### RF-02 — Cabeçalho

1. A logo deve levar para a Home.
2. “Sobre nós” deve permanecer em uma única linha.
3. O item “Catálogo” deve abrir a tela de produtos.
4. “Entre em contato” deve abrir o modal.
5. O texto de “Entre em contato” deve ser azul e bold.
6. O laranja deve aparecer nesse CTA somente no hover ou foco visual equivalente.
7. O cabeçalho deve permanecer utilizável sem sobreposição nos breakpoints suportados.

### RF-03 — Menu de categorias

1. O botão “Categorias” deve alternar o menu com um clique.
2. Um segundo clique no mesmo botão deve fechar o menu.
3. Um clique fora do botão e do painel deve fechar o menu.
4. Um clique em uma categoria deve:
   - abrir o Catálogo;
   - aplicar a categoria escolhida;
   - fechar o menu.
5. Quando a lista ultrapassar a altura disponível, o painel deve usar rolagem interna.
6. O painel não deve obrigar o usuário a rolar a página inteira para alcançar o último item.

### RF-04 — Faixa abaixo do cabeçalho

A faixa escura deve exibir exatamente três atalhos:

1. “Fresas”: abre o Catálogo filtrado por Fresas.
2. “Brocas”: abre o Catálogo filtrado por Brocas.
3. “Ferramentas”: abre o Catálogo completo, sem impor categoria.

Em telas pequenas essa faixa pode ser ocultada para preservar espaço.

### RF-05 — Controle de zoom

O cabeçalho deve incluir um controle segmentado na ordem visual:

1. símbolo de mais (`+`);
2. lupa;
3. símbolo de menos (`−`).

Comportamento obrigatório:

- `+` aumenta o zoom em passos de 10%;
- `−` reduz o zoom em passos de 10%;
- a lupa restaura o zoom para 100%;
- zoom mínimo: 80%;
- zoom máximo: 120%;
- o controle deve iniciar em 100%;
- o botão de aumentar deve ficar desabilitado em 120%;
- o botão de diminuir deve ficar desabilitado em 80%;
- cada botão deve ter nome acessível e `title`;
- a lupa deve informar o percentual atual no texto acessível;
- o zoom deve afetar a página inteira;
- o controle deve caber no cabeçalho em desktop, tablet e mobile.

### RF-06 — Busca

1. A busca do cabeçalho deve enviar o usuário ao Catálogo.
2. A busca deve ignorar diferenças entre maiúsculas e minúsculas com locale `pt-BR`.
3. O termo deve ser comparado com:
   - nome;
   - categoria;
   - medida ou perfil (`size`).
4. Busca e categoria podem atuar simultaneamente.
5. Quando nenhum item corresponder, deve ser exibido o estado vazio.

### RF-07 — Filtros do catálogo

1. “Todas as categorias” remove a categoria ativa.
2. Clicar em uma categoria aplica o filtro.
3. Clicar novamente na categoria ativa remove esse filtro.
4. O total de resultados deve ser atualizado.
5. A interface deve indicar quando existem filtros ativos.
6. O filtro mobile deve abrir e fechar pelo botão “Filtrar produtos”.
7. Limpar categoria não deve apagar silenciosamente o texto digitado na busca.

### RF-08 — Home

1. O banner deve funcionar como carrossel manual.
2. Setas anterior/próximo e indicadores devem mudar o slide.
3. O CTA do banner deve abrir o Catálogo.
4. “Principais produtos” deve renderizar os itens com `featured: true`.
5. “Ver catálogo completo” deve abrir todos os produtos.
6. “Explore por categoria” deve usar categorias derivadas dos produtos.
7. Os CTAs de orçamento devem abrir o modal.

### RF-09 — Cards de produto

Cada card deve exibir:

- imagem;
- categoria;
- nome;
- medida, perfil ou aplicação;
- descrição;
- ação para detalhes;
- ação para contato.

O clique no título ou imagem abre a tela de detalhe. O botão de contato abre o modal com o produto associado.

### RF-10 — Detalhe do produto

1. Deve mostrar categoria, nome, descrição, linha/medida e imagem.
2. O botão de retorno deve abrir o Catálogo.
3. A quantidade inicial deve ser `1`.
4. A quantidade nunca pode ficar abaixo de `1`.
5. “Solicitar orçamento” deve abrir o modal com o produto preenchido.
6. O acordeão deve permitir abrir e fechar cada resposta.

### RF-11 — Modal de contato e orçamento

1. O modal deve receber opcionalmente um produto.
2. Quando houver produto, deve mostrar imagem e nome e preencher “Peças de interesse”.
3. Campos obrigatórios:
   - nome da empresa;
   - celular.
4. O celular é válido com pelo menos dez dígitos após remover caracteres não numéricos.
5. Erros devem aparecer junto ao campo e usar `aria-invalid`/`aria-describedby`.
6. O modal deve fechar:
   - pelo botão de fechar;
   - pela tecla `Escape`;
   - por clique no backdrop, fora do conteúdo.
7. Ao abrir, o foco inicial deve ir para o botão de fechar.
8. Enquanto aberto, a rolagem do `body` deve ficar bloqueada.
9. Um envio válido mostra confirmação local.
10. Não afirmar que houve envio real: não existe integração de backend neste protótipo.

### RF-12 — WhatsApp

1. O botão flutuante deve permanecer visível em todas as telas.
2. Deve abrir uma nova aba para:

```text
https://wa.me/55119950015204
```

3. A mensagem deve ser codificada com `encodeURIComponent`.
4. O texto deve variar conforme o contexto:
   - detalhe: mencionar o produto selecionado;
   - catálogo filtrado: mencionar a categoria ativa;
   - demais casos: perguntar pelas ferramentas da ConstruMóveis.
5. O link deve usar `target="_blank"` e `rel="noreferrer"`.
6. O ícone deve ter círculo verde, borda branca e telefone branco.
7. O nome acessível deve identificar ConstruMóveis e WhatsApp.

### RF-13 — Rodapé

O rodapé deve exibir:

- celular: `(11) 995001-5204`;
- atendimento: segunda a sexta, das 7h às 19h;
- copyright: `© 2026 ConstruMóveis`;
- logo vertical;
- botão “Voltar ao topo” com seta para cima.

## 7. Requisitos não funcionais

### RNF-01 — Responsividade

- Desktop: navegação completa e grades com múltiplas colunas.
- Tablet, até `1050px`: menu principal mobile, grades reduzidas e controle de zoom preservado.
- Mobile, até `760px`: conteúdo em uma coluna, busca dentro do menu, faixa de atalhos oculta e modal adaptado.
- Mobile estreito, até `400px`: logo e controle de zoom compactados.
- Nenhum texto ou controle pode causar rolagem horizontal involuntária.

### RNF-02 — Acessibilidade

- Controles somente com ícone devem ter `aria-label`.
- Estados expansíveis devem usar `aria-expanded`.
- Imagens informativas devem ter `alt` descritivo.
- Imagens decorativas devem usar `alt=""` ou `aria-hidden`.
- Foco de teclado deve permanecer visível.
- Botões devem ser elementos `<button>`, não `div` clicável.
- Links externos devem ser elementos `<a>`.
- Contraste deve respeitar a identidade sem comprometer legibilidade.
- Interações essenciais devem funcionar sem depender apenas de hover.

### RNF-03 — Desempenho

- Priorize assets locais e WebP.
- Não adicione bibliotecas para comportamentos simples já resolvidos com React/CSS.
- Evite duplicar imagens grandes.
- Não use base64 extenso em JSX.
- Preserve renderização estática dos dados e filtros em memória.

### RNF-04 — Compatibilidade e robustez

- O build `pnpm build` deve concluir sem erro.
- JSX deve ter tags fechadas e chaves balanceadas.
- Não introduza dependência de APIs privadas ou variáveis secretas.
- Falha de imagem não pode bloquear navegação, busca ou contato.
- O protótipo deve funcionar no navegador Chromium usado pela prévia do Figma Make.

### RNF-05 — Manutenibilidade

- Prefira os componentes e classes existentes.
- Mantenha alterações pequenas e coerentes.
- Não replique a lista de categorias manualmente em vários locais.
- Textos em português devem preservar acentos.
- Use tipos explícitos para estruturas compartilhadas.
- Comentários só devem explicar decisões não óbvias.

## 8. Critérios de aceite

Uma alteração é aceita quando todos os critérios relacionados forem verdadeiros.

### Cabeçalho

- “Sobre nós” não quebra linha.
- “Entre em contato” aparece azul e bold no estado normal.
- “Entre em contato” fica laranja no hover e não recebe fundo azul.
- O menu de categorias alterna pelo próprio botão e fecha por clique externo.
- O controle de zoom respeita passos e limites.

### Catálogo

- Os 24 produtos aprovados continuam disponíveis.
- Busca por nome, categoria ou medida retorna itens coerentes.
- Filtros e busca combinados atualizam o total.
- O estado vazio aparece quando não há resultado.
- Fresas e Brocas abrem com filtro correto pela faixa do cabeçalho.
- Ferramentas abre o catálogo completo pela faixa do cabeçalho.

### Contato

- CTAs abrem o modal.
- Produto de origem aparece no modal quando aplicável.
- Nome vazio e celular inválido bloqueiam confirmação.
- `Escape`, backdrop e fechar encerram o modal.
- A confirmação não promete envio real.

### WhatsApp

- O botão abre `wa.me/55119950015204` em nova aba.
- A mensagem contém produto ou categoria quando houver contexto.
- A URL não contém espaços sem codificação.

### Responsividade

- Não há sobreposição no cabeçalho.
- O zoom continua acessível em mobile.
- Cards, detalhes, filtros, modal e rodapé se adaptam aos breakpoints.

### Qualidade técnica

- `pnpm build` passa.
- Não há erro de TypeScript ou JSX.
- Não foram iniciados servidores adicionais.
- Nenhum segredo foi adicionado ao repositório.

## 9. Limitações conhecidas

- A navegação não usa URLs distintas nem React Router.
- Atualizar a página reinicia tela, busca, filtros e zoom.
- O formulário não envia dados.
- Não existe banco de dados, CMS ou painel administrativo.
- O endereço do rodapé permanece “Dados a confirmar”.
- As imagens representam famílias de ferramentas, não cada variação dimensional.
- O controle de zoom usa a propriedade CSS `zoom`, adequada ao Chromium da prévia.

## 10. Convenções de código

- Use aspas duplas quando a string contiver apóstrofo ou escape corretamente.
- Exporte o componente principal como `default`.
- Mantenha CSS `@import` no início de `src/index.css`.
- Use os tokens de `:root` em vez de repetir cores.
- Preserve a sequência visual `+ / lupa / −` no controle de zoom.
- Preserve o CTA do banner apontando para o Catálogo.
- Não altere o número do WhatsApp sem também atualizar rodapé, requisito e critério de aceite.
- Não converta o formulário em envio real sem backend aprovado e tratamento de privacidade.

## 11. Definição de pronto

Antes de concluir uma mudança:

1. confirme que o comportamento solicitado existe no código;
2. verifique desktop, tablet e mobile quando houver impacto visual;
3. execute o check proporcional ao risco;
4. execute `pnpm build` para alterações amplas ou de lógica;
5. preserve conteúdo e mudanças não relacionados;
6. reporte exatamente o que foi alterado e qualquer limitação de verificação.
