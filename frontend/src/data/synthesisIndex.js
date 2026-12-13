// Métadonnées légères partagées par le suivi, la génération du catalogue et le bac.
export const synthesisCases = [
  { id: 'pommes', title: 'Des pommes plus fraîches ?', topic: 'orchard', skill: 'Comparer deux indicateurs', summary: 'Une pesée et une mesure de fermeté racontent-elles la même histoire ?' },
  { id: 'lactose', title: 'Le lot de lait est-il acceptable ?', topic: 'marine', skill: 'Justifier une décision', summary: 'Le traitement semble efficace. Reste à savoir si le lot respecte la limite fixée.' },
  { id: 'pots', title: 'Que promet ce pot biosourcé ?', topic: 'rust', skill: 'Discuter une affirmation', summary: 'Une cantine veut changer de pot et afficher ses engagements. Quelle promesse peut-elle tenir ?' },
  { id: 'bleu', title: 'Comment conserver le bleu ?', topic: 'indigo', skill: 'Défendre une stratégie', summary: 'Un pigment perd sa couleur en vitrine. Choisis un emballage en tenant compte des mesures et du coût.' },
];
export const writingMilestones = ['Premier jet', 'Relecture', 'Réécriture'];
export const synthesisUrl = (id = '') => '/bac/synthese' + (id ? '/' + id : '');
