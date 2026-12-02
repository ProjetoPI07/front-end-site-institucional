# ConstruMóveis

Site institucional de ferramentas para marcenaria e produção moveleira. É um protótipo responsivo de página única, desenvolvido em **TypeScript** com **React**, **Vite** e **Tailwind CSS**. Os dados do catálogo são locais; não há backend nem banco de dados.

## Funcionalidades e regras principais

- **Navegação:** a página inicial apresenta os destaques e dá acesso ao catálogo. Cada produto tem uma tela de detalhe com descrição, medida ou aplicação e opção de orçamento.
- **Catálogo:** os 24 produtos podem ser filtrados por categoria e buscados por nome, categoria ou medida. Busca e categoria funcionam juntas: limpar a categoria preserva o texto digitado; limpar todos os filtros restaura o catálogo completo.
- **Orçamento:** ao abrir o formulário pelo produto, o item de interesse já vem preenchido. Nome da empresa e celular com pelo menos dez dígitos são obrigatórios. A confirmação é local e não envia dados.
- **WhatsApp:** o botão abre uma conversa com uma mensagem que menciona o produto ou a categoria em consulta, quando aplicável.

## Acessibilidade

O site oferece navegação por teclado, foco visível, atalho para o conteúdo principal e zoom de **80% a 120%**. O formulário mantém o foco enquanto está aberto e pode ser fechado com `Escape`. O widget oficial **VLibras** oferece tradução de conteúdo para a Língua Brasileira de Sinais.

## Estrutura do projeto

| Caminho | Conteúdo |
| --- | --- |
| `src/main.tsx` e `src/App.tsx` | Inicialização da aplicação, navegação e estado compartilhado. |
| `src/catalog.ts` | Produtos, categorias e regras de busca. |
| `src/components/` | Telas e componentes, como cabeçalho, cards e formulário. |
| `src/index.css` e `public/assets/` | Estilos responsivos, logos e imagens dos produtos. |
| `tests/` | Testes do catálogo e dos fluxos no navegador. |

## Como executar

Com **Node.js 24** e **Corepack**, execute na raiz do repositório:

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Abra `http://localhost:8443`. Para verificar tipos, lint, formatação, testes unitários e build, execute `corepack pnpm verify`.
