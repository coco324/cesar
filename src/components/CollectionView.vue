<script setup lang="ts">
import { computed, ref } from 'vue'
import { anneeOf, years } from '../data'
import { useMuseum } from '../composables/useMuseum'
import fondCollection from '../assets/fonds/collection.jpg'

const emit = defineEmits<{ openYear: [year: number] }>()

const { visitedYears } = useMuseum()
const galleryEl = ref<HTMLElement | null>(null)

const isVisited = (year: number) => visitedYears.value.has(year)
const discoveredCount = computed(() => years.filter((y) => isVisited(y)).length)

/** Convertit la molette verticale en défilement horizontal fluide */
function onWheel(e: WheelEvent) {
  if (!galleryEl.value) return
  galleryEl.value.scrollLeft += e.deltaY !== 0 ? e.deltaY : e.deltaX
}

function scrollByAmount(delta: number) {
  galleryEl.value?.scrollBy({ left: delta, behavior: 'smooth' })
}
</script>

<template>
  <section class="relative flex min-h-0 flex-1 flex-col overflow-hidden">
    <!-- Image de fond de la galerie -->
    <img
      :src="fondCollection"
      alt=""
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 z-0 size-full object-cover opacity-50"
    />
    <!-- Léger voile sombre pour garder un bon contraste -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 z-0 bg-linear-to-b from-night/55 via-night/30 to-night/70"
    />

    <!-- Barre d'en-tête de la galerie -->
    <div class="relative z-10 flex items-center justify-between px-4 pb-3 pt-1 lg:px-6">
      <div class="flex items-baseline gap-3">
        <h2 class="font-display text-lg font-bold tracking-wide text-gold">GALERIE DE LA COLLECTION</h2>
        <span class="rounded-full border border-gold/40 bg-panel/70 px-3 py-0.5 text-xs font-semibold text-ice backdrop-blur-sm">
          {{ discoveredCount }} / {{ years.length }} années visitées
        </span>
      </div>

      <!-- Boutons de défilement gauche / droite -->
      <div class="hidden gap-2 sm:flex">
        <button
          type="button"
          aria-label="Défiler vers la gauche"
          class="grid size-9 place-items-center rounded-full border border-gold/40 bg-panel/70 text-gold backdrop-blur-sm transition hover:bg-gold hover:text-night"
          @click="scrollByAmount(-380)"
        >
          ←
        </button>
        <button
          type="button"
          aria-label="Défiler vers la droite"
          class="grid size-9 place-items-center rounded-full border border-gold/40 bg-panel/70 text-gold backdrop-blur-sm transition hover:bg-gold hover:text-night"
          @click="scrollByAmount(380)"
        >
          →
        </button>
      </div>
    </div>

    <!-- Galerie horizontale avec toutes les années -->
    <div
      ref="galleryEl"
      class="scrollbar-none relative z-10 flex min-h-0 flex-1 items-end gap-10 overflow-x-auto overflow-y-hidden px-10 pb-6 pt-4 lg:gap-16 lg:px-16 [&::-webkit-scrollbar]:hidden"
      @wheel.prevent="onWheel"
    >
      <article
        v-for="year in years"
        :key="year"
        class="group relative flex h-full w-76 shrink-0 flex-col items-center justify-end lg:w-84"
      >
        <!-- Spot de lumière conique (lampe + faisceau) pour les années visitées -->
        <template v-if="isVisited(year)">
          <div
            aria-hidden="true"
            class="pointer-events-none absolute top-0 left-1/2 z-0 h-1.5 w-12 -translate-x-1/2 rounded-full bg-gold/90 shadow-[0_0_20px_6px_rgba(242,179,94,0.65)]"
          />
          <div
            aria-hidden="true"
            class="pointer-events-none absolute top-1 -inset-x-6 bottom-24 z-0 bg-linear-to-b from-gold/30 via-gold/10 to-transparent blur-[2px] [clip-path:polygon(40%_0%,60%_0%,100%_100%,0%_100%)]"
          />
        </template>

        <!-- Année au-dessus du pupitre : gris sombre par défaut, doré si visitée -->
        <span
          class="relative z-10 mb-3 font-display text-4xl font-bold tracking-wider transition-colors duration-300"
          :class="
            isVisited(year)
              ? 'text-gold drop-shadow-[0_0_14px_rgba(242,179,94,0.55)]'
              : 'text-neutral-600'
          "
        >
          {{ year }}
        </span>

        <!-- Cadre de l'œuvre au-dessus du pupitre -->
        <div
          class="relative z-10 mb-6 w-full overflow-hidden rounded-xl border-2 p-2.5 transition-all duration-300"
          :class="
            isVisited(year)
              ? 'cursor-pointer border-gold/80 bg-night/90 shadow-[0_18px_40px_rgba(0,0,0,0.65)] group-hover:-translate-y-1 group-hover:border-gold'
              : 'border-neutral-800 bg-black/55'
          "
          @click="isVisited(year) && emit('openYear', year)"
        >
          <template v-if="isVisited(year)">
            <img
              v-if="anneeOf(year)?.image"
              :src="anneeOf(year)?.image"
              :alt="anneeOf(year)?.titre"
              class="h-48 w-full rounded-lg object-cover lg:h-56"
            />
            <div
              v-else-if="anneeOf(year)?.titre"
              class="grid h-48 w-full place-items-center rounded-lg bg-linear-135 from-gold/30 to-[#3b2a55] text-xs text-dust lg:h-56"
            >
              Archive sans visuel
            </div>
            <div
              v-else
              class="grid h-48 w-full place-items-center rounded-lg bg-panel/40 px-4 text-center text-xs text-dust/70 lg:h-56"
            >
              Salle en cours d’installation
            </div>
          </template>

          <!-- État non visité -->
          <div
            v-else
            class="flex h-48 w-full flex-col items-center justify-center gap-2 rounded-lg bg-neutral-950/75 text-neutral-600 lg:h-56"
          >
            <span class="font-display text-4xl font-bold text-neutral-700">?</span>
            <span class="text-xs tracking-[0.15em] uppercase">Non visité</span>
          </div>
        </div>

        <!-- Le Pupitre agrandi (cartel + pied + socle) -->
        <div class="relative z-10 flex w-full flex-col items-center">
          <!-- Cartel du pupitre -->
          <div
            class="w-full rounded-xl border p-5 text-center backdrop-blur-md transition-all"
            :class="
              isVisited(year)
                ? 'cursor-pointer border-gold/60 bg-panel/90 shadow-[0_12px_28px_rgba(0,0,0,0.55)] hover:border-gold'
                : 'border-neutral-800 bg-black/60'
            "
            @click="isVisited(year) && emit('openYear', year)"
          >
            <template v-if="isVisited(year)">
              <p class="mb-1.5 text-[11px] tracking-[0.2em] text-gold/85 uppercase">Archive {{ year }}</p>
              <h3 class="line-clamp-2 font-display text-lg font-bold leading-snug text-moon">
                {{ anneeOf(year)?.titre || 'Rien d’exposé' }}
              </h3>
              <p class="mt-2.5 text-xs font-medium text-gold/90 underline-offset-4 group-hover:underline">
                Ouvrir la fiche →
              </p>
            </template>

            <template v-else>
              <p class="text-[11px] tracking-[0.2em] text-neutral-600 uppercase">Pupitre verrouillé</p>
              <p class="mt-1.5 text-sm text-neutral-500">Visitez {{ year }} sur la roue</p>
            </template>
          </div>

        <!-- Pied du pupitre (plus épais et plus haut) -->
        <div
            class="h-16 w-4 bg-linear-to-b"
            :class="isVisited(year) ? 'from-gold/75 via-gold/40 to-gold/15' : 'from-neutral-700 to-neutral-900'"
        />
        <!-- Socle posé au sol (plus large) -->
        <div
            class="h-3.5 w-32 rounded-t-full border-t-2"
            :class="isVisited(year) ? 'border-gold/80 bg-gold/25' : 'border-neutral-700 bg-neutral-900'"
        />
        </div>
    </article>
    </div>

    <!-- Ligne de sol de la galerie -->
    <div
    aria-hidden="true"
    class="pointer-events-none relative z-10 h-3 w-full border-t border-gold/25 bg-linear-to-b from-[#1e1a36] to-night"
    />
</section>
</template>