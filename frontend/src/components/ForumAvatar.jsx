import React, { useState } from 'react';
import './topic-thread.css';

const hues = [157, 208, 277, 21, 182, 329, 231, 58];

function authorHash(user) {
  const identity = typeof user === 'string' ? user : user?._id || user?.username;
  if (!identity) return 0;
  let hash = 2166136261;
  for (const char of String(identity)) {
    hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
  }
  return hash >>> 0;
}

export function forumAuthorHue(user) {
  return hues[authorHash(user) % hues.length];
}

function initialsOf(name) {
  const words = String(name || '').match(/[\p{L}\p{N}]+/gu);
  if (!words?.length) return '?';
  const first = Array.from(words[0]);
  const last = Array.from(words.at(-1));
  return (first[0] + (words.length > 1 ? last[0] : first[1] || '')).toLocaleUpperCase('fr');
}

export default function ForumAvatar({ user, size = 44 }) {
  const [unavailable, setUnavailable] = useState('');
  const image = typeof user?.avatarUrl === 'string' ? user.avatarUrl.trim() : '';
  const hash = authorHash(user);
  const known = Boolean(user?._id || user?.username);
  return (
    <span
      aria-hidden="true"
      className={'forum-avatar' + (known ? '' : ' forum-avatar-unknown')}
      style={{ '--author-hue': forumAuthorHue(user), '--avatar-size': size + 'px' }}
    >
      <span className="forum-avatar-initials">{initialsOf(user?.username)}</span>
      {known && (
        <span className="forum-avatar-signature">
          {Array.from({ length: 10 }, (_, index) => (
            <i key={index} style={{ opacity: (hash >>> (index + 5)) & 1 ? 0.9 : 0.2 }} />
          ))}
        </span>
      )}
      {image && unavailable !== image && (
        <img
          src={image}
          alt=""
          referrerPolicy="no-referrer"
          loading="lazy"
          width={size}
          height={size}
          onError={() => setUnavailable(image)}
        />
      )}
    </span>
  );
}
