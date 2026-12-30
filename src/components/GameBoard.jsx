/**
 * Fondo de hoja rayada del tablero (patrón):
 * From Uiverse.io by artvelog - https://uiverse.io/artvelog/splendid-quail-83
 * MIT License, Copyright (c) artvelog (Artvelog)
 */
import Card from './Card.jsx'

/**
 * Tablero de cartas. Recibe las cartas ya generadas y mezcladas.
 * La distribución visual (10×4 en escritorio) se controla desde CSS;
 * en pantallas pequeñas el número de columnas puede cambiar para conservar
 * filas completas.
 */
export default function GameBoard({
  cards,
  onFlip,
  interactive,
  mismatchIds = [],
}) {
  return (
    <div className="board-area">
      <div className="board-paper" aria-hidden="true" />
      <div
        className={`board board--${cards.length}`}
        role="grid"
        aria-label={`Tablero de ${cards.length} cartas`}
      >
        {cards.map((card, index) => (
          <Card
            key={card.id}
            card={card}
            index={index}
            onFlip={onFlip}
            interactive={interactive}
            mismatch={mismatchIds.includes(card.id)}
          />
        ))}
      </div>
    </div>
  )
}
