import { synthesisCases } from '../synthesisIndex';
import pommes from './pommes';
import lactose from './lactose';
import pots from './pots';
import bleu from './bleu';

const contents = { pommes, lactose, pots, bleu };
export const dossiers = synthesisCases.map((meta) => ({ ...meta, ...contents[meta.id] }));
export function evidenceDocs(item, i) {
  return [item.facts[i][0], ...(item.additionalDocs?.[i] || [])].sort((a, b) => a - b);
}

export const stages = ['Consigne', 'Preuves', 'Plan', 'Rédaction', 'Relecture'];
export const languageChecks = [
  ['Orthographe', 'Je vérifie les accords entre sujets et verbes, puis entre noms et adjectifs.'],
  ['Syntaxe', 'Chaque phrase se lit à voix haute. Mes pronoms renvoient à un élément précis.'],
  ['Lexique', 'Je nomme les grandeurs, les unités et les objets comparés avec les mots du dossier.'],
  ['Organisation', 'Les connecteurs relient mes idées et la dernière phrase répond à la consigne.'],
];

export const timings = [
  ['3 min', 'Cerner la demande', 'Repère les verbes, le destinataire et la décision à prendre.'],
  ['6 min', 'Choisir les preuves', 'Prélève les chiffres utiles. Note pour chacun la date, l’unité et ce qu’il démontre.'],
  ['4 min', 'Ordonner ses idées', 'Regroupe les faits par idée. Place chaque limite à côté de la preuve qu’elle nuance.'],
  ['14 min', 'Rédiger', 'Formule ta réponse, relie chaque preuve à son interprétation et conclus.'],
  ['3 min', 'Relire', 'Vérifie le sens des comparaisons, les unités, les enchaînements et les accords.'],
];

export const connectors = [
  ['Comparer', 'tandis que', 'Mets en regard deux grandeurs comparables.'],
  ['Expliquer', 'car', 'Donne la raison du constat précédent.'],
  ['Déduire', 'donc', 'Introduis ce qui découle d’un résultat.'],
  ['Nuancer', 'cependant', 'Signale la limite d’une première conclusion.'],
  ['Délimiter', 'dans les conditions de cet essai', 'Précise jusqu’où porte ton affirmation.'],
];

export const countWords = value => value.trim().split(/\s+/u).filter(part => /[\p{L}\p{N}]/u.test(part)).length;
export const differentText = (a, b) => a.trim().replace(/\s+/gu, ' ') !== b.trim().replace(/\s+/gu, ' ');
const validString = value => typeof value === 'string' ? value : '';
const isIndex = (index, n) => Number.isInteger(index) && index >= 0 && index < n;

export const draftKey = id => 'biogy:bac:synthese:' + id;
export const examKey = 'biogy:bac:bleu:partie1';
export const clockKey = id => 'biogy:bac:temps:' + id;

// Les textes restent locaux. L'API ne reçoit que les trois déclarations d'étapes.
export function readWork(dossier, input) {
  const saved = input || {};
  const { facts, plan, checks, choices } = dossier;
  const kept = facts.map((_, i) => i).filter(i => Array.isArray(saved.kept) && saved.kept.includes(i));
  const paper = saved.paper === true;
  const first = validString(saved.first);
  const handed = (paper || !!first.trim()) && saved.handed === true;
  const step = isIndex(saved.step, stages.length) ? saved.step : 0;
  const review = [...checks, ...languageChecks].map((_, i) => ['ok', 'edit'].includes(saved.review?.[i]) ? saved.review[i] : '');
  const reviewed = handed && review.every(Boolean) && saved.reviewed === true;
  const final = validString(saved.final);
  return {
    step: !handed && step === 4 ? 3 : step,
    choice: isIndex(saved.choice, choices.length) ? saved.choice : -1,
    goal: validString(saved.goal), kept, checked: saved.checked === true,
    slots: facts.map((_, i) => isIndex(saved.slots?.[i], plan.length) ? saved.slots[i] : -1),
    sorted: saved.sorted === true, ideas: plan.map((_, i) => validString(saved.ideas?.[i])),
    first, handed, paper, review, reviewed, final,
    revised: reviewed && (paper || (!!final.trim() && differentText(first, final))) && saved.revised === true,
    previous: validString(saved.previous),
  };
}

export function readExam(questions, input) {
  return {
    answers: questions.map((_, i) => validString(input?.answers?.[i])),
    previous: validString(input?.previous),
  };
}

export const hasWork = work => Boolean(work.choice !== -1 || work.goal || work.kept.length || work.ideas.some(Boolean) || work.first || work.handed);

export function studentText(item, work) {
  return [
    item.title, item.prompt,
    work.goal && 'Ma reformulation\n' + work.goal,
    work.kept.length > 0 && 'Mes documents\n' + item.facts.flatMap(([n, line], i) => work.kept.includes(i) ? ['Doc. ' + n + ' · ' + line] : []).join('\n'),
    work.ideas.some(Boolean) && 'Mes idées\n' + work.ideas.filter(Boolean).join('\n'),
    work.first && 'Mon premier jet\n' + work.first,
    work.paper && 'Premier jet rédigé sur papier',
    work.review.some(Boolean) && ['Ma relecture', ...[...item.checks, ...languageChecks.map(c => c[0])].map((text, i) =>
      (work.review[i] === 'ok' ? 'Vérifié' : work.review[i] === 'edit' ? 'À revoir' : 'À vérifier') + ' · ' + text)].join('\n'),
    work.final && 'Ma nouvelle version\n' + work.final,
    work.paper && work.revised && !work.final && 'Réécriture sur papier',
  ].filter(Boolean).join('\n\n');
}

export function paperText(questions, work) {
  return ['La couleur bleue · Partie I', ...questions.map((q, i) =>
    'Q' + (i + 1) + '. ' + q.text + '\n' + (work.answers[i].trim() || '—'))].join('\n\n');
}

export function remainingTime(value, duration, now = Date.now()) {
  const ms = Number.isFinite(value?.end) ? value.end - now : value?.remaining;
  return Number.isFinite(ms) ? Math.min(duration, Math.max(0, ms)) : duration;
}

export function displayTime(ms) {
  const total = Math.ceil(ms / 1000);
  const pad = n => String(n).padStart(2, '0');
  return (total >= 3600 ? Math.floor(total / 3600) + ' h ' : '') +
    pad(Math.floor(total / 60) % 60) + ' min ' + pad(total % 60) + ' s';
}
