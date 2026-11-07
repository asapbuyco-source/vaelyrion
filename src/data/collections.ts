import type { CategoryType, HairTexture } from '../types';

export interface CollectionConfig {
  slug: string;
  label: string;
  h1: string;
  title: string;
  description: string;
  intro: string;
  category?: CategoryType;
  texture?: HairTexture;
}

// Indexable collection landing pages. Each maps to a shop filter preset so the
// SPA, the SSR meta and the sitemap stay in sync from one source of truth.
export const COLLECTIONS: CollectionConfig[] = [
  {
    slug: 'wigs',
    label: 'HD Wigs',
    h1: 'HD Swiss Lace Wigs',
    title: 'HD Swiss Lace Wigs | Single-Donor Human Hair Wigs — Tanelia',
    description: 'Shop HD Swiss lace wigs made from single-donor human hair. Glueless, hand-finished units with an undetectable hairline and natural movement.',
    intro: 'Hand-finished HD Swiss lace wigs in single-donor hair — an undetectable hairline, natural movement, and made-to-order preparation.',
    category: 'wigs',
  },
  {
    slug: 'bundles',
    label: 'Raw Bundles',
    h1: 'Raw Virgin Hair Bundles',
    title: 'Raw Virgin Hair Bundles | Single-Donor Human Hair — Tanelia',
    description: 'Raw, unprocessed single-donor hair bundles with aligned cuticles. Body wave, deep wave, straight and curly textures for custom installs.',
    intro: 'Raw, unprocessed bundles with aligned cuticles — selected for movement, density, and long wear.',
    category: 'bundles',
  },
  {
    slug: 'frontals',
    label: '13x6 Frontals',
    h1: '13x6 HD Lace Frontals',
    title: '13x6 HD Lace Frontals | Transparent Swiss Lace — Tanelia',
    description: '13x6 HD lace frontals in single-donor hair with transparent Swiss lace, bleached knots, and a natural, melt-ready hairline.',
    intro: '13x6 HD frontals with transparent Swiss lace — built to melt seamlessly and finish an undetectable install.',
    category: 'frontals',
  },
  {
    slug: 'closures',
    label: '5x5 Closures',
    h1: '5x5 HD Lace Closures',
    title: '5x5 HD Lace Closures | Swiss Lace Closures — Tanelia',
    description: '5x5 HD lace closures in single-donor hair. Skin-like Swiss lace and a natural parting for a seamless, protective finish.',
    intro: '5x5 HD closures with a natural parting and skin-like Swiss lace — the considered finish to any bundle set.',
    category: 'closures',
  },
  {
    slug: 'extensions',
    label: 'Clip-Ins',
    h1: 'Seamless Clip-In Extensions',
    title: 'Clip-In Hair Extensions | Single-Donor Human Hair — Tanelia',
    description: 'Seamless clip-in extensions in single-donor human hair. Low-profile wefts for natural volume and length without adhesives.',
    intro: 'Low-profile clip-in wefts in single-donor hair — natural volume and length, no adhesives, no salon visit.',
    category: 'extensions',
  },
  {
    slug: 'accessories',
    label: 'Silk & Care',
    h1: 'Mulberry Silk & Care',
    title: 'Silk Hair Care & Wig Accessories | Mulberry Silk — Tanelia',
    description: 'Mulberry silk pouches, care kits, and atelier accessories to protect single-donor wigs, bundles, and extensions between wears.',
    intro: 'Mulberry silk and atelier care pieces that protect single-donor hair between wears.',
    category: 'accessories',
  },
  {
    slug: 'body-wave',
    label: 'Body Wave',
    h1: 'Body Wave Hair',
    title: 'Body Wave Hair | Single-Donor Wigs & Bundles — Tanelia',
    description: 'Body wave wigs and bundles in single-donor human hair — soft, brushed-out waves with natural movement and lasting hold.',
    intro: 'Soft, brushed-out body waves with natural movement — in wigs, bundles, and closures.',
    texture: 'Body Wave',
  },
  {
    slug: 'deep-wave',
    label: 'Deep Wave',
    h1: 'Deep Wave Hair',
    title: 'Deep Wave Hair | Single-Donor Wigs & Bundles — Tanelia',
    description: 'Deep wave wigs and bundles in single-donor hair — defined, glossy curls with enduring shape and natural bounce.',
    intro: 'Defined, glossy deep waves with enduring shape — in wigs, bundles, and closures.',
    texture: 'Deep Wave',
  },
  {
    slug: 'water-wave',
    label: 'Water Wave',
    h1: 'Water Wave Hair',
    title: 'Water Wave Hair | Single-Donor Wigs & Bundles — Tanelia',
    description: 'Water wave wigs and bundles in single-donor human hair — airy, fluid waves with a soft, natural shine.',
    intro: 'Airy, fluid water waves with a soft natural shine — in wigs, bundles, and closures.',
    texture: 'Water Wave',
  },
  {
    slug: 'straight',
    label: 'Straight',
    h1: 'Straight Hair',
    title: 'Straight Human Hair Wigs & Bundles | Single-Donor — Tanelia',
    description: 'Straight wigs and bundles in single-donor human hair — sleek, mirror-smooth lengths with natural density and movement.',
    intro: 'Sleek, mirror-smooth lengths with natural density and movement — in wigs, bundles, and closures.',
    texture: 'Straight',
  },
  {
    slug: 'curly',
    label: 'Curly',
    h1: 'Kinky Curly Hair',
    title: 'Kinky Curly Hair | Single-Donor Wigs & Bundles — Tanelia',
    description: 'Kinky curly wigs and bundles in single-donor human hair — full, springy coils with natural definition and softness.',
    intro: 'Full, springy coils with natural definition and softness — in wigs, bundles, and closures.',
    texture: 'Kinky Curly',
  },
  {
    slug: 'loose-wave',
    label: 'Loose Wave',
    h1: 'Loose Wave Hair',
    title: 'Loose Wave Hair | Single-Donor Wigs & Bundles — Tanelia',
    description: 'Loose wave wigs and bundles in single-donor human hair — relaxed, romantic waves with effortless movement.',
    intro: 'Relaxed, romantic waves with effortless movement — in wigs, bundles, and closures.',
    texture: 'Loose Wave',
  },
  {
    slug: 'new-arrivals',
    label: 'New Arrivals',
    h1: 'New Arrivals',
    title: 'New Arrivals | The Latest Tanelia Pieces — Tanelia',
    description: 'The newest Tanelia pieces — fresh single-donor wigs, bundles, frontals, and care, finished by hand and prepared in Oslo.',
    intro: 'The newest pieces from the atelier — released in considered, limited runs.',
    category: 'new-arrivals',
  },
  {
    slug: 'best-sellers',
    label: 'Best Sellers',
    h1: 'Best Sellers',
    title: 'Best Sellers | Most-Loved Tanelia Pieces — Tanelia',
    description: 'The most-loved Tanelia pieces — single-donor wigs, raw bundles, and lace closures chosen again and again.',
    intro: 'The pieces chosen again and again — proven textures, lengths, and lace.',
    category: 'best-sellers',
  },
];

export const collectionBySlug = (slug?: string | null): CollectionConfig | null =>
  COLLECTIONS.find((collection) => collection.slug === slug) || null;

export const CATEGORY_TO_COLLECTION: Partial<Record<CategoryType, string>> = {
  wigs: 'wigs',
  bundles: 'bundles',
  frontals: 'frontals',
  closures: 'closures',
  extensions: 'extensions',
  accessories: 'accessories',
  'new-arrivals': 'new-arrivals',
  'best-sellers': 'best-sellers',
};
