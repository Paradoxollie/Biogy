import { catalog } from '../../../backend/learning/progress.mjs';

// Une seule famille principale par question. Ces repères pédagogiques internes
// ne sont pas une certification des compétences pratiques du programme.
export const questionTypes = {
  notions: {
    title: 'Distinguer les notions',
    tip: 'Redis chaque définition avec tes mots. Cherche un exemple et un contre-exemple.',
  },
  mecanismes: {
    title: 'Expliquer un mécanisme',
    tip: 'Trace les étapes sur une ligne. Pour chaque flèche, explique ce qui change et pourquoi.',
  },
  donnees: {
    title: 'Interpréter des données',
    tip: 'Cite deux valeurs avec leurs unités. Distingue ce que montre le document de l’hypothèse que tu proposes.',
  },
  calculs: {
    title: 'Calculer et convertir',
    tip: 'Écris la grandeur cherchée et son unité. Vérifie que le résultat a un ordre de grandeur plausible.',
  },
  demarche: {
    title: 'Choisir une démarche',
    tip: 'Repars de la question posée. Quel document ou quelle comparaison permettrait de départager deux explications ?',
  },
};

export function typesFor(group) {
  const values = new Map(Object.entries(questionTypes).map(([id, type]) => [id, {
    id, ...type, total: 0, correct: 0, fixed: 0, remaining: 0, available: 0,
    first: 0, last: 0, compared: 0, students: 0, review: [],
  }]));
  for (const { summary, _id, username } of group) {
    const tried = new Set();
    const remaining = new Map();
    for (const row of summary.rows) {
      const types = catalog[row.key]?.types;
      if (!row.grade || !types) continue;
      for (const [index, category] of types.entries()) {
        const part = values.get(category);
        if (!part) continue;
        tried.add(part);
        part.total++;
        const ok = !row.missed.includes(index);
        if (ok) part.correct++;
        else if (row.corrected?.includes(index)) part.fixed++;
        else {
          part.remaining++;
          if (!row.pending) part.available++;
          remaining.set(part, (remaining.get(part) || 0) + 1);
        }
        // Comparer exclusivement les mêmes questions et les mêmes élèves.
        if (row.attempts > 1 && Array.isArray(row.firstMissed)) {
          part.compared++;
          if (!row.firstMissed.includes(index)) part.first++;
          if (ok) part.last++;
        }
      }
    }
    for (const part of tried) part.students++;
    for (const [part, count] of remaining) part.review.push({ _id, username, count });
  }
  return [...values.values()].filter(type => type.total > 0);
}

export function typeExport(rows) {
  return [
    ['Type de question', 'Élèves concernés', 'Réponses des derniers essais', 'Justes', 'Corrigées en reprise', 'À retravailler', 'Réponses comparables', 'Justes au premier essai', 'Justes au dernier essai'],
    ...rows.map(t => [t.title, t.students, t.total, t.correct, t.fixed, t.remaining, t.compared, t.first, t.last]),
  ];
}
