// Surlignage explicite sur l’appareil. Aucun jugement de justesse, aucun envoi.
const connectors = [
  'en revanche', 'dans ces conditions', 'dans cet essai', 'par conséquent', 'en effet',
  'par ailleurs', 'au contraire', 'à condition que', 'sous réserve', 'ce qui', 'si bien que',
  'tandis que', 'alors que', 'parce que', 'de plus', 'autrement dit', 'c’est pourquoi',
  "c'est pourquoi", 'malgré', 'toutefois', 'donc', 'ainsi', 'contre', 'néanmoins', 'or',
  'mais', 'car', 'cependant', 'puisque', 'pourtant', 'enfin',
];
const vague = [
  'ça marche', 'cela marche', 'c’est mieux', "c'est mieux", 'c’est bon', "c'est bon",
  'il y a une différence', 'c’est beaucoup', "c'est beaucoup", 'on voit que', 'le résultat est bon',
];
const words = values => '(?<![\\p{L}\\p{N}])(?:' + values.join('|') + ')(?![\\p{L}\\p{N}])';
const match = new RegExp(
  '(' + words(vague) + ')|(' + words(connectors) + ')|([+−-]?\\d+(?:[ \\u00a0\\u202f]\\d{3})*(?:[.,]\\d+)?(?:\\s*(?:%|€|' +
    '(?:mg/L|g/L|mL|kg|mg|g|L|N|h|jours?|points?)(?![\\p{L}\\p{N}]))){0,1})', 'giu');

export function relecture(text) {
  const tokens = [];
  let pos = 0;
  for (const [part, vagueWord, link] of text.matchAll(match)) {
    const index = text.indexOf(part, pos);
    if (index > pos) tokens.push({ text: text.slice(pos, index) });
    tokens.push({ text: part, kind: vagueWord ? 'phrase' : link ? 'link' : 'number' });
    pos = index + part.length;
  }
  if (pos < text.length) tokens.push({ text: text.slice(pos) });
  return tokens;
}
