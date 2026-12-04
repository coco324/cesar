/** Une fiche d'année du musée */
export class Annee {
  annee: number
  titre: string
  description: string
  /** URL de l'image (dans le JSON : nom du fichier de src/assets/images, ex. "2006.jpeg") */
  image: string
  /**
   * Questions de l'année, de trois types :
   * - "vrai-faux" : reponse = true ou false
   * - "choix"     : reponse = position de la bonne proposition (0 = la première)
   * - "texte"     : reponse = liste des réponses acceptées (sans tenir compte des majuscules)
   */
  questions: (
    | { type: 'vrai-faux'; texte: string; reponse: boolean; explication: string }
    | { type: 'choix'; texte: string; propositions: string[]; reponse: number; explication: string }
    | { type: 'texte'; texte: string; reponse: string[]; explication: string }
  )[]

  constructor(annee: number, titre: string, description: string, image: string, questions: Annee['questions']) {
    this.annee = annee
    this.titre = titre
    this.description = description
    this.image = image
    this.questions = questions
  }
}
