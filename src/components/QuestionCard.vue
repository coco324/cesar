<script setup lang="ts">
import { ref } from 'vue'
import type { Annee } from '../models/Annee'

const props = defineProps<{ question: Annee['questions'][number] }>()

/** null = pas encore répondu, sinon true/false selon la réponse */
const correct = ref<boolean | null>(null)
const saisie = ref('')

/** Met en minuscules et retire accents et espaces en trop, pour comparer les réponses écrites */
const normaliser = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase()

function repondre(valeur: boolean | number | string) {
  if (correct.value !== null) return
  const q = props.question
  if (q.type === 'texte') {
    if (!String(valeur).trim()) return
    correct.value = q.reponse.some((r) => normaliser(r) === normaliser(String(valeur)))
  } else {
    correct.value = q.reponse === valeur
  }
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
      <p v-if="question.explication" class="text-sm text-dust">{{ question.explication }}</p>
    </div>
  </section>
</template>
