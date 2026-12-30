/**
 * Mezcla Fisher–Yates (Knuth).
 * Devuelve un arreglo NUEVO; no muta el original.
 *
 * @param {Array} array Arreglo a mezclar.
 * @param {() => number} [random] Generador aleatorio inyectable (para pruebas).
 * @returns {Array} Arreglo mezclado.
 */
export function shuffle(array, random = Math.random) {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    const tmp = result[i]
    result[i] = result[j]
    result[j] = tmp
  }
  return result
}
