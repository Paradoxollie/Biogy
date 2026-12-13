import { expect, test } from 'vitest';
import { projectMedia } from './projectMedia';

test('la galerie conserve les fichiers originaux et utilise des images pour ses aperçus', () => {
  const root = 'https://res.cloudinary.com/example/';
  const photo = root + 'image/upload/v8/classe/image.jpg';
  const video = root + 'video/upload/v5/nom.v2.mov';
  expect(projectMedia({ fileType: 'image', fileUrl: photo })).toEqual({
    original: photo, video: false, thumb: root + 'image/upload/c_limit,w_840,h_780/q_auto/f_auto/v8/classe/image.jpg',
  });
  const result = projectMedia({ fileType: 'video', fileUrl: video });
  expect(result.original).toBe(video);
  expect(result.thumb.endsWith('/v5/nom.v2.jpg')).toBe(true);
  expect(result.mp4).toBe(root + 'video/upload/v5/nom.v2.mp4');
});

test('liens hors galerie et liens signés ne sont pas réécrits', () => {
  for (const link of ['https://example.org/photo.jpg', 'https://res.cloudinary.com/demo/image/upload/v7/p.jpg?x=3']) {
    expect(projectMedia({ fileUrl: link, fileType: 'image' }).thumb).toBe(link);
  }
  expect(projectMedia({}).original).toBe('');
  expect(projectMedia({ fileUrl: 'data:text/plain,bonjour' }).thumb).toBe('');
});
