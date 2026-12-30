/**
 * Persistencia del mejor registro en localStorage.
 * El juego funciona sin almacenamiento: si el navegador lo bloquea,
 * simplemente no se guarda el récord.
 */

const BEST_KEYS = {
  30: 'concentracion:best:v1',
  40: 'concentracion:best:v2',
}

function getBestKey(cardCount) {
  return BEST_KEYS[cardCount] || BEST_KEYS[40]
}

/**
 * @returns {{ timeMs: number, moves: number, date?: string } | null}
 */
export function loadBest(cardCount = 40) {
  try {
    const raw = window.localStorage.getItem(getBestKey(cardCount))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (typeof parsed.timeMs !== 'number' || typeof parsed.moves !== 'number') {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

/**
 * Guarda un resultado si supera al mejor registro actual.
 * Criterio: primero menor tiempo; en empate, menos movimientos.
 *
 * @param {{ timeMs: number, moves: number, date?: string }} result
 * @returns {{ best: object, isNewBest: boolean }}
 */
export function saveBest(result, cardCount = 40) {
  const candidate = {
    timeMs: result.timeMs,
    moves: result.moves,
    date: result.date || new Date().toISOString(),
  }
  const current = loadBest(cardCount)

  const isBetter =
    !current ||
    candidate.timeMs < current.timeMs ||
    (candidate.timeMs === current.timeMs && candidate.moves < current.moves)

  if (isBetter) {
    try {
      window.localStorage.setItem(getBestKey(cardCount), JSON.stringify(candidate))
    } catch {
      /* almacenamiento no disponible */
    }
    return { best: candidate, isNewBest: true }
  }

  return { best: current, isNewBest: false }
}

export function clearBest(cardCount = 40) {
  try {
    window.localStorage.removeItem(getBestKey(cardCount))
  } catch {
    /* noop */
  }
}
