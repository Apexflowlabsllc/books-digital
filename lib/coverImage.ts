/** Resize known catalog covers at their existing origin, bypassing Vercel image billing. */
export function coverImageProps(src: string, sizes: string) {
  const knownCover = /^https:\/\/rleowvglnvbraslessch\.supabase\.co\/storage\/v1\/object\/public\/book-assets\/s\d+_b\d+\/cover_ebook\.jpg$/.test(src);
  if (!knownCover) return { src, width: 600, height: 900 };

  const resize = (width: number) =>
    src.replace('/v1/object/', '/v1/render/image/') + '?width=' + width + '&resize=contain&quality=72';
  return {
    src,
    srcSet: [160, 320, 640].map((width) => resize(width) + ' ' + width + 'w').join(', ') + ', ' + src + ' 1600w',
    sizes,
    width: 1600,
    height: 2560,
  };
}
