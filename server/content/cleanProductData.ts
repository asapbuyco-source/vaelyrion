// Phase 0 product data cleanup.
//
// Safe corrections only:
//  - remove impossible length options above 32 inches (44"/47" were present)
//  - sort length options numerically
//  - correct the colour list on the two platinum-blonde wigs (they listed Jet Black)
//
// Usage: npm run products:clean
import 'dotenv/config';
import { supabase } from '../config/supabase.js';

const MAX_LENGTH_INCHES = 32;

const PLATINUM_SLUGS = new Set([
  'tanelia-pomme-platinum-blonde',
  'tanelia-mirya-platinum-blonde',
]);

const sortLengths = (values: unknown): { lengths: string[]; removed: string[] } => {
  const list = Array.isArray(values) ? values.map(String) : [];
  const removed: string[] = [];
  const kept = new Set<number>();
  const nonNumeric = new Set<string>();
  for (const value of list) {
    const numeric = parseInt(value, 10);
    if (Number.isNaN(numeric)) {
      nonNumeric.add(value);
      continue;
    }
    if (numeric > MAX_LENGTH_INCHES) {
      removed.push(value);
      continue;
    }
    kept.add(numeric);
  }
  return {
    lengths: [...[...kept].sort((a, b) => a - b).map((n) => `${n} inch`), ...nonNumeric],
    removed,
  };
};

const main = async () => {
  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, slug, categories(slug), product_variants(id, attributes)')
    .eq('status', 'active');
  if (error) throw error;

  let variantsUpdated = 0;
  const changes: Array<Record<string, unknown>> = [];

  for (const product of products || []) {
    for (const variant of (product as any).product_variants || []) {
      const attributes = { ...(variant.attributes || {}) } as Record<string, any>;
      const before = JSON.stringify(attributes);

      if (Array.isArray(attributes.lengths)) {
        const { lengths, removed } = sortLengths(attributes.lengths);
        attributes.lengths = lengths;
        if (removed.length) changes.push({ product: product.slug, field: 'lengths', removed });
      }

      if (PLATINUM_SLUGS.has(product.slug) && Array.isArray(attributes.colors)) {
        const beforeColors = [...attributes.colors];
        attributes.colors = ['Platinum Blonde'];
        if (JSON.stringify(beforeColors) !== JSON.stringify(attributes.colors)) {
          changes.push({ product: product.slug, field: 'colors', before: beforeColors, after: attributes.colors });
        }
      }

      if (JSON.stringify(attributes) !== before) {
        const { error: updateError } = await supabase
          .from('product_variants')
          .update({ attributes })
          .eq('id', variant.id);
        if (updateError) throw updateError;
        variantsUpdated++;
      }
    }
  }

  console.log(`[clean] Updated ${variantsUpdated} variant(s) across ${products?.length || 0} active products.`);
  for (const change of changes) console.log(`[clean] ${JSON.stringify(change)}`);
};

main().catch((error) => {
  console.error('[clean] Fatal:', error?.message || error);
  process.exit(1);
});
