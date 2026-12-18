// Builds the Phase 0 intent-collection plan from live product data.
// Plan only — does not create routes or publish pages.
//
// Usage: npm run content:collections
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { supabase } from '../config/supabase.js';

interface Definition {
  slug: string;
  label: string;
  h1: string;
  targetKeyword: string;
  category: 'wigs' | 'bundles' | 'closures' | 'frontals' | 'extensions';
  test:
    | { kind: 'length'; inch: number }
    | { kind: 'texture'; values: string[] }
    | { kind: 'lace'; values: string[] }
    | { kind: 'colour'; pattern: string };
}

const DEFINITIONS: Definition[] = [
  { slug: 'hd-lace-wigs', label: 'HD Lace Wigs', h1: 'HD Lace Wigs', targetKeyword: 'hd lace wigs', category: 'wigs', test: { kind: 'lace', values: ['13x6 HD Lace'] } },
  { slug: 'transparent-lace-wigs', label: 'Transparent Lace Wigs', h1: 'Transparent Lace Wigs', targetKeyword: 'transparent lace wigs', category: 'wigs', test: { kind: 'lace', values: ['Transparent Lace'] } },
  { slug: 'body-wave-wigs', label: 'Body Wave Wigs', h1: 'Body Wave Wigs', targetKeyword: 'body wave wigs', category: 'wigs', test: { kind: 'texture', values: ['Body Wave'] } },
  { slug: '16-inch-wigs', label: '16 Inch Wigs', h1: '16 Inch Wigs', targetKeyword: '16 inch wigs', category: 'wigs', test: { kind: 'length', inch: 16 } },
  { slug: '18-inch-wigs', label: '18 Inch Wigs', h1: '18 Inch Wigs', targetKeyword: '18 inch wigs', category: 'wigs', test: { kind: 'length', inch: 18 } },
  { slug: '20-inch-wigs', label: '20 Inch Wigs', h1: '20 Inch Wigs', targetKeyword: '20 inch wigs', category: 'wigs', test: { kind: 'length', inch: 20 } },
  { slug: '22-inch-wigs', label: '22 Inch Wigs', h1: '22 Inch Wigs', targetKeyword: '22 inch wigs', category: 'wigs', test: { kind: 'length', inch: 22 } },
  { slug: '24-inch-wigs', label: '24 Inch Wigs', h1: '24 Inch Wigs', targetKeyword: '24 inch wigs', category: 'wigs', test: { kind: 'length', inch: 24 } },
  { slug: 'body-wave-bundles', label: 'Body Wave Bundles', h1: 'Body Wave Bundles', targetKeyword: 'body wave bundles', category: 'bundles', test: { kind: 'texture', values: ['Body Wave'] } },
  { slug: 'straight-bundles', label: 'Straight Bundles', h1: 'Straight Bundles', targetKeyword: 'straight hair bundles', category: 'bundles', test: { kind: 'texture', values: ['Straight'] } },
  { slug: 'loose-wave-bundles', label: 'Loose Wave Bundles', h1: 'Loose Wave Bundles', targetKeyword: 'loose wave bundles', category: 'bundles', test: { kind: 'texture', values: ['Loose Wave'] } },
  { slug: 'kinky-curly-bundles', label: 'Kinky Curly Bundles', h1: 'Kinky Curly Bundles', targetKeyword: 'kinky curly bundles', category: 'bundles', test: { kind: 'texture', values: ['Kinky Curly'] } },
  { slug: '14-inch-bundles', label: '14 Inch Bundles', h1: '14 Inch Bundles', targetKeyword: '14 inch hair bundles', category: 'bundles', test: { kind: 'length', inch: 14 } },
  { slug: '18-inch-bundles', label: '18 Inch Bundles', h1: '18 Inch Bundles', targetKeyword: '18 inch hair bundles', category: 'bundles', test: { kind: 'length', inch: 18 } },
  { slug: '20-inch-bundles', label: '20 Inch Bundles', h1: '20 Inch Bundles', targetKeyword: '20 inch hair bundles', category: 'bundles', test: { kind: 'length', inch: 20 } },
  { slug: '22-inch-bundles', label: '22 Inch Bundles', h1: '22 Inch Bundles', targetKeyword: '22 inch hair bundles', category: 'bundles', test: { kind: 'length', inch: 22 } },
  { slug: '26-inch-bundles', label: '26 Inch Bundles', h1: '26 Inch Bundles', targetKeyword: '26 inch hair bundles', category: 'bundles', test: { kind: 'length', inch: 26 } },
  { slug: 'blonde-bundles', label: 'Blonde Bundles', h1: 'Blonde Bundles', targetKeyword: 'blonde hair bundles', category: 'bundles', test: { kind: 'colour', pattern: 'blonde|613|honey' } },
  { slug: 'hd-lace-closures', label: 'HD Lace Closures', h1: 'HD Lace Closures', targetKeyword: 'hd lace closures', category: 'closures', test: { kind: 'lace', values: ['5x5 HD Closure'] } },
  { slug: 'transparent-lace-closures', label: 'Transparent Lace Closures', h1: 'Transparent Lace Closures', targetKeyword: 'transparent lace closures', category: 'closures', test: { kind: 'lace', values: ['Transparent Lace'] } },
  { slug: 'body-wave-closures', label: 'Body Wave Closures', h1: 'Body Wave Closures', targetKeyword: 'body wave closures', category: 'closures', test: { kind: 'texture', values: ['Body Wave'] } },
  { slug: 'kinky-curly-closures', label: 'Kinky Curly Closures', h1: 'Kinky Curly Closures', targetKeyword: 'kinky curly closures', category: 'closures', test: { kind: 'texture', values: ['Kinky Curly'] } },
  { slug: '13x4-hd-frontals', label: '13x4 HD Frontals', h1: '13x4 HD Lace Frontals', targetKeyword: '13x4 hd lace frontals', category: 'frontals', test: { kind: 'lace', values: ['13x4 HD Swiss Lace'] } },
  { slug: 'body-wave-frontals', label: 'Body Wave Frontals', h1: 'Body Wave Frontals', targetKeyword: 'body wave frontals', category: 'frontals', test: { kind: 'texture', values: ['Body Wave'] } },
];

const normal = (value: unknown): string => String(value || '').trim().toLowerCase();

const matches = (product: any, definition: Definition): boolean => {
  if (product.category !== definition.category) return false;
  const attributes = product.attributes || {};
  const test = definition.test;
  if (test.kind === 'length') {
    return (attributes.lengths || []).some((value: string) => parseInt(value, 10) === test.inch);
  }
  if (test.kind === 'texture') {
    return (attributes.textures || []).some((value: string) => test.values.map(normal).includes(normal(value)));
  }
  if (test.kind === 'lace') {
    return (attributes.laceTypes || []).some((value: string) => test.values.map(normal).includes(normal(value)));
  }
  if (test.kind === 'colour') {
    const regex = new RegExp(test.pattern, 'i');
    return (attributes.colors || []).some((value: string) => regex.test(String(value)));
  }
  return false;
};

const main = async () => {
  const { data, error } = await supabase
    .from('products')
    .select('slug, name, categories(slug), product_variants(attributes)')
    .eq('status', 'active')
    .order('slug');
  if (error) throw error;

  const products = (data || []).map((product: any) => ({
    slug: product.slug,
    name: product.name,
    category: product.categories?.slug || null,
    attributes: product.product_variants?.[0]?.attributes || {},
  }));

  const plan = DEFINITIONS.map((definition) => {
    const matched = products.filter((product) => matches(product, definition));
    const entry = {
      slug: definition.slug,
      label: definition.label,
      h1: definition.h1,
      targetKeyword: definition.targetKeyword,
      category: definition.category,
      filter: definition.test,
      productCount: matched.length,
      productSlugs: matched.map((product) => product.slug),
    };
    if (matched.length < 5) {
      throw new Error(`${definition.slug} has only ${matched.length} qualifying products (need at least 5)`);
    }
    return entry;
  });

  const outputDir = path.join(process.cwd(), 'server', 'content', 'collections');
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(
    path.join(outputDir, 'intent-collections.json'),
    `${JSON.stringify({ generatedAt: new Date().toISOString(), status: 'phase-0-plan', collections: plan }, null, 2)}\n`,
  );

  console.log(`[collections] Wrote ${plan.length} planned intent collections.`);
  for (const entry of plan) console.log(`[collections] ${String(entry.productCount).padStart(3)} products  ${entry.slug}`);
};

main().catch((error) => {
  console.error('[collections] Fatal:', error?.message || error);
  process.exit(1);
});
