export function classCodeLabel(code) {
  const plain = code.toUpperCase().replace(/[-\s]/g, '');
  return /^[A-HJ-NP-Z2-9]{10}$/.test(plain) ? plain.slice(0, 5) + '-' + plain.slice(5) : '';
}

export function codeFromLink(hash) {
  return classCodeLabel(new URLSearchParams(hash.replace(/^#/, '')).get('classe') || '');
}
