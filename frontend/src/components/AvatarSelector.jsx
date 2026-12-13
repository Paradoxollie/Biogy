import React from 'react';
import { Check, UserRound } from 'lucide-react';

const options = [
  ['', 'Initiale'], ['diatomee', 'Diatomée'], ['feuille', 'Feuille'], ['cellule', 'Cellule'],
  ['helice', 'Hélice'], ['soleil', 'Soleil'], ['cristal', 'Cristal'], ['pomme', 'Pomme'], ['goutte', 'Goutte'],
].map(([id, title]) => [id ? '/avatars/' + id + '.svg' : '', title]);

export default function AvatarSelector({ onAvatarSelect, currentAvatarUrl }) {
  const values = currentAvatarUrl && !options.some(([src]) => src === currentAvatarUrl)
    ? [[currentAvatarUrl, 'Actuel'], ...options] : options;
  return <fieldset className="min-w-0">
    <legend className="font-semibold">Avatar</legend>
    <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-9">
      {values.map(([src, title]) => (
        <label key={title} className="relative flex cursor-pointer flex-col items-center gap-1.5 rounded-card border border-surface-line bg-white py-2 text-xs text-ink-700 focus-within:ring-2 focus-within:ring-biogy-600 has-[:checked]:border-biogy-600 has-[:checked]:bg-biogy-50">
          <input type="radio" name="avatar" value={src} checked={src === currentAvatarUrl} onChange={() => onAvatarSelect(src)} className="sr-only" />
          {src ? <img src={src} alt="" width={46} height={46} referrerPolicy="no-referrer" className="h-[46px] rounded-full object-cover" />
            : <span className="grid h-[46px] w-[46px] place-items-center rounded-full bg-paper-200"><UserRound size={23} /></span>}
          {title}
          {src === currentAvatarUrl && <Check className="absolute right-0.5 top-0 rounded-full bg-biogy-700 p-0.5 text-paper" size={16} aria-hidden="true" />}
        </label>
      ))}
    </div>
  </fieldset>;
}
