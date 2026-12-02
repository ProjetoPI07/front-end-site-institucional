import Icon from "./Icon"
import type { Product } from "../catalog"
import ProductCard from "./ProductCard"
import { useState } from "react"
import { categories, products, slides, type Category } from "../catalog"

export default function Home({
  onDetail,
  onCatalog,
  onContact,
}: {
  onDetail: (id: number) => void
  onCatalog: (category?: Category) => void
  onContact: (product?: Product) => void
}) {
  const [slide, setSlide] = useState(0)
  const current = slides[slide] ?? slides[0]

  return (
    <main id="main-content" tabIndex={-1}>
      <section
        className="hero"
        aria-roledescription="carrossel"
        aria-label="Produtos em destaque"
      >
        <img src={current.image} alt="" className="hero-image" />
        <div className="hero-overlay" />
        <div className="shell hero-content">
          <p className="eyebrow light">{current.eyebrow}</p>
          <h1>{current.title}</h1>
          <p>{current.description}</p>
          <button className="primary-button" onClick={() => onCatalog()}>
            Conhecer produtos <Icon name="arrow-right" size={18} />
          </button>
        </div>
        <button
          className="slider-arrow left"
          aria-label="Destaque anterior"
          onClick={() => setSlide((slide + slides.length - 1) % slides.length)}
        >
          <Icon name="arrow-left" />
        </button>
        <button
          className="slider-arrow right"
          aria-label="Próximo destaque"
          onClick={() => setSlide((slide + 1) % slides.length)}
        >
          <Icon name="arrow-right" />
        </button>
        <div className="slider-dots">
          {slides.map((item, index) => (
            <button
              key={item.title}
              aria-label={`Ir para destaque ${index + 1}`}
              aria-current={index === slide}
              onClick={() => setSlide(index)}
            />
          ))}
        </div>
      </section>

      <section className="section shell">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Seleção ConstruMóveis</p>
            <h2>Principais produtos</h2>
          </div>
          <button className="text-link" onClick={() => onCatalog()}>
            Ver catálogo completo <Icon name="arrow-right" size={17} />
          </button>
        </div>
        <div className="product-grid home-grid">
          {products
            .filter((product) => "featured" in product && product.featured)
            .map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onDetail={() => onDetail(product.id)}
                onContact={() => onContact(product)}
              />
            ))}
        </div>
      </section>

      <section className="quality-section" id="sobre" tabIndex={-1}>
        <div className="shell quality-grid">
          <div className="quality-image">
            <img
              loading="lazy"
              src="/assets/corte-madeira.webp"
              alt="Profissional realizando um corte preciso em madeira"
            />
            <div className="experience-badge">
              <strong>Precisão</strong>
              <span>em cada etapa</span>
            </div>
          </div>
          <div className="quality-copy">
            <p className="eyebrow">Qualidade que protege sua produção</p>
            <h2>Por que é importante comprar peças de qualidade?</h2>
            <p>
              Peças de qualidade contribuem para cortes precisos, maior
              durabilidade das ferramentas e segurança durante a produção de
              móveis planejados.
            </p>
            <ul>
              <li>
                <Icon name="check" size={18} /> Menos interrupções e retrabalho
                durante o corte.
              </li>
              <li>
                <Icon name="check" size={18} /> Melhor acabamento para os
                projetos da marcenaria.
              </li>
              <li>
                <Icon name="check" size={18} /> Escolha orientada pela aplicação
                e pelo equipamento.
              </li>
            </ul>
            <button className="primary-button" onClick={() => onContact()}>
              Faça um orçamento agora! <Icon name="arrow-right" size={18} />
            </button>
          </div>
        </div>
      </section>

      <section className="category-section">
        <div className="shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Encontre com facilidade</p>
              <h2>Explore por categoria</h2>
            </div>
          </div>
          <div className="category-grid">
            {categories.slice(0, 8).map((category, index) => (
              <button key={category} onClick={() => onCatalog(category)}>
                <span>0{index + 1}</span>
                <strong>{category}</strong>
                <Icon name="arrow-right" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="shell">
          <div>
            <p className="eyebrow light">Precisa de orientação?</p>
            <h2>Conte sobre sua máquina e a peça que procura.</h2>
          </div>
          <button className="light-button" onClick={() => onContact()}>
            Falar com a equipe <Icon name="arrow-right" size={18} />
          </button>
        </div>
      </section>
    </main>
  )
}
