import React from 'react';

// Le document transmis garde son style d’impression. Il ne doit pas faire de
// requête externe ni exécuter de script dans le navigateur qui le relit.
const policy = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<style>html { color-scheme: light; background: white; }a, input, textarea, select { pointer-events: none; }</style>`;

export default function SubmittedCopy({ html, title }) {
  return <iframe title={title} srcDoc={policy + html} sandbox="" referrerPolicy="no-referrer"
    className="block h-[68dvh] w-full rounded-frame border border-surface-line bg-white" />;
}
