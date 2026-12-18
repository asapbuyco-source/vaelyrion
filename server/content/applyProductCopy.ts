// Applies the hand-written top-20 product copy to the catalog.
// Source: server/content/productCopy/top20.json
//
// Usage: npm run products:copy
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { supabase } from '../config/supabase.js';

interface ProductCopy {
  slug: string;
  description: string;
  details: string[];
  careInstructions: string[];
  seoDescription: string;
}

const main = async () => {
  const source = path.join(process.cwd(), 'server', 'content', 'productCopy', 'top20.json');
  const entries: ProductCopy[] = JSON.parse(fs.readFileSync(source, 'utf8'));
  let updated = 0;

  for (const entry of entries) {
    const { data, error } = await supabase
      .from('products')
      .update({
        description: entry.description,
        details: entry.details,
        care_instructions: entry.careInstructions,
        seo_description: entry.seoDescription,
        updated_at: new Date().toISOString(),
      })
      .eq('slug', entry.slug)
      .eq('status', 'active')
      .select('id, slug')
      .single();

    if (error || !data) {
      console.error(`[copy] FAILED ${entry.slug}: ${error?.message || 'not found'}`);
      continue;
    }
    updated++;
    console.log(`[copy] ${entry.slug}: ${entry.description.split(/\s+/).filter(Boolean).length} words`);
  }

  console.log(`[copy] Updated ${updated}/${entries.length} products.`);
  if (updated !== entries.length) process.exit(1);
};

main().catch((error) => {
  console.error('[copy] Fatal:', error?.message || error);
  process.exit(1);
});
