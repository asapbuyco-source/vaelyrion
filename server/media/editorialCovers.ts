// Builds editorial cover images from the owned product photography.
// Crops to 16:10 from the top (removing supplier price banners at the bottom)
// and writes WebP files to public/journal-covers.
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { supabase } from '../config/supabase.js';

const OUT_DIR = path.join(process.cwd(), 'public', 'journal-covers');
const REPORT_DIR = path.join(process.cwd(), 'server', 'media', 'reports');

const main = async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(REPORT_DIR, { recursive: true });

  const { data, error } = await supabase
    .from('products')
    .select('id, name, slug, category_id, categories(slug), product_images(image_url, sort_order)')
    .eq('status', 'active');
  if (error) throw error;

  const items = (data || [])
    .map((product: any) => {
      const images = (product.product_images || [])
        .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
        .map((image: any) => image.image_url)
        .filter(Boolean);
      return { slug: product.slug, name: product.name, category: product.categories?.slug || 'wigs', image: images[0] };
    })
    .filter((item) => item.image && item.image.includes('/product-images/'));

  console.log(`[covers] ${items.length} products with storage images.`);

  const tiles: Array<{ index: number; slug: string; name: string; category: string; buffer: Buffer }> = [];
  const saved: Array<{ index: number; slug: string; name: string; category: string; file: string }> = [];

  for (let index = 0; index < Math.min(items.length, 40); index++) {
    const item = items[index];
    try {
      const response = await fetch(item.image);
      if (!response.ok) continue;
      const buffer = Buffer.from(await response.arrayBuffer());
      const cover = await sharp(buffer, { failOn: 'none' })
        .resize(1200, 750, { fit: 'cover', position: 'north' })
        .webp({ quality: 82, effort: 4 })
        .toBuffer();

      const file = path.join(OUT_DIR, `${item.slug}.webp`);
      fs.writeFileSync(file, cover);
      saved.push({ index: index + 1, slug: item.slug, name: item.name, category: item.category, file: `/journal-covers/${item.slug}.webp` });

      const tile = await sharp(cover).resize(300, 188, { fit: 'cover' }).jpeg({ quality: 80 }).toBuffer();
      const label = Buffer.from(`<svg width="300" height="34"><rect width="300" height="34" fill="rgba(0,0,0,0.7)"/><text x="10" y="23" font-family="Arial" font-size="18" fill="#fff">${index + 1} · ${item.category}</text></svg>`);
      const composite = await sharp(tile).composite([{ input: label, top: 154, left: 0 }]).toBuffer();
      tiles.push({ index: index + 1, slug: item.slug, name: item.name, category: item.category, buffer: composite });
    } catch (err: any) {
      console.warn(`[covers] ${item.slug}: ${err?.message || err}`);
    }
  }

  const cols = 4;
  const rows = Math.ceil(tiles.length / cols);
  const sheet = sharp({ create: { width: cols * 300, height: rows * 188, channels: 3, background: '#111111' } });
  const composites = tiles.map((tile, idx) => ({ input: tile.buffer, left: (idx % cols) * 300, top: Math.floor(idx / cols) * 188 }));
  fs.writeFileSync(path.join(REPORT_DIR, 'covers-contact.jpg'), await sheet.composite(composites).jpeg({ quality: 85 }).toBuffer());
  fs.writeFileSync(path.join(REPORT_DIR, 'covers-map.json'), JSON.stringify(saved, null, 2));

  console.log(`[covers] Wrote ${saved.length} covers to public/journal-covers.`);
  console.log(`[covers] Contact sheet: server/media/reports/covers-contact.jpg`);
};

main().catch((error) => { console.error('[covers] Fatal:', error?.message || error); process.exit(1); });
