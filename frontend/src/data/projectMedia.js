// La galerie montre une vignette. Le fichier public original n’est ouvert
// qu’à la demande. Les liens signés et les autres hébergeurs sont conservés.
function publicUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password) return url;
  } catch { /* Lien absent ou incomplet. */ }
  return null;
}

function asset(url, type) {
  if (!url || url.hostname !== 'res.cloudinary.com' || url.search || url.hash) return null;
  const match = url.pathname.match(/^\/(\w[\w-]*)\/(image|video)\/upload\/(v\d+\/.+)$/);
  if (!match || match[2] !== type) return null;
  return { base: url.origin + '/' + match[1] + '/' + type + '/upload/', file: match[3] };
}

export function projectMedia({ fileType, fileUrl }) {
  const url = publicUrl(fileUrl);
  const video = fileType === 'video';
  const original = url?.href || '';
  const delivery = asset(url, fileType);
  if (!delivery) return { original, thumb: video ? '' : original, video };
  const { base, file } = delivery;
  const resize = 'c_limit,w_840,h_780/q_auto/';
  if (video) {
    const stem = file.replace(/\.[a-z0-9]+$/i, '');
    return {
      video, original, thumb: base + resize + stem + '.jpg',
      mp4: /\.mp4$/i.test(file) ? '' : base + stem + '.mp4',
    };
  }
  return { original, thumb: base + resize + 'f_auto/' + file, video };
}
