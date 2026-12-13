import catalog from './catalog.json' with { type: 'json' };
import { dailyPlan, dayOffset, parisDay, validDay } from './daily.mjs';

// Les mêmes règles s’appliquent en local et à la réception par l’API.
// Un élève envoie son choix, jamais un score à enregistrer tel quel.
export class InvalidProgress extends Error {}

function check(condition) {
  if (!condition) throw new InvalidProgress('Activité ou réponse non reconnue. Recharge la page pour actualiser les cours.');
}

const validId = value => typeof value === 'string' && /^[a-zA-Z0-9-]{12,48}$/.test(value);
const validIndex = (spec, index) => Number.isInteger(index) && index >= 0 && index < spec.total;
const sameSet = (list, i, checked) => (list || []).includes(i) === checked;
function toggle(list, index, checked) {
  const values = new Set(list);
  if (checked) values.add(index); else values.delete(index);
  return [...values].sort((a, b) => a - b);
}

function correct(spec, index, value, workshop) {
  const expected = spec.expected[index];
  if (workshop && value === null) return false; // Correction consultée
  if (typeof expected === 'string') {
    check(typeof value === 'string' && /^\d{1,4}\|\d{1,4}$/.test(value));
    return value === expected;
  }
  check(Number.isFinite(value));
  if (spec.options[index]) check(Number.isInteger(value) && value >= 0 && value < spec.options[index]);
  return Math.abs(value - expected) < 1e-9;
}

// Une deuxième vérification facultative, deux jours après la correction.
// L’API utilise sa propre horloge et ne reçoit ni date choisie ni score.
export const recallAt = entry => Date.parse(entry?.at) + 48 * 60 * 60 * 1000;

function checkRecall(previous, event, now, passed) {
  const { index, recall: tries } = event;
  check(Number.isSafeInteger(tries) && tries >= 0);
  const entry = previous.recall?.[index];
  if (previous.pending || !entry || entry.passed || !previous.corrected?.includes(index) ||
      entry.tries !== tries || !(Date.parse(now) >= recallAt(entry))) return previous;
  // Le compteur protège aussi contre un doublon reçu après une coupure.
  const recall = { ...previous.recall, [index]: { at: now, tries: tries + 1, passed } };
  return { ...previous, recall, updatedAt: now };
}

// La correction n’est créditée que pour une erreur du dernier essai complet.
// Un retour différé d’un ancien entraînement ne modifie pas une série plus récente.
function practice(previous, event, spec, now) {
  const { round, index, value, key } = event;
  check((key.startsWith('quiz:') || key.startsWith('revision:')) && validId(round) && validIndex(spec, index));
  const ok = correct(spec, index, value, false);
  if (previous.history?.at(-1)?.id !== round || !previous.missed?.includes(index)) return previous;
  if (Object.hasOwn(event, 'recall')) return checkRecall(previous, event, now, ok);
  if (previous.corrected?.includes(index) || (!ok && previous.practiced?.includes(index))) return previous;
  const schedule = ok ? { recall: { ...previous.recall, [index]: { at: now, tries: 0, passed: false } } } : {};
  return { ...previous, ...schedule, practiced: toggle(previous.practiced, index, true),
    corrected: toggle(previous.corrected, index, ok), updatedAt: now };
}

function score(previous, event, spec, now) {
  const { attempt, answers, key } = event;
  check(validId(attempt));
  check(Array.isArray(answers) && answers.length > 0 && answers.length <= spec.total);
  const missed = [];
  for (let i = 0; i < answers.length; i++) {
    if (!correct(spec, i, answers[i], key.startsWith('workshop:'))) missed.push(i);
  }
  const history = previous.history || [];
  if (history.some((round) => round.id === attempt)) return previous;
  const pending = previous.pending;
  // Deux onglets d’un même compte peuvent reprendre la même série. Conserver
  // le préfixe déjà validé si le second onglet envoie un choix différent.
  if (pending?.id === attempt && (pending.answers.length >= answers.length ||
      !pending.answers.every((value, i) => value === answers[i]))) return previous;
  if (answers.length < spec.total) {
    return { ...previous, pending: { id: attempt, answers, count: answers.length }, updatedAt: now };
  }
  const value = spec.total - missed.length;
  const result = {
    total: spec.total, first: previous.first ?? value, last: value, best: Math.max(previous.best ?? 0, value),
    attempts: (previous.attempts || 0) + 1, missed, updatedAt: now,
    firstMissed: previous.firstMissed ?? (previous.attempts ? undefined : missed),
    history: [...history, { id: attempt, at: now, score: value }].slice(-10),
  };
  // Les indices suivent l’ordre des données, même quand les choix sont
  // mélangés à l’écran. Aucun texte ni nombre saisi ne rejoint l’historique.
  if (key.startsWith('quiz:') || key.startsWith('revision:')) {
    const wrong = missed.filter(i => spec.options[i]);
    if (wrong.length) result.wrongOptions = Object.fromEntries(wrong.map(i => [i, answers[i]]));
  }
  if (pending && pending.id !== attempt) result.pending = pending;
  return result;
}

// Une étape de parcours peut être commencée sur un poste, puis autoévaluée
// sur un autre. Le texte reste dans le navigateur qui a servi à la rédaction.
function stageProgress(previous, event, spec, now) {
  const { index, written, checks } = event;
  check(validIndex(spec, index) && typeof written === 'boolean');
  const count = spec.criteria[index];
  check(Array.isArray(checks) && checks.length <= (written ? count : 0));
  check(checks.every(i => Number.isInteger(i) && i >= 0 && i < count) && new Set(checks).size === checks.length);
  const old = previous.stages?.[index];
  if (old?.written === written && old.checks.length === checks.length && old.checks.every(i => checks.includes(i))) return previous;
  const stages = { ...previous.stages, [index]: { written, checks: [...checks].sort((a, b) => a - b) } };
  return { ...previous, stages, marked: toggle(previous.marked, index, checks.length === count), updatedAt: now };
}

function daily(previous, event, spec, now) {
  const { day, attempt, answers } = event;
  const today = parisDay(now);
  check(validDay(day) && day <= today && validId(attempt));
  check(Array.isArray(answers) && answers.length > 0 && answers.length <= spec.total);
  const plan = dailyPlan(spec.level, day);
  const points = answers.reduce((total, value, i) => {
    const { lesson, index } = plan[i];
    return total + Number(correct(catalog['quiz:' + lesson], index, value, false));
  }, 0);
  // Une séance commencée avant minuit peut être terminée après minuit.
  // Une file d’attente plus ancienne ne modifie pas le nouveau défi.
  if (day < dayOffset(today, -1) || previous.day > day) return previous;
  if (previous.day === day) {
    if (previous.result) return previous;
    const pending = previous.pending;
    if (pending && (pending.id !== attempt || pending.count >= answers.length ||
      !pending.answers.every((value, i) => value === answers[i]))) return previous;
  }
  const days = previous.days || [];
  const next = { total: spec.total, updatedAt: now, day, days };
  if (answers.length < spec.total) return { ...next, pending: { id: attempt, answers, count: answers.length } };
  return { ...next, result: { id: attempt, answers },
    days: [...days, { day, at: now, score: points }].slice(-28) };
}

export function applyProgress(record, event, now = new Date().toISOString()) {
  check(event && typeof event.key === 'string' && Object.hasOwn(catalog, event.key));
  const { key, index, checked } = event;
  const spec = catalog[key];
  const previous = record?.total === spec.total ? record : { total: spec.total };
  if (key.startsWith('daily:')) return daily(previous, event, spec, now);
  if (key.startsWith('figure:')) {
    // Une manipulation marque le début de l’activité. Les tentatives s’arrêtent
    // à la première réussite, même si un autre appareil transmet un essai tardif.
    if (event.open === true) return previous.updatedAt ? previous : { ...previous, openedAt: now, updatedAt: now };
    const graded = score(previous, event, spec, now);
    return previous.last === 1 ? previous : graded;
  }
  if (spec.criteria) return stageProgress(previous, event, spec, now);
  if (spec.expected) return Object.hasOwn(event, 'round') ? practice(previous, event, spec, now) : score(previous, event, spec, now);
  if (key.startsWith('course:') && event.open === true) {
    if (previous.openedAt && Date.parse(now) - Date.parse(previous.updatedAt) < 60000) return previous;
    return { ...previous, updatedAt: now, openedAt: previous.openedAt || now };
  }
  if (key.startsWith('course:') && typeof event.reviewed === 'boolean') {
    if (previous.reviewed === event.reviewed) return previous;
    return { ...previous, reviewed: event.reviewed, updatedAt: now };
  }
  check(validIndex(spec, index) && typeof checked === 'boolean');
  if (key.startsWith('synthese:')) {
    // Étapes déclarées au moins une fois. Un nouvel essai local ne retire
    // jamais un travail déjà déclaré, même en cas d'envoi hors ordre.
    if (!checked || (index > 0 && !previous.marked?.includes(index - 1))) return record;
  }
  if (key.startsWith('critique:')) {
    // Une comparaison ne peut précéder la rédaction. Supprimer le texte
    // remet également la comparaison à faire, y compris après un envoi différé.
    if (index === 1 && checked && !previous.marked?.includes(0)) return previous;
    if (index === 0 && !checked && previous.marked?.length) return { ...previous, marked: [], updatedAt: now };
  }
  const cards = key.startsWith('cards:');
  if (sameSet(previous.marked, index, checked) && (!cards || previous.seen?.includes(index))) {
    // Une annulation reçue sans enregistrement est sans effet.
    return record?.total === spec.total ? record : undefined;
  }
  const next = { ...previous, marked: toggle(previous.marked, index, checked), updatedAt: now };
  if (cards) next.seen = toggle(previous.seen, index, true);
  return next;
}

export function mergeProgress(records, events) {
  const next = { ...records };
  for (const event of events) {
    const value = applyProgress(next[event?.key], event);
    if (value?.updatedAt) next[event.key] = value;
  }
  return next;
}

export { catalog };
