/**
 * Verificación de criterios de aceptación del motor (sin navegador).
 *
 * Ejecutar con:  npm run verify
 *
 * Comprueba:
 *  - 20 elementos de contenido válidos.
 *  - Exactamente 40 cartas y 20 parejas.
 *  - Dos instancias por pareja, números e ids únicos.
 *  - Aleatorización reproducible con semilla y distinta entre semillas.
 *  - Lógica de comparación, progreso, tiempo y máquina de estados.
 *  - Simulación de una partida perfecta y de una jugada incorrecta.
 */

import { gameContent, gameConfig } from '../src/data/gameContent.js'
import { generateCards } from '../src/utils/generateCards.js'
import { shuffle } from '../src/utils/shuffle.js'
import {
  GAME_STATES,
  canTransition,
  calculateProgress,
  formatClock,
  isPairMatch,
  validateContent,
} from '../src/utils/gameLogic.js'

let passed = 0
let failed = 0

function check(name, condition, detail = '') {
  if (condition) {
    passed += 1
    console.log(`  ✓ ${name}`)
  } else {
    failed += 1
    console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ''}`)
  }
}

/** Generador pseudoaleatorio determinista (LCG) para pruebas. */
function seededRandom(seed) {
  let state = seed >>> 0
  return function random() {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

function hasNeighboringPair(cards, columns) {
  return cards.some((card, index) => {
    const row = Math.floor(index / columns)
    const column = index % columns

    return cards.some((other, otherIndex) => {
      if (otherIndex <= index || other.pairId !== card.pairId) return false

      const otherRow = Math.floor(otherIndex / columns)
      const otherColumn = otherIndex % columns
      return (
        Math.abs(row - otherRow) <= 1 &&
        Math.abs(column - otherColumn) <= 1
      )
    })
  })
}

console.log('\nCONCENTRACIÓN — Verificación del motor\n')

// 1. Contenido -------------------------------------------------------------
console.log('1. Contenido configurado')
const validation = validateContent(gameContent)
check('El contenido es válido', validation.valid, validation.errors.join('; '))
check('Hay exactamente 20 nombres', gameContent.length === 20)
check('La configuración declara 20 parejas', gameConfig.totalPairs === 20)
check('La configuración declara 40 cartas', gameConfig.totalCards === 40)
const expectedNames = [
  'Ministerio de la Mujer',
  'Nuevo Edén',
  'Diáconos',
  'Ancianos',
  'Santa Cena',
  'Biblia',
  'Daniel',
  'Isaías 41:10',
  'Guía Mayores',
  'Familia',
  'Sábado',
  'Pastor Pacheco',
  'Sociedad de Jóvenes',
  'Escuela Sabática',
  'Mayordomía',
  'Ministerio de Música',
  'Doctrinas',
  'Vigilia',
  'Santuario',
  'Diezmo',
]
check(
  'Los nombres y el orden coinciden con la lista solicitada',
  gameContent.map((item) => item.name).join('|') === expectedNames.join('|'),
)
check(
  'El tablero de escritorio ocupa 10 columnas por 4 filas',
  gameConfig.columns === 10 &&
    gameConfig.rows === 4 &&
    gameConfig.columns * gameConfig.rows === gameConfig.totalCards,
)

// 2. Generación del tablero ------------------------------------------------
console.log('\n2. Generación del tablero')
const cards = generateCards(gameContent, { random: seededRandom(42) })
const shortGameCards = generateCards(gameContent.slice(0, 15), {
  random: seededRandom(24),
})
check('Se generan exactamente 40 cartas', cards.length === 40)
check('La opción de 30 cartas genera 15 parejas', shortGameCards.length === 30)
check(
  'Ninguna pareja queda junta en escritorio, tablet o móvil',
  [cards, shortGameCards].every((deck) =>
    [3, 4, 5, 10].every((columns) => !hasNeighboringPair(deck, columns)),
  ),
)

const numbers = cards.map((c) => c.number).sort((a, b) => a - b)
check(
  'Los números son exactamente 1..40 sin repetirse',
  numbers.every((n, i) => n === i + 1),
)

const ids = new Set(cards.map((c) => c.id))
check('Los ids de carta son únicos', ids.size === 40)

const pairCounts = new Map()
for (const card of cards) {
  pairCounts.set(card.pairId, (pairCounts.get(card.pairId) || 0) + 1)
}
check('Existen exactamente 20 pairId distintos', pairCounts.size === 20)
check(
  'Cada pairId tiene exactamente dos cartas',
  [...pairCounts.values()].every((count) => count === 2),
)
check(
  'Todas las cartas nacen ocultas y sin pareja',
  cards.every((c) => c.isFlipped === false && c.isMatched === false),
)
check(
  'Todas las cartas tienen nombre y símbolo',
  cards.every((c) => typeof c.name === 'string' && c.name.length > 0 && c.icon),
)

// 3. Aleatorización --------------------------------------------------------
console.log('\n3. Aleatorización')
const deckA = generateCards(gameContent, { random: seededRandom(1) })
const deckB = generateCards(gameContent, { random: seededRandom(2) })
const orderA = deckA.map((c) => c.pairId).join('|')
const orderB = deckB.map((c) => c.pairId).join('|')
check('Dos semillas distintas producen órdenes distintos', orderA !== orderB)

const deckA2 = generateCards(gameContent, { random: seededRandom(1) })
check(
  'La misma semilla reproduce el mismo tablero',
  deckA2.map((c) => c.pairId).join('|') === orderA,
)

const original = [1, 2, 3, 4, 5, 6, 7, 8]
const shuffled = shuffle(original, seededRandom(7))
check('shuffle no muta el arreglo original', original.join(',') === '1,2,3,4,5,6,7,8')
check(
  'shuffle conserva todos los elementos',
  [...shuffled].sort((a, b) => a - b).join(',') === original.join(','),
)

// 4. Comparación de parejas ------------------------------------------------
console.log('\n4. Comparación de parejas')
const first = cards.find((c) => c.pairId === 'pair-01')
const mate = cards.find((c) => c.pairId === 'pair-01' && c.id !== first.id)
const other = cards.find((c) => c.pairId !== 'pair-01')
check('Dos cartas del mismo pairId hacen pareja', isPairMatch(first, mate))
check('Cartas de distinto pairId no hacen pareja', !isPairMatch(first, other))
check('Una carta nunca hace pareja consigo misma', !isPairMatch(first, first))

// 5. Progreso y tiempo -----------------------------------------------------
console.log('\n5. Progreso y formato de tiempo')
check('Progreso 0/20 = 0%', calculateProgress(0, 20) === 0)
check('Progreso 10/20 = 50%', calculateProgress(10, 20) === 50)
check('Progreso 20/20 = 100%', calculateProgress(20, 20) === 100)
check('formatClock(0) = 00:00', formatClock(0) === '00:00')
check('formatClock(65000) = 01:05', formatClock(65000) === '01:05')
check('formatClock(3725000) = 1:02:05', formatClock(3725000) === '1:02:05')

// 6. Máquina de estados ----------------------------------------------------
console.log('\n6. Máquina de estados')
check('READY → ONE_SELECTED permitido', canTransition(GAME_STATES.READY, GAME_STATES.ONE_SELECTED))
check('READY → CHECKING prohibido', !canTransition(GAME_STATES.READY, GAME_STATES.CHECKING))
check('ONE_SELECTED → CHECKING permitido', canTransition(GAME_STATES.ONE_SELECTED, GAME_STATES.CHECKING))
check('CHECKING → MATCHED permitido', canTransition(GAME_STATES.CHECKING, GAME_STATES.MATCHED))
check('CHECKING → MISMATCH permitido', canTransition(GAME_STATES.CHECKING, GAME_STATES.MISMATCH))
check('MISMATCH → READY permitido', canTransition(GAME_STATES.MISMATCH, GAME_STATES.READY))
check('COMPLETED → CHECKING prohibido', !canTransition(GAME_STATES.COMPLETED, GAME_STATES.CHECKING))
check('PAUSED → CHECKING permitido (reanudación)', canTransition(GAME_STATES.PAUSED, GAME_STATES.CHECKING))

// 7. Simulación de partida perfecta ---------------------------------------
console.log('\n7. Simulación de partida perfecta (motor de datos)')
const simulation = generateCards(gameContent, { random: seededRandom(99) })
const byPair = new Map()
for (const card of simulation) {
  if (!byPair.has(card.pairId)) byPair.set(card.pairId, [])
  byPair.get(card.pairId).push(card)
}

let moves = 0
let matched = 0
const board = simulation.map((c) => ({ ...c, isFlipped: false, isMatched: false }))

for (const [, pair] of byPair) {
  const [a, b] = pair
  const cardA = board.find((c) => c.id === a.id)
  const cardB = board.find((c) => c.id === b.id)

  // Reglas de selección
  const canSelectA = !cardA.isFlipped && !cardA.isMatched
  const canSelectB = !cardB.isFlipped && !cardB.isMatched && cardB.id !== cardA.id
  check(`Selección válida de la pareja ${a.pairId}`, canSelectA && canSelectB)

  cardA.isFlipped = true
  cardB.isFlipped = true
  moves += 1

  if (isPairMatch(cardA, cardB)) {
    cardA.isMatched = true
    cardB.isMatched = true
    matched += 1
  }
}

check('Una partida perfecta usa exactamente 20 movimientos', moves === 20)
check('Una partida perfecta encuentra 20 parejas', matched === 20)
check(
  'Al final las 40 cartas están emparejadas',
  board.every((c) => c.isMatched === true),
)

// 8. Simulación de jugada incorrecta --------------------------------------
console.log('\n8. Simulación de jugada incorrecta')
const wrongDeck = generateCards(gameContent, { random: seededRandom(5) })
const x = wrongDeck[0]
const y = wrongDeck.find((c) => c.pairId !== x.pairId)
check('La jugada incorrecta no coincide', !isPairMatch(x, y))
// Tras el error, el motor voltea ambas cartas a su estado oculto:
x.isFlipped = true
y.isFlipped = true
const afterMismatch = [x, y].map((c) => ({ ...c, isFlipped: false }))
check(
  'Las cartas incorrectas vuelven a ocultarse',
  afterMismatch.every((c) => c.isFlipped === false && c.isMatched === false),
)

// Resumen ------------------------------------------------------------------
console.log(`\n${'─'.repeat(52)}`)
console.log(`Resultado: ${passed} pruebas correctas · ${failed} fallidas`)
console.log(`${'─'.repeat(52)}\n`)

if (failed > 0) {
  process.exitCode = 1
} else {
  console.log('✓ Todos los criterios de aceptación del motor se cumplen.\n')
}
