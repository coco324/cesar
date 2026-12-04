<script setup lang="ts">
// Le guide du musée : un chatbot SANS IA (gratuit, sans clé).
// Il cherche la réponse dans les fiches du musée (annees.json).
import { nextTick, ref } from 'vue'
import { annees, MIN_YEAR, MAX_YEAR } from '../data'
import { useMuseum } from '../composables/useMuseum'
import { useCollection } from '../composables/useCollection'

const { openYear } = useMuseum()
const { pseudo, postits, erreurs } = useCollection()

/** Un message : texte + des années cliquables (pour ouvrir la fiche) */
type Message = { deQui: 'bot' | 'moi'; texte: string; annees?: number[] }

const ouvert = ref(false)
const saisie = ref('')
const liste = ref<HTMLElement>()
const messages = ref<Message[]>([
  { deQui: 'bot', texte: "Bonjour ! Je suis le guide du Musée 2046. Demande-moi une année (« 2040 »), un thème (« l'espace », « la santé ») ou « au hasard »." },
])

/** Minuscules, sans accents : pour comparer les mots */
const normaliser = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Thèmes : un mot de la question -> les mots à chercher dans les fiches */
const THEMES: Record<string, string[]> = {
  espace: ['espace', 'spatial', 'lune', 'lunaire', 'mars', 'comete', 'fusee', 'satellite', 'orbite', 'telescope', 'asteroide'],
  sante: ['sante', 'medical', 'medecine', 'therapie', 'vaccin', 'maladie', 'cancer', 'gene', 'patient', 'guerir'],
  energie: ['energie', 'solaire', 'eolien', 'fusion', 'electricite', 'batterie', 'nucleaire'],
  climat: ['climat', 'carbone', 'co2', 'ocean', 'foret', 'pollution', 'recyclage', 'planete'],
  ia: ['intelligence artificielle', 'ia ', 'robot', 'algorithme', 'ordinateur', 'quantique'],
}
THEMES.robot = THEMES.ia!
THEMES.environnement = THEMES.climat!
THEMES.medecine = THEMES.sante!

/** Petits mots à ignorer dans la recherche libre */
const IGNORER = new Set(['quoi', 'quel', 'quelle', 'quels', 'quelles', 'parle', 'moi', 'dans', 'avec', 'pour', 'sont', 'est-ce', 'cest', 'les', 'des', 'une', 'qui', 'que', 'sur', 'annee', 'musee'])

function repondre(question: string): Message {
  const q = normaliser(question)

  // 1. Une année précise : « 2040 », « c'est quoi 2012 ? »
  const an = q.match(/\b(20\d\d)\b/)
  if (an) {
    const y = Number(an[1])
    const a = annees.find((x) => x.annee === y)
    if (y < MIN_YEAR || y > MAX_YEAR || !a?.titre) return { deQui: 'bot', texte: `Le musée va de ${MIN_YEAR} à ${MAX_YEAR}. Essaie une autre année !` }
    const futur = y > 2026 ? ' (un futur imaginé)' : ''
    return { deQui: 'bot', texte: `${y}${futur} : ${a.titre}.\n${a.description}`, annees: [y] }
  }

  // 2. Ma collection
  if (/collection|post-?it|erreur|revoir/.test(q)) {
    if (!pseudo.value) return { deQui: 'bot', texte: 'Ouvre « Ma collection » en haut et choisis un pseudo pour commencer à gagner des post-its !' }
    const texte = `Tu as ${postits.value.length} post-its sur ${annees.length}.` +
      (erreurs.value.length ? ` À revoir : ${erreurs.value.join(', ')}. Clique sur une année pour relire sa fiche.` : ' Aucune erreur, bravo !')
    return { deQui: 'bot', texte, annees: erreurs.value }
  }

  // 3. Au hasard
  if (/hasard|surprise|aleatoire|n'importe/.test(q)) {
    const a = annees[Math.floor(Math.random() * annees.length)]!
    return { deQui: 'bot', texte: `Au hasard… ${a.annee} : ${a.titre}.\n${a.description}`, annees: [a.annee] }
  }

  // 4. Aide / bonjour
  if (/^(salut|bonjour|coucou|hello|aide|help)/.test(q.trim())) {
    return { deQui: 'bot', texte: 'Pose-moi une année (2006 à 2046), un thème (espace, santé, énergie, climat, IA) ou demande « au hasard ».' }
  }

  // 5. Un thème, ou des mots de la question
  let mots = Object.keys(THEMES).filter((t) => new RegExp(`\\b${t}\\b`).test(q)).flatMap((t) => THEMES[t]!)
  if (mots.length === 0) mots = q.split(/[^a-z0-9-]+/).filter((m) => m.length >= 4 && !IGNORER.has(m))

  const trouvees = annees
    .map((a) => ({ a, score: mots.filter((m) => normaliser(a.titre + ' ' + a.description).includes(m)).length }))
    .filter((x) => x.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, 4)

  if (trouvees.length === 0) {
    return { deQui: 'bot', texte: "Je n'ai rien trouvé dans le musée. Essaie une année ou un thème : espace, santé, énergie, climat, IA." }
  }
  return {
    deQui: 'bot',
    texte: 'Voici ce que le musée en dit :\n' + trouvees.map(({ a }) => `• ${a.annee} : ${a.titre}`).join('\n'),
    annees: trouvees.map(({ a }) => a.annee),
  }
}

async function envoyer() {
  const q = saisie.value.trim()
  if (!q) return
  messages.value.push({ deQui: 'moi', texte: q })
  messages.value.push(repondre(q))
  saisie.value = ''
  await nextTick()
  liste.value?.scrollTo({ top: liste.value.scrollHeight })
}
</script>

<template>
  <!-- La bulle, en bas à gauche (le croupier est en bas à droite) -->
  <button
    v-if="!ouvert"
    type="button"
    aria-label="Ouvrir le guide du musée"
    class="fixed bottom-4 left-4 z-30 grid size-14 place-items-center rounded-full bg-gold text-2xl shadow-xl transition hover:scale-105"
    @click="ouvert = true"
  >
    💬
  </button>

  <section
    v-else
    class="fixed bottom-4 left-4 z-30 flex h-[28rem] w-[min(22rem,calc(100vw-2rem))] flex-col rounded-2xl border border-gold/40 bg-panel text-moon shadow-2xl"
    aria-label="Guide du musée"
  >
    <header class="flex items-center justify-between border-b border-white/10 px-4 py-2">
      <strong class="font-display text-gold">Guide du musée</strong>
      <button type="button" aria-label="Fermer le guide" class="size-8 rounded-full hover:bg-white/10" @click="ouvert = false">✕</button>
    </header>

    <div ref="liste" class="flex flex-1 flex-col gap-2 overflow-y-auto p-3" aria-live="polite">
      <div
        v-for="(m, i) in messages"
        :key="i"
        class="max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-line"
        :class="m.deQui === 'moi' ? 'self-end bg-gold text-night' : 'self-start bg-night/70'"
      >
        {{ m.texte }}
        <div v-if="m.annees?.length" class="mt-2 flex flex-wrap gap-1">
          <button
            v-for="a in m.annees"
            :key="a"
            type="button"
            class="rounded-full border border-gold/60 px-2 py-0.5 text-xs text-gold hover:bg-gold/10"
            @click="openYear(a)"
          >
            Voir {{ a }}
          </button>
        </div>
      </div>
    </div>

    <form class="flex gap-2 border-t border-white/10 p-3" @submit.prevent="envoyer">
      <input
        v-model="saisie"
        placeholder="Ta question…"
        class="min-h-10 min-w-0 flex-1 rounded-full border border-ice/60 bg-transparent px-4 text-sm outline-none focus:border-gold"
      />
      <button type="submit" class="rounded-full bg-gold px-4 text-sm font-semibold text-night">Envoyer</button>
    </form>
  </section>
</template>
