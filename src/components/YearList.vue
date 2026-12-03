<script setup lang="ts">
import { ref, watch } from 'vue'
import { years, yearsWithContent } from '../data'
import { fadeOf, useMuseum } from '../composables/useMuseum'

const { selectedYear, selectYear } = useMuseum()
const listEl = ref<HTMLElement | null>(null)

/** Les années lointaines sont plus pâles */
const opacityOf = (year: number) => Math.max(0.35, 1 - fadeOf(year) * 0.5)

/** Garde l'année sélectionnée visible dans la liste (flush: 'post' = après la mise à jour du DOM) */
watch(
  selectedYear,
  () => listEl.value?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }),
  { flush: 'post' },
)
</script>

<template>
  <nav
    ref="listEl"
    aria-label="Toutes les années"
    class="relative z-10 flex rounded-2xl border border-gold/40 bg-panel/65 backdrop-blur-md gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:p-3"
  >
    <span class="hidden px-2 pb-2 text-[11px] tracking-[0.15em] text-ice lg:block">TOUTES LES ANNÉES test</span>
    <button
      v-for="year in years"
      :key="year"
      type="button"
      :aria-current="year === selectedYear ? 'true' : undefined"
      :style="{ opacity: year === selectedYear ? 1 : opacityOf(year) }"
      class="flex min-h-9 shrink-0 items-center justify-between gap-3 rounded-full px-3 text-[15px] font-semibold transition-colors"
      :class="year === selectedYear ? 'bg-gold font-bold text-night' : 'text-moon hover:bg-white/10'"
      @click="selectYear(year)"
    >
      {{ year }}
      <span
        v-if="yearsWithContent.has(year)"
        class="size-1.5 rounded-full"
        :class="year === selectedYear ? 'bg-night' : 'bg-gold'"
        title="Une fiche existe pour cette année"
      />
    </button>
  </nav>
</template>
