import { Annee } from '../models/Annee'
import anneesRaw from './annees.json'

/** Bornes de la frise (sujet : 2006 → 2046) */
export const MIN_YEAR = 2006
export const MAX_YEAR = 2046
/** Année du voyageur : le « présent » de la Nuit de l'Info */
export const PRESENT_YEAR = 2026

/** Toutes les images de src/assets/images, indexées par nom de fichier → URL finale (gérée par Vite) */
const images = import.meta.glob<string>('../assets/images/*', { eager: true, import: 'default' })
const imageUrl = (fichier: string) => (fichier ? (images[`../assets/images/${fichier}`] ?? '') : '')

export const annees: Annee[] = anneesRaw.map(
  (a) => new Annee(a.annee, a.titre, a.description, imageUrl(a.image), a.questions as Annee['questions']),
)

export const years: number[] = Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MIN_YEAR + i)

/** Années dont la fiche est remplie (titre renseigné) */
export const yearsWithContent = new Set(annees.filter((a) => a.titre.trim() !== '').map((a) => a.annee))

/** Fiche d'une année */
export const anneeOf = (year: number) => annees.find((a) => a.annee === year)
