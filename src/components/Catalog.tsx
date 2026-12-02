import Icon from "./Icon"
import type { Category, Product } from "../catalog"
import ProductCard from "./ProductCard"
import { useState } from "react"
import { categories, filterProducts } from "../catalog"

export default function Catalog({
  activeCategory,
  setActiveCategory,
  search,
  onClearSearch,
  onDetail,
  onContact,
}: {
  activeCategory: Category | ""
  setActiveCategory: (category: Category | "") => void
  onClearSearch: () => void
  search: string
  onDetail: (id: number) => void
  onContact: (product: Product) => void
}) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filtered = filterProducts(activeCategory, search)
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="page-hero">
        <div className="shell">
          <p className="eyebrow light">Ferramentas de corte</p>
          <h1>Catálogo de produtos</h1>
          <p>
            Consulte categorias e encontre a opção mais adequada à sua
            necessidade.
          </p>
        </div>
      </section>
      <section className="catalog-section shell">
        <button
          className="mobile-filter-button"
          aria-controls="catalog-filters"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <Icon name="filter" size={18} /> Filtrar produtos
        </button>
        <aside
          id="catalog-filters"
          className={`filters ${filtersOpen ? "open" : ""}`}
        >
          <div className="filter-title">
            <h2>Filtros</h2>
            <Icon name="filter" size={18} />
          </div>
          <button
            className={!activeCategory ? "selected" : ""}
            onClick={() => setActiveCategory("")}
          >
            <span /> Todas as categorias
          </button>
          {categories.map((category) => (
            <button
              className={activeCategory === category ? "selected" : ""}
              key={category}
              onClick={() =>
                setActiveCategory(activeCategory === category ? "" : category)
              }
            >
              <span /> {category}
            </button>
          ))}
          {activeCategory && (
            <button
              className="clear-filter"
              onClick={() => setActiveCategory("")}
            >
              Limpar categoria
            </button>
          )}
          {search && (
            <button className="clear-filter" onClick={onClearSearch}>
              Limpar busca
            </button>
          )}
        </aside>
        <div className="catalog-results">
          <div className="results-heading">
            <div>
              <h2>{activeCategory || "Todos os produtos"}</h2>
              <p aria-live="polite">
                {filtered.length}{" "}
                {filtered.length === 1
                  ? "resultado encontrado"
                  : "resultados encontrados"}
              </p>
            </div>
            {(activeCategory || search) && <span>Filtros ativos</span>}
          </div>
          {filtered.length > 0 ? (
            <div className="product-grid catalog-grid">
              {filtered.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onDetail={() => onDetail(product.id)}
                  onContact={() => onContact(product)}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Icon name="search" size={34} />
              <h2>Nenhum produto encontrado</h2>
              <p>Tente alterar os filtros ou buscar por outro termo.</p>
              <button
                className="outline-button"
                onClick={() => {
                  setActiveCategory("")
                  onClearSearch()
                }}
              >
                Limpar filtros
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
