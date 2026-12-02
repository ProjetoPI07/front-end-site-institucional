import { useState, useCallback, useRef } from "react"
import { products, type Category, type Page, type Product } from "./catalog"
import Header from "./components/Header"
import Home from "./components/Home"
import Catalog from "./components/Catalog"
import Detail from "./components/Detail"
import ContactModal from "./components/ContactModal"
import Footer from "./components/Footer"

export default function App() {
  const [page, setPage] = useState<Page>("home")
  const [selectedProduct, setSelectedProduct] = useState<Product>()
  const [contactProduct, setContactProduct] = useState<Product | undefined>()
  const [modalOpen, setModalOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState<Category | "">("")
  const [search, setSearch] = useState("")

  const opener = useRef<HTMLElement | null>(null)
  const closeContact = useCallback(() => {
    setModalOpen(false)
    requestAnimationFrame(() => {
      const target = opener.current
      if (target?.isConnected && target.getClientRects().length) target.focus()
      else
        document
          .querySelector<HTMLButtonElement>(".mobile-menu-button")
          ?.focus()
    })
  }, [])
  const show = (next: Page, about = false) => {
    setPage(next)
    requestAnimationFrame(() => {
      const main = document.querySelector<HTMLElement>(
        about ? "#sobre" : "main",
      )
      main?.focus({ preventScroll: true })
      if (about) main?.scrollIntoView({ behavior: "smooth" })
      else window.scrollTo({ top: 0, behavior: "smooth" })
    })
  }
  const openHome = (about = false) => {
    setSearch("")
    setActiveCategory("")
    show("home", about)
  }
  const openCatalog = (category: Category | "" = "") => {
    setActiveCategory(category)
    setSearch("")
    show("catalog")
  }
  const openDetail = (id: number) => {
    const product = products.find((p) => p.id === id)
    if (product) {
      setSelectedProduct(product)
      show("detail")
    }
  }
  const openContact = (product?: Product) => {
    opener.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    setContactProduct(product)
    setModalOpen(true)
  }

  const whatsappContext =
    page === "detail" && selectedProduct
      ? `Olá, gostaria de informações sobre ${selectedProduct.name}.`
      : activeCategory
        ? `Olá, gostaria de informações sobre a categoria ${activeCategory}.`
        : "Olá, gostaria de informações sobre as ferramentas da ConstruMóveis."

  return (
    <div className="app">
      <div inert={modalOpen}>
        <a className="skip-link" href="#main-content">
          Ir para o conteúdo principal
        </a>
        <Header
          page={page}
          onHome={() => openHome()}
          onAbout={() => openHome(true)}
          onSearch={() => show("catalog")}
          onCatalog={openCatalog}
          onContact={() =>
            openContact(page === "detail" ? selectedProduct : undefined)
          }
          search={search}
          setSearch={setSearch}
        />
        {page === "home" && (
          <Home
            onDetail={openDetail}
            onCatalog={openCatalog}
            onContact={openContact}
          />
        )}
        {page === "catalog" && (
          <Catalog
            onClearSearch={() => setSearch("")}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            search={search}
            onDetail={openDetail}
            onContact={openContact}
          />
        )}
        {page === "detail" && selectedProduct && (
          <Detail
            product={selectedProduct}
            onBack={() => show("catalog")}
            onContact={() => openContact(selectedProduct)}
          />
        )}
        <Footer onHome={() => openHome()} />
        <a
          className="whatsapp-button"
          href={`https://wa.me/55119950015204?text=${encodeURIComponent(whatsappContext)}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Falar com a ConstruMóveis pelo WhatsApp"
        >
          <svg
            viewBox="0 0 64 64"
            width="100%"
            height="100%"
            aria-hidden="true"
            focusable="false"
          >
            <circle
              cx="32"
              cy="32"
              r="29"
              fill="#25d366"
              stroke="#fff"
              strokeWidth="4"
            />
            <g
              transform="translate(11.6 11.6) scale(1.7)"
              fill="none"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.69 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.33 1.85.56 2.81.69A2 2 0 0 1 22 16.92z" />
            </g>
          </svg>
        </a>
      </div>
      {modalOpen && (
        <ContactModal product={contactProduct} onClose={closeContact} />
      )}
    </div>
  )
}
