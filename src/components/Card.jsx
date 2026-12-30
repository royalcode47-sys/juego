/**
 * Carta del tablero.
 *
 * Parte de atrás (número): diseño de la plantilla
 * `src/complemento/caard-trasera.png` (copia optimizada en
 * `src/assets/card-back.jpg`): foto de la congregación con el logo de la
 * IASD de fondo y, encima, un panel negro redondeado con el número blanco.
 *
 * Cara frontal (contenido): diseño adaptado de la carta UNO de Uiverse.io:
 *   From Uiverse.io by Javierrocadev - https://uiverse.io/Javierrocadev/funny-cobra-5
 *   MIT License, Copyright (c) Javierrocadev (Javier Roca)
 *
 * La cara frontal muestra el nombre (y símbolo/imagen) sobre un marco
 * oscuro con óvalo rojo. El giro 3D se realiza por CSS transformando
 * `.card__inner` según la clase `is-revealed`.
 */
import { memo } from 'react'
import Symbol from './Symbol.jsx'
import cardBack from '../assets/card-back.jpg'

function Card({ card, index, onFlip, interactive = true, mismatch = false }) {
  const {
    id,
    number,
    name,
    shortName,
    icon,
    image,
    isFlipped,
    isMatched,
  } = card

  const revealed = isFlipped || isMatched
  const pressable = interactive && !revealed

  const classes = [
    'card',
    revealed ? 'is-revealed' : '',
    isMatched ? 'is-matched' : '',
    mismatch ? 'is-mismatch' : '',
    pressable ? 'is-pressable' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const ariaLabel = revealed
    ? `Carta ${number}: ${name}${isMatched ? ', pareja encontrada' : ''}`
    : `Carta ${number}, oculta`

  return (
    <button
      type="button"
      className={classes}
      style={{ '--deal-delay': `${Math.min(index, 29) * 22}ms` }}
      onClick={() => onFlip(id)}
      aria-label={ariaLabel}
      aria-pressed={revealed}
      aria-disabled={!pressable}
      disabled={isMatched}
      data-card-id={id}
      data-number={number}
    >
      <span className="card__tilt">
        <span className="card__inner">
          {/* Parte de atrás: foto de la plantilla + número */}
          <span className="card__face card__face--number">
            <img
              className="card__backdrop"
              src={cardBack}
              alt=""
              draggable="false"
            />
            <span className="card__number-panel">
              <span className="card__number">{number}</span>
            </span>
          </span>

          {/* Cara frontal: contenido */}
          <span className="card__face card__face--content">
            <span className="card__content-bg">
              <span className="card__content-body">
                {image ? (
                  <span className="card__media">
                    <img
                      className="card__image"
                      src={image}
                      alt=""
                      loading="lazy"
                    />
                  </span>
                ) : (
                  <span className="card__symbol" aria-hidden="true">
                    <Symbol name={icon || 'default'} size={30} strokeWidth={1.7} />
                  </span>
                )}

                <span className="card__name card__name--full">{name}</span>
                <span className="card__name card__name--short" aria-hidden="true">
                  {shortName || name}
                </span>
              </span>

              {isMatched && (
                <span className="card__check" aria-hidden="true">
                  <Symbol name="check" size={14} strokeWidth={3} />
                </span>
              )}
            </span>
          </span>
        </span>
      </span>
    </button>
  )
}

export default memo(Card)
