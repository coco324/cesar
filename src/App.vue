<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import DateWheel from './components/DateWheel.vue'
import YearDetails from './components/YearDetails.vue'
import YearList from './components/YearList.vue'
import { useMuseum } from './composables/useMuseum'

const { selectedYear, detailsOpen, stepYear, closeDetails } = useMuseum()

/** Flèches du clavier : année suivante / précédente */
const KEYS: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') return closeDetails()
  if (e.target instanceof HTMLInputElement) return // on écrit une réponse : les flèches restent dans le champ
  const delta = KEYS[e.key]
  if (!delta || e.ctrlKey || e.metaKey || e.altKey) return
  e.preventDefault()
  stepYear(delta)
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="flex h-dvh flex-col overflow-hidden bg-night bg-radial-[ellipse_70%_90%_at_15%_100%] from-[#2a2347] via-ink via-55% to-night font-sans text-moon">
    <header class="flex items-baseline gap-3 px-4 pt-4 lg:px-6">
      <h1 class="font-display text-xl font-bold text-gold">MUSÉE 2046</h1>
      <span class="hidden text-xs tracking-[0.15em] text-ice sm:inline">NUIT DE L’INFO 2026 · 20ÈME ÉDITION</span>
    </header>

    <main
      class="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:overflow-hidden lg:px-6"
      :class="detailsOpen ? 'lg:grid-cols-[11rem_minmax(0,1fr)_42rem]' : 'lg:grid-cols-[11rem_minmax(0,1fr)]'"
    >
      <YearList />
      <DateWheel class="hidden lg:-ml-4 lg:block" />
      <YearDetails v-if="detailsOpen" />
    </main>

    <p class="sr-only" aria-live="polite">Année {{ selectedYear }} sélectionnée</p>
  </div>
</template>
