# Plano de ajustes de código — ConstruMóveis

> Documento operacional baseado no `AGENTS.md`, no `spec/spec.yml`, na inspeção estática, na checagem de tipos, no build de produção, no lint e em testes de comportamento executados no Chromium.

## 0. Contexto, método e decisão sobre o Figma Make

### 0.1 O que foi avaliado

- Estrutura do projeto e organização dos componentes.
- Build de produção com `vite build`.
- Tipagem estática com `tsc --noEmit`.
- Formatação com `oxfmt`.
- Análise estática com `oxlint` e validação de CSS com `csstree-validator`.
- Acessibilidade automatizada com `axe-core`.
- Comportamento real no Chromium, em desktop, tablet, mobile e mobile estreito.
- Fluxos de navegação, busca, filtros, catálogo, detalhe, modal, WhatsApp, zoom e rodapé.
- Metadados, idioma, título e dependências de asset.

### 0.2 Resultado resumido

| Verificação | Resultado |
|---|---|
| `pnpm build` | Passa: JS 221,13 kB (68,25 kB gzip), CSS 27,82 kB (6,64 kB gzip) |
| `tsc --noEmit` | **Falha com 2 erros** em `src/App.tsx` (o segundo só aparece depois de corrigir a sintaxe) |
| `oxfmt --check` | Passa |
| `csstree-validator` | Passa |
| `oxlint` (após corrigir a sintaxe para permitir a análise) | Sem erros de correção/suspeita; 54 avisos `react-perf(jsx-no-new-function-as-prop)` e avisos de tamanho de função/arquivo |
| Testes de comportamento | 47 de 66 asserções passaram; as falhas estão agrupadas neste plano |
| Console e requisições | 0 erros de console, 0 erros de página, 0 requisições falhas na prévia local |
| `axe-core` | 1 regra violada por tela: `color-contrast` (`serious`), com múltiplos nós |

### 0.3 Sobre a “trava” do Figma Make

A análise foi feita com uma prévia local em `127.0.0.1:4173`, sem alterar o código da aplicação. O projeto está acoplado ao Figma Make em três pontos:

1. `index.html` usa placeholders `<!-- figma:lang -->` e `<!-- figma:title -->`.
2. `vite.config.ts` importa `.figma/make/site.json` e registra plugins exclusivos do Figma Make.
3. Os metadados reais só existem em `.figma/make/site.json`, que hoje não define `language`, `title` nem `description` em português.

**Decisão recomendada:** se o projeto não continuar sendo editado/publicado pelo Figma Make, remover esse acoplamento e deixar `index.html` autossuficiente. Se continuar, a correção mínima é preencher o `site.json` e versioná-lo. As duas alternativas estão na Fase 3.

### 0.4 O que já está bom e não precisa ser reescrito

- A estrutura visual e os tokens principais estão coerentes com a identidade.
- Os 24 produtos estão presentes, com ids únicos e categorias derivadas corretamente.
- Busca, filtro por categoria, estado vazio, detalhe, quantidade mínima, modal e WhatsApp funcionam nos fluxos principais.
- O modal fecha por botão, `Escape` e backdrop; o foco inicial vai para o botão de fechar; a rolagem do body é bloqueada.
- O WhatsApp usa o número correto, codifica a mensagem e respeita o contexto de produto/categoria.
- O build de produção funciona.
- A formatação está consistente.
- Não há segredos, backend fictício perigoso ou promessa de envio real.
- Não foram encontrados erros de console ou falhas de carregamento na prévia local.

### 0.5 Prioridades em uma página

1. **P0 — Destravar a qualidade:** corrigir os dois erros de `tsc`, adicionar `typecheck`, lint, formatação e build no CI.
2. **P1 — Corrigir comportamento:** atalho “Ferramentas”, “Ver catálogo completo”, limpeza de filtros, concordância, “Sobre nós” e “Voltar ao topo”.
3. **P1 — Acessibilidade:** contraste, `aria-expanded`, focus trap/restauração, anúncio de sucesso, `required`/`autocomplete` e skip link.
4. **P1 — Publicação:** `lang="pt-BR"`, título, description, favicon e decisão sobre o acoplamento com o Figma Make.
5. **P2 — Estrutura e performance:** dividir `App.tsx`, extrair dados/componentes/hooks, corrigir header, grade de categorias, imagens e assets.

A suíte de browser usada nesta avaliação foi executada fora do repositório, com Puppeteer e axe-core. Os mesmos cenários devem ser recriados no projeto com Vitest/Testing Library/Playwright (Fase 7), para que as correções não regridam.

---

## 1. Ordem de execução

| Fase | Prioridade | Objetivo | Bloqueia entrega? |
|---|---|---|---|
| Fase 0 | P0 | Corrigir tipagem e criar quality gates | Sim |
| Fase 1 | P1 | Corrigir comportamentos de navegação, filtros e catálogo | Sim |
| Fase 2 | P1 | Corrigir acessibilidade e contraste | Sim para aceite de RNF-02 |
| Fase 3 | P1 | Corrigir idioma, título, metadados e acoplamento Figma Make | Sim para publicação |
| Fase 4 | P2 | Ajustar header responsivo, grid de categorias e UX | Recomendado |
| Fase 5 | P2 | Refatorar arquitetura, tipos e lint | Recomendado |
| Fase 6 | P3 | Performance, assets e limpeza do repositório | Recomendado |
| Fase 7 | P1/P2 | Testes automatizados e critérios de pronto | Sim para regressão |

---

## 2. Fase 0 — Destravar a qualidade (P0)

### 2.1 Corrigir os dois erros de TypeScript

**Arquivo:** `src/App.tsx`

**Problema 1 — linha 270**

```ts
// Atual: falta separador entre os membros do tipo
function Icon({ name, size = 20 }: { name: IconName size?: number }) {

// Correção
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
```

**Problema 2 — linhas 364–367**

```ts
// Atual: o cleanup retorna o resultado de removeProperty (string)
useEffect(() => {
  document.documentElement.style.setProperty("zoom", String(zoom))
  return () => document.documentElement.style.removeProperty("zoom")
}, [zoom])

// Correção: usar bloco para não retornar valor
useEffect(() => {
  document.documentElement.style.setProperty("zoom", String(zoom))
  return () => {
    document.documentElement.style.removeProperty("zoom")
  }
}, [zoom])
```

**Passos:**

1. Aplicar as duas correções.
2. Executar `corepack pnpm exec tsc --noEmit` e confirmar saída 0. Observação: enquanto a sintaxe da linha 270 estiver quebrada, o `tsc` pode reportar apenas o `TS1005`; o `TS2345` da linha 364 aparece depois da primeira correção.
3. Executar `corepack pnpm build` para confirmar que o bundle continua funcionando.
4. Adicionar um teste de regressão de tipos ao pipeline, para que o build não volte a mascarar erros.

**Aceite:** `tsc --noEmit` sem erros e `vite build` concluindo.

### 2.2 Adicionar scripts de verificação no `package.json`

Adicionar, no mínimo:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "typecheck": "tsc --noEmit",
    "lint": "oxlint src",
    "format:check": "oxfmt --check src/App.tsx src/index.css",
    "verify": "pnpm run typecheck && pnpm run lint && pnpm run format:check && pnpm run build"
  }
}
```

Recomendações adicionais:

- Adicionar `oxlint` às `devDependencies`; ele não está declarado hoje. O script `lint` só funciona se o binário existir no projeto ou for chamado via `pnpm dlx`.
- Atualizar o `format:check` após a Fase 5 para cobrir `src` inteiro, não apenas `src/App.tsx` e `src/index.css`.
- Fixar uma única versão de pnpm em `.mise.toml`, `packageManager` e CI. Hoje `.mise.toml` declara `10.34.3`, mas o ambiente executou `12.25.1`; escolha a versão suportada, alinhe os três pontos e regenere o `pnpm-lock.yaml` com ela.
- Adicionar `"engines": { "node": ">=22" }`.
- Renomear `"name": "figma-make-app"` para algo como `"constru-moveis-site"`.
- Se o projeto sair do Figma Make, remover dependências/scripts que só existem para ele.

**Aceite:** `pnpm verify` passa localmente e em CI.

### 2.3 Criar CI mínimo

Adicionar `.github/workflows/ci.yml` com:

1. Checkout.
2. Instalação do Node 22 e da versão de pnpm fixada em `packageManager`.
3. `pnpm install --frozen-lockfile`.
4. `pnpm run format:check`.
5. `pnpm run typecheck`.
6. `pnpm run lint`.
7. `pnpm run build`.

O CI deve falhar se qualquer etapa falhar. Sem isso, os dois erros de tipagem atuais podem voltar sem serem percebidos.

### 2.4 Definir a estratégia de lint

O projeto não tem configuração de lint. Recomendação:

- Criar `.oxlintrc.json` com os plugins `react`, `jsx-a11y`, `import` e `react-perf`.
- Desativar `react-in-jsx-scope`, porque o projeto usa o runtime automático do React e a regra gera falsos positivos.
- Avaliar `jsx-a11y/prefer-tag-over-role` para `form role="search"`: `role="search"` é válido e amplamente suportado; a regra sugere o elemento `<search>`, que ainda não é a escolha mais segura para todos os navegadores.
- Definir se `react-perf/jsx-no-new-function-as-prop` será tratado como aviso ou desativado para este protótipo. Hoje há 54 ocorrências, principalmente callbacks inline em listas pequenas.
- Resolver os avisos menores encontrados no modo estendido: 2 `require-unicode-regexp`, 1 `unicorn/prefer-string-replace-all` e 1 `no-negated-condition`.
- Definir limite de linhas por função/arquivo após a refatoração da Fase 5.

**Aceite:** `pnpm lint` executa sem falhar por regras acidentais e os avisos restantes são intencionais.

---

## 3. Fase 1 — Corrigir comportamento e navegação (P1)

### 3.1 Refatorar a API de navegação

**Arquivo:** `src/App.tsx` — função `navigate`, linhas 1226–1239.

**Problema:** A função mistura páginas e contexto em um único parâmetro `string`. O mesmo parâmetro serve para categoria, id de produto e “nenhum filtro”. Isso causou o bug do atalho “Ferramentas” e torna o comportamento imprevisível.

**Passos:**

1. Trocar a assinatura por ações explícitas:

```ts
type CatalogNavigation =
  | { category: string; clearSearch?: boolean }
  | { category: null; clearSearch: true } // catálogo completo
  | { category?: undefined; clearSearch?: false } // preservar estado atual

function openHome(options?: { anchor?: "sobre" }) { ... }
function openCatalog(options?: CatalogNavigation) { ... }
function openDetail(productId: number) { ... }
function scrollToTop() { window.scrollTo({ top: 0, behavior: "smooth" }) }
```

2. Implementar `openCatalog({ category: null, clearSearch: true })` para:
   - atalho “Ferramentas”;
   - CTA “Conhecer produtos” do banner;
   - “Ver catálogo completo” da Home;
   - botão “Catálogo” do cabeçalho, se a decisão de produto for abrir o catálogo completo.
3. Implementar `openCatalog({ category: "Fresas" })` e `openCatalog({ category: "Brocas" })` para os atalhos e menus de categoria.
4. Implementar `openDetail(id)` com guarda:

```ts
const product = products.find((item) => item.id === productId)
if (!product) return // ou tratar estado 404 local
setSelectedProduct(product)
setPage("detail")
scrollToTop()
```

5. Remover o teste `/^\d+$/` que tenta adivinhar se o contexto é categoria ou id.
6. Garantir que `openHome()` limpe busca e categoria, como já ocorre.

**Aceite:**

- “Ferramentas” com Fresas/Brocas ativas abre 24 produtos.
- “Ver catálogo completo” com busca residual abre 24 produtos.
- “Fresas” e “Brocas” abrem 12 e 7 produtos, respectivamente.
- Abrir detalhe, voltar e manter busca/categoria quando a navegação não pedir limpeza.

### 3.2 Corrigir a limpeza de filtros

**Arquivo:** `src/App.tsx` — `Catalog`, linhas 812–836 e 861–871.

**Problema:** `Limpar filtros` chama apenas `setActiveCategory("")`. Quando o estado vazio é causado só pela busca, o botão não faz nada. Além disso, `Limpar categoria` aparece quando só há busca ativa.

**Passos:**

1. Criar duas ações distintas:

```ts
const clearCategory = () => setActiveCategory("")
const clearAllFilters = () => {
  setActiveCategory("")
  setSearch("")
}
```

2. Renderizar `Limpar categoria` somente quando `activeCategory` existir.
3. Se houver apenas `search`, renderizar `Limpar busca`, que limpa somente `search`.
4. No empty state, o botão `Limpar filtros` deve chamar `clearAllFilters()`.
5. Preservar o requisito RF-07.7: limpar categoria não pode apagar a busca silenciosamente. A limpeza da busca deve ser uma ação explícita e rotulada.

**Aceite:**

- Busca `xyz` → 0 resultados → “Limpar filtros” → 24 resultados.
- Categoria Fresas + busca `broca` → 0 → “Limpar categoria” → 7 resultados, com `broca` ainda no campo.
- “Limpar categoria” não aparece quando só há busca.

### 3.3 Corrigir a concordância do total de resultados

**Arquivo:** `src/App.tsx` — `Catalog`, linhas 842–845.

**Problema:** A interface exibe `1 resultado encontrados`.

**Passos:**

```ts
const countLabel =
  filtered.length === 1
    ? "1 resultado encontrado"
    : `${filtered.length} resultados encontrados`
```

**Aceite:** 0 → `0 resultados encontrados`; 1 → `1 resultado encontrado`; 2+ → plural correto.

### 3.4 Extrair e testar a regra de busca/filtro

**Arquivo sugerido:** `src/lib/catalog.ts`

**Passos:**

1. Criar uma função pura:

```ts
export function filterProducts(
  products: Product[],
  options: { category?: string | null; search?: string },
): Product[] {
  const category = options.category ?? ""
  const term = (options.search ?? "").toLocaleLowerCase("pt-BR").trim()
  return products.filter((product) => {
    const matchesCategory = !category || product.category === category
    const matchesSearch =
      !term ||
      `${product.name} ${product.category} ${product.size}`
        .toLocaleLowerCase("pt-BR")
        .includes(term)
    return matchesCategory && matchesSearch
  })
}
```

2. Calcular o termo uma vez fora do `filter`, não dentro de cada iteração.
3. Testar:
   - maiúsculas/minúsculas com `pt-BR`;
   - nome, categoria e `size`;
   - busca + categoria simultâneas;
   - busca sem resultado;
   - preservação do termo ao trocar categoria.
4. Se a regra de busca evoluir para ignorar acentos, adicionar normalização com `normalize("NFD")` em uma tarefa separada; o requisito atual só exige caixa.

**Aceite:** testes unitários da função passam e o componente usa a função extraída.

### 3.5 Corrigir “Sobre nós”

**Arquivo:** `src/App.tsx` — header, linhas 450–457.

**Problema (lacuna de UX, não violação literal do RF-02):** o RF-02 exige apenas que “Sobre nós” permaneça em uma única linha. O botão, porém, chama `navigate("home")` e rola para o topo; a seção tem `id="sobre"` (linha 686), mas nunca é alcançada. Se o rótulo deve significar “ir para a seção Sobre”, o comportamento atual está incoerente.

**Passos:**

1. Criar `openHome({ anchor: "sobre" })` ou uma função `scrollToSobre`.
2. Se o usuário já estiver na Home, chamar `document.getElementById("sobre")?.scrollIntoView({ behavior: "smooth", block: "start" })`.
3. Se estiver em outra tela, navegar para Home, aguardar a renderização e então rolar até `#sobre` (por exemplo com um estado `pendingAnchor` consumido em `useEffect`).
4. Garantir que a Home mantenha `id="sobre"` na seção correta.
5. Considerar usar `aria-current` para o item ativo de navegação.

**Aceite (se a navegação para a seção for confirmada):** clicar em “Sobre nós” a partir do catálogo leva à seção “Por que é importante comprar peças de qualidade?”; clicar novamente na Home rola até ela. Caso a decisão seja manter o comportamento atual, renomear o item para algo como “Início” ou documentar a intenção.

### 3.6 Corrigir “Voltar ao topo”

**Arquivo:** `src/App.tsx` — `Footer`, linhas 1210–1212.

**Problema:** O botão chama `onHome`, que troca a tela para Home e limpa os filtros. O rótulo sugere apenas rolar a tela atual.

**Passos:**

1. Separar `onHome` de `onBackToTop`.
2. Implementar:

```ts
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" })
}
```

3. Passar `onBackToTop={scrollToTop}` ao `Footer`.
4. Manter o logo do rodapé com `onHome`, pois ele significa “voltar ao início”.
5. Testar a partir de Catálogo filtrado e de Detalhe.

**Aceite:** “Voltar ao topo” mantém a tela atual, os filtros e a busca, e rola até o topo.

### 3.7 Corrigir o menu mobile

**Arquivo:** `src/App.tsx` — `Header`, linhas 491–497 e 512–563.

**Problemas:**

- O botão não expõe `aria-expanded`/`aria-controls`.
- O menu não fecha por `Escape`.
- O menu não fecha por clique fora.
- O menu não fecha ao clicar na logo. Os itens internos já chamam `setMobileOpen(false)`; a logo não.
- O menu pode permanecer aberto ao interagir com controles fora do painel.

**Passos:**

1. Adicionar `aria-expanded={mobileOpen}`, `aria-controls="mobile-nav"` e `aria-label` já existente.
2. Dar `id="mobile-nav"` ao painel.
3. Criar refs para o botão e o painel.
4. Adicionar `useEffect` quando `mobileOpen` for verdadeiro:
   - escutar `Escape` e fechar;
   - escutar `mousedown`/`click` fora do painel e do botão e fechar;
   - limpar listeners no cleanup.
5. Fechar o menu no `onClick` da logo e em toda navegação que troca de tela.
6. Considerar bloquear a rolagem do body enquanto o menu estiver aberto, ou garantir que o painel tenha rolagem interna.

**Aceite:** `Escape`, clique externo, logo e seleção de item fecham o menu; `aria-expanded` reflete o estado.

### 3.8 Corrigir o painel de filtros mobile

**Arquivo:** `src/App.tsx` — `Catalog`, linhas 801–806 e 807.

**Passos:**

1. Adicionar `aria-expanded={filtersOpen}` e `aria-controls="catalog-filters"` ao botão `Filtrar produtos`.
2. Dar `id="catalog-filters"` ao `aside`.
3. Opcional: adicionar um botão “Fechar filtros” dentro do painel ou fechar após selecionar uma categoria.
4. Manter a abertura/fechamento pelo botão, como já funciona.

**Aceite:** leitor de tela anuncia o estado do painel; abrir e fechar continua funcionando.

### 3.9 Remover estado/dado morto da Home

**Arquivo:** `src/App.tsx` — `slides`, linhas 243–268; `Home`, linha 616; `Detail`, linhas 888–891.

**Passos:**

1. Remover `productId` dos slides ou usá-lo para navegar ao detalhe. Hoje ele não é consumido.
2. Simplificar a galeria de detalhe se ela sempre tem uma única imagem:
   - remover `activeImage` e o botão de miniatura redundante; ou
   - preparar a estrutura para múltiplas imagens, caso o produto vá evoluir.
3. Remover `gallery = [product.image]` recriado a cada render, se não for necessário.
4. Remover constantes e helpers sem uso no código. Assets não usados (`whatsapp.jpg`, `logo-vertical.png`) são tratados na Fase 6.

**Aceite:** sem código morto; comportamento visual preservado.

### 3.10 Revisar os valores de `size` dos produtos 18 e 24

**Arquivo:** `src/App.tsx` — array `products`.

**Problema (FIND-09 do `spec/spec.yml`):** o produto 18 usa `size: "Fresas"`, que repete a categoria e não informa medida, perfil ou aplicação. O produto 24 usa `size: "Adesivo âmbar"`, que descreve o tipo do produto, não a medida. Isso prejudica a busca por medida e a clareza do card.

**Passos:**

1. Confirmar com a fonte comercial a medida, o perfil ou a aplicação dos dois itens.
2. Substituir os valores por informação aprovada; se o dado ainda não existir, usar um texto explicitamente provisório (por exemplo, “Medida a confirmar”) em vez de inventar especificação.
3. Revisar se o mesmo problema ocorre em outros itens.
4. Atualizar os testes de busca por `size` com os novos valores.

**Aceite:** todos os `size` indicam medida, perfil ou aplicação; nenhum valor duplica a categoria ou descreve apenas o tipo do produto.

---

## 4. Fase 2 — Acessibilidade e contraste (P1)

### 4.1 Corrigir contraste de texto

**Arquivo:** `src/index.css` — tokens e seletores de texto.

**Evidência do axe:** uma regra `color-contrast` `serious` em todas as telas. Exemplos:

- `#ff9100` sobre `#ffffff`: 2,25:1; sobre `#f2f2f2`: 2,01:1. Afeta `.eyebrow`, `.product-category`, `.detail-copy > .eyebrow`, `.modal-heading > .eyebrow` e `.active` do menu.
- `#697386` sobre `#f2f2f2`: 4,26:1. Afeta textos da seção de qualidade e FAQ.
- `#697386` sobre `#e8ebee`: 3,99:1. Afeta legendas do rodapé e copyright.
- `#697386` sobre `#eaf2f8`: 4,21:1. Afeta o rótulo do produto selecionado no modal.

**Passos:**

1. Criar um token de texto laranja acessível, mantendo `#ff9100` para fundos, botões e elementos grandes:

```css
:root {
  --orange: #ff9100;          /* fundo/CTA; não usar como texto pequeno sobre branco */
  --orange-text: #a34e00;     /* texto e ícones sobre branco/cinza claro */
  --muted: #566173;           /* texto secundário sobre superfícies claras */
}
```

2. Trocar as ocorrências de texto laranja sobre fundo claro para `var(--orange-text)`:
   - `.eyebrow`
   - `.product-category`
   - `.category-grid button span`
   - `.desktop-nav > button.active`
   - `.desktop-nav > button:hover` e `.desktop-nav .small-cta:hover`
   - `.category-menu > button:hover`
   - `.zoom-control button:hover:not(:disabled)` (ícone; mínimo 3:1)
   - `.mobile-nav > p`
   - `.support-note svg`
   - `.detail-copy > .eyebrow`
   - `.modal-heading > .eyebrow`
   - qualquer outro texto ou ícone laranja sobre branco/cinza claro.
   - **Exceção:** `.eyebrow.light` (hero e faixas escuras) deve continuar com o laranja claro `#ffc36e`, que tem bom contraste sobre o azul-marinho. Não aplicar `--orange-text` nesse caso.
3. Ajustar `--muted` ou criar `--muted-strong` para superfícies `#f2f2f2`, `#e8ebee` e `#eaf2f8`. Validar cada combinação com contraste ≥ 4,5:1 para texto normal.
4. Não alterar a identidade global sem validar visualmente; o laranja original deve continuar nos CTAs e fundos.
5. Rodar `axe` novamente em Home, Catálogo, Detalhe e Modal.
6. Auditar o contraste não textual (WCAG 1.4.11): `--line: #cfcfcf` sobre branco tem cerca de 1,56:1 e é usado em campos, controle de quantidade, filtros, thumbnails e no zoom. Criar um token `--border-strong` com pelo menos 3:1 (por exemplo, `#697386` ou `#767676`) e aplicá-lo às bordas que identificam controles. O `#9aa5b1` dos marcadores de filtro tem cerca de 2,5:1 e também precisa ser reforçado.

**Aceite:** zero violações `color-contrast` nas quatro telas; texto normal ≥ 4,5:1; componentes e indicadores de estado ≥ 3:1.

### 4.2 Corrigir `aria-expanded` e associações

**Arquivos:** `src/App.tsx`

**Passos:**

1. Menu mobile:
   - `aria-expanded={mobileOpen}`;
   - `aria-controls="mobile-nav"`;
   - `id="mobile-nav"` no painel.
2. Filtros mobile:
   - `aria-expanded={filtersOpen}`;
   - `aria-controls="catalog-filters"`;
   - `id="catalog-filters"` no `aside`.
3. Menu de categorias:
   - manter `aria-expanded={categoriesOpen}`;
   - adicionar `aria-controls="category-dropdown"` e `id="category-dropdown"`;
   - adicionar fechamento por `Escape`.
4. Navegação principal:
   - adicionar `aria-current="page"` ao item Catálogo quando `page === "catalog"`;
   - avaliar `aria-current` para Home/Sobre nós.
5. Resultados do catálogo:
   - adicionar `aria-live="polite"` ao contador `.results-heading p` para anunciar mudanças de filtro/busca.
6. Carrossel:
   - adicionar `aria-live="polite"` ao conteúdo do slide, se a troca for relevante para leitores de tela;
   - manter as setas e os indicadores com nomes acessíveis;
   - aumentar a área clicável dos indicadores (hoje 22×4 px) para pelo menos 24×24 px, se possível.
7. Acordeão de dúvidas: associar cada botão à resposta com `aria-controls` e `id`, mantendo o `aria-expanded` já existente.
8. Reforçar o indicador de foco: o `outline` global atual, `rgba(255,145,0,.55)`, compõe cerca de 1,59:1 sobre branco, abaixo dos 3:1 exigidos para indicadores não textuais. Usar um anel de duas camadas que funcione em fundos claros e escuros (por exemplo, `outline: 3px solid var(--navy-dark)` + `box-shadow: 0 0 0 6px #fff`) e testar em botões, links, campos, menu e modal.

**Aceite:** todos os controles expansíveis informam estado e alvo; alterações de resultados são anunciadas.

### 4.3 Modal: foco, restauração e anúncio

**Arquivo:** `src/App.tsx` — `ContactModal`, linhas 1023–1176.

**Problemas confirmados:**

- Após 12 `Tab`, o foco sai do `[role="dialog"]`.
- Após fechar por `Escape`, o foco não retorna ao botão que abriu o modal.
- A confirmação de sucesso não tem `role="status"` nem `aria-live`.
- Os campos não têm `required`/`autocomplete`.
- O efeito depende de `onClose`, que é recriado a cada render do `App`, podendo refocar o botão de fechar e reexecutar listeners.

**Passos:**

1. Estabilizar `onClose` com `useCallback` no `App` ou usar uma ref no modal para o callback.
2. Implementar focus trap:
   - obter todos os elementos focáveis dentro do dialog;
   - interceptar `Tab` e `Shift+Tab` nas extremidades;
   - manter o foco dentro do modal enquanto aberto.
3. Salvar o elemento que abriu o modal e restaurar o foco ao fechar.
4. Aplicar `inert` ou `aria-hidden` ao conteúdo de fundo enquanto o modal estiver aberto, se compatível com a estrutura. Não usar `aria-hidden` no container que contém o próprio dialog.
5. No sucesso, adicionar `role="status"` e `aria-live="polite"` ao bloco de confirmação.
6. Nos erros, adicionar um resumo com `role="alert"` ou mover o foco para o primeiro campo inválido. Manter `aria-invalid`/`aria-describedby` já implementados.
7. Adicionar aos campos:
   - `required` (o formulário já tem `noValidate`, então o comportamento visual continua controlado pela validação manual);
   - `autoComplete="organization"` para nome da empresa;
   - `autoComplete="tel"` e `inputMode="tel"` para celular;
   - `autoComplete="off"` nos demais campos, se fizer sentido.
8. Garantir que o botão de fechar continue sendo o foco inicial, conforme RF-11.7.

**Aceite:** foco nunca sai do modal por Tab; foco retorna ao acionador; confirmação e erros são anunciados; campos têm semântica de autofill.

### 4.4 Skip link e landmarks

**Passos:**

1. Adicionar um skip link no início do `App`:

```tsx
<a className="skip-link" href="#main-content">Ir para o conteúdo principal</a>
```

2. Dar `id="main-content"` ao `<main>` de cada tela.
3. Estilizar `.skip-link` para aparecer somente no foco.
4. Alternativa: habilitar `accessibility.addBypassLinks` no `site.json`, mas o texto padrão é em inglês (“Skip to content”); preferir o link próprio em português.
5. Verificar que o skip link funciona em Home, Catálogo e Detalhe.
6. Gerenciar o foco na troca de tela: como a SPA não muda de URL, mover o foco para o `h1` (com `tabIndex={-1}`) ou para o `<main>` após a navegação, ou anunciar a nova tela em uma região `aria-live`. Hoje o foco permanece no botão que acionou a navegação.

**Aceite:** Tab no topo da página revela “Ir para o conteúdo principal”; ativar move o foco para o conteúdo; a troca de tela é perceptível por teclado e leitor de tela.

---

## 5. Fase 3 — Idioma, metadados e Figma Make (P1)

### 5.1 Corrigir `lang`, título e descrição

**Evidência:** o build gera:

```html
<html lang="en">
<title>Figma Make App</title>
<meta name="description" content="Provides a professional institutional website prototype...">
```

**Opção A — manter o Figma Make (correção mínima):**

1. Editar `.figma/make/site.json`:

```json
{
  "title": "ConstruMóveis — Ferramentas para marcenaria",
  "language": "pt-BR",
  "description": "Conheça fresas, brocas e ferramentas da ConstruMóveis para marcenaria e produção moveleira.",
  "robots": { "index": false },
  "accessibility": { "addBypassLinks": false, "ignoreReducedMotion": false }
}
```

2. Garantir que `.figma/make/site.json` seja versionado; o `vite.config.ts` importa esse arquivo e o build quebra em um clone sem ele.
3. Rodar `pnpm build` e conferir `dist/index.html`.

**Opção B — remover o acoplamento do Figma Make (recomendada se o projeto não continuar lá):**

1. Substituir os placeholders de `index.html` por valores estáticos:

```html
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ConstruMóveis — Ferramentas para marcenaria</title>
    <meta name="description" content="Conheça fresas, brocas e ferramentas da ConstruMóveis para marcenaria e produção moveleira." />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

2. Remover de `vite.config.ts`:
   - o import de `./.figma/make/site.json`;
   - o plugin `figmaSiteConfiguration`;
   - os plugins `figmaErrorOverlayReplay`, `figmaReactRefreshBoundaryFallback` e `figmaMakeKitPlugin`, se a prévia do Figma Make não for mais necessária;
   - a dependência de `FIGMA_PUBLIC_URL`, `FIGMA_DEV_SERVER_HOST` e `PORT`; definir `base`, `server` e `preview` explicitamente para o novo ambiente.
3. Manter apenas `react()` e `tailwindcss()` na configuração final (e o alias `@`, se ainda for usado).
4. Remover comentários e tipos específicos do Figma que ficarem sem uso.
5. Validar que `pnpm build` funciona sem a pasta `.figma`.

**Aceite:** HTML final com `lang="pt-BR"`, título e descrição corretos, build sem dependência implícita de `.figma`.

### 5.2 Corrigir favicon e metadados de marca

1. Substituir `public/favicon.svg` (atualmente ícone genérico do Figma Make) por um favicon da ConstruMóveis.
2. Adicionar `theme-color` com o azul-marinho principal, se desejado.
3. Adicionar Open Graph/Twitter apenas se houver URL pública e imagem aprovada.
4. Manter `noindex` enquanto for protótipo; remover antes de publicação definitiva.
5. Verificar títulos e descrições em todas as rotas lógicas; a SPA tem um único HTML, então o título é global.
6. Opcional: atualizar `document.title` por tela (Home, Catálogo, Detalhe) em um `useEffect`, usando o nome do produto no detalhe. Isso melhora a aba e a orientação de leitores de tela, mas não resolve SEO sem URLs distintas.

**Aceite:** favicon da marca, `theme-color` coerente e metadados em português.

### 5.3 Corrigir a dependência implícita de `.figma`

**Problema:** `vite.config.ts` importa `./.figma/make/site.json`. Esse arquivo não está garantido em um clone limpo enquanto não for versionado; o build passa a depender de configuração oculta.

**Passos:**

1. Escolher entre versionar `.figma/make/site.json` ou remover o import (Opção B).
2. Se mantiver o Figma Make, documentar no README/AGENTS que `.figma/make/site.json` é obrigatório e incluir o arquivo no repositório.
3. Se remover, ajustar `vite.config.ts` e validar em uma cópia limpa sem `.figma`.

**Aceite:** clone limpo consegue executar `pnpm install && pnpm build` sem configuração oculta.

---

## 6. Fase 4 — Header, responsividade e UX (P2)

### 6.1 Corrigir o encolhimento da logo no desktop

**Evidência:** capturas em 1440, 1200, 1100, 1051, 1050, 760 e 375 px:

- 1440: logo 205 px;
- 1100: logo 138 px;
- 1051: logo 101 px;
- 1050: logo volta a 205 px porque o menu desktop é ocultado.

Não há sobreposição, mas a logo fica pequena e há um salto visual estranho na transição de 1051 para 1050.

**Passos:**

1. No CSS, impedir o encolhimento da logo:

```css
.logo-button {
  flex-shrink: 0;
}
```

2. Permitir que a busca encolha com um mínimo utilizável:

```css
.header-search {
  flex-shrink: 1;
  min-width: 140px;
}
```

3. Testar 1440, 1200, 1100, 1051, 1050, 900, 768, 761, 760, 430, 401, 400, 375 e 320 px.
4. Se a busca ficar pequena demais, aumentar o breakpoint do menu mobile de 1050 para 1180–1200 px ou reduzir paddings/letter-spacing da navegação. Não aplicar `flex-shrink: 0` na logo isoladamente em 1051–1100 px sem antes elevar o breakpoint, pois a soma dos itens pode voltar a estourar a linha.
5. Verificar que `.zoom-control` continua acessível e que nada cria rolagem horizontal.

**Aceite:** logo com largura consistente em desktop/tablet; nenhuma sobreposição ou overflow; busca utilizável.

### 6.2 Adaptar “Explore por categoria” ao número real de categorias

**Arquivo:** `src/index.css` — `.category-grid`.

**Problema:** a grade usa `repeat(4, 1fr)`, mas existem 3 categorias. A Home mostra 3 blocos e deixa uma coluna vazia à direita.

**Passos:**

1. Trocar por uma grade adaptável:

```css
.category-grid {
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}
```

2. Ou usar `repeat(3, 1fr)` no desktop e manter 2/1 colunas nos breakpoints.
3. Testar com as 3 categorias atuais e com uma eventual quarta categoria.

**Aceite:** os cards preenchem a largura disponível sem coluna vazia; tablet/mobile continuam corretos.

### 6.3 Revisar alvos de toque pequenos

1. Aumentar a área de toque dos indicadores do carrossel (22×4 px) para pelo menos 24×24 px.
2. Verificar o botão “Voltar ao topo” no rodapé: adicionar `min-height` se necessário.
3. Verificar os botões de zoom em 320–400 px (26–30 px de largura); manter área mínima confortável.
4. Garantir que o foco visível não seja cortado por containers com `overflow: hidden`.

**Aceite:** todos os controles principais são acionáveis por toque sem precisão excessiva.

### 6.4 Revisar o menu mobile e o overlay

- Fechar ao navegar, ao clicar na logo, com `Escape` e com clique externo.
- Se o menu ocupar a tela, bloquear a rolagem do body.
- Manter foco visível e ordem de tabulação natural.
- Garantir que o menu não cubra a faixa de atalhos de forma confusa em tablet (761–1050 px).

---

## 7. Fase 5 — Arquitetura, tipagem e boas práticas (P2)

### 7.1 Dividir o `App.tsx`

**Situação atual:** `src/App.tsx` tem cerca de 1.330 linhas e concentra dados, tipos, ícones, nove componentes, regras de negócio, navegação e estilos de comportamento.

**Estrutura sugerida:**

```text
src/
  App.tsx                     # composição e estado de navegação
  types.ts                    # Product, Page, Category, Navigation
  data/
    products.ts               # 24 produtos
    slides.ts                 # slides do carrossel
    faqs.ts                   # perguntas do detalhe
  components/
    Header.tsx
    Home.tsx
    Catalog.tsx
    ProductCard.tsx
    Detail.tsx
    ContactModal.tsx
    Footer.tsx
    Icon.tsx
  hooks/
    useOutsideClick.ts
    useBodyScrollLock.ts
    useFocusTrap.ts
  lib/
    catalog.ts                # filtro, busca e contagem
    phone.ts                  # validação de telefone
    whatsapp.ts               # mensagem contextual
```

**Passos:**

1. Mover dados para `src/data` e importar onde necessário.
2. Extrair o tipo `Product` e demais tipos para `src/types.ts`.
3. Extrair cada componente para um arquivo com sua própria interface de props.
4. Extrair hooks reutilizáveis:
   - fechamento por clique externo;
   - bloqueio de scroll;
   - focus trap;
   - zoom.
5. Extrair funções puras para `src/lib` e cobri-las com testes.
6. Manter `App.tsx` responsável pela composição e navegação.

**Aceite:** nenhum arquivo de componente com centenas de linhas; build e comportamento preservados.

### 7.2 Melhorar a tipagem

1. Tipar categorias com união literal:

```ts
const categories = ["Fresas", "Brocas", "Ferramentas"] as const
type ProductCategory = (typeof categories)[number]
```

2. Se a regra do projeto exige derivar categorias de produtos, manter a derivação e validar o tipo:

```ts
const categories = Array.from(new Set(products.map((p) => p.category)))
```

3. Remover `Number(context)` e o teste `/^\d+$/` da navegação (Fase 1).
4. Usar `import type` para tipos.
5. Tipar `selectedProduct` como `Product | null` e tratar o estado inicial:

```ts
const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
```

6. Tratar produto inexistente ao abrir o detalhe e não renderizar detalhe sem produto.
7. Considerar, após a refatoração, habilitar:
   - `noUncheckedIndexedAccess`;
   - `noUnusedLocals`;
   - `noUnusedParameters`.

Com `noUncheckedIndexedAccess`, o compilador acusou 6 pontos de acesso possivelmente indefinido (`slides[slide]`, `products[0]`, `selectedProduct`). Isso é uma melhoria opcional, mas alinhada a boas práticas.

8. Separar `tsconfig` de aplicação e de ferramentas (`tsconfig.app.json` / `tsconfig.node.json`), como no template Vite, para não misturar tipos DOM e Node.

**Aceite:** `tsc --noEmit` passa; tipos de navegação não permitem categoria inválida; nenhum acesso não verificado a arrays potencialmente vazios.

### 7.3 Estabilizar callbacks e efeitos

1. Envolver `onClose` do modal em `useCallback` ou usar uma ref para evitar que o efeito de foco/listener seja reexecutado quando o `App` renderiza.
2. Revisar dependências de todos os `useEffect`:
   - zoom: `[zoom]` está correto;
   - clique externo do menu de categorias: `[categoriesOpen]` está correto;
   - modal: estabilizar `onClose`;
   - novos efeitos de menu mobile: limpar listeners.
3. Evitar criar callbacks inline em listas longas se `react-perf` for adotado como gate; para 24 produtos, isso é otimização opcional.

**Aceite:** abrir modal, focar um campo e provocar um re-render do `App` não reposiciona o foco no botão de fechar.

### 7.4 Melhorar organização do CSS

1. Separar tokens, reset, layout, componentes e breakpoints em arquivos ou seções claras.
2. Substituir cores hardcoded repetidas por tokens:
   - `#f7f9fb`, `#ffab38`, `#dbe7f2`, `#e7edf3`, `#d9dee4`, `#e2e7ec`, etc.
3. Manter `@import` no topo de `src/index.css`, conforme AGENTS.
4. Remover classes/regras sem uso depois da refatoração.
5. Evitar misturar Tailwind utilitário com `style` inline no mesmo elemento (ex.: botão “Sobre nós”).
6. Validar novamente com `csstree-validator`.

**Aceite:** tokens consistentes, sem duplicação relevante e CSS válido.

### 7.5 Revisar a semântica dos componentes

1. `Icon`: mover o objeto `paths` para fora do componente ou usar `switch`; não recriar todos os ícones a cada render.
2. `ProductCard`: manter título como `<button>` (abre detalhe) e contato como botão separado; está correto.
3. `Detail`: se a galeria continuar com uma imagem, remover o estado de miniatura; se houver múltiplas imagens, implementar navegação por teclado.
4. `Footer`: separar semanticamente “início” (logo) de “topo” (scroll).
5. `Header`: separar visualmente o menu de categorias do menu mobile e evitar duplicação de lógica de busca.
6. `App`: concentrar apenas estado de navegação, produto selecionado, modal e busca; mover regras de filtro para `lib/catalog.ts`.

---

## 8. Fase 6 — Performance, assets e limpeza (P3)

### 8.1 Imagens

**Evidência:** as imagens de produto não têm `loading`, `decoding`, `width` ou `height`; todas têm 1024×1024. A Home carrega 1 imagem remota do Unsplash.

**Passos:**

1. Adicionar às imagens de produto:

```tsx
<img
  src={product.image}
  alt={`Imagem ilustrativa de ${product.name}`}
  loading="lazy"
  decoding="async"
  width={1024}
  height={1024}
/>
```

2. A imagem principal do detalhe pode ser `loading="eager"` se for o conteúdo principal.
3. A imagem do hero deve ter prioridade alta e não deve ser lazy; garantir `fetchPriority="high"` se ela for o LCP.
4. Migrar a imagem do Unsplash para `public/assets` em WebP otimizado.
5. Considerar `srcSet`/`sizes` para product cards, se o conjunto crescer.
6. Comprimir WebPs e verificar tamanho final.

**Aceite:** lazy loading nas listas, dimensões explícitas, zero dependência remota de imagem e LCP aceitável.

### 8.2 Fontes

1. A fonte Inter vem do Google Fonts. Para eliminar dependência externa e melhorar privacidade/performance, considerar self-host com `@font-face` e `font-display: swap`.
2. Se mantiver o Google Fonts, adicionar `preconnect` para `fonts.googleapis.com` e `fonts.gstatic.com`.
3. Garantir fallback local (`Arial`, `sans-serif`) — já existe.

### 8.3 Limpeza de assets e repositório

1. Remover `public/assets/whatsapp.jpg` e `public/assets/logo-vertical.png` se não forem usados (confirmado por busca).
2. Remover a pasta `imgs/`, que duplica os arquivos de `public/assets/`.
3. Mover ou remover `imgs-prototipo/` (21 screenshots, ~12 MB) e `logos-do-site/` (arquivos de identidade) do diretório de deploy, ou documentá-los como material de design fora do build.
4. Verificar se imagens de família são suficientes ou se cada SKU terá imagem própria; a instrução atual permite representação por família.
5. O `.gitattributes` marca `png`, `jpg` e `webp` como Git LFS. Garanta que o Git LFS esteja instalado e habilitado no CI e nos clones, ou remova essas regras para assets pequenos; sem LFS, as imagens chegam como ponteiros e o site quebra.
6. Adicionar `*.png`/`*.jpg` de protótipo ao `.gitignore` se forem descartáveis.

**Aceite:** repositório sem duplicatas de asset usadas no build; build e preview não dependem de arquivos de design.

### 8.4 Pequenas melhorias de performance

1. Mover o mapa de ícones para fora do `Icon`.
2. Mover o array `faqs`, hoje recriado dentro de `Detail` (linha 892), para o escopo do módulo. `slides` e `products` já são constantes de módulo; não precisam de `useMemo`.
3. Calcular `filtered` e contagem com `useMemo` apenas se o catálogo crescer; para 24 itens, não é obrigatório.
4. Não adicionar bibliotecas para carrossel, modal ou zoom; a implementação atual não precisa.
5. Medir o bundle após a refatoração: hoje 68,25 kB gzip de JS é aceitável para o escopo.

---

## 9. Fase 7 — Testes e quality gates (P1/P2)

### 9.1 Testes unitários

Adicionar Vitest e testar funções puras:

- `filterProducts`:
  - busca vazia;
  - busca por nome;
  - busca por categoria;
  - busca por `size`;
  - caixa alta/baixa com `pt-BR`;
  - categoria + busca;
  - nenhum resultado.
- mensagem de WhatsApp:
  - detalhe;
  - catálogo filtrado;
  - contexto geral.
- validação de telefone:
  - 9 dígitos inválido;
  - 10 dígitos válido;
  - caracteres não numéricos;
  - string vazia.
- pluralização de resultados.

### 9.2 Testes de componente

Usar React Testing Library:

- Header:
  - zoom +/−/reset, limites e `disabled`;
  - menu de categorias abre/fecha;
  - menu mobile `aria-expanded`;
  - busca envia para catálogo.
- Catalog:
  - filtros, busca combinada, estado vazio, limpeza.
- Detail:
  - quantidade mínima 1;
  - acordeão abre/fecha;
  - CTA abre modal com produto.
- ContactModal:
  - validação de nome/telefone;
  - foco inicial;
  - `Escape`, backdrop e botão;
  - foco preso e restaurado;
  - confirmação sem prometer envio real.

### 9.3 Testes E2E

Adicionar Playwright com cenários:

1. Home → Catálogo → filtro Fresas → detalhe → voltar.
2. Busca por `broca`, `35 mm` e termo inexistente.
3. Ferramentas com Fresas/Brocas ativas → 24 produtos.
4. Ver catálogo completo com busca residual → 24 produtos.
5. Limpar filtros com busca ativa → 24 produtos.
6. Modal vazio/inválido/válido, `Escape`, backdrop, foco.
7. WhatsApp em detalhe e catálogo filtrado.
8. Zoom 80/100/120%.
9. Viewports 1440, 1024, 768, 375 e 320; detectar overflow e sobreposição.
10. `axe` em Home, Catálogo, Detalhe e Modal; falhar em `serious`/`critical`.

### 9.4 Quality gate final

Adicionar ao CI:

```bash
pnpm run format:check
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run build
pnpm run test:e2e
```

**Critérios de pronto técnicos:**

- `tsc --noEmit` sem erros.
- `pnpm build` sem erros.
- `pnpm lint` sem erros (avisos revisados).
- `oxfmt --check` passando.
- `axe` sem violações `serious`/`critical` nas quatro telas.
- Nenhum erro de console ou requisição falha.
- Nenhum overflow horizontal em 320–1440 px.
- Todos os 24 produtos disponíveis.
- Fluxos críticos de catálogo, modal, WhatsApp e zoom cobertos por testes.

---

## 10. Matriz de achados e passos

| ID | Severidade | Achado | Fase | Aceite |
|---|---|---|---|---|
| A-01 | Alta | `tsc` falha em `App.tsx:270` e `App.tsx:364` | 0.1 | `tsc --noEmit` zero |
| A-02 | Alta | “Ferramentas” mantém categoria ativa | 1.1 | 24 produtos |
| A-03 | Média | “Ver catálogo completo” herda busca não submetida | 1.1 | 24 produtos |
| A-04 | Média | “Limpar filtros” não limpa busca | 1.2 | 24 produtos |
| A-05 | Média | “1 resultado encontrados” | 1.3 | Concordância correta |
| A-06 | Média (UX) | “Sobre nós” não ancora em `#sobre` (confirmar intenção) | 1.5 | Seção visível ou rótulo ajustado |
| A-07 | Média | “Voltar ao topo” muda para Home | 1.6 | Mantém tela |
| A-08 | Média | `lang="en"`, título e description genéricos | 3.1 | `pt-BR` e título correto |
| A-09 | Média | Favicon do Figma Make | 3.2 | Favicon da marca |
| A-10 | Média | Contraste laranja 2,25:1 e muted 3,99–4,26:1 | 2.1 | `axe` zero |
| A-11 | Média | Foco escapa do modal e não retorna | 2.3 | Focus trap/restore |
| A-12 | Média | Imagens sem lazy loading/dimensões | 6.1 | Atributos presentes |
| A-13 | Média | Logo encolhe para 101 px em 1051 px | 4.1 | Largura estável |
| A-14 | Baixa | `aria-expanded` ausente em menu/filtros mobile | 2.2 | Atributos presentes |
| A-15 | Baixa | Menu mobile não fecha por Escape/fora/logo | 3.7 | Fecha em todos |
| A-16 | Baixa | Confirmação do modal sem `aria-live` | 2.3 | Anúncio |
| A-17 | Baixa | Campos sem `required`/`autocomplete` | 2.3 | Semântica |
| A-18 | Baixa | Grade de categorias com 4 colunas para 3 itens | 4.2 | Grade adaptável |
| A-19 | Baixa | Imagem remota do Unsplash | 6.1 | Asset local |
| A-20 | Baixa | `App.tsx` monolítico e sem lint/testes | 5, 7 | Estrutura e gates |
| A-21 | Baixa | Assets duplicados e screenshots no repo | 6.3 | Limpeza |
| A-22 | Baixa | Acoplamento rígido a `.figma/make/site.json` | 3.3 | Build portátil |
| A-23 | Baixa | `size` dos produtos 18 e 24 não indica medida/perfil | 3.10 | Dados confirmados |
| A-24 | Média | Outline de foco com contraste de ~1,59:1 sobre branco | 2.2 | Foco com ≥ 3:1 |
| A-25 | Média | Bordas de controles (`#cfcfcf`) com ~1,56:1 sobre branco | 2.1 | Componentes com ≥ 3:1 |

### 10.1 Evidências dos testes de comportamento

A suíte externa executou 66 asserções; 47 passaram e 19 falharam. As falhas confirmadas foram:

| Teste | Esperado | Obtido | Achado |
|---|---|---|---|
| INIT-02 | `lang="pt-BR"` | `lang="en"` | A-08 |
| INIT-03 | Título da ConstruMóveis | `Figma Make App` | A-08 |
| INIT-07 | Description em português | Texto genérico em inglês | A-08 |
| PERF-01 | Imagens com `loading` e dimensões | Atributos ausentes | A-12 |
| PERF-02 | Nenhuma imagem remota | 1 imagem do Unsplash | A-19 |
| CAT-06 | 24 produtos após “Ferramentas” | 7 (filtro Brocas mantido) | A-02 |
| CAT-08b | “1 resultado encontrado” | “1 resultado encontrados” | A-05 |
| CAT-10 | 24 produtos após “Limpar filtros” | 0 (busca não limpa) | A-04 |
| HOME-01 | 24 produtos em “Ver catálogo completo” | 12 (busca residual) | A-03 |
| NAV-01 | Rolar até `#sobre` | Home no topo (`scrollY: 0`) | A-06 |
| FOOT-01 | Permanecer no catálogo e rolar | Mudou para Home | A-07 |
| MOD-07b | Confirmação com `role=status`/`aria-live` | Sem anúncio | A-16 |
| FORM-01 | `required` e `autocomplete` | Ausentes | A-17 |
| MOD-10 | Foco preso ao dialog | Foco escapou após 12 `Tab` | A-11 |
| MOD-11 | Foco restaurado no acionador | Foco perdido | A-11 |
| MOB-01 | Menu mobile com `aria-expanded` | Atributo ausente | A-14 |
| MOB-03 | Filtro mobile com `aria-expanded` | Atributo ausente | A-14 |
| MOB-05 | `Escape` fecha o menu mobile | Continua aberto | A-15 |
| MOB-06 | Clique externo fecha o menu mobile | Continua aberto | A-15 |

O `axe-core` não detectou essas falhas de interação; ele encontrou apenas `color-contrast`. Isso reforça a necessidade dos testes de componente/E2E da Fase 7, além do teste automatizado de acessibilidade.

---

## 11. Sequência recomendada de commits/PRs

1. **PR 1 — Tipagem e pipeline:** corrigir os dois erros, adicionar `typecheck`, lint, format check e CI. Sem mudanças visuais.
2. **PR 2 — Navegação, filtros e testes unitários:** refatorar `navigate`, corrigir Ferramentas, catálogo completo, limpar filtros, concordância, Sobre nós e voltar ao topo; extrair `filterProducts` e configurar Vitest para cobri-lo.
3. **PR 3 — Acessibilidade:** contraste, `aria-expanded`, focus trap, restauração, `aria-live`, `required`/`autocomplete`, skip link. Rodar axe.
4. **PR 4 — Metadados e Figma Make:** lang/título/description/favicon e decisão de acoplamento.
5. **PR 5 — Responsividade e UX:** logo/header, grade de categorias, menu mobile, alvos de toque.
6. **PR 6 — Refatoração estrutural:** dividir `App.tsx`, extrair hooks/libs, tipos, CSS.
7. **PR 7 — Performance e limpeza:** imagens, fontes, assets duplicados, remoção de código morto.
8. **PR 8 — Testes de componente e E2E:** Testing Library, Playwright e axe no CI.

Essa ordem mantém cada PR pequeno, revisável e com comportamento verificável.

---

## 12. Comandos de verificação

```bash
# Dependências
corepack pnpm install --frozen-lockfile

# Tipos
corepack pnpm exec tsc --noEmit

# Formatação
corepack pnpm exec oxfmt --check src/App.tsx src/index.css

# Lint (após configurar)
corepack pnpm exec oxlint src

# CSS
corepack pnpm dlx csstree-validator src/index.css

# Build
corepack pnpm build

# Testes unitários (após configurar)
corepack pnpm test

# E2E (após configurar)
corepack pnpm test:e2e
```

Para a validação manual/E2E local, usar uma porta separada da prévia do Figma Make:

```bash
corepack pnpm preview --host 127.0.0.1 --port 4173 --strictPort
```

## 13. Critérios de aceite finais

- [ ] `tsc --noEmit` passa sem erros.
- [ ] `pnpm build` passa.
- [ ] `pnpm lint` e `oxfmt --check` passam.
- [ ] 24 produtos disponíveis e filtros corretos.
- [ ] “Ferramentas” e “Ver catálogo completo” abrem 24 produtos.
- [ ] “Limpar filtros” limpa categoria e busca; “Limpar categoria” preserva a busca.
- [ ] “Sobre nós” tem decisão implementada (âncora em `#sobre` ou rótulo ajustado).
- [ ] “Voltar ao topo” preserva a tela atual.
- [ ] Modal com foco preso, foco restaurado, erros e sucesso anunciados.
- [ ] Menu mobile e filtros mobile expõem `aria-expanded`; menu fecha por `Escape`, clique externo e navegação.
- [ ] Indicador de foco visível com contraste ≥ 3:1.
- [ ] Bordas de campos e controles com contraste ≥ 3:1 (WCAG 1.4.11).
- [ ] `axe` sem violações `serious`/`critical` em Home, Catálogo, Detalhe e Modal.
- [ ] `lang="pt-BR"`, título e descrição em português no HTML final.
- [ ] Favicon da ConstruMóveis.
- [ ] Header sem encolhimento excessivo da logo e sem overflow de 320 a 1440 px.
- [ ] Grade de categorias sem coluna vazia.
- [ ] Valores de `size` dos produtos 18 e 24 revisados e aprovados.
- [ ] Imagens com lazy loading/dimensões e assets locais.
- [ ] Testes unitários, componente e E2E no CI.
- [ ] Nenhum erro de console ou requisição falha nos fluxos testados.
