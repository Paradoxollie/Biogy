import { catalog } from './progress.mjs';

// Une consigne renvoie au dossier et aux étapes déjà suivies. Elle ne contient
// jamais de texte rédigé, ni de nouvelle copie des résultats.
export const writingSteps = ['draft', 'proofread', 'rewrite'];
export const examSteps = ['exam', ...writingSteps];

export function writingStepsFor(lesson) {
  if (typeof lesson !== 'string' || !lesson.startsWith('synthese:') ||
      !Object.hasOwn(catalog, lesson) || catalog[lesson].total !== writingSteps.length) return null;
  return lesson === 'synthese:bleu' ? examSteps : writingSteps;
}
