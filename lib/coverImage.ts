/** Resize known catalog covers at their existing origin, bypassing Vercel image billing. */
export function coverImageProps(src: string, sizes: string) {
  const knownCover = /^https:\/\/rleowvglnvbraslessch\.supabase\.co\/storage\/v1\/object\/public\/book-assets\/(s(?:0[1-9]|1[0-2])_b(?:0[1-9]|[1-4]\d|5[0-3]))\/cover_ebook\.jpg$/.exec(src);
  if (!knownCover) return { src, width: 600, height: 900 };
  const local = (width: number) => '/jackets/' + knownCover[1] + '-' + width + '.webp';
  return {
    src: local(480),
    srcSet: [240, 480, 800].map((width) => local(width) + ' ' + width + 'w').join(', '),
    sizes,
    width: 800,
    height: 1280,
  };
}
