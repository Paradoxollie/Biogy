// Uniquement des supports communs. Les impressions personnalisées restent locales.
export function revisionPdf(id, kind = 'subject') {
  const suffix = ['formules', 'methode'].includes(id) ? '' : kind === 'key' ? '-corrige' : '-sujet';
  return '/supports/biogy-' + id + suffix + '.pdf';
}
