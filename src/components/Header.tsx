import Icon from "./Icon"
import { type FormEvent, useEffect, useState, useRef } from "react"
import { categories, type Category, type Page } from "../catalog"

export default function Header({
  page,
  onHome,
  onAbout,
  onCatalog,
  onSearch,
  onContact,
  search,
  setSearch,
}: {
  page: Page
  onHome: () => void
  onAbout: () => void
  onSearch: () => void
  onCatalog: (category?: Category) => void
  onContact: () => void
  search: string
  setSearch: (value: string) => void
}) {
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [zoom, setZoom] = useState(1)
  const categoryMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    document.documentElement.style.setProperty("zoom", String(zoom))
    return () => {
      document.documentElement.style.removeProperty("zoom")
    }
  }, [zoom])

  useEffect(() => {
    if (!categoriesOpen) return

    const closeCategories = (event: MouseEvent) => {
      if (!categoryMenuRef.current?.contains(event.target as Node)) {
        setCategoriesOpen(false)
      }
    }

    document.addEventListener("mousedown", closeCategories)
    return () => document.removeEventListener("mousedown", closeCategories)
  }, [categoriesOpen])

  const mobileButton = useRef<HTMLButtonElement>(null)
  const mobilePanel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!mobileOpen && !categoriesOpen) return
    const outside = (e: PointerEvent) => {
      if (
        e.target instanceof Node &&
        !mobileButton.current?.contains(e.target) &&
        !mobilePanel.current?.contains(e.target)
      )
        setMobileOpen(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      if (mobileOpen) mobileButton.current?.focus()
      else categoryMenuRef.current?.querySelector("button")?.focus()
      setMobileOpen(false)
      setCategoriesOpen(false)
    }
    document.addEventListener("pointerdown", outside)
    document.addEventListener("keydown", escape)
    return () => {
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("keydown", escape)
    }
  }, [mobileOpen, categoriesOpen])
  const submitSearch = (event: FormEvent) => {
    event.preventDefault()
    onSearch()
    setMobileOpen(false)
  }

  const changeZoom = (step: number) => {
    setZoom((current) =>
      Math.min(1.2, Math.max(0.8, Number((current + step).toFixed(1)))),
    )
  }

  return (
    <header className="site-header" id="top">
      <div className="header-main shell">
        <button
          className="logo-button"
          onClick={() => {
            setMobileOpen(false)
            setCategoriesOpen(false)
            onHome()
          }}
          aria-label="Ir para o início"
        >
          <img
            src="/assets/logo-horizontal.png"
            srcSet="/assets/logo-horizontal@2x.png 2x"
            alt="ConstruMóveis — Construindo sob medida"
          />
        </button>
        <form className="header-search" role="search" onSubmit={submitSearch}>
          <label className="sr-only" htmlFor="site-search">
            Buscar produtos
          </label>
          <input
            id="site-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar..."
          />
          <button type="submit" aria-label="Buscar">
            <Icon name="search" size={19} />
          </button>
        </form>
        <div className="zoom-control" role="group" aria-label="Zoom da página">
          <button
            type="button"
            onClick={() => changeZoom(0.1)}
            disabled={zoom >= 1.2}
            aria-label="Aumentar zoom"
            title="Aumentar zoom"
          >
            <Icon name="plus" size={18} />
          </button>
          <button
            type="button"
            className="zoom-reset"
            onClick={() => setZoom(1)}
            aria-label={`Restaurar zoom para 100%. Zoom atual: ${Math.round(zoom * 100)}%`}
            title={`Zoom: ${Math.round(zoom * 100)}%`}
          >
            <Icon name="search" size={17} />
          </button>
          <button
            type="button"
            onClick={() => changeZoom(-0.1)}
            disabled={zoom <= 0.8}
            aria-label="Diminuir zoom"
            title="Diminuir zoom"
          >
            <Icon name="minus" size={18} />
          </button>
        </div>
        <nav className="desktop-nav" aria-label="Navegação principal">
          <button onClick={onAbout}>Sobre nós</button>
          <div className="category-menu" ref={categoryMenuRef}>
            <button
              aria-controls={categoriesOpen ? "category-dropdown" : undefined}
              aria-expanded={categoriesOpen}
              onClick={() => setCategoriesOpen(!categoriesOpen)}
            >
              Categorias <Icon name="chevron-down" size={15} />
            </button>
            {categoriesOpen && (
              <div className="dropdown" id="category-dropdown">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => {
                      onCatalog(category)
                      setCategoriesOpen(false)
                    }}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            aria-current={page === "catalog" ? "page" : undefined}
            className={page === "catalog" ? "active" : ""}
            onClick={() => onCatalog()}
          >
            Catálogo
          </button>
          <button className="small-cta" onClick={onContact}>
            Entre em contato
          </button>
        </nav>
        <button
          className="mobile-menu-button"
          ref={mobileButton}
          aria-expanded={mobileOpen}
          aria-controls={mobileOpen ? "mobile-nav" : undefined}
          aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <Icon name={mobileOpen ? "x" : "menu"} size={25} />
        </button>
      </div>
      <div className="product-strip">
        <div className="shell">
          <button onClick={() => onCatalog("Fresas")}>Fresas</button>
          <button onClick={() => onCatalog("Brocas")}>Brocas</button>
          <button className="pl-[19px]" onClick={() => onCatalog()}>
            Ferramentas
          </button>
        </div>
      </div>
      {mobileOpen && (
        <div className="mobile-nav" id="mobile-nav" ref={mobilePanel}>
          <form className="mobile-search" role="search" onSubmit={submitSearch}>
            <input
              aria-label="Buscar produtos"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar..."
            />
            <button type="submit" aria-label="Buscar">
              <Icon name="search" />
            </button>
          </form>
          <button
            onClick={() => {
              onAbout()
              setMobileOpen(false)
            }}
          >
            Sobre nós
          </button>
          <button
            onClick={() => {
              onCatalog()
              setMobileOpen(false)
            }}
          >
            Todos os produtos
          </button>
          <p>Categorias</p>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => {
                onCatalog(category)
                setMobileOpen(false)
              }}
            >
              {category}
            </button>
          ))}
          <button
            className="primary-button"
            onClick={() => {
              onContact()
              setMobileOpen(false)
            }}
          >
            Entre em contato
          </button>
        </div>
      )}
    </header>
  )
}
