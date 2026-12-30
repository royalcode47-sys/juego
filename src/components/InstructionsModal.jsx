import { useEffect, useRef } from 'react'
import Symbol from './Symbol.jsx'

const STEPS = [
  {
    icon: 'cards',
    title: 'Descubre una carta',
    text: 'Toca cualquier carta numerada para voltearla y conocer el nombre que esconde.',
  },
  {
    icon: 'pairs',
    title: 'Busca su pareja',
    text: 'Toca una segunda carta. Si los nombres coinciden, la pareja se celebra y desaparece del tablero.',
  },
  {
    icon: 'restart',
    title: 'Memoriza las posiciones',
    text: 'Si los nombres no coinciden, las cartas se voltearán de nuevo. Recuerda dónde viste cada nombre.',
  },
  {
    icon: 'trophy',
    title: 'Completa el tablero',
    text: 'Encuentra todas las parejas. El cronómetro inicia con tu primera carta y puedes pausar cuando quieras.',
  },
]

/**
 * Modal de instrucciones accesible: se cierra con Escape, con el botón
 * cerrar o tocando el fondo. Bloquea el scroll de la página mientras abre.
 */
export default function InstructionsModal({ open, onClose, totalPairs }) {
  const closeButtonRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      }
    }
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="instructions-title"
      >
        <button
          type="button"
          className="icon-btn modal__close"
          onClick={onClose}
          aria-label="Cerrar instrucciones"
          ref={closeButtonRef}
        >
          <Symbol name="close" size={19} />
        </button>

        <div className="modal__head">
          <span className="modal__icon" aria-hidden="true">
            <Symbol name="help" size={26} />
          </span>
          <h2 id="instructions-title" className="modal__title">
            Cómo jugar
          </h2>
          <p className="modal__subtitle">
            Encuentra las {totalPairs} parejas de nombres iguales.
          </p>
        </div>

        <ol className="steps">
          {STEPS.map((step, index) => (
            <li className="step" key={step.title}>
              <span className="step__index" aria-hidden="true">
                {index + 1}
              </span>
              <span className="step__icon" aria-hidden="true">
                <Symbol name={step.icon} size={22} />
              </span>
              <div className="step__text">
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="modal__note">
          <Symbol name="clock" size={17} />
          <p>
            Un movimiento se cuenta al completar una pareja de cartas.
            ¡No hay prisa por los clics: juega con calma y memoria!
          </p>
        </div>

        <button
          type="button"
          className="btn btn--primary btn--lg btn--block"
          onClick={onClose}
        >
          <Symbol name="check" size={19} strokeWidth={2.4} />
          ENTENDIDO
        </button>
      </div>
    </div>
  )
}
