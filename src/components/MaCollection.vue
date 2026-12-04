<script setup lang="ts">
import { ref } from 'vue'
import { anneeOf, annees } from '../data'
import { useMuseum } from '../composables/useMuseum'
import { useCollection } from '../composables/useCollection'

const { pseudo, postits, erreurs, message, charger, choisirPseudo } = useCollection()
const { openYear } = useMuseum()

const ouvert = ref(false)
const saisie = ref('')
const pseudoFaux = ref(false)

function ouvrir() {
  ouvert.value = true
  charger() // pour voir le dernier mot du conservateur
}

function valider() {
  pseudoFaux.value = !choisirPseudo(saisie.value)
}

/** Clic sur une erreur : on ferme la collection et on ouvre l'année AVEC son quiz, pour la retenter */
function retenter(annee: number) {
  ouvert.value = false
  openYear(annee, true)
}
</script>

<template>
  <button
    type="button"
    class="rounded-full border border-gold/60 px-4 py-1.5 text-sm font-semibold text-gold transition hover:bg-gold/10"
    @click="ouvrir"
  >
    🗂️ Ma collection ({{ postits.length }}/{{ annees.length }})
  </button>

  <Teleport to="body">
    <div v-if="ouvert" class="fixed inset-0 z-40 grid place-items-center bg-night/80 p-4" @click.self="ouvert = false">
      <section
        class="flex max-h-[90dvh] w-full max-w-3xl flex-col gap-5 overflow-y-auto rounded-2xl border border-gold/40 bg-panel p-6 text-moon"
        aria-label="Ma collection"
      >
        <div class="flex items-center justify-between gap-3">
          <h2 class="font-display text-3xl font-bold text-gold">Ma collection</h2>
          <button
            type="button"
            aria-label="Fermer"
            class="grid size-10 place-items-center rounded-full border border-ice hover:bg-white/10"
            @click="ouvert = false"
          >
            ✕
          </button>
        </div>

        <!-- 1. Pas encore de pseudo -->
        <form v-if="!pseudo" class="flex flex-col gap-2" @submit.prevent="valider">
          <label for="pseudo">Choisis un pseudo pour garder tes post-its :</label>
          <div class="flex gap-2">
            <input
              id="pseudo"
              v-model="saisie"
              placeholder="ex. lea"
              class="min-h-11 min-w-0 flex-1 rounded-full border border-ice/60 bg-transparent px-4 outline-none focus:border-gold"
            />
            <button type="submit" class="rounded-full bg-gold px-4 font-semibold text-night">OK</button>
          </div>
          <p v-if="pseudoFaux" class="text-sm text-ko">2 à 20 caractères : lettres, chiffres, - ou _</p>
        </form>

        <template v-else>
          <p class="text-sm text-dust">Joueur : <strong class="text-moon">{{ pseudo }}</strong></p>

          <!-- 2. Le mot du conservateur (écrit par Claude). Toujours en texte, jamais v-html -->
          <div v-if="message" class="rounded-xl border border-gold/40 bg-night/60 p-4">
            <p class="text-xs tracking-[0.15em] text-gold">📜 MOT DU CONSERVATEUR</p>
            <p class="mt-1 italic">« {{ message }} »</p>
          </div>

          <!-- 3. Les post-its gagnés -->
          <div>
            <h3 class="mb-2 font-semibold">Post-its gagnés</h3>
            <p v-if="postits.length === 0" class="text-sm text-dust">
              Aucun pour l'instant : fais tourner la roue et réponds juste au vrai/faux !
            </p>
            <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div
                v-for="(p, i) in postits"
                :key="p.annee"
                class="flex flex-col gap-1 bg-[#f7e27a] p-2 text-night shadow-lg"
                :class="i % 2 ? 'rotate-1' : '-rotate-1'"
              >
                <img
                  v-if="anneeOf(p.annee)?.image"
                  :src="anneeOf(p.annee)!.image"
                  :alt="p.titre"
                  class="h-24 w-full object-cover"
                />
                <strong class="font-display text-lg">{{ p.annee }}</strong>
                <span class="text-xs leading-tight">{{ p.titre }}</span>
              </div>
            </div>
          </div>

          <!-- 4. Les erreurs à revoir -->
          <div v-if="erreurs.length">
            <h3 class="mb-2 font-semibold">À revoir</h3>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="a in erreurs"
                :key="a"
                type="button"
                class="rounded-full border border-ko px-3 py-1 text-sm text-ko hover:bg-ko/10"
                @click="retenter(a)"
              >
                {{ a }} ↻
              </button>
            </div>
            <p class="mt-2 text-sm text-dust">💡 Demande à Claude de t'expliquer tes erreurs, puis retente l'année.</p>
          </div>
        </template>
      </section>
    </div>
  </Teleport>
</template>
