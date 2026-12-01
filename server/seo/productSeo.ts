// Generates keyword-rich product SEO titles and descriptions for every active
// product, based on the product name, category and first variant texture.
//
// Usage: npm run seo:products
import 'dotenv/config';
import { supabase } from '../config/supabase.js';

const CATEGORY_LABELS: Record<string, string> = {
  wigs: 'HD Lace Wig',
  bundles: 'Raw Hair Bundle',
  frontals: 'HD Lace Frontal',
  closures: 'HD Lace Closure',
  extensions: 'Clip-In Extensions',
  accessories: 'Hair Care',
};

const clamp = (value: string, max: number): string =>
  value.length <= max ? value : `${value.slice(0, max - 1).trimEnd()}…`;

const main = async () => {
  const { data, error } = await supabase
    .from('products')
    .select('id, name, slug, description, seo_title, seo_description, categories(name, slug), product_variants(attributes)')
    .eq('status', 'active');

  if (error) throw error;
  const products = data || [];
  console.log(`[seo] Updating SEO fields for ${products.length} active products.`);

  let updated = 0;
  const failures: string[] = [];

  for (const product of products as any[]) {
    const categorySlug = String(product.categories?.slug || 'wigs');
    const categoryLabel = CATEGORY_LABELS[categorySlug] || 'Single-Donor Hair';
    const attributes = (Array.isArray(product.product_variants) ? product.product_variants[0]?.attributes : null) || {};
    const texture = Array.isArray(attributes.textures) ? String(attributes.textures[0] || '') : '';

    const keywordPart = [texture, categoryLabel].filter(Boolean).join(' ');
    const longTitle = `${product.name} — ${keywordPart} | Tanelia`;
    const shortTitle = `${product.name} — ${categoryLabel} | Tanelia`;
    const seoTitle = clamp(longTitle.length <= 60 ? longTitle : shortTitle, 60);

    const description = `${product.name}${texture ? ` in ${texture}` : ''}: a ${categoryLabel.toLowerCase()} in single-donor, cuticle-aligned hair. Hand-finished and prepared in Oslo.`;
    const seoDescription = clamp(description, 160);

    const { error: updateError } = await supabase
      .from('products')
      .update({ seo_title: seoTitle, seo_description: seoDescription })
      .eq('id', product.id);

    if (updateError) failures.push(`${product.slug}: ${updateError.message}`);
    else updated++;
  }

  console.log(`[seo] Updated ${updated}/${products.length}.`);
  if (failures.length > 0) {
    failures.slice(0, 10).forEach((failure) => console.error(`  ${failure}`));
    process.exit(1);
  }
};

main().catch((error) => {
  console.error('[seo] Fatal:', error?.message || error);
  process.exit(1);
});
