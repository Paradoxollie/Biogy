// Les applications s’ajoutent après l’activité d’origine pour conserver les
// numéros des questions et les clés locales des réponses déjà rédigées.
function makeActivity(item, independent) {
  return {
    title: item.title,
    duration: independent ? '10 à 15 min' : '15 à 20 min',
    context: item.context,
    documents: [{
      label: item.label || (independent ? 'À toi de conclure' : 'Étude de cas'),
      title: item.caption,
      source: item.source || 'Données fictives pour l’entraînement',
      blocks: [{ type: item.graph ? 'graph' : 'table', head: item.head, rows: item.rows }],
    }],
    questions: item.questions.map(([text, hint, answer]) => ({ text, hint, answer })),
  };
}

export function extendLesson(lesson, unit) {
  const { activity, exercise, mistake, vocabulary, parts, takeaway, inquiry, application } = unit;
  const skills = [unit.skill, ...(application ? [application.skill] : [])];
  const { review } = lesson;
  const canDo = text => 'Je sais ' + text[0].toLowerCase() + text.slice(1);
  const addedTerms = vocabulary.filter(([term]) => !review.vocabulary.some(w => w.term.toLowerCase() === term.toLowerCase()));
  const courseParts = [...lesson.course.parts, ...parts.map(([title, ...blocks]) => ({
    title, blocks: blocks.map(block => typeof block === 'string' ? { type: 'p', text: block } : block),
  }))];
  if (inquiry) {
    const { part, paragraphs, example } = inquiry;
    const source = courseParts[part - 1];
    courseParts[part - 1] = {
      ...source,
      blocks: [
        ...source.blocks,
        ...paragraphs.map(text => ({ type: 'p', text })),
        { type: 'example', title: example[0], text: example[1] },
      ],
    };
  }
  if (unit.figure) {
    const { part, ...figure } = unit.figure;
    const source = courseParts[part - 1];
    courseParts[part - 1] = { ...source, blocks: [...source.blocks, { type: 'explore', ...figure }] };
  }
  if (unit.critique) {
    const { part, ...example } = unit.critique;
    const source = courseParts[part - 1];
    courseParts[part - 1] = { ...source, blocks: [...source.blocks, { type: 'critique', ...example }] };
  }
  return {
    ...lesson,
    duration: application ? 'Deux à trois séances selon les activités choisies' : 'Deux séances de 40 à 50 min avec les activités',
    objectives: [...lesson.objectives, ...skills],
    course: {
      ...lesson.course,
      parts: courseParts,
    },
    guided: {
      ...lesson.guided,
      activities: [
        ...lesson.guided.activities,
        makeActivity(activity, false),
        ...(inquiry ? [makeActivity(inquiry, true)] : []),
        ...(application ? [makeActivity(application, true)] : []),
      ],
    },
    review: {
      ...review,
      sources: [...review.sources, ...(unit.sources ?? []), ...(inquiry?.references || [])],
      keyPoints: [...review.keyPoints, takeaway, ...(application ? [application.takeaway] : [])],
      mistakes: [...(review.mistakes || []), { wrong: mistake[0], right: mistake[1] }],
      vocabulary: [...review.vocabulary, ...addedTerms.map(([term, definition]) => ({ term, definition }))],
      exercises: [...review.exercises, { title: exercise[0], statement: exercise[1], answer: exercise[2] }],
      selfCheck: [...(review.selfCheck ?? lesson.objectives.map(canDo)), ...skills.map(canDo)],
    },
  };
}
