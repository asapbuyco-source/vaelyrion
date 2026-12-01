// Builds contact sheets of secondary product images so clean editorial
// shots can be curated for journal covers. Output goes to server/media/reports.
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { supabase } from '../config/supabase.js';

const REPORT_DIR = path.join(process.cwd(), 'server', 'media', 'reports');

const main = async () => {
  fs.mkdirSync(REPORT_DIR, { recursive: true });

  const { data, error } = await supabase
    .from('products')
    .select('slug, name, categories(slug), product_images(image_url, sort_order)')
    .eq('status', 'active');
  if (error) throw error;

  const candidates: Array<{ slug: string; category: string; url: string; index: number }> = [];
  for (const product of data || []) {
    const images = (product.product_images || [])
      .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
      .map((image: any) => image.image_url)
      .filter(Boolean);
    for (let index = 1; index < images.length; index++) {
      if (!images[index].includes('/product-images/')) continue;
      candidates.push({
        slug: product.slug,
        category: (product.categories as any)?.slug || 'wigs',
        url: images[index],
        index,
      });
    }
  }

  console.log(`[sheet] ${candidates.length} secondary images`);

  const tileW = 240;
  const tileH = 160;
  const cols = 6;
  const rows = 16;
  const perSheet = cols * rows;
  const picked = candidates.slice(0, perSheet * 2);
  const tiles: Array<{ buffer: Buffer; label: string }> = [];

  for (let i = 0; i < picked.length; i++) {
    const item = picked[i];
    try {
      const response = await fetch(item.url);
      if (!response.ok) continue;
      const buffer = Buffer.from(await response.arrayBuffer());
      const tile = await sharp(buffer, { failOn: 'none' })
        .resize(tileW, tileH, { fit: 'cover', position: 'north' })
        .jpeg({ quality: 78 })
        .toBuffer();
      const text = `${i + 1} · ${item.slug.replace('tanelia-', '')}`.slice(0, 34);
      const label = Buffer.from(
        `<svg width="${tileW}" height="26"><rect width="${tileW}" height="26" fill="rgba(0,0,0,0.72)"/><text x="6" y="18" font-family="Arial" font-size="13" fill="#fff">${text}</text></svg>`,
      );
      const composite = await sharp(tile)
        .composite([{ input: label, top: tileH - 26, left: 0 }])
        .toBuffer();
      tiles.push({ buffer: composite, label: text });
    } catch {}
  }

  for (let sheet = 0; sheet < 2; sheet++) {
    const slice = tiles.slice(sheet * perSheet, (sheet + 1) * perSheet);
    if (!slice.length) continue;
    const sheetRows = Math.ceil(slice.length / cols);
    const canvas = sharp({
      create: { width: cols * tileW, height: sheetRows * tileH, channels: 3, background: '#111111' },
    });
    const composites = slice.map((tile, idx) => ({
      input: tile.buffer,
      left: (idx % cols) * tileW,
      top: Math.floor(idx / cols) * tileH,
    }));
    const output = await canvas.composite(composites).jpeg({ quality: 85 }).toBuffer();
    const file = path.join(REPORT_DIR, `secondary-sheet-${sheet + 1}.jpg`);
    fs.writeFileSync(file, output);
    console.log(file);
  }

  fs.writeFileSync(
    path.join(REPORT_DIR, 'secondary-map.json'),
    JSON.stringify(
      picked.map((item, idx) => ({ ...item, sheetIndex: idx + 1 })),
      null,
      2,
    ),
  );
};

main().catch((error) => {
  console.error('[sheet] Fatal:', error?.message || error);
  process.exit(1);
});
