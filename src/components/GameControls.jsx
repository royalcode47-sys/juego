import Symbol from './Symbol.jsx'

/**
 * Controles principales de la partida: reinicio y pausa/reanudar.
 */
export default function GameControls({ isPaused, onPause, onRestart }) {
  return (
    <div className="game-controls" role="group" aria-label="Controles del juego">
      <button
        type="button"
        className="icon-btn"
        onClick={onRestart}
        aria-label="Reiniciar la partida"
        title="Reiniciar"
      >
        <Symbol name="restart" size={19} />
      </button>

      <button
        type="button"
        className="icon-btn icon-btn--accent"
        onClick={onPause}
        aria-label={isPaused ? 'Reanudar el juego' : 'Pausar el juego'}
        title={isPaused ? 'Reanudar' : 'Pausar'}
      >
        <Symbol name={isPaused ? 'play' : 'pause'} size={19} />
      </button>
    </div>
  )
}
