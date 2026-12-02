import Icon from "./Icon"
import type { Product } from "../catalog"

export default function ProductCard({
  product,
  onDetail,
  onContact,
}: {
  product: Product
  onDetail: () => void
  onContact: () => void
}) {
  return (
    <article className="product-card">
      <button
        className="product-image"
        onClick={onDetail}
        aria-label={`Ver detalhes de ${product.name}`}
      >
        <img
          loading="lazy"
          decoding="async"
          width={1024}
          height={1024}
          src={product.image}
          alt={`Imagem ilustrativa de ${product.name}`}
        />
        <span>
          Ver detalhes <Icon name="arrow-right" size={17} />
        </span>
      </button>
      <div className="product-copy">
        <p className="product-category">{product.category}</p>
        <button className="product-title" onClick={onDetail}>
          {product.name}
        </button>
        <p className="product-size">{product.size}</p>
        <p className="product-summary">{product.summary}</p>
        <button className="outline-button" onClick={onContact}>
          Entre em contato
        </button>
      </div>
    </article>
  )
}
