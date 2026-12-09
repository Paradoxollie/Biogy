export const learningPathIndex = [
  { id: 'mesures', title: 'Exploiter des mesures', need: 'Je me perds dans les unités, les courbes ou les calculs.' },
  { id: 'argumentation', title: 'Argumenter avec des documents', need: 'Je lis les résultats, mais je bloque au moment de conclure.' },
];

export function learningPathUrl(level, path, step = 1) {
  const params = new URLSearchParams({ mode: 'parcours', niveau: level, parcours: path, etape: String(step) });
  return `/revisions?${params}`;
}
