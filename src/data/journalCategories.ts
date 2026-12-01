export interface JournalCategoryConfig {
  slug: string;
  label: string;
  category: string;
  title: string;
  description: string;
  intro: string;
}

// Indexable journal hubs. Category values match journal_articles.category.
export const JOURNAL_CATEGORIES: JournalCategoryConfig[] = [
  {
    slug: 'guides',
    label: 'Guides',
    category: 'Journal',
    title: 'Hair Guides & Journal | Care, Sourcing & Styling — Tanelia',
    description: 'Practical guides on single-donor hair, HD lace, wig care, textures and buying decisions, written by the Tanelia atelier.',
    intro: 'Practical guides on hair quality, lace, texture and care — written to answer the question before you buy.',
  },
  {
    slug: 'editorial',
    label: 'Editorial',
    category: 'Editorial',
    title: 'Tanelia Editorial | Sourcing, Craft & Hair Quality',
    description: 'Stories and explainers on single-donor sourcing, cuticle alignment, lace construction and the Tanelia standard.',
    intro: 'Long-form stories on sourcing, craft and the details that separate considered hair from the ordinary.',
  },
  {
    slug: 'styling',
    label: 'Styling',
    category: 'Styling Masterclass',
    title: 'Styling Masterclass | Lace, Textures & Installations — Tanelia',
    description: 'Styling guides for HD lace, body wave, deep wave, frontals and closures — how to choose, install and wear each finish.',
    intro: 'Texture, lace and installation guidance from the atelier — for the decisions that shape the finished look.',
  },
  {
    slug: 'care',
    label: 'Care',
    category: 'Care Guide',
    title: 'Hair Care Guides | Wigs, Bundles & Extensions — Tanelia',
    description: 'Care routines for single-donor wigs, bundles and extensions: washing, drying, storing and protecting the hairline.',
    intro: 'Simple, repeatable routines that keep single-donor hair soft, aligned and ready to wear.',
  },
];

export const journalCategoryBySlug = (slug?: string | null): JournalCategoryConfig | null =>
  JOURNAL_CATEGORIES.find((category) => category.slug === slug) || null;
