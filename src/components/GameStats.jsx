import Symbol from './Symbol.jsx'
import { formatClock } from '../utils/gameLogic.js'

/**
 * Panel de estadísticas: movimientos, parejas, tiempo y progreso.
 */
export default function GameStats({
  moves,
  matchedPairs,
  totalPairs,
  elapsedMs,
  progress,
}) {
  return (
    <section className="hud" aria-label="Estadísticas de la partida">
      <div className="hud__stats">
        <div className="stat">
          <span className="stat__icon" aria-hidden="true">
            <Symbol name="moves" size={18} />
          </span>
          <span className="stat__body">
            <span className="stat__label">Movimientos</span>
            <span className="stat__value">{moves}</span>
          </span>
        </div>

        <div className="stat">
          <span className="stat__icon" aria-hidden="true">
            <Symbol name="pairs" size={18} />
          </span>
          <span className="stat__body">
            <span className="stat__label">Parejas</span>
            <span className="stat__value">
              {matchedPairs}
              <span className="stat__value-total"> / {totalPairs}</span>
            </span>
          </span>
        </div>

        <div className="stat">
          <span className="stat__icon" aria-hidden="true">
            <Symbol name="clock" size={18} />
          </span>
          <span className="stat__body">
            <span className="stat__label">Tiempo</span>
            <span className="stat__value stat__value--clock">
              {formatClock(elapsedMs)}
            </span>
          </span>
        </div>
      </div>

      <div className="hud__progress">
        <div className="hud__progress-head">
          <span className="hud__progress-label">
            <Symbol name="target" size={14} />
            Progreso
          </span>
          <span className="hud__progress-value">{progress}%</span>
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label={`Progreso: ${matchedPairs} de ${totalPairs} parejas`}
        >
          <span
            className="progress__fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="hud__progress-hint">
          {matchedPairs === 0
            ? 'Selecciona la primera carta para comenzar'
            : matchedPairs === totalPairs
              ? '¡Todas las parejas encontradas!'
              : `${totalPairs - matchedPairs} ${
                  totalPairs - matchedPairs === 1 ? 'pareja restante' : 'parejas restantes'
                }`}
        </p>
      </div>
    </section>
  )
}
