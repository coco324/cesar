<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import gsap from 'gsap'
import { MIN_YEAR, years, yearsWithContent } from '../data'
import { useMuseum } from '../composables/useMuseum'

const { selectedYear, openYear, stepYear, preview, stopPreview, resultats, spinning } = useMuseum()

/** Couleur du texte d'une année : vert/rouge selon le quiz, sinon doré pour l'année sous le repère */
const COULEURS = { juste: '#5fd39a', faux: '#e86a4f' }

// Tout est dessiné autour de la lune, placée en (0, 0)
const R = 560 // rayon de la roue
const STEP = 360 / years.length // les années font le tour complet : la roue est infinie
const POINTER = -45 // angle du repère (négatif = vers le haut en SVG)

/** Le quart de disque visible */
const quarter = `M0,0 L0,-${R} A${R},${R} 0 0 1 ${R},0 Z`

// Rotation de la roue avec GSAP ; « _short » = chemin le plus court (2046 → 2006 avance d'un cran)
const wheel = ref<SVGGElement | null>(null)

/**
 * Position réelle de la roue, en années (ex. 9.4 = entre 2015 et 2016 sous le repère).
 * Mise à jour à chaque image de l'animation : le dégradé suit la roue même pendant qu'elle tourne.
 */
const position = ref(selectedYear.value - MIN_YEAR)
function sync() {
  const rotation = Number(gsap.getProperty(wheel.value, 'rotation'))
  const n = years.length
  position.value = ((((POINTER - rotation) / STEP) % n) + n) % n
}

/** Année actuellement sous le repère (celle qui est en doré) */
const current = computed(() => MIN_YEAR + (Math.round(position.value) % years.length))

/** Les années s'estompent en s'éloignant du repère (2046 et 2006 sont voisines) */
function opacityOf(year: number) {
  const d = Math.abs(year - MIN_YEAR - position.value)
  return Math.max(0.15, 1 - Math.min(d, years.length - d) * 0.17)
}

const turn = (duration: number) =>
  gsap.to(wheel.value, {
    rotation: `${POINTER - (selectedYear.value - MIN_YEAR) * STEP}_short`,
    svgOrigin: '0 0',
    duration,
    ease: 'power3.out',
    overwrite: true,
    onUpdate: sync,
    onComplete: sync,
  })

watch(selectedYear, () => turn(0.6))

/* --- À l'arrivée : la roue tourne lentement toute seule, et la lune « respire » pour inviter au clic --- */
const pulse = ref<SVGCircleElement | null>(null)
let pulseAnim: gsap.core.Tween | undefined

onMounted(() => {
  turn(0)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  gsap.to(wheel.value, {
    rotation: '-=360',
    svgOrigin: '0 0',
    duration: 180,
    ease: 'none',
    repeat: -1,
    onUpdate() {
      sync()
      // Le détail suit la roue : on montre chaque année qui a une fiche quand elle passe sous le repère
      if (yearsWithContent.has(current.value)) preview(current.value)
    },
    onInterrupt: stopPreview,
  })

  // Onde dorée qui part de la lune, en boucle, jusqu'au premier tirage
  pulseAnim = gsap.fromTo(
    pulse.value,
    { scale: 1, opacity: 0.9 },
    { scale: 1.6, opacity: 0, svgOrigin: '0 0', duration: 1.6, ease: 'power1.out', repeat: -1, repeatDelay: 0.4 },
  )
})

// Quand la roue est retirée (ex. rechargement à chaud de Vite), on arrête ses animations :
// sinon l'ancienne rotation lente continue en arrière-plan et impose son année au panneau
onBeforeUnmount(() => gsap.killTweensOf([wheel.value, pulse.value]))

// Clic sur la lune : la roue fait plusieurs tours et s'arrête sur une année au hasard
function spin() {
  if (spinning.value) return
  // Jamais l'année déjà affichée (ni la sélectionnée, ni celle sous le repère pendant la rotation lente)
  const others = years.filter((y) => y !== selectedYear.value && y !== current.value)
  const year = others[Math.floor(Math.random() * others.length)]!

  // Angle final de la roue pour cette année, avec au moins 2 tours complets en plus
  const now = Number(gsap.getProperty(wheel.value, 'rotation'))
  let target = POINTER - (year - MIN_YEAR) * STEP
  while (target > now - 720) target -= 360

  spinning.value = true
  // Le visiteur a compris : on arrête l'onde autour de la lune
  pulseAnim?.kill()
  gsap.set(pulse.value, { opacity: 0 })
  gsap.to(wheel.value, {
    rotation: target,
    svgOrigin: '0 0',
    duration: 3,
    ease: 'power4.out', // démarre vite et ralentit longtemps, comme une vraie roue
    overwrite: true,
    onUpdate: sync,
    // On ne change l'année qu'à l'arrêt : le croupier et le détail ne dévoilent rien pendant que ça tourne
    onComplete: () => {
      spinning.value = false
      openYear(year, true) // true = tirée par la roue : le quiz est disponible
    },
    onInterrupt: () => (spinning.value = false),
  })
}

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
    <svg class="absolute inset-0 size-full" viewBox="0 -600 620 600" preserveAspectRatio="xMinYMax meet" aria-hidden="true">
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
            class="cursor-pointer"
            @click="openYear(year)"
          >
            <line :x1="R - 14" :x2="R" :transform="`rotate(${STEP / 2})`" stroke="#f2b35e" stroke-opacity="0.5" />
            <line
              x1="200"
              x2="415"
              stroke="#f2b35e"
              :stroke-opacity="year === current ? 0.9 : 0.25"
              :stroke-width="year === current ? 2 : 1"
            />
            <text
              x="470"
              text-anchor="middle"
              dominant-baseline="middle"
              class="select-none font-display font-bold"
              :fill="resultats[year] ? COULEURS[resultats[year]] : year === current ? '#f2b35e' : '#f1ecdd'"
              :font-size="year === current ? 30 : 20"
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

      <!-- Indication écrite en arc autour de la lune -->
      <path id="hint-arc" d="M0,-158 A158,158 0 0 1 158,0" fill="none" />
      <text class="pointer-events-none select-none" fill="#f2b35e" font-size="12" font-weight="600" letter-spacing="1.5">
        <textPath href="#hint-arc" startOffset="50%" text-anchor="middle">✦ CLIQUE SUR LA LUNE ✦</textPath>
      </text>

      <!-- La lune et son halo -->
      <circle r="220" fill="url(#moon-glow)" class="pointer-events-none" />
      <circle ref="pulse" r="110" fill="none" stroke="#f2b35e" stroke-width="3" opacity="0" class="pointer-events-none" />
      <!-- Clic sur la lune = année au hasard -->
      <g
        class="cursor-pointer transition-[filter] hover:brightness-110"
        :class="spinning && 'pointer-events-none'"
        @click="spin"
      >
        <title>Tourner la roue : une année au hasard</title>
        <circle r="110" fill="#e8e4d6" />
        <circle cx="35" cy="-50" r="16" fill="#cfc9b6" />
        <circle cx="70" cy="-18" r="10" fill="#cfc9b6" />
      </g>
    </svg>
  </div>
</template>
