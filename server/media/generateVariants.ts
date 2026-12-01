// Generates 640w and 1080w WebP variants for every product image already stored
// in Supabase Storage, so the storefront can serve responsive srcset images.
//
// Usage: npm run media:variants
import 'dotenv/config';
import sharp from 'sharp';
import { supabase } from '../config/supabase.js';

const BUCKET = 'product-images';
const WIDTHS = [640, 1080];
const CONCURRENCY = 2;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Supabase Storage rate-limits bursts; retry 429/5xx with backoff.
const fetchWithRetry = async (url: string, init?: RequestInit, attempts = 5): Promise<Response> => {
  let response = await fetch(url, init);
  for (let attempt = 1; attempt <= attempts; attempt++) {
    if (response.status !== 429 && response.status < 500) return response;
    await sleep(800 * attempt);
    response = await fetch(url, init);
  }
  return response;
};

const uploadWithRetry = async (path: string, buffer: Buffer): Promise<string | null> => {
  for (let attempt = 1; attempt <= 5; attempt++) {
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, buffer, { contentType: 'image/webp', upsert: true, cacheControl: '31536000' });
    if (!error) return null;
    if (!/too many connections|429|rate|timeout/i.test(error.message)) return error.message;
    await sleep(800 * attempt);
  }
  return 'upload retries exhausted';
};

interface ImageRow {
  id: string;
  image_url: string;
}

const fetchRows = async (): Promise<ImageRow[]> => {
  const rows: ImageRow[] = [];
  const pageSize = 1000;
  let from = 0;

  while (true) {
    const { data, error } = await supabase
      .from('product_images')
      .select('id, image_url')
      .like('image_url', `%/storage/v1/object/public/${BUCKET}/%.webp`)
      .order('id', { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) throw new Error(error.message);
    if (!data || data.length === 0) break;
    rows.push(...(data as ImageRow[]));
    if (data.length < pageSize) break;
    from += pageSize;
  }

  return rows;
};

const variantUrl = (url: string, width: number): string =>
  url.replace(/\.webp$/i, `-${width}.webp`);

const processImage = async (url: string): Promise<{ created: number; skipped: number; error?: string }> => {
  const missing: number[] = [];

  for (const width of WIDTHS) {
    try {
      const head = await fetchWithRetry(variantUrl(url, width), { method: 'HEAD' }, 3);
      if (!head.ok) missing.push(width);
    } catch {
      missing.push(width);
    }
  }

  if (missing.length === 0) return { created: 0, skipped: WIDTHS.length };

  const source = await fetchWithRetry(url);
  if (!source.ok) return { created: 0, skipped: 0, error: `source ${source.status}` };
  const buffer = Buffer.from(await source.arrayBuffer());

  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const markerIndex = url.indexOf(marker);
  if (markerIndex === -1) return { created: 0, skipped: 0, error: 'not a storage URL' };
  const storagePath = decodeURIComponent(url.slice(markerIndex + marker.length));
  const basePath = storagePath.replace(/\.webp$/i, '');

  let created = 0;
  for (const width of missing) {
    try {
      const output = await sharp(buffer, { failOn: 'none' })
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 78, effort: 4 })
        .toBuffer();

      const uploadError = await uploadWithRetry(`${basePath}-${width}.webp`, output);
      if (uploadError) return { created, skipped: WIDTHS.length - missing.length, error: uploadError };
      created++;
    } catch (error: any) {
      return { created, skipped: WIDTHS.length - missing.length, error: error?.message || 'variant failed' };
    }
  }

  return { created, skipped: WIDTHS.length - missing.length };
};

const runPool = async (urls: string[]) => {
  let cursor = 0;
  const stats = { created: 0, skipped: 0, errors: 0 };

  const runners = Array.from({ length: Math.min(CONCURRENCY, urls.length) }, async () => {
    while (cursor < urls.length) {
      const index = cursor++;
      const result = await processImage(urls[index]);
      stats.created += result.created;
      stats.skipped += result.skipped;
      if (result.error) {
        stats.errors++;
        console.warn(`[variants] ${urls[index]} — ${result.error}`);
      }
      if ((index + 1) % 50 === 0) {
        console.log(`[variants] ${index + 1}/${urls.length} processed… (created=${stats.created} errors=${stats.errors})`);
      }
    }
  });

  await Promise.all(runners);
  return stats;
};

const main = async () => {
  const rows = await fetchRows();
  const urls = [...new Set(rows.map((row) => row.image_url).filter(Boolean))];
  console.log(`[variants] ${rows.length} rows, ${urls.length} unique storage images.`);

  const stats = await runPool(urls);
  console.log(`\n[variants] Created ${stats.created} variant(s); ${stats.skipped} already existed; ${stats.errors} error(s).`);
  if (stats.errors > 0) process.exitCode = 1;
};

main().catch((error) => {
  console.error('[variants] Fatal:', error?.message || error);
  process.exit(1);
});
