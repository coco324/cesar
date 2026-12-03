<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { MIN_YEAR, years, yearsWithContent } from '../data'
import { useMuseum } from '../composables/useMuseum'

const { selectedYear, selectYear, stepYear } = useMuseum()

// Tout est dessiné autour de la lune, placée en (0, 0)
const R = 560 // rayon de la roue
const STEP = 360 / years.length // les années font le tour complet : la roue est infinie
const POINTER = -45 // angle du repère (négatif = vers le haut en SVG)

/** Le quart de disque visible */
const quarter = `M0,0 L0,-${R} A${R},${R} 0 0 1 ${R},0 Z`

/** Les années s'estompent en s'éloignant de l'année sélectionnée (2046 et 2006 sont voisines) */
function opacityOf(year: number) {
  const d = Math.abs(year - selectedYear.value)
  return Math.max(0.15, 1 - Math.min(d, years.length - d) * 0.17)
}

// Rotation de la roue avec GSAP ; « _short » = chemin le plus court (2046 → 2006 avance d'un cran)
const wheel = ref<SVGGElement | null>(null)
const turn = (duration: number) =>
  gsap.to(wheel.value, {
    rotation: `${POINTER - (selectedYear.value - MIN_YEAR) * STEP}_short`,
    svgOrigin: '0 0',
    duration,
    ease: 'power3.out',
    overwrite: true,
  })

onMounted(() => turn(0))
watch(selectedYear, () => turn(0.6))

// Molette : une année par « cran »
let acc = 0
function onWheel(e: WheelEvent) {
  acc += e.deltaY
  if (Math.abs(acc) < 50) return
  stepYear(Math.sign(acc))
  acc = 0
}
</script>

<template>
  <div class="relative min-h-0" @wheel.prevent="onWheel">
    <svg class="absolute inset-0 size-full" viewBox="-70 -590 680 600" preserveAspectRatio="xMinYMax meet" aria-hidden="true">
      <defs>
        <radialGradient id="wheel-bg" gradientUnits="userSpaceOnUse" cx="0" cy="0" :r="R">
          <stop offset="0.3" stop-color="#2a2347" />
          <stop offset="1" stop-color="#14182c" stop-opacity="0.4" />
        </radialGradient>
        <radialGradient id="moon-glow">
          <stop offset="0.45" stop-color="#f2b35e" stop-opacity="0.35" />
          <stop offset="1" stop-color="#f2b35e" stop-opacity="0" />
        </radialGradient>
        <clipPath id="wheel-clip"><path :d="quarter" /></clipPath>
      </defs>

      <!-- Fond, anneaux et faisceau de l'année sélectionnée -->
      <path :d="quarter" fill="url(#wheel-bg)" />
      <path d="M0,-200 A200,200 0 0 1 200,0" fill="none" stroke="#f2b35e" stroke-opacity="0.2" />
      <path :d="`M0,-${R} A${R},${R} 0 0 1 ${R},0`" fill="none" stroke="#f2b35e" stroke-opacity="0.8" stroke-width="2" />
      <line x1="200" :x2="R" :transform="`rotate(${POINTER})`" stroke="#f2b35e" stroke-opacity="0.15" stroke-width="44" />

      <!-- La roue : chaque année est un rayon, GSAP tourne le tout -->
      <g clip-path="url(#wheel-clip)">
        <g ref="wheel">
          <g
            v-for="year in years"
            :key="year"
            :transform="`rotate(${(year - MIN_YEAR) * STEP})`"
            :opacity="opacityOf(year)"
            class="cursor-pointer transition-opacity duration-500"
            @click="selectYear(year)"
          >
            <line :x1="R - 14" :x2="R" :transform="`rotate(${STEP / 2})`" stroke="#f2b35e" stroke-opacity="0.5" />
            <line
              x1="200"
              x2="415"
              stroke="#f2b35e"
              :stroke-opacity="year === selectedYear ? 0.9 : 0.25"
              :stroke-width="year === selectedYear ? 2 : 1"
            />
            <text
              x="470"
              text-anchor="middle"
              dominant-baseline="middle"
              class="select-none font-display font-bold"
              :fill="year === selectedYear ? '#f2b35e' : '#f1ecdd'"
              :font-size="year === selectedYear ? 30 : 20"
            >
              {{ year }}
            </text>
            <circle v-if="yearsWithContent.has(year)" :cx="R - 30" r="4" fill="#f2b35e" />
            <rect x="200" y="-20" :width="R - 200" height="40" fill="transparent" />
          </g>
        </g>
      </g>

      <!-- Repère : triangle pointé vers la roue -->
      <path :d="`M${R + 18},-11 l-16,11 l16,11 Z`" :transform="`rotate(${POINTER})`" fill="#f2b35e" />

      <!-- La lune et son halo -->
      <circle r="220" fill="url(#moon-glow)" />
      <circle r="110" fill="#e8e4d6" />
      <circle cx="35" cy="-50" r="16" fill="#cfc9b6" />
      <circle cx="70" cy="-18" r="10" fill="#cfc9b6" />
    </svg>

    <p class="pointer-events-none absolute right-4 bottom-4 text-sm text-dust">
      Molette, flèches du clavier ou clic sur une année
    </p>
  </div>
</template>
