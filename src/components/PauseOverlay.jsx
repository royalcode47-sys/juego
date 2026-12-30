import Symbol from './Symbol.jsx'
import { formatClock } from '../utils/gameLogic.js'

/**
 * Capa de pausa. Cubre el tablero para impedir cualquier interacción
 * y muestra un resumen parcial de la partida.
 */
export default function PauseOverlay({
  open,
  elapsedMs,
  moves,
  matchedPairs,
  totalPairs,
  onResume,
  onRestart,
  onHome,
  onHelp,
}) {
  if (!open) return null

  return (
    <div
      className="overlay overlay--pause"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onResume()
      }}
    >
      <div
        className="panel pause-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pause-title"
      >
        <span className="panel__badge" aria-hidden="true">
          <Symbol name="pause" size={26} />
        </span>

        <h2 id="pause-title" className="panel__title">
          Juego en pausa
        </h2>
        <p className="panel__text">
          El tiempo y los movimientos están detenidos. Cuando estés listo,
          continúa donde quedaste.
        </p>

        <div className="mini-stats">
          <div className="mini-stat">
            <span>Tiempo</span>
            <strong>{formatClock(elapsedMs)}</strong>
          </div>
          <div className="mini-stat">
            <span>Movimientos</span>
            <strong>{moves}</strong>
          </div>
          <div className="mini-stat">
            <span>Parejas</span>
            <strong>
              {matchedPairs}/{totalPairs}
            </strong>
          </div>
        </div>

        <div className="panel__actions">
          <button
            type="button"
            className="btn btn--primary btn--lg btn--block"
            onClick={onResume}
            autoFocus
          >
            <Symbol name="play" size={18} />
            CONTINUAR
          </button>
          <button
            type="button"
            className="btn btn--secondary btn--block"
            onClick={onRestart}
          >
            <Symbol name="restart" size={17} />
            REINICIAR PARTIDA
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--block"
            onClick={onHelp}
          >
            <Symbol name="help" size={17} />
            INSTRUCCIONES
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--block"
            onClick={onHome}
          >
            <Symbol name="home" size={17} />
            SALIR AL INICIO
          </button>
        </div>
      </div>
    </div>
  )
}
