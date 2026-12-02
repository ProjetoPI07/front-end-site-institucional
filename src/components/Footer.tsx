import Icon from "./Icon"

export default function Footer({ onHome }: { onHome: () => void }) {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <h2>Contatos</h2>
          <p>
            <span>Celular</span> (11) 995001-5204
          </p>
          <p>
            <span>Endereço</span> Dados a confirmar
          </p>
        </div>
        <div>
          <h2>Horário de atendimento</h2>
          <p>
            <span>Segunda a sexta</span> 7h às 19h
          </p>
        </div>
        <button
          className="footer-logo"
          onClick={onHome}
          aria-label="Voltar ao início"
        >
          <img
            src="/assets/logo-vertical-transparent.png"
            srcSet="/assets/logo-vertical-transparent@2x.png 2x"
            alt="ConstruMóveis"
          />
        </button>
      </div>
      <div className="footer-bottom shell">
        <p>© 2026 ConstruMóveis</p>
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          Voltar ao topo <Icon name="arrow-up" size={15} />
        </button>
      </div>
    </footer>
  )
}
