/**
 * Lógica pura del juego: máquina de estados, comparación de parejas,
 * progreso, formato de tiempo y validación del contenido.
 *
 * Este módulo no depende de React ni del DOM.
 */

/**
 * Estados oficiales de la máquina de estados del juego.
 * @readonly
 * @enum {string}
 */
export const GAME_STATES = Object.freeze({
  /** Tablero listo, sin cartas seleccionadas. */
  READY: 'READY',
  /** Una carta seleccionada. */
  ONE_SELECTED: 'ONE_SELECTED',
  /** Dos cartas seleccionadas (transitorio). */
  TWO_SELECTED: 'TWO_SELECTED',
  /** Evaluando la coincidencia / mostrando las cartas. */
  CHECKING: 'CHECKING',
  /** Pareja encontrada (énfasis visual). */
  MATCHED: 'MATCHED',
  /** Pareja incorrecta (las cartas regresan a su número). */
  MISMATCH: 'MISMATCH',
  /** Juego pausado. */
  PAUSED: 'PAUSED',
  /** Todas las parejas fueron encontradas. */
  COMPLETED: 'COMPLETED',
})

/**
 * Tabla de transiciones válidas. Cualquier transición fuera de esta tabla
 * debe considerarse inválida.
 */
const ALLOWED_TRANSITIONS = Object.freeze({
  [GAME_STATES.READY]: [
    GAME_STATES.ONE_SELECTED,
    GAME_STATES.PAUSED,
    GAME_STATES.COMPLETED,
  ],
  [GAME_STATES.ONE_SELECTED]: [
    GAME_STATES.TWO_SELECTED,
    GAME_STATES.CHECKING,
    GAME_STATES.PAUSED,
    GAME_STATES.READY,
  ],
  [GAME_STATES.TWO_SELECTED]: [GAME_STATES.CHECKING, GAME_STATES.PAUSED],
  [GAME_STATES.CHECKING]: [
    GAME_STATES.MATCHED,
    GAME_STATES.MISMATCH,
    GAME_STATES.PAUSED,
  ],
  [GAME_STATES.MATCHED]: [
    GAME_STATES.READY,
    GAME_STATES.COMPLETED,
    GAME_STATES.PAUSED,
  ],
  [GAME_STATES.MISMATCH]: [GAME_STATES.READY, GAME_STATES.PAUSED],
  [GAME_STATES.PAUSED]: [
    GAME_STATES.READY,
    GAME_STATES.ONE_SELECTED,
    GAME_STATES.TWO_SELECTED,
    GAME_STATES.CHECKING,
    GAME_STATES.MATCHED,
    GAME_STATES.MISMATCH,
    GAME_STATES.COMPLETED,
  ],
  [GAME_STATES.COMPLETED]: [GAME_STATES.READY],
})

/**
 * Indica si una transición entre estados está permitida.
 * @param {string} from Estado actual.
 * @param {string} to Estado destino.
 * @returns {boolean}
 */
export function canTransition(from, to) {
  return Boolean(ALLOWED_TRANSITIONS[from]?.includes(to))
}

/**
 * Compara dos cartas para determinar si forman pareja.
 * Deben tener el mismo `pairId` y ser instancias distintas.
 * @param {object} cardA
 * @param {object} cardB
 * @returns {boolean}
 */
export function isPairMatch(cardA, cardB) {
  return Boolean(
    cardA &&
      cardB &&
      cardA.id !== cardB.id &&
      cardA.pairId === cardB.pairId,
  )
}

/**
 * Calcula el porcentaje de progreso con un decimal máximo.
 * @param {number} matchedPairs
 * @param {number} totalPairs
 * @returns {number} 0–100
 */
export function calculateProgress(matchedPairs, totalPairs) {
  if (!totalPairs || totalPairs <= 0) return 0
  const value = (matchedPairs / totalPairs) * 100
  return Math.min(100, Math.round(value * 10) / 10)
}

/**
 * Formatea milisegundos como MM:SS (o H:MM:SS si supera una hora).
 * @param {number} ms
 * @returns {string}
 */
export function formatClock(ms) {
  const totalSeconds = Math.max(0, Math.floor((ms || 0) / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`
}

/**
 * Valida la lista de contenido antes de generar el tablero.
 * @param {Array} content
 * @returns {{ valid: boolean, errors: string[], warnings: string[] }}
 */
export function validateContent(content) {
  const errors = []
  const warnings = []

  if (!Array.isArray(content)) {
    return { valid: false, errors: ['El contenido debe ser un arreglo.'], warnings }
  }

  if (content.length !== 20) {
    warnings.push(
      `Se esperaban 20 parejas para el tablero de 40 cartas y hay ${content.length}. El juego se adaptará a ${content.length * 2} cartas.`,
    )
  }

  const ids = new Set()
  const names = new Set()

  content.forEach((item, index) => {
    const position = index + 1
    if (!item || typeof item !== 'object') {
      errors.push(`El elemento ${position} no es un objeto válido.`)
      return
    }
    if (!item.id || typeof item.id !== 'string') {
      errors.push(`El elemento ${position} no tiene un "id" válido.`)
    } else if (ids.has(item.id)) {
      errors.push(`El id "${item.id}" está duplicado. Cada pareja necesita un id único.`)
    } else {
      ids.add(item.id)
    }

    const name = typeof item.name === 'string' ? item.name.trim() : ''
    if (!name) {
      errors.push(`El elemento ${position} no tiene un "name" válido.`)
    } else {
      const key = name.toLocaleLowerCase('es')
      if (names.has(key)) {
        errors.push(`El nombre "${name}" está duplicado. Dos elementos no pueden compartir nombre.`)
      }
      names.add(key)
    }
  })

  return { valid: errors.length === 0, errors, warnings }
}
