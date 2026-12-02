export type Page = "home" | "catalog" | "detail"
export type IconName = "arrow-left" | "arrow-right" | "arrow-up" | "check" | "chevron-down" | "filter" | "menu" | "minus" | "phone" | "plus" | "search" | "send" | "x"

export type Category = typeof products[number]["category"]
export type Product = {
  id: number
  name: string
  category: string
  size: string
  summary: string
  image: string
  featured?: boolean
}

export const products = [
  {
    id: 1,
    name: "Puxador Cava",
    category: "Fresas",
    size: "Perfil para puxador cava",
    summary:
      "Ferramenta indicada para usinagem de puxadores tipo cava em painéis e peças de madeira, proporcionando um acabamento uniforme e integrado ao móvel.",
    image: "/assets/familia-fresas.webp",
    featured: true,
  },
  {
    id: 2,
    name: "Desbaste",
    category: "Fresas",
    size: "Operação de desbaste",
    summary:
      "Ferramenta utilizada para operações de desbaste e remoção de material, auxiliando na preparação da peça para as etapas seguintes de usinagem.",
    image: "/assets/familia-fresas.webp",
  },
  {
    id: 3,
    name: "Vbit 45",
    category: "Fresas",
    size: "Ângulo de 45°",
    summary:
      "Fresa tipo V com ângulo de 45°, indicada para gravações, chanfros e acabamentos decorativos em superfícies de madeira e derivados.",
    image: "/assets/familia-fresas.webp",
  },
  {
    id: 4,
    name: "Broca 35 mm – Dobradiça",
    category: "Brocas",
    size: "35 mm",
    summary:
      "Broca de 35 mm indicada para a execução de furos destinados à instalação de dobradiças caneco em portas de móveis.",
    image: "/assets/familia-brocas.webp",
    featured: true,
  },
  {
    id: 5,
    name: "Broca 3 mm – Furo de marcação",
    category: "Brocas",
    size: "3 mm",
    summary:
      "Broca de 3 mm utilizada para realizar furos de marcação e posicionamento, auxiliando na precisão da montagem e da usinagem.",
    image: "/assets/familia-brocas.webp",
  },
  {
    id: 6,
    name: "Broca 5 mm – Pino de prateleira",
    category: "Brocas",
    size: "5 mm",
    summary:
      "Broca de 5 mm indicada para a perfuração de furos destinados à instalação de pinos de sustentação de prateleiras.",
    image: "/assets/familia-brocas.webp",
  },
  {
    id: 7,
    name: "Broca 8 mm – Cavilha",
    category: "Brocas",
    size: "8 mm",
    summary:
      "Broca de 8 mm utilizada na execução de furos para encaixe de cavilhas, contribuindo para o alinhamento e a união de peças.",
    image: "/assets/familia-brocas.webp",
  },
  {
    id: 8,
    name: "Broca 10 mm – VB",
    category: "Brocas",
    size: "10 mm",
    summary:
      "Broca de 10 mm indicada para operações de furação relacionadas ao sistema VB, conforme as especificações do projeto e do conjunto utilizado.",
    image: "/assets/familia-brocas.webp",
  },
  {
    id: 9,
    name: "Broca 15 mm – Conector Tab",
    category: "Brocas",
    size: "15 mm",
    summary:
      "Broca de 15 mm indicada para a execução de furos destinados à aplicação de conectores do tipo Tab.",
    image: "/assets/familia-brocas.webp",
  },
  {
    id: 10,
    name: "Broca 20 mm – VB2",
    category: "Brocas",
    size: "20 mm",
    summary:
      "Broca de 20 mm indicada para operações de furação relacionadas ao sistema VB2, conforme as especificações do projeto e do conjunto utilizado.",
    image: "/assets/familia-brocas.webp",
  },
  {
    id: 11,
    name: "Cones Router",
    category: "Ferramentas",
    size: "Acessório para router",
    summary:
      "Acessório para sistemas router, utilizado na adaptação e no posicionamento de ferramentas durante operações de usinagem compatíveis.",
    image: "/assets/familia-router.webp",
  },
  {
    id: 12,
    name: "Fresa 8 × 38 – Reengrosso sanduíche",
    category: "Fresas",
    size: "8 × 38 mm",
    summary:
      "Fresa de 8 × 38 mm indicada para operações de reengrosso em materiais e painéis do tipo sanduíche, auxiliando na obtenção das dimensões desejadas.",
    image: "/assets/familia-fresas.webp",
  },
  {
    id: 13,
    name: "Fresa 7 × 20",
    category: "Fresas",
    size: "7 × 20 mm",
    summary:
      "Fresa de 7 × 20 mm destinada a operações de usinagem e acabamento em peças e painéis, conforme o perfil e a aplicação necessários.",
    image: "/assets/familia-fresas.webp",
    featured: true,
  },
  {
    id: 14,
    name: "Fresa 6 × 28 – Chapa 25",
    category: "Fresas",
    size: "6 × 28 mm",
    summary:
      "Fresa de 6 × 28 mm indicada para usinagem de chapas com espessura de referência de 25 mm.",
    image: "/assets/familia-fresas.webp",
  },
  {
    id: 15,
    name: "Fresa 6 × 20 – Chapa 15 e 18",
    category: "Fresas",
    size: "6 × 20 mm",
    summary:
      "Fresa de 6 × 20 mm indicada para operações de usinagem em chapas de 15 mm e 18 mm, conforme a aplicação prevista.",
    image: "/assets/familia-fresas.webp",
  },
  {
    id: 16,
    name: "Fresa 4 × 20 – Peças delicadas",
    category: "Fresas",
    size: "4 × 20 mm",
    summary:
      "Fresa de 4 × 20 mm indicada para usinagem de peças delicadas, permitindo trabalhar detalhes que exigem maior cuidado durante a operação.",
    image: "/assets/familia-fresas.webp",
  },
  {
    id: 17,
    name: "Canaletado 20 × 5",
    category: "Fresas",
    size: "20 × 5 mm",
    summary:
      "Ferramenta canaletada de 20 × 5 mm, indicada para a execução de canais e ranhuras em peças e painéis.",
    image: "/assets/familia-fresas.webp",
  },
  {
    id: 18,
    name: "Fresar30 – Arredondador",
    category: "Fresas",
    size: "Perfil arredondado",
    summary:
      "Ferramenta arredondadora indicada para criar bordas com perfil arredondado, contribuindo para o acabamento das peças usinadas.",
    image: "/assets/familia-fresas.webp",
  },
  {
    id: 19,
    name: "Fresa 6 × 3 – Compression",
    category: "Fresas",
    size: "6 × 3 mm",
    summary:
      "Fresa de compressão com dimensões de 6 × 3 mm, indicada para operações de corte que buscam bom acabamento nas faces superior e inferior do material.",
    image: "/assets/familia-fresas.webp",
  },
  {
    id: 20,
    name: "Fresa esférica",
    category: "Fresas",
    size: "Perfil esférico",
    summary:
      "Fresa com perfil esférico, indicada para usinagens de contorno, relevos e acabamentos curvos ou tridimensionais.",
    image: "/assets/familia-fresas.webp",
  },
  {
    id: 21,
    name: "Raspador de cola",
    category: "Ferramentas",
    size: "Acabamento e limpeza",
    summary:
      "Ferramenta destinada à remoção de resíduos e excessos de cola em superfícies, auxiliando na limpeza e no acabamento das peças.",
    image: "/assets/familia-acabamento.webp",
  },
  {
    id: 22,
    name: "Pinça ER32 (12,7 mm)",
    category: "Ferramentas",
    size: "12,7 mm",
    summary:
      "Pinça ER32 para ferramentas com haste de 12,7 mm, utilizada para fixação e centralização da ferramenta em equipamentos compatíveis.",
    image: "/assets/familia-router.webp",
  },
  {
    id: 23,
    name: "Polidor",
    category: "Ferramentas",
    size: "Acabamento superficial",
    summary:
      "Acessório destinado ao polimento e ao refinamento do acabamento superficial, conforme o material e o processo utilizados.",
    image: "/assets/familia-acabamento.webp",
    featured: true,
  },
  {
    id: 24,
    name: "Cola âmbar",
    category: "Ferramentas",
    size: "Colagem de peças",
    summary:
      "Adesivo de tonalidade âmbar indicado para operações de colagem em aplicações compatíveis, contribuindo para a união das peças.",
    image: "/assets/cola-ambar.webp",
  },
] as const satisfies readonly Product[]

export const categories = Array.from(
  new Set(products.map((product) => product.category)),
)

export const slides = [
  {
    eyebrow: "Precisão para sua produção",
    title: "A peça certa começa por uma escolha bem informada.",
    description:
      "Consulte categorias, medidas e aplicações antes de solicitar seu orçamento.",
    image: "/assets/familia-fresas.webp",
  },
  {
    eyebrow: "Ferramentas de corte",
    title: "Soluções para marcenarias que valorizam cada detalhe.",
    description:
      "Encontre ferramentas para diferentes etapas da fabricação de móveis personalizados.",
    image: "/assets/familia-brocas.webp",
  },
  {
    eyebrow: "Construindo sob medida",
    title: "Conhecimento técnico para orientar sua escolha.",
    description:
      "Fale com nossa equipe e informe sua máquina, material e necessidade de corte.",
    image: "/assets/familia-router.webp",
  },
] as const

export function filterProducts(category: string, search: string) {
  const term = search.toLocaleLowerCase("pt-BR").trim()
  return products.filter(
    (p) =>
      (!category || category === p.category) &&
      `${p.name} ${p.category} ${p.size}`
        .toLocaleLowerCase("pt-BR")
        .includes(term),
  )
}
