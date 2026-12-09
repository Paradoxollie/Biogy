import { describe, expect, it } from 'vitest';
import { learningPathIndex, learningPathUrl } from './learningPathIndex';
import { learningPaths } from './learningPaths';
import { getCourseChapter, getCourseLesson } from './stlCurriculum';
import { workshopIndex } from './workshopIndex';

describe('parcours de méthode', () => {
  for (const [level, paths] of Object.entries(learningPaths)) {
    it(`relie chaque transfert de ${level} à un cours disponible et un atelier de son niveau`, () => {
      expect(Object.keys(paths).sort()).toEqual(learningPathIndex.map((path) => path.id).sort());
      for (const { id } of learningPathIndex) {
        const { stages } = paths[id];
        expect(stages).toHaveLength(3);
        expect(new Set(stages.map((stage) => stage.course)).size).toBe(stages.length);
        for (const [index, stage] of stages.entries()) {
          const [chapter, lesson] = stage.course.split('/');
          const resource = lesson ? getCourseLesson(level, chapter, lesson) : getCourseChapter(level, chapter)?.chapter;
          expect(resource?.content, stage.course).toBeTruthy();
          expect(workshopIndex.find((item) => item.id === stage.workshop)?.level)
            .toBe(level === 'premiere' ? 'Première' : 'Terminale');
          expect(stage.table.rows.every((row) => row.length === stage.table.headers.length)).toBe(true);
          expect(stage.criteria).toHaveLength(2);
          expect([stage.example, stage.prompt, stage.hint, stage.answer].every((field) => field?.length)).toBe(true);
          const url = new URL(learningPathUrl(level, id, index + 1), 'https://biogy.invalid');
          expect(url.pathname).toBe('/revisions');
          expect(Object.fromEntries(url.searchParams)).toEqual({ mode: 'parcours', niveau: level, parcours: id, etape: String(index + 1) });
        }
      }
    });
  }
});
