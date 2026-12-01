// Renders contact sheets for the final cover pool so bad crops can be spotted.
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const REPORT_DIR = path.join(process.cwd(), 'server', 'media', 'reports');

const main = async () => {
  const pool: Array<{ file: string; slug: string; category: string; kind: string }> = JSON.parse(
    fs.readFileSync(path.join(REPORT_DIR, 'cover-pool.json'), 'utf8'),
  );

  const tileW = 240;
  const tileH = 150;
  const cols = 6;
  const perSheet = 60;
  const tiles: Buffer[] = [];

  for (let i = 0; i < pool.length; i++) {
    const item = pool[i];
    try {
      const tile = await sharp(path.join(process.cwd(), 'public', item.file))
        .resize(tileW, tileH, { fit: 'cover' })
        .jpeg({ quality: 78 })
        .toBuffer();
      const label = Buffer.from(
        `<svg width="${tileW}" height="24"><rect width="${tileW}" height="24" fill="rgba(0,0,0,0.72)"/><text x="6" y="17" font-family="Arial" font-size="12" fill="#fff">${i + 1} · ${item.kind[0]} · ${item.slug.replace('tanelia-', '').slice(0, 26)}</text></svg>`,
      );
      tiles.push(
        await sharp(tile)
          .composite([{ input: label, top: tileH - 24, left: 0 }])
          .toBuffer(),
      );
    } catch {
      tiles.push(await sharp({ create: { width: tileW, height: tileH, channels: 3, background: '#333' } }).jpeg().toBuffer());
    }
  }

  for (let sheet = 0; sheet * perSheet < tiles.length; sheet++) {
    const slice = tiles.slice(sheet * perSheet, (sheet + 1) * perSheet);
    const rows = Math.ceil(slice.length / cols);
    const composites = slice.map((buffer, idx) => ({
      input: buffer,
      left: (idx % cols) * tileW,
      top: Math.floor(idx / cols) * tileH,
    }));
    const output = await sharp({
      create: { width: cols * tileW, height: rows * tileH, channels: 3, background: '#111' },
    })
      .composite(composites)
      .jpeg({ quality: 85 })
      .toBuffer();
    const file = path.join(REPORT_DIR, `pool-sheet-${sheet + 1}.jpg`);
    fs.writeFileSync(file, output);
    console.log(file);
  }
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
