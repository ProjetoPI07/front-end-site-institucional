import Icon from "./Icon"
import type { Product } from "../catalog"
import { useState } from "react"

const faqs = [
  [
    "Como confirmar a compatibilidade com meu equipamento?",
    "Informe o modelo da máquina, a aplicação e as medidas desejadas. A equipe poderá orientar a consulta técnica antes do orçamento.",
  ],
  [
    "Quais medidas estão disponíveis?",
    "As medidas dependem da peça e da aplicação. Solicite a ficha técnica do item informando seu equipamento.",
  ],
  [
    "Este produto atende produção contínua?",
    "A indicação depende do material, volume de produção e especificações da máquina. Esses dados devem ser avaliados em conjunto.",
  ],
  [
    "Como solicitar um orçamento?",
    "Use o botão desta página. O produto será associado automaticamente à sua solicitação.",
  ],
]

export default function Detail({
  product,
  onBack,
  onContact,
}: {
  product: Product
  onBack: () => void
  onContact: () => void
}) {
  const [quantity, setQuantity] = useState(1)
  const [openFaq, setOpenFaq] = useState(0)
  return (
    <main id="main-content" tabIndex={-1}>
      <div className="breadcrumb shell">
        <button onClick={onBack}>
          <Icon name="arrow-left" size={17} /> Voltar ao catálogo
        </button>
        <span>/</span>
        <span>{product.category}</span>
      </div>
      <section className="detail-section shell">
        <div className="gallery">
          <div className="main-image">
            <img
              width={1024}
              height={1024}
              src={product.image}
              alt={`Imagem ilustrativa de ${product.name}`}
            />
            <span>Imagem ilustrativa</span>
          </div>
        </div>
        <div className="detail-copy">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="detail-intro">{product.summary}</p>
          <div className="spec-list">
            <div>
              <span>Linha</span>
              <strong>{product.size}</strong>
            </div>
            <div>
              <span>Aplicação</span>
              <strong>Marcenaria e produção moveleira</strong>
            </div>
            <div>
              <span>Especificações</span>
              <strong>Disponíveis mediante consulta técnica</strong>
            </div>
          </div>
          <p className="detail-description">
            Consulte as informações técnicas e confirme medidas, material e
            compatibilidade com sua máquina antes da definição da ferramenta.
          </p>
          <div className="detail-actions">
            <div className="quantity">
              <span>Quantidade</span>
              <div>
                <button
                  aria-label="Diminuir quantidade"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Icon name="minus" size={16} />
                </button>
                <strong>{quantity}</strong>
                <button
                  aria-label="Aumentar quantidade"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Icon name="plus" size={16} />
                </button>
              </div>
            </div>
            <button className="primary-button detail-cta" onClick={onContact}>
              Solicitar orçamento <Icon name="arrow-right" size={18} />
            </button>
          </div>
          <p className="support-note">
            <Icon name="phone" size={17} /> Precisa de ajuda? Fale com nossa
            equipe.
          </p>
        </div>
      </section>
      <section className="faq-section">
        <div className="shell faq-grid">
          <div>
            <p className="eyebrow">Dúvidas frequentes</p>
            <h2>Informações para uma escolha mais segura.</h2>
            <p>
              Consulte as perguntas mais comuns ou envie os dados do seu
              equipamento para nossa equipe.
            </p>
          </div>
          <div className="accordion">
            {faqs.map(([question, answer], index) => (
              <div className="faq-item" key={question}>
                <button
                  aria-controls={openFaq === index ? `faq-${index}` : undefined}
                  aria-expanded={openFaq === index}
                  onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                >
                  {question}
                  <Icon name={openFaq === index ? "minus" : "plus"} size={19} />
                </button>
                {openFaq === index && <p id={`faq-${index}`}>{answer}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
