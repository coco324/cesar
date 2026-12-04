<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useMuseum } from '../composables/useMuseum'
import { useCollection } from '../composables/useCollection'
import type { Annee } from '../models/Annee'
import heureuxGauche from '../assets/croupier/croupier_heureux_doigt_gauche.png'
import heureuxDroit from '../assets/croupier/croupier_heureux_doigt_droit.png'
import moqueurGauche from '../assets/croupier/croupier_moqueur_doigt_gauche.png'
import moqueurDroit from '../assets/croupier/croupier_moqueur_doigt_droit.png'

/** annee : l'année de la question, pour la colorer en vert ou rouge sur la roue et la liste */
const props = defineProps<{ question: Annee['questions'][number]; annee: number }>()

const { noterReponse } = useMuseum()
const { envoyerReponse } = useCollection()

/** null = pas encore répondu, sinon true/false selon la réponse */
const correct = ref<boolean | null>(null)
const saisie = ref('')

/** Met en minuscules et retire accents et espaces en trop, pour comparer les réponses écrites */
const normaliser = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()

/* --- Le croupier réagit à la réponse --- */
const PHRASES = {
  juste: ['Banco ! La maison s’incline.', 'Jackpot ! Bien joué.', 'Tout sur le bon numéro !', 'Rien ne va plus… sauf vous !'],
  faux: ['Perdu ! La maison gagne.', 'Mauvaise mise, mon ami…', 'Ah ! Le hasard ne vous sourit pas.', 'Rouge… et c’était noir !'],
}
const tirer = <T,>(liste: T[]) => liste[Math.floor(Math.random() * liste.length)]!
const croupier = ref({ image: '', phrase: '' })
/** true pendant que le croupier est affiché par-dessus la page */
const popup = ref(false)
let minuteur: number | undefined

function fermerPopup() {
  popup.value = false
  clearTimeout(minuteur)
}
onBeforeUnmount(fermerPopup)

function repondre(valeur: boolean | number | string) {
  if (correct.value !== null) return
  const q = props.question
  if (q.type === 'texte') {
    if (!String(valeur).trim()) return
    correct.value = q.reponse.some((r) => normaliser(r) === normaliser(String(valeur)))
  } else {
    correct.value = q.reponse === valeur
  }
  noterReponse(props.annee, correct.value)
  if (q.type === 'vrai-faux') envoyerReponse(props.annee, valeur as boolean) // collection (le serveur corrige)
  croupier.value = correct.value
    ? { image: tirer([heureuxGauche, heureuxDroit]), phrase: tirer(PHRASES.juste) }
    : { image: tirer([moqueurGauche, moqueurDroit]), phrase: tirer(PHRASES.faux) }
  // Le croupier surgit et donne l'explication, puis disparaît seul (ou au clic) :
  // 3 s + le temps de lire l'explication (environ 60 ms par caractère)
  popup.value = true
  clearTimeout(minuteur)
  minuteur = setTimeout(fermerPopup, 3000 + props.question.explication.length * 60)
}

const bouton =
  'min-h-11 rounded-full px-4 font-semibold transition hover:brightness-110 disabled:cursor-default disabled:hover:brightness-100'
</script>

<template>
  <section class="flex flex-col gap-3 rounded-xl bg-night/60 p-4">
    <span class="text-xs tracking-[0.15em] text-gold">
      {{ { 'vrai-faux': 'VRAI OU FAUX ?', choix: 'QUESTION', texte: 'À TOI D’ÉCRIRE' }[question.type] }}
    </span>
    <p class="text-[15px] leading-snug">{{ question.texte }}</p>

    <!-- Vrai / faux -->
    <div v-if="question.type === 'vrai-faux'" class="flex gap-2">
      <button
        v-for="[label, valeur] in [['Vrai', true], ['Faux', false]] as const"
        :key="label"
        type="button"
        :disabled="correct !== null"
        class="flex-1 text-night"
        :class="[bouton, valeur ? 'bg-ok' : 'bg-ko']"
        @click="repondre(valeur)"
      >
        {{ label }}
      </button>
    </div>

    <!-- Propositions : une seule bonne réponse -->
    <div v-else-if="question.type === 'choix'" class="flex flex-col gap-2">
      <button
        v-for="(proposition, i) in question.propositions"
        :key="i"
        type="button"
        :disabled="correct !== null"
        class="border text-left font-medium"
        :class="[
          bouton,
          correct !== null && i === question.reponse ? 'border-ok bg-ok/20' : 'border-ice/60 hover:bg-white/10',
        ]"
        @click="repondre(i)"
      >
        {{ proposition }}
      </button>
    </div>

    <!-- Réponse écrite -->
    <form v-else class="flex gap-2" @submit.prevent="repondre(saisie)">
      <input
        v-model="saisie"
        :disabled="correct !== null"
        placeholder="Ta réponse…"
        class="min-h-11 min-w-0 flex-1 rounded-full border border-ice/60 bg-transparent px-4 outline-none focus:border-gold"
      />
      <button type="submit" :disabled="correct !== null" class="bg-gold text-night" :class="bouton">Valider</button>
    </form>

    <!-- Résultat -->
    <div v-if="correct !== null" role="status" class="flex flex-col gap-1">
      <p class="font-semibold" :class="correct ? 'text-ok' : 'text-ko'">
        {{ correct ? 'Bien vu !' : 'Raté…' }}
        <template v-if="!correct && question.type === 'texte'">La réponse était « {{ question.reponse[0] }} ».</template>
      </p>
    </div>
  </section>

  <!-- Le croupier surgit en bas à droite, par-dessus le reste (Teleport = rendu directement dans <body>) -->
  <Teleport to="body">
    <Transition
      enter-from-class="translate-x-10 translate-y-10 scale-75 opacity-0"
      enter-active-class="origin-bottom-right transition duration-300 ease-out"
      leave-to-class="opacity-0"
      leave-active-class="transition duration-200"
    >
      <div
        v-if="popup"
        class="fixed right-4 bottom-4 z-50 flex cursor-pointer items-end gap-2"
        title="Cliquer pour fermer"
        @click="fermerPopup"
      >
        <div
          class="mb-32 flex max-w-80 flex-col gap-1 rounded-2xl rounded-br-none px-5 py-3 text-night shadow-xl"
          :class="correct ? 'bg-ok' : 'bg-ko'"
        >
          <p class="font-display text-xl font-bold">{{ croupier.phrase }}</p>
          <!-- C'est le croupier qui donne l'explication -->
          <p v-if="question.explication" class="text-sm leading-snug">{{ question.explication }}</p>
        </div>
        <img :src="croupier.image" alt="" class="w-52 drop-shadow-2xl" />
      </div>
    </Transition>
  </Teleport>
</template>
