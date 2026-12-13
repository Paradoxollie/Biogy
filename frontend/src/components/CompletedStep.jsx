import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CompletedStep({ work }) {
  return <div className="class-step no-print mt-5 flex flex-wrap items-center justify-between gap-2 rounded-frame bg-biogy-50 px-4 py-2 text-sm text-biogy-900">
    <span role="status">{work.finished ? 'Travail de la classe terminé' : 'Étape terminée · ' + work.count + '/' + work.steps.length}</span>
    <Link className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4" to={work.next?.path || '/progression#travail'}>
      {work.next?.title || 'Voir ma progression'} <ArrowRight size={15} />
    </Link>
  </div>;
}
