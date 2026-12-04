import { reactive, ref, watch } from 'vue'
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
/** true pendant le tirage de la roue : toute autre navigation est bloquée pour ne pas fausser le résultat */
const spinning = ref(false)
/** Résultat du quiz par année : 'juste' (vert) ou 'faux' (rouge). C'est la dernière réponse qui compte. */
const resultats = reactive<Record<number, 'juste' | 'faux'>>(lireResultats())

/* --- Les résultats sont gardés dans le navigateur (localStorage) : ils survivent à un rafraîchissement --- */
function lireResultats(): Record<number, 'juste' | 'faux'> {
  try {
    return JSON.parse(localStorage.getItem('musee-resultats') ?? '{}')
  } catch {
    return {} // navigation privée, stockage bloqué ou donnée abîmée : on repart de zéro
  }
}
watch(resultats, () => {
  try {
    localStorage.setItem('musee-resultats', JSON.stringify(resultats))
  } catch {
    // stockage indisponible : les couleurs resteront jusqu'au rafraîchissement
  }
})

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/* --- Collection : les années déjà visitées, gardées dans le navigateur --- */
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
    previewStopped = true // le visiteur a pris la main : l'aperçu ne revient plus
  }

  /** Année suivante / précédente, en boucle : après 2046 on revient à 2006 */
  function stepYear(delta: number) {
    if (spinning.value) return
    const count = MAX_YEAR - MIN_YEAR + 1
    selectedYear.value = MIN_YEAR + ((((selectedYear.value - MIN_YEAR + delta) % count) + count) % count)
    fromSpin.value = false
    previewYear.value = null
    previewStopped = true
  }

  /** Clic sur une année (ou fin de tirage de la roue, spin = true) : on la sélectionne et on ouvre son détail */
  function openYear(year: number, spin = false) {
    if (spinning.value && !spin) return // clic sur une année pendant le tirage : ignoré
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
    previewStopped = true
    if (previewYear.value === null) return
    previewYear.value = null
    detailsOpen.value = false
  }

  function noterReponse(year: number, juste: boolean) {
    resultats[year] = juste ? 'juste' : 'faux'
  }

  return {
    visitedYears, // utilisé par App.vue et CollectionView.vue (le merge de « collection » l'avait perdu)
    spinning,
    resultats,
    noterReponse, selectedYear, detailsOpen, fromSpin, previewYear, preview, stopPreview, selectYear, stepYear, openYear, closeDetails }
}
