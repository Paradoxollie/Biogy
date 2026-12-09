export default {
  version: 2,
  id: "t6-biomolecules",
  duration: "35 à 45 min",
  hook: {
    question: "Un signal apparaît dans une boisson végétale. Peut-on déjà annoncer la présence de protéines de lait ?",
    text: "Le laboratoire recherche une protéine précise, la caséine. Deux séries donnent un signal pour la même boisson. Pourtant, une seule permet de répondre.",
  },
  objectives: [
    "Relier une reconnaissance moléculaire au signal d’un test.",
    "Vérifier deux témoins avant d’interpréter un échantillon.",
    "Formuler une conclusion qualitative avec sa limite.",
  ],
  prerequisites: ["Distinguer les protéines des autres familles de biomolécules.", "Lire un tableau à double entrée."],
  program: [
    "T6 étudie la reconnaissance entre antigène et anticorps, le rôle des témoins et la lecture d’un résultat qualitatif.",
  ],
  course: {
    parts: [
      {
        title: "Du motif reconnu au signal visible",
        blocks: [
          {
            type: "p",
            text: "Un anticorps se lie préférentiellement à un motif, ou **épitope**, porté par un antigène. Dans cet exemple, une protéine du lait joue le rôle d’antigène. Un dispositif de lecture transforme la liaison en signal observable.",
          },
          {
            type: "table",
            head: ["Type de lecture", "Origine du signal"],
            rows: [
              ["Agglutination", "Des particules reliées par des anticorps forment des amas visibles."],
              ["Précipitation", "Des antigènes initialement solubles et des anticorps forment un réseau insoluble."],
              ["Immunodétection enzymatique", "Un marqueur enzymatique associé au complexe produit un signal mesurable."],
            ],
          },
          {
            type: "example",
            title: "Reconnaître une protéine",
            text: "Le réactif anti-caséine peut reconnaître la caséine dans un mélange. Une mesure de la masse totale de protéines ne renseignerait pas, à elle seule, sur leur identité.",
          },
        ],
      },
      {
        title: "Les témoins déterminent si l’on peut conclure",
        blocks: [
          {
            type: "p",
            text: "Le **témoin positif** contient la cible et doit être détecté. Un témoin négatif de composition proche, dépourvu de cible, renseigne sur les signaux indésirables dans cette matrice. Si un témoin échoue, l’interprétation des inconnus de la série est suspendue.",
          },
          {
            type: "example",
            title: "Conclure sous le seuil",
            text: "Pour un seuil de détection fixé à 0,25 unité de signal, un échantillon à 0,11 est classé « cible non détectée » dans une série valide. Le test ne permet pas de garantir une absence totale.",
          },
          {
            type: "note",
            title: "De la détection au dosage",
            text: "Un seuil suffit pour classer un résultat. Calculer une concentration demande une relation d’étalonnage validée et un domaine de mesure.",
          },
        ],
      },
    ],
  },
  guided: {
    activities: [
      {
        title: "Contrôler deux comptes rendus de recherche de caséine",
        duration: "15 à 20 min",
        context: "Une équipe analyse un dessert à l’avoine. La règle fournie pour ce test classe comme détecté tout signal supérieur ou égal à 0,25 unité. Pour chaque série, examine d’abord les deux témoins.",
        documents: [
          {
            label: "Document 1",
            title: "Signaux des deux séries",
            source: "Données pédagogiques simulées",
            blocks: [
              {
                type: "table",
                head: ["Préparation", "Série A (unité de signal)", "Série B (unité de signal)"],
                rows: [
                  ["Témoin avec caséine", "0,84", "0,90"],
                  ["Témoin sans caséine", "0,05", "0,41"],
                  ["Dessert étudié", "0,32", "0,55"],
                ],
              },
            ],
          },
        ],
        questions: [
          {
            text: "Quelle série est interprétable ? Utilise deux valeurs.",
            hint: "Compare chaque témoin à 0,25.",
            answer: "A est interprétable. Son témoin positif donne 0,84 et son négatif 0,05. Dans B, même le témoin sans caséine donne un signal de 0,41, supérieur au seuil.",
          },
          {
            text: "Rédige la conclusion sur le dessert.",
            hint: "Identifie le signal à retenir et nomme la cible.",
            answer: "Dans la série A validée, le dessert donne 0,32, au-dessus du seuil de 0,25. La caséine est détectée dans l’échantillon étudié.",
          },
          {
            text: "Peut-on déduire une teneur en mg/L de la valeur 0,32 ?",
            hint: "Cherche une correspondance entre signal et concentration dans le document.",
            answer: "Aucune gamme d’étalonnage n’est fournie. 0,32 est une valeur de signal qui permet ici de classer l’échantillon, sans donner sa concentration.",
          },
        ],
      },
    ],
  },
  review: {
    keyPoints: [
      "La liaison sélective de l’anticorps contribue à l’identification de la cible.",
      "Une conclusion qualitative exige des témoins conformes et un seuil de décision.",
    ],
    vocabulary: [
      { term: "Épitope", definition: "Région d’un antigène à laquelle un anticorps peut se lier." },
      { term: "Témoin d’efficacité", definition: "Préparation contenant la cible, qui doit produire le signal attendu." },
    ],
    exercises: [
      {
        title: "Une série silencieuse",
        statement: "Témoin positif 0,08, négatif 0,03, dessert 0,04. Le seuil vaut 0,25. Relis la conclusion « pas de caséine ».",
        answer: "Le témoin positif aurait dû franchir le seuil. La détection attendue a échoué. Le résultat du dessert est ininterprétable dans cette série.",
      },
      {
        title: "Comparer deux boissons",
        statement: "Dans une série valide, X donne 0,27 et Y donne 0,20 avec un seuil de 0,25. Écris une phrase pour chacune.",
        answer: "La cible est détectée dans X. Elle n’est pas détectée dans Y dans les limites du test. Ces lectures ne quantifient pas l’écart entre les deux teneurs.",
      },
    ],
    quiz: [
      {
        question: "Que reconnaît directement l’anticorps ?",
        choices: ["Une masse totale en grammes", "Un épitope de l’antigène", "Une valeur de couleur"],
        answer: 1,
        explanation: "L’épitope est la région moléculaire reconnue. Le signal est une conséquence de la détection.",
      },
      {
        question: "Quel résultat bloque l’interprétation de la série ?",
        choices: ["Un échantillon sous le seuil", "Deux échantillons de même signal", "Un témoin négatif au-dessus du seuil"],
        answer: 2,
        explanation: "Le signal observé dans le témoin négatif empêche d’attribuer avec confiance le signal des inconnus à la cible.",
      },
      {
        question: "Que signifie « détecté » avec ce test ?",
        choices: [
          "Le signal atteint le seuil dans une série validée",
          "La concentration est égale au seuil en g/L",
          "Tous les desserts du lot ont été mesurés",
        ],
        answer: 0,
        explanation: "La décision s’applique à l’échantillon examiné. Une mesure qualitative ne donne pas sa teneur exacte.",
      },
    ],
    selfCheck: [
      "Je sais relier une reconnaissance moléculaire au signal d’un test.",
      "Je sais vérifier deux témoins avant d’interpréter un échantillon.",
      "Je sais formuler une conclusion qualitative avec sa limite.",
    ],
    sources: [
      {
        title: "Programme de biochimie, biologie et biotechnologies de Terminale STL, Bulletin officiel",
        url: "https://eduscol.education.gouv.fr/sites/default/files/document/spe260annexe21159165pdf-82701.pdf",
      },
    ],
  },
};
