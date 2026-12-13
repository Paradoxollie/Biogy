import React, { createContext, useContext } from 'react';
import { termKey } from '../../data/glossary';

export const TermContext = createContext(null);

// Mise en forme légère, sans HTML :
//   **gras**   ==surligné==   _italique_   H~2~O (indice)   10^-3^ (exposant)
const TOKEN = /(\*\*[^*]+\*\*|==[^=]+==|(?<![\p{L}\p{N}])_[^_\n]+_(?![\p{L}\p{N}])|~[^~\s]+~|\^[^^\s]+\^)/u;

export default function RichText({ text, plain = false }) {
  const glossary = useContext(TermContext);
  if (text === null || text === undefined || text === '') return null;
  const parts = String(text).split(new RegExp(TOKEN.source, 'gu'));
  return parts.map((part, index) => {
    if (!part) return null;
    if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) {
      const label = part.slice(2, -2);
      const term = !plain && glossary?.get(termKey(label));
      return <strong key={index} className="font-semibold text-ink-900">{term
        ? <button type="button" className="inline-term" aria-haspopup="dialog" onClick={term}
          aria-label={label + ' · Afficher la définition'}>{label}</button> : label}</strong>;
    }
    if (part.length > 4 && part.startsWith('==') && part.endsWith('==')) {
      return <mark key={index} className="mark-hl">{part.slice(2, -2)}</mark>;
    }
    if (part.length > 2 && part.startsWith('_') && part.endsWith('_')) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    if (part.length > 2 && part.startsWith('~') && part.endsWith('~')) {
      return <sub key={index}>{part.slice(1, -1)}</sub>;
    }
    if (part.length > 2 && part.startsWith('^') && part.endsWith('^')) {
      return <sup key={index}>{part.slice(1, -1)}</sup>;
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export function Paragraphs({ text, className = '' }) {
  const items = Array.isArray(text) ? text : [text];
  return items.filter(Boolean).map((item, index) => (
    <p key={index} className={className}><RichText text={item} /></p>
  ));
}
