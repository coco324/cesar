<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { MIN_YEAR, years, yearsWithContent } from '../data'
import { fadeOf, useMuseum } from '../composables/useMuseum'

const { selectedYear, selectYear, stepYear } = useMuseum()

/* --- Géométrie (unités du viewBox) --- */
const HUB = { x: 70, y: 720 } // centre de la roue (la lune)
const R_IN = 250
const R_OUT = 560
const STEP = 3.2 // degrés entre deux années
const POINTER = 50 // angle fixe du repère (année sélectionnée)

/** Point en coordonnées polaires autour de la lune (angle en degrés) */
function polar(r: number, deg: number) {
  const a = (deg * Math.PI) / 180
  return { x: HUB.x + r * Math.cos(a), y: HUB.y - r * Math.sin(a) }
}

/** Arc de cercle de rayon r ; avec closed = true, part de la lune (part de camembert) */
function arc(r: number, from: number, to: number, closed = false): string {
  const a = polar(r, from)
  const b = polar(r, to)
  const curve = `A${r},${r} 0 0 1 ${b.x},${b.y}`
  return closed ? `M${HUB.x},${HUB.y} L${a.x},${a.y} ${curve} Z` : `M${a.x},${a.y} ${curve}`
}

const pointer = polar(R_OUT, POINTER)
const visibleSector = arc(R_OUT, 92, -2, true)
const highlight = arc(R_OUT, POINTER + 1.6, POINTER - 1.6, true)

/* --- Style de chaque année : sélectionnée, décennie ou normale --- */
const ticks = computed(() =>
  years.map((year) => {
    const fade = fadeOf(year) // souvenirs qui s'effacent sur les années lointaines
    const selected = year === selectedYear.value
    const decade = year % 10 === 0
    return {
      year,
      angle: (year - MIN_YEAR) * STEP - POINTER,
      style: { opacity: Math.max(0.15, 1 - fade * 0.55), filter: fade ? `blur(${fade * 3}px)` : undefined },
      tickOpacity: selected ? 1 : decade ? 0.7 : 0.3,
      tickWidth: selected ? 3 : decade ? 2 : 1,
      fontSize: selected ? 20 : decade ? 17 : 14,
      color: selected ? '#f2b35e' : '#f1ecdd',
    }
  }),
)

/* --- Rotation de la roue avec GSAP --- */
const wheelEl = ref<SVGGElement | null>(null)
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function rotateWheel(duration: number) {
  gsap.to(wheelEl.value, {
    rotation: -(selectedYear.value - MIN_YEAR) * STEP,
    svgOrigin: `${HUB.x} ${HUB.y}`, // tourne autour de la lune
    duration: reduceMotion ? 0 : duration,
    ease: 'power3.out',
    overwrite: true, // une nouvelle année remplace l'animation en cours
  })
}

onMounted(() => rotateWheel(0))
watch(selectedYear, () => rotateWheel(0.7))

/* --- Molette : une année par « cran » --- */
let acc = 0
function onWheel(e: WheelEvent) {
  acc += e.deltaY
  if (Math.abs(acc) >= 50) {
    stepYear(Math.sign(acc))
    acc = 0
  }
}
</script>

<template>
  <div class="relative min-h-0" @wheel.prevent="onWheel">
    <svg
      class="absolute inset-0 size-full overflow-visible"
      viewBox="0 130 680 600"
      preserveAspectRatio="xMinYMax meet"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="wheel-sector" gradientUnits="userSpaceOnUse" :cx="HUB.x" :cy="HUB.y" :r="R_OUT">
          <stop offset="0" stop-color="#2a2347" stop-opacity="0.95" />
          <stop offset="1" stop-color="#14182c" stop-opacity="0.25" />
        </radialGradient>
        <radialGradient id="wheel-glow">
          <stop offset="0" stop-color="#fff3d6" stop-opacity="0.9" />
          <stop offset="0.4" stop-color="#f2b35e" stop-opacity="0.35" />
          <stop offset="1" stop-color="#f2b35e" stop-opacity="0" />
        </radialGradient>
        <clipPath id="wheel-clip"><path :d="visibleSector" /></clipPath>
      </defs>

      <!-- Fond du quart de roue + anneaux -->
      <path :d="visibleSector" fill="url(#wheel-sector)" />
      <path v-for="r in [250, 400]" :key="r" :d="arc(r, 92, -2)" fill="none" stroke="#f2b35e" stroke-opacity="0.25" />
      <path :d="arc(R_OUT, 92, -2)" fill="none" stroke="#f2b35e" stroke-opacity="0.85" stroke-width="2" />

      <!-- Repère fixe sur l'année sélectionnée -->
      <path :d="highlight" fill="#f2b35e" fill-opacity="0.18" />

      <!-- La roue : tourne autour de la lune, rognée au quart visible -->
      <g clip-path="url(#wheel-clip)">
        <g ref="wheelEl">
          <g
            v-for="t in ticks"
            :key="t.year"
            :transform="`rotate(${t.angle} ${HUB.x} ${HUB.y})`"
            :style="t.style"
          >
            <line
              :x1="HUB.x + R_IN"
              :y1="HUB.y"
              :x2="HUB.x + R_OUT"
              :y2="HUB.y"
              stroke="#f2b35e"
              :stroke-opacity="t.tickOpacity"
              :stroke-width="t.tickWidth"
            />
            <text
              :x="HUB.x + 505"
              :y="HUB.y"
              text-anchor="middle"
              dominant-baseline="middle"
              class="select-none font-sans font-semibold"
              :fill="t.color"
              :font-size="t.fontSize"
            >
              {{ t.year }}
            </text>
            <circle v-if="yearsWithContent.has(t.year)" :cx="HUB.x + 538" :cy="HUB.y" r="3" fill="#f2b35e" />
            <rect
              :x="HUB.x + R_IN"
              :y="HUB.y - 13"
              :width="R_OUT - R_IN"
              height="26"
              class="cursor-pointer fill-transparent hover:fill-gold/10"
              @click="selectYear(t.year)"
            />
          </g>
        </g>
      </g>

      <!-- Point sur l'arc + pastille de l'année -->
      <circle :cx="pointer.x" :cy="pointer.y" r="18" fill="none" stroke="#f2b35e" stroke-opacity="0.5" />
      <circle :cx="pointer.x" :cy="pointer.y" r="9" fill="#f2b35e" />
      <g :transform="`translate(${pointer.x + 28} ${pointer.y - 30})`">
        <rect width="196" height="46" rx="14" fill="#14182c" fill-opacity="0.85" stroke="#f2b35e" stroke-opacity="0.45" />
        <text x="16" y="31" fill="#f2b35e" font-family="Fraunces, serif" font-weight="700" font-size="26">
          {{ selectedYear }}
        </text>
        <text x="84" y="29" fill="#f1ecdd" font-family="Inter, sans-serif" font-size="14">{{
          yearsWithContent.has(selectedYear) ? 'À découvrir' : 'Salle à venir'
        }}</text>
      </g>

      <!-- La lune, moyeu de la roue -->
      <circle :cx="HUB.x" :cy="HUB.y" r="200" fill="url(#wheel-glow)" />
      <circle :cx="HUB.x" :cy="HUB.y" r="92" fill="#e8e4d6" />
      <circle
        v-for="[dx, dy, r] in [[30, -40, 14], [62, -12, 9], [20, -62, 18]]"
        :key="r"
        :cx="HUB.x + dx"
        :cy="HUB.y + dy"
        :r="r"
        fill="#a39e8e"
      />
    </svg>

    <p class="pointer-events-none absolute right-4 bottom-4 text-sm text-dust">
      Molette, flèches du clavier ou clic sur une année
    </p>
  </div>
</template>
