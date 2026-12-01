// Builds a curated pool of journal cover images from owned product photography.
//
// - Keeps clean primary product shots already cropped by editorialCovers.ts
// - Downloads curated secondary angles and crops them to 1200x750 from the top
//   so supplier price banners at the bottom are removed
// - Writes server/media/reports/cover-pool.json for assignCovers.ts
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const REPORT_DIR = path.join(process.cwd(), 'server', 'media', 'reports');
const OUT_DIR = path.join(process.cwd(), 'public', 'journal-covers');

// Primary product shots (index from covers-map.json) that are clean portraits
// or product-only frames without supplier text.
const PRIMARY_EDITORIAL = [3, 4, 5, 7, 10, 12, 13, 15, 16, 17, 18, 19, 21, 22, 23, 25, 30, 33, 36, 37, 40];
const PRIMARY_TECHNICAL = [27, 28, 31, 32, 34, 35, 39];

// Secondary angles (sheet index from secondary-sheet-1/2.jpg). Curated visually.
const SECONDARY_EDITORIAL = [
  4, 6, 8, 12, 13, 21, 23, 24, 26, 29, 33, 35, 37, 40, 44, 48, 55, 56, 62, 63, 67, 69, 73, 77, 79, 82, 87, 89, 93, 95,
  98, 99, 106, 107, 110, 111, 114, 115, 117, 118, 120, 122, 124, 130, 131, 133, 134, 138, 139, 142, 143, 144, 146, 147,
  148, 151, 154, 157, 158, 161, 162, 165, 166, 167, 172, 173, 175, 176, 179, 180, 183, 184, 185, 189, 191,
];
const SECONDARY_TECHNICAL = [
  100, 104, 108, 112, 121, 126, 129, 132, 136, 140, 145, 155, 159, 163, 168, 171, 174, 177, 181, 186,
];

interface CoverEntry {
  index: number;
  slug: string;
  name: string;
  category: string;
  file: string;
}

interface SecondaryEntry {
  index: number;
  slug: string;
  category: string;
  url: string;
}

const main = async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const primary: CoverEntry[] = JSON.parse(fs.readFileSync(path.join(REPORT_DIR, 'covers-map.json'), 'utf8'));
  const secondary: SecondaryEntry[] = JSON.parse(fs.readFileSync(path.join(REPORT_DIR, 'secondary-map.json'), 'utf8'));

  const primaryByIndex = new Map(primary.map((entry) => [entry.index, entry]));
  const pool: Array<{ file: string; slug: string; category: string; kind: 'editorial' | 'technical' }> = [];

  for (const index of PRIMARY_EDITORIAL) {
    const entry = primaryByIndex.get(index);
    if (!entry) continue;
    pool.push({ file: entry.file, slug: entry.slug, category: entry.category, kind: 'editorial' });
  }
  for (const index of PRIMARY_TECHNICAL) {
    const entry = primaryByIndex.get(index);
    if (!entry) continue;
    pool.push({ file: entry.file, slug: entry.slug, category: entry.category, kind: 'technical' });
  }

  const jobs = [
    ...SECONDARY_EDITORIAL.map((index) => ({ index, kind: 'editorial' as const })),
    ...SECONDARY_TECHNICAL.map((index) => ({ index, kind: 'technical' as const })),
  ];

  let written = 0;
  for (const job of jobs) {
    const entry = secondary[job.index - 1];
    if (!entry) {
      console.warn(`[pool] missing secondary index ${job.index}`);
      continue;
    }
    const file = `/journal-covers/${entry.slug}-${job.index}.webp`;
    const output = path.join(process.cwd(), 'public', file);
    try {
      if (!fs.existsSync(output)) {
        const response = await fetch(entry.url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const buffer = Buffer.from(await response.arrayBuffer());
        const cover = await sharp(buffer, { failOn: 'none' })
          .resize(1200, 750, { fit: 'cover', position: 'north' })
          .webp({ quality: 80, effort: 4 })
          .toBuffer();
        fs.writeFileSync(output, cover);
        written++;
      }
      pool.push({ file, slug: entry.slug, category: entry.category, kind: job.kind });
    } catch (error: any) {
      console.warn(`[pool] ${entry.slug} #${job.index}: ${error?.message || error}`);
    }
  }

  fs.writeFileSync(path.join(REPORT_DIR, 'cover-pool.json'), JSON.stringify(pool, null, 2));
  const editorial = pool.filter((entry) => entry.kind === 'editorial').length;
  const technical = pool.filter((entry) => entry.kind === 'technical').length;
  console.log(`[pool] ${pool.length} covers (${editorial} editorial, ${technical} technical), ${written} new files written.`);
};

main().catch((error) => {
  console.error('[pool] Fatal:', error?.message || error);
  process.exit(1);
});
