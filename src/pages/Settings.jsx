import { useEffect, useState } from 'react'
import Symbol from '../components/Symbol.jsx'
import { clearBest, loadBest } from '../utils/storage.js'
import { formatClock } from '../utils/gameLogic.js'
import { sounds } from '../utils/sound.js'

/** Interruptor accesible (role="switch"). */
function Switch({ id, checked, onChange, label, description }) {
  return (
    <div className="setting-row">
      <div className="setting-row__text">
        <label htmlFor={id} className="setting-row__label">
          {label}
        </label>
        {description && <p className="setting-row__desc">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        className={`switch ${checked ? 'is-on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="switch__thumb" />
      </button>
    </div>
  )
}

/**
 * Pantalla de configuración: sonido, animaciones, información del
 * contenido y gestión del récord.
 */
export default function Settings({ settings, onChange, onReset, onBack }) {
  const [best, setBest] = useState(() => loadBest(settings.cardCount))
  const [recordCleared, setRecordCleared] = useState(false)

  useEffect(() => {
    setBest(loadBest(settings.cardCount))
    setRecordCleared(false)
  }, [settings.cardCount])

  const handleClearRecord = () => {
    clearBest(settings.cardCount)
    setBest(null)
    setRecordCleared(true)
    sounds.click()
  }

  return (
    <div className="screen settings-screen">
      <header className="settings-topbar">
        <button
          type="button"
          className="icon-btn"
          onClick={onBack}
          aria-label="Volver al inicio"
          title="Volver"
        >
          <Symbol name="arrowLeft" size={20} />
        </button>
        <div className="settings-topbar__titles">
          <h1>Configuración</h1>
          <p>Personaliza tu experiencia de juego</p>
        </div>
      </header>

      <main className="settings-main">
        <section className="settings-card">
          <h2 className="settings-card__title">
            <Symbol name="soundOn" size={19} />
            Sonido
          </h2>

          <Switch
            id="setting-sound"
            label="Efectos de sonido"
            description="Giros, aciertos, errores y celebración final."
            checked={settings.soundEnabled}
            onChange={(value) => {
              onChange({ soundEnabled: value })
              if (value) {
                // La configuración se aplica por efecto; reproducir tras el cambio.
                window.setTimeout(() => sounds.click(), 0)
              }
            }}
          />

          <div className="setting-row setting-row--column">
            <div className="setting-row__text setting-row__text--inline">
              <label htmlFor="setting-volume" className="setting-row__label">
                Volumen
              </label>
              <span className="setting-row__value">
                {Math.round(settings.volume * 100)}%
              </span>
            </div>
            <input
              id="setting-volume"
              className="range"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.volume}
              disabled={!settings.soundEnabled}
              onChange={(event) =>
                onChange({ volume: Number(event.target.value) })
              }
              onPointerUp={() => sounds.click()}
            />
          </div>
        </section>

        <section className="settings-card">
          <h2 className="settings-card__title">
            <Symbol name="sparkles" size={19} />
            Animación
          </h2>
          <Switch
            id="setting-motion"
            label="Reducir animaciones"
            description="Desactiva la celebración, las entradas y reduce los movimientos del tablero. También se respeta la preferencia del sistema."
            checked={settings.reducedMotion}
            onChange={(value) => onChange({ reducedMotion: value })}
          />
        </section>

        <section className="settings-card">
          <h2 className="settings-card__title">
            <Symbol name="cards" size={19} />
            Tamaño del tablero
          </h2>

          <div className="setting-row setting-row--column">
            <div className="setting-row__text">
              <p className="setting-row__label">Cantidad de cartas</p>
              <p className="setting-row__desc">
                Elige una partida corta de 30 o una completa de 40 cartas.
              </p>
            </div>
            <div
              className="settings-size-options"
              role="group"
              aria-label="Cantidad de cartas"
            >
              {[30, 40].map((cardCount) => (
                <button
                  key={cardCount}
                  type="button"
                  className={`settings-size-option${
                    settings.cardCount === cardCount ? ' is-selected' : ''
                  }`}
                  aria-pressed={settings.cardCount === cardCount}
                  onClick={() => onChange({ cardCount })}
                >
                  <strong>{cardCount} cartas</strong>
                  <span>{cardCount / 2} parejas</span>
                </button>
              ))}
            </div>
          </div>

          <div className="settings-info-grid">
            <div className="settings-info">
              <strong>{settings.cardCount}</strong>
              <span>cartas</span>
            </div>
            <div className="settings-info">
              <strong>{settings.cardCount / 2}</strong>
              <span>parejas</span>
            </div>
            <div className="settings-info">
              <strong>10 × {settings.cardCount / 10}</strong>
              <span>escritorio</span>
            </div>
          </div>

          <p className="settings-note">
            Los nombres de personas, ministerios y clubes se configuran en un
            solo archivo:
            <code>src/data/gameContent.js</code>. La lógica del juego no
            requiere cambios.
          </p>
        </section>

        <section className="settings-card">
          <h2 className="settings-card__title">
            <Symbol name="trophy" size={19} />
            Mejor registro
          </h2>

          {best ? (
            <div className="settings-best">
              <div>
                <strong>{best.timeMs ? formatClock(best.timeMs) : '--:--'}</strong>
                <span>mejor tiempo</span>
              </div>
              <div>
                <strong>{best.moves}</strong>
                <span>movimientos</span>
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={handleClearRecord}
              >
                <Symbol name="close" size={15} />
                Borrar récord
              </button>
            </div>
          ) : (
            <p className="settings-note">
              {recordCleared
                ? 'Récord eliminado. ¡Juega una partida para estrenar uno!'
                : 'Aún no hay un registro guardado. Completa una partida para guardar tu mejor tiempo.'}
            </p>
          )}
        </section>

        <div className="settings-footer">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onReset}
          >
            Restablecer ajustes
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={onBack}
          >
            <Symbol name="check" size={18} strokeWidth={2.4} />
            GUARDAR Y VOLVER
          </button>
        </div>

        <p className="settings-version">
          CONCENTRACIÓN · Versión 1.0 · Iglesia Adventista del Séptimo Día
        </p>
      </main>
    </div>
  )
}
