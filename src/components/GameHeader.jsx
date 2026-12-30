import Symbol from './Symbol.jsx'
import GameControls from './GameControls.jsx'

/**
 * Cabecera compacta de la pantalla de juego: flecha de regreso (cuadrada,
 * sin radio) a la izquierda y controles de reinicio y pausa a la derecha.
 * Sin título ni botón de ayuda (las instrucciones están en la pausa y en
 * el inicio).
 */
export default function GameHeader({ isPaused, onHome, onPause, onRestart }) {
  return (
    <header className="game-header">
      <button
        type="button"
        className="icon-btn game-header__back"
        onClick={onHome}
        aria-label="Volver al inicio"
        title="Volver al inicio"
      >
        <Symbol name="arrowLeft" size={20} />
      </button>

      <GameControls
        isPaused={isPaused}
        onPause={onPause}
        onRestart={onRestart}
      />
    </header>
  )
}
