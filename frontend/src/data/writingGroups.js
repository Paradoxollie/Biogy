import { synthesisCases, writingMilestones } from './synthesisIndex';

// Une personne figure dans une seule colonne par sujet, quelle que soit la
// quantité de travail sur les trois autres dossiers.
export function writingGroups(students) {
  return synthesisCases.map(item => {
    const groups = ['Aucune déclaration', ...writingMilestones].map(label => ({ label, pupils: [] }));
    let active = 0;
    for (const student of students) {
      const row = student.summary.rows.find(r => r.key === 'synthese:' + item.id);
      const exam = item.id === 'bleu' ? student.summary.rows.find(r => r.key === 'bac:bleu') : null;
      const stage = writingMilestones.findLastIndex((_, i) => row?.marked?.includes(i)) + 1;
      if (stage || exam?.marked?.length) active++;
      groups[stage].pupils.push({ username: student.username, id: student._id,
        questions: exam ? [exam.marked?.length || 0, exam.total] : null });
    }
    return { ...item, groups, active };
  });
}
