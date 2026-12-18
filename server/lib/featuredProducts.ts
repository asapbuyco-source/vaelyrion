import { PRODUCT_TRANSLATIONS } from '../../src/data/productTranslations.js';
import { languageFromSlug } from './locale.js';
import { supabase } from '../config/supabase.js';

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
}

export interface FeaturedArticleInput {
  slug: string;
  title?: string | null;
  focus_keyword?: string | null;
}

const PRODUCT_LOCALES = new Set(['no', 'sv', 'da', 'de', 'fr', 'es', 'it']);

const hashString = (value: string): number => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

export const hasProductTranslation = (slug: string, locale?: string | null): boolean => {
  if (!locale || !PRODUCT_LOCALES.has(locale)) return false;
  return Boolean((PRODUCT_TRANSLATIONS as Record<string, Record<string, unknown>>)[slug]?.[locale]);
};

// Product URLs use the localized route when a hand-written translation exists.
export const productUrl = (origin: string, slug: string, language?: string | null): string => {
  const base = origin.replace(/\/+$/, '');
  return hasProductTranslation(slug, language)
    ? `${base}/${language}/products/${slug}`
    : `${base}/products/${slug}`;
};

export const loadCatalogProducts = async (): Promise<CatalogProduct[]> => {
  const { data, error } = await supabase
    .from('products')
    .select('id, slug, name, categories(slug)')
    .eq('status', 'active')
    .limit(500);
  if (error) throw error;
  return (data || []).map((product: any) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.categories?.slug || 'wigs',
  }));
};

// Picks the product category that matches what the article is actually about.
// Uses slug + title + focus keyword so long city guides do not get matched on
// incidental words in the body.
export const featuredCategoriesForArticle = (article: FeaturedArticleInput): string[] => {
  const text = `${article.slug} ${article.title || ''} ${article.focus_keyword || ''}`.toLowerCase();
  const care = /(care|wash|clean|store|storage|swim|nadar|winter|vinter|pflege|soin|cuidado|cura|silk|bonnet|edge|edges|baby-?hair|heat|dry|argan)/.test(text);
  const extensions = /(extension|clip-?in|sew-?in|weft)/.test(text);

  if (extensions && care) return ['extensions', 'accessories'];
  if (/(13x4|13x6|5x5)/.test(text)) return ['frontals', 'closures'];
  if (/closure|closing/.test(text) && /frontal/.test(text)) return ['frontals', 'closures'];
  if (/closure|closing/.test(text)) return ['closures', 'wigs'];
  if (/frontal/.test(text)) return ['frontals', 'wigs'];
  if (extensions) return ['extensions', 'wigs'];
  if (/(bundle|paquete|paquet|bündel)/.test(text)) return ['bundles', 'closures'];
  if (care) return ['accessories', 'wigs'];
  if (/(body-wave|deep-wave|loose-wave|water-wave|kinky|curly|texture|textura|textur)/.test(text)) return ['wigs', 'bundles'];
  return ['wigs'];
};

// Returns up to `max` products for the "Shop the featured look" block. For
// localized articles, translated products are preferred so the product cards
// route to localized product pages.
export const selectFeaturedProducts = (
  article: FeaturedArticleInput,
  products: CatalogProduct[],
  max = 2,
): CatalogProduct[] => {
  const locale = languageFromSlug(article.slug);
  const categories = featuredCategoriesForArticle(article);
  const seed = hashString(article.slug);
  const picked: CatalogProduct[] = [];

  const addFromCategory = (category: string, count: number) => {
    let pool = products.filter((product) => product.category === category);
    if (!pool.length) return;
    if (locale !== 'en') {
      const translated = pool.filter((product) => hasProductTranslation(product.slug, locale));
      if (translated.length) pool = translated;
    }
    const start = seed % pool.length;
    for (let index = 0; index < Math.min(count, pool.length) && picked.length < max; index++) {
      const product = pool[(start + index) % pool.length];
      if (!picked.some((entry) => entry.id === product.id)) picked.push(product);
    }
  };

  addFromCategory(categories[0], categories.length > 1 ? 1 : max);
  for (const category of categories.slice(1)) {
    if (picked.length >= max) break;
    addFromCategory(category, 1);
  }
  if (picked.length < max) addFromCategory('wigs', max - picked.length);

  return picked;
};
