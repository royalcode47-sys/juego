import { shuffle } from './shuffle.js'

const RESPONSIVE_COLUMNS = [3, 4, 5, 10]

function getPreviousNeighbors(cardCount) {
  return Array.from({ length: cardCount }, (_, index) => {
    const neighbors = new Set()

    for (const columns of RESPONSIVE_COLUMNS) {
      const row = Math.floor(index / columns)
      const column = index % columns

      for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
        for (let columnOffset = -1; columnOffset <= 1; columnOffset += 1) {
          if (rowOffset === 0 && columnOffset === 0) continue

          const neighborRow = row + rowOffset
          const neighborColumn = column + columnOffset
          const neighborIndex = neighborRow * columns + neighborColumn

          if (
            neighborRow >= 0 &&
            neighborColumn >= 0 &&
            neighborColumn < columns &&
            neighborIndex < index &&
            neighborIndex < cardCount
          ) {
            neighbors.add(neighborIndex)
          }
        }
      }
    }

    return [...neighbors]
  })
}

/**
 * Crea las cartas del tablero a partir de la configuración de contenido.
 *
 * Mezcla las parejas y las distribuye sin poner copias en celdas vecinas
 * (incluyendo diagonales) en cualquiera de las columnas responsive.
 * Los números se asignan después de distribuir, sin revelar las parejas.
 *
 * @param {Array} content Lista de elementos de gameContent.
 * @param {{ random?: () => number }} [options]
 * @returns {Array} Cartas con la forma:
 *   { id, number, pairId, name, shortName, icon, image, isFlipped, isMatched }
 */
export function generateCards(content, options = {}) {
  const { random = Math.random } = options
  const pairById = new Map(content.map((item) => [item.id, item]))
  const remaining = new Map(content.map((item) => [item.id, 2]))
  const cardCount = content.length * 2
  const previousNeighbors = getPreviousNeighbors(cardCount)
  const positionedPairs = Array(cardCount)

  function placePair(index) {
    if (index === cardCount) return true

    const neighboringPairs = new Set(
      previousNeighbors[index].map((neighborIndex) => positionedPairs[neighborIndex]),
    )
    const candidates = shuffle(
      [...remaining.entries()]
        .filter(([pairId, count]) => count > 0 && !neighboringPairs.has(pairId))
        .map(([pairId]) => pairId),
      random,
    )

    for (const pairId of candidates) {
      positionedPairs[index] = pairId
      remaining.set(pairId, remaining.get(pairId) - 1)

      if (placePair(index + 1)) return true

      remaining.set(pairId, remaining.get(pairId) + 1)
      positionedPairs[index] = undefined
    }

    return false
  }

  if (!placePair(0)) {
    throw new Error(
      'No fue posible mezclar las parejas sin colocarlas en celdas vecinas.',
    )
  }

  return positionedPairs.map((pairId, index) => {
    const item = pairById.get(pairId)
    return {
      id: index + 1,
      number: index + 1,
      pairId: item.id,
      name: item.name,
      shortName: item.shortName || item.name,
      icon: item.icon || 'default',
      image: item.image ?? null,
      isFlipped: false,
      isMatched: false,
    }
  })
}
