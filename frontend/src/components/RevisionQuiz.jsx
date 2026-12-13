import React from 'react';
import { revisionQuestions } from '../data/revisionQuestions';
import QuizSession from './QuizSession';

export default function RevisionQuiz({ level }) {
  return <QuizSession items={revisionQuestions[level]} progressKey={`revision:${level}`} level={level} />;
}
