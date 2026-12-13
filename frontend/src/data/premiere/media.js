// Fabrique d'objets image pour les leçons (format 2).
// kind : 'photo' | 'micro' (plein cadre) ou 'schema' | 'pencil' (posés sur une feuille).
// La visionneuse garde le fichier d’origine. La page choisit sa variante
// d'après la largeur affichée et la densité de l'écran.
export const img = (src, alt, kind = 'photo', width, height, small) => ({ src, alt, kind, width, height, small });

export const simulatedMicrograph = (src, alt, width, height, small) => ({
  ...img(src, `Reconstitution pédagogique. ${alt}`, 'micro', width, height, small),
  provenance: 'Reconstitution pédagogique de microscopie',
});
