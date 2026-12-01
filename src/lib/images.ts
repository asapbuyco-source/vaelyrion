// Derives responsive srcset URLs for product images stored in Supabase Storage.
// The media pipeline writes -640.webp and -1080.webp variants alongside the
// original 1200px WebP.
const STORAGE_MARKER = '/storage/v1/object/public/product-images/';

export const buildSrcSet = (src?: string): string | undefined => {
  if (!src || !src.includes(STORAGE_MARKER) || !/\.webp$/i.test(src)) return undefined;
  const base = src.replace(/\.webp$/i, '');
  return `${base}-640.webp 640w, ${base}-1080.webp 1080w, ${src} 1200w`;
};
