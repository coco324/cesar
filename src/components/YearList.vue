<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { years, yearsWithContent } from '../data'
import { useMuseum } from '../composables/useMuseum'

const { selectedYear, openYear, resultats } = useMuseum()
const listEl = ref<HTMLElement | null>(null)
const dimmedYears = ref<Record<number, 'first' | 'second'>>({})

/** Assombrit toujours exactement les 2 dernières lignes visibles en bas du cadre */
const updateBottomYears = () => {
  const nav = listEl.value
  if (!nav || window.innerWidth < 1024) {
    dimmedYears.value = {}
    return
  }

  const navRect = nav.getBoundingClientRect()
  const buttons = Array.from(nav.querySelectorAll<HTMLButtonElement>('button[data-year]'))

  // On garde uniquement les boutons dont au moins la moitié de la hauteur est dans le cadre
  const visible = buttons.filter((btn) => {
    const rect = btn.getBoundingClientRect()
    const visibleHeight = Math.min(rect.bottom, navRect.bottom) - Math.max(rect.top, navRect.top)
    return visibleHeight >= rect.height * 0.45
  })

  const nextDimmed: Record<number, 'first' | 'second'> = {}
  const lastTwo = visible.slice(-2)

  if (lastTwo[0]) nextDimmed[Number(lastTwo[0].dataset.year)] = 'first'
  if (lastTwo[1]) nextDimmed[Number(lastTwo[1].dataset.year)] = 'second'

  dimmedYears.value = nextDimmed
}

watch(
  selectedYear,
  async () => {
    await nextTick()
    listEl.value?.querySelector('[aria-current]')?.scrollIntoView({
      block: 'nearest',
      inline: 'center',
      behavior: 'smooth',
    })
    // Recalcule pendant et juste après le scroll fluide
    setTimeout(updateBottomYears, 150)
    setTimeout(updateBottomYears, 350)
  },
)

onMounted(() => {
  updateBottomYears()
  window.addEventListener('resize', updateBottomYears)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateBottomYears)
})
</script>

<template>
  <nav
    ref="listEl"
    aria-label="Toutes les années"
    class="relative z-10 flex rounded-2xl border border-gold/40 bg-panel/65 backdrop-blur-md gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden lg:p-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
    @scroll="updateBottomYears"
  >
    <span class="hidden px-2 pb-2 text-[11px] tracking-[0.15em] text-ice lg:block">TOUTES LES ANNÉES</span>
    <button
      v-for="year in years"
      :key="year"
      :data-year="year"
      type="button"
      :aria-current="year === selectedYear ? 'true' : undefined"
      class="flex min-h-9 shrink-0 items-center justify-between gap-3 rounded-full px-3 text-[15px] font-semibold transition-all duration-150"
      :class="[
        // Vert = bonne réponse, rouge = mauvaise ; sinon doré pour l'année sélectionnée
        year === selectedYear
          ? [resultats[year] === 'juste' ? 'bg-ok' : resultats[year] === 'faux' ? 'bg-ko' : 'bg-gold', 'font-bold text-night']
          : [resultats[year] === 'juste' ? 'text-ok' : resultats[year] === 'faux' ? 'text-ko' : 'text-moon', 'hover:bg-white/10'],
        dimmedYears[year] === 'first' && 'brightness-75 opacity-65',
        dimmedYears[year] === 'second' && 'brightness-50 opacity-35',
      ]"
      @click="openYear(year)"
    >
      {{ year }}
      <span
        v-if="yearsWithContent.has(year)"
        class="size-1.5 rounded-full"
        title="Une fiche existe pour cette année"
      />
    </button>
  </nav>
</template>