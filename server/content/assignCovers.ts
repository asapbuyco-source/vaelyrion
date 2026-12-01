// Assigns varied editorial covers to every published article and creates
// portrait crops for the homepage/About sections.
//
// Usage: npm run media:covers
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { supabase } from '../config/supabase.js';

const REPORT_DIR = path.join(process.cwd(), 'server', 'media', 'reports');
const CONTENT_DIR = path.join(process.cwd(), 'server', 'content');
const EDITORIAL_DIR = path.join(process.cwd(), 'public', 'editorial');

interface PoolEntry {
  file: string;
  slug: string;
  category: string;
  kind: 'editorial' | 'technical';
}

// Deterministic shuffle so builds are reproducible but adjacent articles do
// not receive photos of the same product.
const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
};

const shuffle = <T>(items: T[], seed: number): T[] => {
  const random = mulberry32(seed);
  const output = [...items];
  for (let index = output.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [output[index], output[swap]] = [output[swap], output[index]];
  }
  return output;
};

const main = async () => {
  const pool: PoolEntry[] = JSON.parse(fs.readFileSync(path.join(REPORT_DIR, 'cover-pool.json'), 'utf8'));
  const editorialPool = shuffle(pool.filter((entry) => entry.kind === 'editorial'), 11);
  const technicalPool = shuffle(pool.filter((entry) => entry.kind === 'technical'), 23);

  if (!editorialPool.length || !technicalPool.length) {
    throw new Error('Cover pool is empty. Run server/media/buildCoverPool.ts first.');
  }

  const { data, error } = await supabase
    .from('journal_articles')
    .select('id, slug, title, category')
    .eq('status', 'published')
    .order('slug', { ascending: true });
  if (error) throw error;

  const articles = (data || []) as Array<{ id: string; slug: string; title: string; category: string | null }>;
  const assignment = new Map<string, string>();
  let editorialCount = 0;
  let technicalCount = 0;

  for (const article of articles) {
    const isTechnical = /closure|frontal|bundle|weft|lace/i.test(`${article.slug} ${article.title}`);
    const pool = isTechnical ? technicalPool : editorialPool;
    const index = isTechnical ? technicalCount++ : editorialCount++;
    const cover = pool[index % pool.length];
    if (!cover) continue;
    assignment.set(article.slug, cover.file);
    const { error: updateError } = await supabase
      .from('journal_articles')
      .update({ cover_image_url: cover.file })
      .eq('id', article.id);
    if (updateError) console.error(`[covers] ${article.slug}: ${updateError.message}`);
  }

  // Keep the content JSON in sync so future publishes do not reset covers.
  let jsonUpdated = 0;
  for (const file of fs.readdirSync(CONTENT_DIR).filter((name) => name.endsWith('.json'))) {
    const fullPath = path.join(CONTENT_DIR, file);
    const entries = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    let changed = false;
    for (const entry of entries) {
      const cover = assignment.get(entry.slug);
      if (cover && entry.coverImage !== cover) {
        entry.coverImage = cover;
        changed = true;
        jsonUpdated++;
      }
    }
    if (changed) fs.writeFileSync(fullPath, `${JSON.stringify(entries, null, 2)}\n`);
  }

  // Portrait crops for the homepage and About page.
  fs.mkdirSync(EDITORIAL_DIR, { recursive: true });
  const portraits: Array<{ file: string; slug: string }> = [
    { file: 'hero.webp', slug: 'tanelia-opaline-deep-wave' },
    { file: 'story.webp', slug: 'tanelia-honorine-bone-straight' },
    { file: 'origin.webp', slug: 'tanelia-fleur-bone-straight' },
    { file: 'lace.webp', slug: 'tanelia-camille-hd-closure' },
  ];

  const { data: products } = await supabase
    .from('products')
    .select('slug, product_images(image_url, sort_order)')
    .in('slug', portraits.map((portrait) => portrait.slug));

  for (const portrait of portraits) {
    const product = (products || []).find((entry: any) => entry.slug === portrait.slug);
    const images = (product?.product_images || [])
      .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
      .map((image: any) => image.image_url)
      .filter(Boolean);
    if (!images[0]) continue;
    try {
      const response = await fetch(images[0]);
      if (!response.ok) continue;
      const buffer = Buffer.from(await response.arrayBuffer());
      const output = await sharp(buffer, { failOn: 'none' })
        .resize(1000, 1250, { fit: 'cover', position: 'north' })
        .webp({ quality: 84, effort: 4 })
        .toBuffer();
      fs.writeFileSync(path.join(EDITORIAL_DIR, portrait.file), output);
    } catch (error: any) {
      console.warn(`[covers] portrait ${portrait.file}: ${error?.message || error}`);
    }
  }

  console.log(`[covers] Assigned ${assignment.size}/${articles.length} article covers (${editorialCount} editorial, ${technicalCount} technical).`);
  console.log(`[covers] ${editorialPool.length} editorial and ${technicalPool.length} technical covers in rotation.`);
  console.log(`[covers] Updated ${jsonUpdated} JSON cover entries. Portrait crops written to public/editorial.`);
};

main().catch((error) => {
  console.error('[covers] Fatal:', error?.message || error);
  process.exit(1);
});
