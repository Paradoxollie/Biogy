import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Boxes, CircleHelp, Compass, MessagesSquare, Newspaper } from 'lucide-react';
import { courseIndex } from '../data/courseIndex';
import './topic-colors.css';

const chapters = courseIndex.filter(item => item.content);
const chapterLabel = item => [item.code, item.title].join(' · ');
export const forumChapter = id => chapters.find(item => item.id === id);
export const forumCategories = {
  general: 'Général',
  question: 'Questions de cours',
  projet: 'Projets',
  methode: 'Méthodes',
  actualite: 'Actualités',
  autre: 'Autre',
};
const labels = {
  general: ['lagoon', MessagesSquare],
  question: ['cobalt', CircleHelp],
  projet: ['orchard', Boxes],
  methode: ['iris', Compass],
  actualite: ['rust', Newspaper],
  autre: ['umber', MessagesSquare],
};

export function ForumCategory({ category }) {
  const valid = Object.hasOwn(labels, category) ? category : 'autre';
  const [ink, Icon] = labels[valid];
  return <span className="forum-list-category" data-topic={ink}>
    <Icon size={14} aria-hidden="true" />{forumCategories[valid]}
  </span>;
}

export function ChapterPicker({ id, onChange, filter = false }) {
  return <label className="grid min-w-0 gap-1 text-sm font-semibold">
    {filter ? 'Chapitre' : 'Chapitre concerné (facultatif)'}
    <select className="input w-full min-w-0 truncate" value={id || ''} onChange={event => onChange(event.target.value)}>
      <option value="">{filter ? 'Tous les chapitres' : 'Aucun chapitre associé'}</option>
      {['premiere', 'terminale'].map(level => <optgroup key={level} label={level === 'premiere' ? 'Première' : 'Terminale'}>
        {chapters.filter(item => item.levelId === level).map(item =>
          <option value={item.id} key={item.id}>{chapterLabel(item)}</option>)}
      </optgroup>)}
    </select>
  </label>;
}

export function ChapterLink({ id, short = false }) {
  const item = forumChapter(id);
  if (!item) return null;
  return <Link to={item.path} className={short ? 'forum-chapter-short' : 'forum-chapter'}
    data-topic={item.levelId === 'premiere' ? 'cobalt' : 'berry'} aria-label={'Ouvrir le cours ' + chapterLabel(item)}>
    <BookOpen size={short ? 13 : 17} aria-hidden="true" />
    {short ? item.code : <span>{item.levelTitle} · {chapterLabel(item)}</span>}
  </Link>;
}
