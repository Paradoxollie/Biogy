import React from 'react';
import RichText from './lesson/RichText';

function showValue(item, value) {
  return item.choices ? item.choices[value] : String(value).replace('.', ',') + ' ' + item.unit;
}

// Même explication au moment de la réponse, dans le bilan et dans le suivi.
export default function QuizCorrection({ item, value, label, correct = false }) {
  const hint = item.choices ? item.hints?.[value] : item.errors?.[value];
  const expected = item.answer ?? item.correct ?? item.expected;
  return <>
    {label && value !== undefined && <p className="mb-1 leading-6 text-accent-900">{label} · <RichText text={showValue(item, value)} /></p>}
    {!correct && hint && <p className="my-2 leading-6 text-ink-800"><RichText text={hint} /></p>}
    {!correct && <p className="mt-2 font-semibold leading-6 text-biogy-800">Réponse attendue · <RichText text={showValue(item, expected)} /></p>}
    <p className="mt-2 leading-6 text-ink-800"><RichText text={item.explanation} /></p>
  </>;
}
