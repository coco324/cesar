import { ref } from 'vue'

/** Pseudo accepté par le serveur : 2 à 20 caractères, lettres, chiffres, - ou _ */
export const PSEUDO_OK = /^[a-zA-Z0-9][a-zA-Z0-9_-]{1,19}$/

/* État partagé par tout le site (comme useMuseum) */
const pseudo = ref(localStorage.getItem('musee-pseudo') ?? '')
const postits = ref<{ annee: number; titre: string }[]>([])
const erreurs = ref<number[]>([])
/** Le « mot du conservateur », écrit par Claude via le MCP */
const message = ref('')

/** Recharge la collection depuis le serveur */
async function charger() {
  if (!pseudo.value) return
  try {
    const r = await fetch('/api/collection?pseudo=' + encodeURIComponent(pseudo.value))
    if (!r.ok) return
    const d = await r.json()
    postits.value = d.postits
    erreurs.value = d.erreurs
    message.value = d.message
  } catch {
    // serveur injoignable (ex. en local) : on ne casse pas le site
  }
}

/** Enregistre le pseudo dans le navigateur. Renvoie false s'il est invalide. */
function choisirPseudo(p: string) {
  p = p.trim()
  if (!PSEUDO_OK.test(p)) return false
  pseudo.value = p
  localStorage.setItem('musee-pseudo', p)
  charger()
  return true
}

/** À appeler quand le joueur répond au vrai/faux : c'est le serveur qui corrige */
async function envoyerReponse(annee: number, reponse: boolean) {
  if (!pseudo.value) return
  try {
    await fetch('/api/collection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pseudo: pseudo.value, annee, reponse }),
    })
    await charger()
  } catch {
    // pas grave : le jeu continue sans collection
  }
}

charger()

export function useCollection() {
  return { pseudo, postits, erreurs, message, charger, choisirPseudo, envoyerReponse }
}
