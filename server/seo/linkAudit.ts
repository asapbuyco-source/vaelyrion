// Internal link audit: finds broken internal links and articles with no inbound
// links from other guides. Category hubs are counted as inbound because they
// link every article in their category (server-rendered).
//
// Usage: npm run seo:links
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { supabase } from '../config/supabase.js';
import { COLLECTIONS } from '../../src/data/collections.js';
import { JOURNAL_CATEGORIES } from '../../src/data/journalCategories.js';
import { COMPARISONS } from '../../src/data/comparisons.js';
import { PRODUCT_TRANSLATIONS, PRODUCT_LOCALES } from '../../src/data/productTranslations.js';

const REPORT_DIR = path.join(process.cwd(), 'server', 'seo', 'reports');

const STATIC_ROUTES = new Set([
  '/', '/shop', '/journal', '/about', '/faq', '/contact', '/size-guide', '/compare',
  '/shipping-policy', '/returns-policy', '/wishlist', '/checkout', '/tracking', '/account',
]);

const normalise = (url: string): string => {
  const clean = url.split('#')[0].split('?')[0];
  return clean.length > 1 ? clean.replace(/\/+$/, '') : clean;
};

const extractLinks = (content: string): string[] => {
  const links = new Set<string>();
  for (const match of content.matchAll(/\]\((\/[^)\s]+)\)/g)) links.add(match[1]);
  for (const match of content.matchAll(/href="(\/[^"]+)"/g)) links.add(match[1]);
  return [...links];
};

const main = async () => {
  const [{ data: articles, error: articleError }, { data: products, error: productError }] = await Promise.all([
    supabase.from('journal_articles').select('slug, title, content, category').eq('status', 'published'),
    supabase.from('products').select('slug').eq('status', 'active'),
  ]);
  if (articleError) throw articleError;
  if (productError) throw productError;

  const articleList = (articles || []) as Array<{ slug: string; title: string; content: string; category: string | null }>;
  const productList = (products || []) as Array<{ slug: string }>;

  const known = new Set<string>(STATIC_ROUTES);
  COLLECTIONS.forEach((collection) => known.add(`/collections/${collection.slug}`));
  COMPARISONS.forEach((comparison) => known.add(`/compare/${comparison.slug}`));
  JOURNAL_CATEGORIES.forEach((category) => known.add(`/journal/category/${category.slug}`));
  articleList.forEach((article) => known.add(`/journal/${article.slug}`));
  productList.forEach((product) => known.add(`/products/${product.slug}`));

  const activeProductSlugs = new Set(productList.map((product) => product.slug));
  const isKnownLocalizedProduct = (target: string): boolean => {
    const match = target.match(/^\/([a-z]{2})\/products\/([^/]+)$/);
    if (!match) return false;
    const [, locale, slug] = match;
    if (!(PRODUCT_LOCALES as readonly string[]).includes(locale)) return false;
    if (!activeProductSlugs.has(slug)) return false;
    return Boolean((PRODUCT_TRANSLATIONS as Record<string, Record<string, unknown>>)[slug]?.[locale]);
  };

  const broken: Array<{ source: string; url: string }> = [];
  const inbound = new Map<string, Set<string>>();
  articleList.forEach((article) => inbound.set(article.slug, new Set()));

  for (const article of articleList) {
    for (const link of extractLinks(article.content || '')) {
      const target = normalise(link);
      if (!known.has(target) && !isKnownLocalizedProduct(target)) {
        broken.push({ source: article.slug, url: link });
        continue;
      }
      const match = target.match(/^\/journal\/([^/]+)$/);
      if (match && match[1] !== article.slug) {
        inbound.get(match[1])?.add(article.slug);
      }
    }
  }

  const categorySet = new Set(JOURNAL_CATEGORIES.map((category) => category.category));
  const orphans = articleList
    .filter((article) => (inbound.get(article.slug)?.size || 0) === 0)
    .map((article) => ({
      slug: article.slug,
      title: article.title,
      category: article.category,
      coveredByCategoryHub: categorySet.has(article.category || ''),
    }));

  fs.mkdirSync(REPORT_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const report = {
    generatedAt: new Date().toISOString(),
    articles: articleList.length,
    products: productList.length,
    internalLinksChecked: articleList.reduce((sum, article) => sum + extractLinks(article.content || '').length, 0),
    brokenLinks: broken,
    orphans,
  };
  fs.writeFileSync(path.join(REPORT_DIR, `link-audit-${stamp}.json`), `${JSON.stringify(report, null, 2)}\n`);

  const lines = [
    `# Internal link audit — ${new Date().toISOString().slice(0, 10)}`,
    '',
    `- Articles: ${articleList.length}`,
    `- Active products: ${productList.length}`,
    `- Internal links checked: ${report.internalLinksChecked}`,
    `- Broken internal links: ${broken.length}`,
    `- Articles with no inbound content links: ${orphans.length} (${orphans.filter((orphan) => orphan.coveredByCategoryHub).length} are linked from a category hub)`,
    '',
    '## Broken links',
    ...(broken.length > 0 ? broken.map((entry) => `- \`${entry.url}\` in \`${entry.source}\``) : ['None.']),
    '',
    '## No inbound content links',
    ...(orphans.length > 0
      ? orphans.map((orphan) => `- ${orphan.slug}${orphan.coveredByCategoryHub ? ' (category hub inbound)' : ' — not covered by a category hub'}`)
      : ['None.']),
  ];
  fs.writeFileSync(path.join(REPORT_DIR, `link-audit-${stamp}.md`), `${lines.join('\n')}\n`);

  console.log(`[links] ${articleList.length} articles, ${report.internalLinksChecked} internal links, ${broken.length} broken, ${orphans.length} with no content inbound.`);
  console.log(`[links] Report: server/seo/reports/link-audit-${stamp}.md`);
  if (broken.length > 0) process.exitCode = 1;
};

main().catch((error) => {
  console.error('[links] Fatal:', error?.message || error);
  process.exit(1);
});
