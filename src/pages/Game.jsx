import { useCallback, useEffect, useRef, useState } from 'react'
import { useMemoryGame } from '../hooks/useMemoryGame.js'
import { saveBest } from '../utils/storage.js'
import GameHeader from '../components/GameHeader.jsx'
import GameStats from '../components/GameStats.jsx'
import GameBoard from '../components/GameBoard.jsx'
import PauseOverlay from '../components/PauseOverlay.jsx'
import VictoryScreen from '../components/VictoryScreen.jsx'
import InstructionsModal from '../components/InstructionsModal.jsx'

/**
 * Pantalla principal de juego.
 * Compone barra superior oculta (controles y estadísticas), tablero y capas
 * superpuestas. Toda la lógica vive en useMemoryGame.
 *
 * La barra superior no se ve por defecto: aparece al pasar el cursor por la
 * franja superior, al tocar esa franja o al enfocarla con el teclado.
 * Escape pausa o reanuda la partida.
 */
export default function Game({ cardCount, onExit }) {
  const game = useMemoryGame(cardCount)
  const [instructionsOpen, setInstructionsOpen] = useState(false)
  const [topVisible, setTopVisible] = useState(false)
  const hideTopTimer = useRef(null)
  const topRef = useRef(null)
  const lastPointerType = useRef('mouse')

  const {
    cards,
    round,
    mismatchIds,
    isPaused,
    isLocked,
    showVictory,
    moves,
    matchedPairs,
    totalPairs,
    elapsedMs,
    progress,
    flipCard,
    pauseGame,
    resumeGame,
    restartGame,
  } = game

  // ----- Barra superior oculta -----
  const clearHideTimer = useCallback(() => {
    if (hideTopTimer.current !== null) {
      clearTimeout(hideTopTimer.current)
      hideTopTimer.current = null
    }
  }, [])

  const showTop = useCallback(() => {
    clearHideTimer()
    setTopVisible(true)
  }, [clearHideTimer])

  const hideTop = useCallback(() => {
    clearHideTimer()
    setTopVisible(false)
  }, [clearHideTimer])

  const scheduleHideTop = useCallback(
    (delay = 1800) => {
      clearHideTimer()
      hideTopTimer.current = setTimeout(() => {
        hideTopTimer.current = null
        setTopVisible(false)
      }, delay)
    },
    [clearHideTimer],
  )

  useEffect(() => clearHideTimer, [clearHideTimer])

  // Al pausar, ganar o abrir instrucciones, la barra se recoge.
  useEffect(() => {
    if (isPaused || showVictory || instructionsOpen) hideTop()
  }, [isPaused, showVictory, instructionsOpen, hideTop])

  // Un toque/clic fuera de la barra la recoge (útil en pantallas táctiles).
  useEffect(() => {
    if (!topVisible) return undefined
    const handleOutside = (event) => {
      const top = topRef.current
      if (top && !top.contains(event.target)) hideTop()
    }
    document.addEventListener('pointerdown', handleOutside)
    return () => document.removeEventListener('pointerdown', handleOutside)
  }, [topVisible, hideTop])

  // Escape muestra los controles al ganar; en el juego pausa o reanuda.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return
      if (instructionsOpen) return
      if (showVictory) {
        showTop()
        return
      }
      if (isPaused) resumeGame()
      else pauseGame()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [instructionsOpen, showVictory, isPaused, pauseGame, resumeGame, showTop])

  const handleTopPointerDown = (event) => {
    lastPointerType.current = event.pointerType || 'mouse'
  }

  const handleTopPointerEnter = (event) => {
    if (event.pointerType !== 'touch') showTop()
  }

  const handleTopPointerLeave = (event) => {
    if (event.pointerType !== 'touch') scheduleHideTop(220)
  }

  const handleTopClick = (event) => {
    if (event.target.closest('button')) return
    // En táctil, tocar la franja superior despliega la barra (sin activar
    // ningún botón por accidente).
    if (lastPointerType.current === 'mouse') return
    showTop()
    scheduleHideTop(4000)
  }

  const handleTopFocus = () => {
    showTop()
    clearHideTimer()
  }

  const handleTopBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) scheduleHideTop(800)
  }

  // Pausa automática si la persona cambia de pestaña o minimiza.
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) pauseGame()
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [pauseGame])

  // Bloquear el scroll de fondo cuando hay un modal abierto.
  useEffect(() => {
    const locked = isPaused || instructionsOpen
    if (!locked) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [isPaused, instructionsOpen])

  // Al aparecer la victoria, persistir el mejor registro.
  useEffect(() => {
    if (!showVictory) return
    saveBest({ timeMs: elapsedMs, moves }, cardCount)
  }, [showVictory, elapsedMs, moves, cardCount])

  const handleHome = () => {
    hideTop()
    onExit()
  }

  const handlePauseToggle = () => {
    hideTop()
    if (isPaused) resumeGame()
    else pauseGame()
  }

  const handleRestart = () => {
    hideTop()
    restartGame()
  }

  return (
    <div className="screen game-screen">
      <div className="game-shell">
        <div
          ref={topRef}
          className={`game-top${topVisible ? ' is-visible' : ''}`}
          role="region"
          aria-label="Controles y estadísticas del juego"
          onPointerDown={handleTopPointerDown}
          onPointerEnter={handleTopPointerEnter}
          onPointerLeave={handleTopPointerLeave}
          onClick={handleTopClick}
          onFocus={handleTopFocus}
          onBlur={handleTopBlur}
        >
          <div className="game-top__panel">
            <GameHeader
              isPaused={isPaused}
              onHome={handleHome}
              onPause={handlePauseToggle}
              onRestart={handleRestart}
            />
            <div className="game-stats-wrap">
              <GameStats
                moves={moves}
                matchedPairs={matchedPairs}
                totalPairs={totalPairs}
                elapsedMs={elapsedMs}
                progress={progress}
              />
            </div>
          </div>
        </div>

        <GameBoard
          key={round}
          cards={cards}
          onFlip={flipCard}
          interactive={!isPaused && !showVictory && !isLocked}
          mismatchIds={mismatchIds}
        />
      </div>

      <PauseOverlay
        open={isPaused}
        elapsedMs={elapsedMs}
        moves={moves}
        matchedPairs={matchedPairs}
        totalPairs={totalPairs}
        onResume={resumeGame}
        onRestart={restartGame}
        onHome={handleHome}
        onHelp={() => setInstructionsOpen(true)}
      />

      <VictoryScreen open={showVictory} />

      <InstructionsModal
        open={instructionsOpen}
        totalPairs={totalPairs}
        onClose={() => setInstructionsOpen(false)}
      />
    </div>
  )
}
