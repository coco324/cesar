import { ref } from 'vue'
import { MAX_YEAR, MIN_YEAR, PRESENT_YEAR } from '../data'

/** État global de la visite (module singleton). */

/** À partir de cette année, les souvenirs commencent à se brouiller */
const FADE_START = 2039

const selectedYear = ref(PRESENT_YEAR)
/** true quand le panneau de détail de l'année est ouvert */
const detailsOpen = ref(false)
/** true quand l'année affichée a été tirée en tournant la roue (le quiz est alors disponible) */
const fromSpin = ref(false)
/**
 * Année montrée pendant que la roue tourne seule à l'arrivée (null = pas d'aperçu).
 * Le détail affiche cette année-là sans toucher à selectedYear.
 */
const previewYear = ref<number | null>(null)
/** Passe à true dès que le visiteur ferme l'aperçu : il ne se rouvre plus */
let previewStopped = false

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

const STORAGE_KEY = 'musee-2046-visited'
const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as number[]
const visitedYears = ref<Set<number>>(new Set(saved))

function markVisited(year: number) {
  if (visitedYears.value.has(year)) return
  visitedYears.value.add(year)
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...visitedYears.value]))
}

/** 0 (net) → 1 (très flou) pour les années lointaines */
export function fadeOf(year: number): number {
  return clamp((year - FADE_START) / (MAX_YEAR - FADE_START), 0, 1)
}

export function useMuseum() {
  function selectYear(year: number) {
    selectedYear.value = clamp(year, MIN_YEAR, MAX_YEAR)
    fromSpin.value = false
    previewYear.value = null
    if (detailsOpen.value) markVisited(selectedYear.value)
  }

  /** Année suivante / précédente, en boucle : après 2046 on revient à 2006 */
  function stepYear(delta: number) {
    const count = MAX_YEAR - MIN_YEAR + 1
    selectedYear.value = MIN_YEAR + ((((selectedYear.value - MIN_YEAR + delta) % count) + count) % count)
    fromSpin.value = false
    previewYear.value = null
    if (detailsOpen.value) markVisited(selectedYear.value)
  }

  /** Clic sur une année (ou fin de tirage de la roue, spin = true) : on la sélectionne et on ouvre son détail */
  function openYear(year: number, spin = false) {
    selectYear(year)
    fromSpin.value = spin
    detailsOpen.value = true
    markVisited(selectedYear.value)
  }

  function closeDetails() {
    detailsOpen.value = false
    previewYear.value = null
    previewStopped = true
  }

  /** Pendant la rotation lente : montre le détail de l'année qui passe sous le repère */
  function preview(year: number) {
    if (previewStopped || previewYear.value === year) return
    previewYear.value = year
    detailsOpen.value = true
  }

  /** Fin de l'aperçu (le visiteur a pris la main) */
  function stopPreview() {
    if (previewYear.value === null) return
    previewYear.value = null
    detailsOpen.value = false
  }

  return {
    selectedYear,
    detailsOpen,
    fromSpin,
    previewYear,
    visitedYears,
    preview,
    stopPreview,
    selectYear,
    stepYear,
    openYear,
    closeDetails,
    markVisited,
  }
}