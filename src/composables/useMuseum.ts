import { ref } from 'vue'
import { MAX_YEAR, MIN_YEAR, PRESENT_YEAR } from '../data'

/** État global de la visite (module singleton). */

/** À partir de cette année, les souvenirs commencent à se brouiller */
const FADE_START = 2039

const selectedYear = ref(PRESENT_YEAR)

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/** 0 (net) → 1 (très flou) pour les années lointaines */
export function fadeOf(year: number): number {
  return clamp((year - FADE_START) / (MAX_YEAR - FADE_START), 0, 1)
}

export function useMuseum() {
  function selectYear(year: number) {
    selectedYear.value = clamp(year, MIN_YEAR, MAX_YEAR)
  }

  /** Année suivante / précédente, en boucle : après 2046 on revient à 2006 */
  function stepYear(delta: number) {
    const count = MAX_YEAR - MIN_YEAR + 1
    selectedYear.value = MIN_YEAR + ((((selectedYear.value - MIN_YEAR + delta) % count) + count) % count)
  }

  return { selectedYear, selectYear, stepYear }
}
