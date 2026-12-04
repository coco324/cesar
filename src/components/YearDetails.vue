<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { anneeOf } from '../data'
import { useMuseum } from '../composables/useMuseum'
import QuestionCard from './QuestionCard.vue'

const { selectedYear, previewYear, fromSpin, closeDetails } = useMuseum()
/** Année affichée : celle de l'aperçu pendant la rotation lente, sinon l'année sélectionnée */
const shownYear = computed(() => previewYear.value ?? selectedYear.value)
const annee = computed(() => anneeOf(shownYear.value))

/** Le quiz s'affiche après le clic sur « Passer au quiz » ; il se referme quand l'année change */
const quizOuvert = ref(false)
watch(shownYear, () => (quizOuvert.value = false))
</script>

<template>
  <aside
    class="flex min-h-0 flex-col gap-4 overflow-y-auto rounded-2xl border border-gold/40 bg-panel/65 p-5 backdrop-blur-md"
    aria-labelledby="details-title"
  >
    <div class="flex items-start justify-between gap-3">
      <h2 id="details-title" class="font-display text-6xl leading-none font-bold text-gold">{{ shownYear }}</h2>
      <button
        type="button"
        aria-label="Fermer le détail"
        class="grid size-10 shrink-0 place-items-center rounded-full border border-ice text-lg transition hover:bg-white/10"
        @click="closeDetails"
      >
        ✕
      </button>
    </div>

    <template v-if="annee?.titre">
      <h3 class="font-display text-2xl leading-tight font-bold">{{ annee.titre }}</h3>

      <img v-if="annee.image" :src="annee.image" :alt="annee.titre" class="h-40 w-full rounded-xl object-cover" />
      <div
        v-else
        class="grid h-40 place-items-center rounded-xl bg-linear-135 from-gold/40 to-[#3b2a55] text-sm text-dust"
      >
        [image à ajouter]
      </div>

      <!-- Pendant le quiz, la description est floutée : on ne peut pas y lire les réponses -->
      <p
        v-if="annee.description"
        class="text-[15px] leading-relaxed text-dust transition-[filter] duration-500"
        :class="quizOuvert && 'blur-sm select-none'"
        :aria-hidden="quizOuvert"
      >
        {{ annee.description }}
      </p>

      <!-- Le quiz n'est proposé que si l'année a été tirée en tournant la roue -->
      <template v-if="fromSpin && annee.questions.length">
        <!-- :key avec l'année : les réponses repartent de zéro quand on change d'année -->
        <template v-if="quizOuvert">
          <QuestionCard v-for="(question, i) in annee.questions" :key="`${shownYear}-${i}`" :question="question" :annee="shownYear" />
        </template>
        <button
          v-else
          type="button"
          class="min-h-12 rounded-full bg-gold font-semibold text-night transition hover:brightness-110"
          @click="quizOuvert = true"
        >
          Passer au quiz ({{ annee.questions.length }} {{ annee.questions.length > 1 ? 'questions' : 'question' }})
        </button>
      </template>
    </template>

    <div v-else class="flex flex-col gap-2 rounded-xl bg-night/60 p-4">
      <p class="font-display text-xl font-bold">Rien d’exposé en {{ shownYear }}</p>
      <p class="text-sm text-dust">Ce souvenir est encore flou. Cette salle est en cours d’installation.</p>
    </div>
  </aside>
</template>
