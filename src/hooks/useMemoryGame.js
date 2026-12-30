import { useCallback, useEffect, useRef, useState } from 'react'
import { gameContent, gameConfig } from '../data/gameContent.js'
import { generateCards } from '../utils/generateCards.js'
import {
  GAME_STATES,
  calculateProgress,
  isPairMatch,
} from '../utils/gameLogic.js'
import { sounds } from '../utils/sound.js'

/** Estados en los que el tablero rechaza selecciones. */
const LOCKED_STATES = new Set([
  GAME_STATES.CHECKING,
  GAME_STATES.MATCHED,
  GAME_STATES.MISMATCH,
  GAME_STATES.COMPLETED,
])

function buildDeck(cardCount) {
  return generateCards(gameContent.slice(0, cardCount / 2))
}

/**
 * Motor reactivo del juego de memoria.
 *
 * Responsabilidades:
 *  - Generar y mezclar el tablero.
 *  - Gestionar la máquina de estados y el bloqueo de interacciones.
 *  - Contar movimientos (un movimiento = una pareja de cartas).
 *  - Administrar el cronómetro (inicia en la primera selección, se pausa
 *    y se detiene al completar).
 *  - Limpiar todos los temporizadores al reiniciar o desmontar.
 */
export function useMemoryGame(cardCount = gameConfig.totalCards) {
  const totalPairs = cardCount / 2
  const [round, setRound] = useState(0)
  const [cards, setCards] = useState(() => buildDeck(cardCount))
  const [selectedIds, setSelectedIds] = useState([])
  const [gameState, setGameState] = useState(GAME_STATES.READY)
  const [moves, setMoves] = useState(0)
  const [matchedPairs, setMatchedPairs] = useState(0)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [hasStarted, setHasStarted] = useState(false)
  const [showVictory, setShowVictory] = useState(false)
  const [mismatchIds, setMismatchIds] = useState([])

  // Refs como fuente de verdad dentro de temporizadores y eventos rápidos.
  const cardsRef = useRef(cards)
  const selectedRef = useRef([])
  const stateRef = useRef(GAME_STATES.READY)
  const movesRef = useRef(0)
  const matchedRef = useRef(0)
  const startedRef = useRef(false)
  const pausedRef = useRef(false)
  /** Fase temporal activa: { name: 'check'|'matched'|'mismatch', ... } */
  const phaseRef = useRef(null)
  const beforePauseRef = useRef(GAME_STATES.READY)

  // Cronómetro: el tiempo se calcula por marcas de tiempo, no por ticks,
  // por lo que sigue siendo exacto aunque el intervalo se retrase.
  const tickerRef = useRef(null)
  const baseMsRef = useRef(0)
  const segmentStartRef = useRef(0)

  // Temporizadores de las fases del juego.
  const phaseTimerRef = useRef(null)
  const victoryTimerRef = useRef(null)

  const clearTicker = useCallback(() => {
    if (tickerRef.current !== null) {
      window.clearInterval(tickerRef.current)
      tickerRef.current = null
    }
  }, [])

  const startTicker = useCallback(() => {
    clearTicker()
    segmentStartRef.current = performance.now()
    tickerRef.current = window.setInterval(() => {
      setElapsedMs(
        baseMsRef.current + (performance.now() - segmentStartRef.current),
      )
    }, 200)
  }, [clearTicker])

  /** Congela el tiempo acumulado y detiene el intervalo. Devuelve el total. */
  const foldElapsed = useCallback(() => {
    if (tickerRef.current !== null) {
      baseMsRef.current += performance.now() - segmentStartRef.current
      clearTicker()
    }
    return baseMsRef.current
  }, [clearTicker])

  const clearPhaseTimer = useCallback(() => {
    if (phaseTimerRef.current !== null) {
      window.clearTimeout(phaseTimerRef.current)
      phaseTimerRef.current = null
    }
  }, [])

  const commitCards = useCallback((nextCards) => {
    cardsRef.current = nextCards
    setCards(nextCards)
  }, [])

  const goReady = useCallback(() => {
    phaseRef.current = null
    stateRef.current = GAME_STATES.READY
    setGameState(GAME_STATES.READY)
  }, [])

  const finishGame = useCallback(() => {
    const finalMs = foldElapsed()
    setElapsedMs(finalMs)
    stateRef.current = GAME_STATES.COMPLETED
    setGameState(GAME_STATES.COMPLETED)
    phaseRef.current = null
    setMismatchIds([])
    sounds.win()

    if (victoryTimerRef.current !== null) {
      window.clearTimeout(victoryTimerRef.current)
    }
    victoryTimerRef.current = window.setTimeout(() => {
      setShowVictory(true)
      victoryTimerRef.current = null
    }, gameConfig.victoryDelayMs)
  }, [foldElapsed])

  /** Énfasis de pareja acertada y transición a READY o COMPLETED. */
  const runMatchedEmphasis = useCallback(
    (firstId, secondId) => {
      clearPhaseTimer()
      phaseRef.current = { name: 'matched', firstId, secondId }
      stateRef.current = GAME_STATES.MATCHED
      setGameState(GAME_STATES.MATCHED)

      phaseTimerRef.current = window.setTimeout(() => {
        phaseTimerRef.current = null
        phaseRef.current = null
        if (matchedRef.current >= totalPairs) {
          finishGame()
        } else {
          goReady()
        }
      }, gameConfig.matchedEmphasisMs)
    },
    [clearPhaseTimer, finishGame, goReady, totalPairs],
  )

  /** Giro de regreso de las cartas incorrectas y desbloqueo final. */
  const runMismatchReturn = useCallback(
    (firstId, secondId) => {
      clearPhaseTimer()
      phaseRef.current = { name: 'mismatch', firstId, secondId }
      stateRef.current = GAME_STATES.MISMATCH
      setGameState(GAME_STATES.MISMATCH)
      setMismatchIds([firstId, secondId])

      phaseTimerRef.current = window.setTimeout(() => {
        phaseTimerRef.current = null
        phaseRef.current = null
        setMismatchIds([])
        goReady()
      }, gameConfig.flipBackMs)
    },
    [clearPhaseTimer, goReady],
  )

  /**
   * Fase de comprobación: mantiene las dos cartas visibles durante una
   * pausa y después aplica el resultado (acierto o error).
   */
  const armCheck = useCallback(
    (firstId, secondId, match) => {
      clearPhaseTimer()
      phaseRef.current = { name: 'check', firstId, secondId, match }
      stateRef.current = GAME_STATES.CHECKING
      setGameState(GAME_STATES.CHECKING)

      // Si no coinciden, ambas cartas se marcan en rojo de inmediato
      // mientras se muestran; después se cerrarán (ver runMismatchReturn).
      if (!match) {
        setMismatchIds([firstId, secondId])
      }

      phaseTimerRef.current = window.setTimeout(() => {
        phaseTimerRef.current = null

        if (match) {
          const nextCards = cardsRef.current.map((card) =>
            card.id === firstId || card.id === secondId
              ? { ...card, isMatched: true }
              : card,
          )
          commitCards(nextCards)

          matchedRef.current += 1
          setMatchedPairs(matchedRef.current)
          sounds.match()
          runMatchedEmphasis(firstId, secondId)
        } else {
          const nextCards = cardsRef.current.map((card) =>
            card.id === firstId || card.id === secondId
              ? { ...card, isFlipped: false }
              : card,
          )
          commitCards(nextCards)
          runMismatchReturn(firstId, secondId)
        }
      }, match ? gameConfig.matchHoldMs : gameConfig.mismatchHoldMs)
    },
    [clearPhaseTimer, commitCards, runMatchedEmphasis, runMismatchReturn],
  )

  /**
   * Acción principal: seleccionar / voltear una carta.
   * Todas las reglas de prevención de errores viven aquí.
   */
  const flipCard = useCallback(
    (cardId) => {
      if (pausedRef.current) return
      if (LOCKED_STATES.has(stateRef.current)) return

      const card = cardsRef.current.find((item) => item.id === cardId)
      if (!card) return
      // No se puede seleccionar una carta ya descubierta o emparejada.
      if (card.isFlipped || card.isMatched) return
      // No se puede seleccionar dos veces la misma carta.
      if (selectedRef.current.includes(cardId)) return

      // El cronómetro inicia con la primera selección real.
      if (!startedRef.current) {
        startedRef.current = true
        setHasStarted(true)
        baseMsRef.current = 0
        startTicker()
      }

      sounds.flip()

      const flippedCards = cardsRef.current.map((item) =>
        item.id === cardId ? { ...item, isFlipped: true } : item,
      )
      commitCards(flippedCards)

      const selected = [...selectedRef.current, cardId]
      selectedRef.current = selected
      setSelectedIds(selected)

      if (selected.length === 1) {
        stateRef.current = GAME_STATES.ONE_SELECTED
        setGameState(GAME_STATES.ONE_SELECTED)
        return
      }

      if (selected.length === 2) {
        const [firstId, secondId] = selected
        const firstCard = flippedCards.find((item) => item.id === firstId)
        const secondCard = flippedCards.find((item) => item.id === secondId)
        const match = isPairMatch(firstCard, secondCard)

        // Error: sonido inmediato; el rojo aparece al instante en ambas cartas.
        if (!match) {
          sounds.mismatch()
        }

        // Un movimiento = una pareja de cartas (no cada clic).
        movesRef.current += 1
        setMoves(movesRef.current)

        // La comparación y los temporizadores usan los ids de la fase;
        // la selección queda vacía para el siguiente turno.
        selectedRef.current = []
        setSelectedIds([])

        armCheck(firstId, secondId, match)
      }
    },
    [armCheck, commitCards, startTicker],
  )

  const pauseGame = useCallback(() => {
    if (stateRef.current === GAME_STATES.PAUSED) return
    if (stateRef.current === GAME_STATES.COMPLETED) return

    beforePauseRef.current = stateRef.current
    pausedRef.current = true
    stateRef.current = GAME_STATES.PAUSED
    setGameState(GAME_STATES.PAUSED)

    foldElapsed()
    clearPhaseTimer()
    sounds.pause()
  }, [clearPhaseTimer, foldElapsed])

  const resumeGame = useCallback(() => {
    if (stateRef.current !== GAME_STATES.PAUSED) return

    pausedRef.current = false

    // Reanudar el cronómetro solo si la partida estaba en curso.
    if (startedRef.current && matchedRef.current < totalPairs) {
      startTicker()
    }

    const phase = phaseRef.current
    if (phase?.name === 'check') {
      armCheck(phase.firstId, phase.secondId, phase.match)
      return
    }
    if (phase?.name === 'matched') {
      runMatchedEmphasis(phase.firstId, phase.secondId)
      return
    }
    if (phase?.name === 'mismatch') {
      runMismatchReturn(phase.firstId, phase.secondId)
      return
    }

    const restored =
      beforePauseRef.current === GAME_STATES.PAUSED
        ? GAME_STATES.READY
        : beforePauseRef.current
    stateRef.current = restored
    setGameState(restored)
  }, [armCheck, runMatchedEmphasis, runMismatchReturn, startTicker, totalPairs])

  const restartGame = useCallback(() => {
    clearPhaseTimer()
    if (victoryTimerRef.current !== null) {
      window.clearTimeout(victoryTimerRef.current)
      victoryTimerRef.current = null
    }
    clearTicker()

    const deck = buildDeck(cardCount)
    cardsRef.current = deck
    setCards(deck)

    selectedRef.current = []
    setSelectedIds([])

    movesRef.current = 0
    setMoves(0)
    matchedRef.current = 0
    setMatchedPairs(0)
    baseMsRef.current = 0
    setElapsedMs(0)
    startedRef.current = false
    setHasStarted(false)
    pausedRef.current = false
    phaseRef.current = null
    beforePauseRef.current = GAME_STATES.READY
    setMismatchIds([])
    setShowVictory(false)

    stateRef.current = GAME_STATES.READY
    setGameState(GAME_STATES.READY)

    // Nueva clave de montaje para repetir la animación de reparto.
    setRound((value) => value + 1)
  }, [cardCount, clearPhaseTimer, clearTicker])

  // Limpieza total al desmontar la pantalla de juego.
  useEffect(() => {
    return () => {
      clearTicker()
      clearPhaseTimer()
      if (victoryTimerRef.current !== null) {
        window.clearTimeout(victoryTimerRef.current)
      }
    }
  }, [clearTicker, clearPhaseTimer])

  const progress = calculateProgress(matchedPairs, totalPairs)
  const isPaused = gameState === GAME_STATES.PAUSED
  const isLocked = LOCKED_STATES.has(gameState)

  return {
    // Tablero
    cards,
    round,
    mismatchIds,
    // Estado
    gameState,
    isPaused,
    isLocked,
    showVictory,
    hasStarted,
    // Estadísticas
    moves,
    matchedPairs,
    totalPairs,
    totalCards: cardCount,
    elapsedMs,
    progress,
    // Acciones
    flipCard,
    pauseGame,
    resumeGame,
    restartGame,
  }
}
