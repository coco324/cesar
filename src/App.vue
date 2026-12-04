<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import Chatbot from './components/Chatbot.vue'
import CollectionView from './components/CollectionView.vue'
import MaCollection from './components/MaCollection.vue'
import DateWheel from './components/DateWheel.vue'
import YearDetails from './components/YearDetails.vue'
import YearList from './components/YearList.vue'
import { useMuseum } from './composables/useMuseum'

const { selectedYear, detailsOpen, stepYear, openYear, closeDetails, visitedYears } = useMuseum()
const activePage = ref<'roue' | 'collection'>('roue')

function openFromCollection(year: number) {
  activePage.value = 'roue'
  openYear(year)
}

/** Flèches du clavier : année suivante / précédente (uniquement sur la vue Roue) */
const KEYS: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }

function onKeydown(e: KeyboardEvent) {
  if (activePage.value !== 'roue') return
  if (e.key === 'Escape') return closeDetails()
  if (e.target instanceof HTMLInputElement) return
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
    <header class="flex items-center justify-between gap-3 px-4 pt-4 lg:px-6">
      <div class="flex items-baseline gap-3">
        <h1 class="font-display text-xl font-bold text-gold">MUSÉE 2046</h1>
        <span class="hidden text-xs tracking-[0.15em] text-ice sm:inline">NUIT DE L’INFO 2026 · 20ÈME ÉDITION</span>
      </div>

      <!-- div : MaCollection a deux racines (bouton + Teleport), la classe ne passerait pas -->
      <div class="ml-auto"><MaCollection /></div>

      <!-- Navigation entre la Roue et la Collection -->
      <nav aria-label="Navigation principale" class="flex gap-1 rounded-full border border-gold/40 bg-panel/65 p-1 backdrop-blur-md">
        <button
          type="button"
          class="rounded-full px-3.5 py-1 text-xs font-semibold transition-colors"
          :class="activePage === 'roue' ? 'bg-gold text-night' : 'text-moon hover:bg-white/10'"
          @click="activePage = 'roue'"
        >
          Roue temporelle
        </button>
        <button
          type="button"
          class="flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors"
          :class="activePage === 'collection' ? 'bg-gold text-night' : 'text-moon hover:bg-white/10'"
          @click="activePage = 'collection'"
        >
          Collection
          <span
            class="rounded-full px-1.5 text-[10px] font-bold"
            :class="activePage === 'collection' ? 'bg-night/20 text-night' : 'bg-gold/20 text-gold'"
          >
            {{ visitedYears.size }}
          </span>
        </button>
      </nav>
    </header>

    <main
      v-if="activePage === 'roue'"
      class="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:overflow-hidden lg:px-6 lg:pb-6"
      :class="detailsOpen ? 'lg:grid-cols-[11rem_minmax(0,1fr)_34rem]' : 'lg:grid-cols-[11rem_minmax(0,1fr)]'"
    >
      <YearList />
      <DateWheel class="hidden lg:block" />
      <YearDetails v-if="detailsOpen" class="h-full" />
    </main>

    <CollectionView v-else class="mt-4" @open-year="openFromCollection" />

    <!-- Le guide du musée (bulle 💬 en bas à gauche) : après le v-if / v-else ci-dessus -->
    <Chatbot />

    <p class="sr-only" aria-live="polite">Année {{ selectedYear }} sélectionnée</p>
  </div>
</template>