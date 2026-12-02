import type { Product } from "../catalog"
import Icon from "./Icon"
import { type FormEvent, useState, useEffect, useRef } from "react"

export default function ContactModal({
  product,
  onClose,
}: {
  product?: Product
  onClose: () => void
}) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
      if (event.key !== "Tab") return
      const items = closeRef.current
        ?.closest('[role="dialog"]')
        ?.querySelectorAll<HTMLElement>(
          "button:not(:disabled), input, textarea",
        )
      if (!items?.length) return
      const first = items[0],
        last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    document.body.classList.add("modal-open")
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.body.classList.remove("modal-open")
    }
  }, [onClose])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const nextErrors: Record<string, string> = {}
    if (!String(data.get("name") || "").trim())
      nextErrors.name = "Informe o nome da empresa."
    const phone = String(data.get("phone") || "").replace(/\D/g, "")
    if (phone.length < 10) nextErrors.phone = "Informe um telefone válido."
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) {
      setSubmitted(true)
      closeRef.current?.focus()
    } else
      event.currentTarget
        .querySelector<HTMLInputElement>(
          `[name="${Object.keys(nextErrors)[0]}"]`,
        )
        ?.focus()
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className="contact-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <button
          ref={closeRef}
          className="modal-close"
          onClick={onClose}
          aria-label="Fechar formulário"
        >
          <Icon name="x" />
        </button>
        {submitted ? (
          <div className="success-state" role="status">
            <span>
              <Icon name="check" size={28} />
            </span>
            <p className="eyebrow">Solicitação registrada</p>
            <h2 id="modal-title">Obrigado pelo contato.</h2>
            <p>
              O protótipo validou o preenchimento do formulário. A integração de
              envio será configurada no ambiente final.
            </p>
            <button className="primary-button" onClick={onClose}>
              Fechar
            </button>
          </div>
        ) : (
          <>
            <div className="modal-heading">
              <p className="eyebrow">Atendimento técnico</p>
              <h2 id="modal-title">Entre em contato</h2>
              <p>
                Envie os dados da sua necessidade para solicitar uma orientação
                ou orçamento.
              </p>
            </div>
            {product && (
              <div className="selected-product">
                <img src={product.image} alt="" />
                <div>
                  <span>Produto de interesse</span>
                  <strong>{product.name}</strong>
                </div>
              </div>
            )}
            <form onSubmit={submit} noValidate>
              <div className="field-row">
                <label>
                  <span>Nome da empresa *</span>
                  <input
                    required
                    autoComplete="organization"
                    name="name"
                    placeholder="Empresa..."
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "name-error" : undefined}
                  />
                  {errors.name && <small id="name-error">{errors.name}</small>}
                </label>
                <label>
                  <span>Celular *</span>
                  <input
                    required
                    autoComplete="tel"
                    name="phone"
                    type="tel"
                    placeholder="(00) 00000-0000"
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? "phone-error" : undefined}
                  />
                  {errors.phone && (
                    <small id="phone-error">{errors.phone}</small>
                  )}
                </label>
              </div>
              <label>
                <span>Peças de interesse</span>
                <input
                  name="interest"
                  defaultValue={product?.name || ""}
                  placeholder="Peça, categoria ou medidas"
                />
              </label>
              <div className="field-row">
                <label>
                  <span>Nome do equipamento</span>
                  <input
                    name="equipment"
                    placeholder="Qual equipamento você possui?"
                  />
                </label>
                <label>
                  <span>Marca</span>
                  <input name="brand" placeholder="Marca do equipamento" />
                </label>
              </div>
              <label>
                <span>Mensagem</span>
                <textarea
                  name="message"
                  rows={4}
                  placeholder="Olá, gostaria de solicitar um orçamento..."
                />
              </label>
              <button className="primary-button submit-button" type="submit">
                Enviar solicitação <Icon name="send" size={18} />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
