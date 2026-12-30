/**
 * ============================================================================
 * CONTENIDO DEL JUEGO — CONCENTRACIÓN
 * ============================================================================
 *
 * Este es el ÚNICO archivo que debe editarse para cambiar los nombres del
 * juego. La lógica de emparejamiento, el tablero y las animaciones leen
 * esta configuración y no necesitan modificarse.
 *
 * Reglas:
 *  - Debe haber exactamente 20 elementos (el juego genera 2 cartas por
 *    elemento = 40 cartas y 20 parejas).
 *  - Los `id` deben ser únicos (formato "pair-XX").
 *  - Los `name` deben ser únicos: dos nombres iguales se considerarían la
 *    misma pareja.
 *  - `shortName` es opcional: se usa en pantallas pequeñas para evitar
 *    textos demasiado largos. Si se omite, se usa `name`.
 *  - `icon` es opcional: clave de uno de los símbolos incluidos en
 *    src/components/Symbol.jsx. Si se omite, se usa el símbolo por defecto.
 *  - `image` es opcional: ruta de una imagen (por ejemplo
 *    "/images/mi-imagen.png" dentro de public/). Si es `null`, se muestra
 *    el símbolo.
 *
 * Lista de palabras de la iglesia (20 parejas):
 * ministerio de la mujer, nuevo edén, diáconos, ancianos, santa cena,
 * biblia, Daniel, Isaías 41:10, Guía Mayores, familia, sábado, Pastor Pacheco,
 * sociedad de jóvenes, Escuela Sabática, Mayordomía, Ministerio de Música,
 * Doctrinas, Vigilia, Santuario y Diezmo.
 * ============================================================================
 */

export const gameContent = [
  {
    id: 'pair-01',
    name: 'Ministerio de la Mujer',
    shortName: 'Ministerio de la Mujer',
    icon: 'women',
    image: null,
  },
  {
    id: 'pair-02',
    name: 'Nuevo Edén',
    shortName: 'Nuevo Edén',
    icon: 'sparkles',
    image: null,
  },
  {
    id: 'pair-03',
    name: 'Diáconos',
    shortName: 'Diáconos',
    icon: 'deacons',
    image: null,
  },
  {
    id: 'pair-04',
    name: 'Ancianos',
    shortName: 'Ancianos',
    icon: 'elders',
    image: null,
  },
  {
    id: 'pair-05',
    name: 'Santa Cena',
    shortName: 'Santa Cena',
    icon: 'cup',
    image: null,
  },
  {
    id: 'pair-06',
    name: 'Biblia',
    shortName: 'Biblia',
    icon: 'sabbath',
    image: null,
  },
  {
    id: 'pair-07',
    name: 'Daniel',
    shortName: 'Daniel',
    icon: 'crown',
    image: null,
  },
  {
    id: 'pair-08',
    name: 'Isaías 41:10',
    shortName: 'Isaías 41:10',
    icon: 'shield',
    image: null,
  },
  {
    id: 'pair-09',
    name: 'Guía Mayores',
    shortName: 'Guía Mayores',
    icon: 'guides',
    image: null,
  },
  {
    id: 'pair-10',
    name: 'Familia',
    shortName: 'Familia',
    icon: 'board',
    image: null,
  },
  {
    id: 'pair-11',
    name: 'Sábado',
    shortName: 'Sábado',
    icon: 'sun',
    image: null,
  },
  {
    id: 'pair-12',
    name: 'Pastor Pacheco',
    shortName: 'Pastor Pacheco',
    icon: 'church',
    image: null,
  },
  {
    id: 'pair-13',
    name: 'Sociedad de Jóvenes',
    shortName: 'Sociedad de Jóvenes',
    icon: 'youngPeople',
    image: null,
  },
  {
    id: 'pair-14',
    name: 'Escuela Sabática',
    shortName: 'Escuela Sabática',
    icon: 'school',
    image: null,
  },
  {
    id: 'pair-15',
    name: 'Mayordomía',
    shortName: 'Mayordomía',
    icon: 'gift',
    image: null,
  },
  {
    id: 'pair-16',
    name: 'Ministerio de Música',
    shortName: 'Ministerio de Música',
    icon: 'music',
    image: null,
  },
  {
    id: 'pair-17',
    name: 'Doctrinas',
    shortName: 'Doctrinas',
    icon: 'sabbath',
    image: null,
  },
  {
    id: 'pair-18',
    name: 'Vigilia',
    shortName: 'Vigilia',
    icon: 'clock',
    image: null,
  },
  {
    id: 'pair-19',
    name: 'Santuario',
    shortName: 'Santuario',
    icon: 'church',
    image: null,
  },
  {
    id: 'pair-20',
    name: 'Diezmo',
    shortName: 'Diezmo',
    icon: 'gift',
    image: null,
  },
]

/**
 * Parámetros de comportamiento y tiempos del juego.
 * Los tiempos están en milisegundos.
 */
export const gameConfig = Object.freeze({
  totalPairs: 20,
  totalCards: 40,
  columns: 10,
  rows: 4,
  /** Duración de la animación de giro CSS (debe coincidir con --flip-ms). */
  flipDurationMs: 1100,
  /** Tiempo que las dos cartas permanecen visibles antes de evaluar. */
  matchHoldMs: 800,
  /** Énfasis visual de la pareja acertada antes de liberar el tablero. */
  matchedEmphasisMs: 450,
  /** Tiempo que las cartas incorrectas permanecen visibles en rojo. */
  mismatchHoldMs: 1250,
  /** Duración del giro de regreso de las cartas incorrectas (--flip-close-ms). */
  flipBackMs: 280,
  /** Retraso entre completar la última pareja y mostrar la victoria. */
  victoryDelayMs: 950,
})
