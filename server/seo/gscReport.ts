// Builds a segmented Search Console performance report from an unzipped
// GSC "Performance on Search" export.
//
// Usage:
//   npm run seo:gsc -- <path-to-unzipped-gsc-export-folder>
//
// Reads Chart.csv, Pages.csv and Countries.csv when present and writes a
// markdown report to server/seo/reports/.
import fs from 'fs';
import path from 'path';

const LOCALES = ['no', 'sv', 'da', 'de', 'fr', 'es', 'it'];

const parseCsv = (text: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const clean = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];
    if (quoted) {
      if (char === '"') {
        if (clean[i + 1] === '"') { cell += '"'; i++; }
        else quoted = false;
      } else cell += char;
      continue;
    }
    if (char === '"') { quoted = true; continue; }
    if (char === ',') { row.push(cell); cell = ''; continue; }
    if (char === '\n' || char === '\r') {
      if (char === '\r' && clean[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((value) => value !== '')) rows.push(row);
      row = [];
      continue;
    }
    cell += char;
  }
  if (cell !== '' || row.length > 0) { row.push(cell); if (row.some((value) => value !== '')) rows.push(row); }
  return rows;
};

const parseObjects = (filePath: string): Record<string, string>[] => {
  const rows = parseCsv(fs.readFileSync(filePath, 'utf8'));
  if (rows.length < 2) return [];
  const headers = rows[0];
  return rows.slice(1).map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((header, index) => { obj[header] = row[index] ?? ''; });
    return obj;
  });
};

const num = (value: string | undefined): number => Number(String(value || '0').replace(/%/g, '').replace(/,/g, '')) || 0;

const pageGroup = (url: string): string => {
  let pathname = url;
  try { pathname = new URL(url).pathname; } catch { /* keep raw */ }
  const localePattern = new RegExp(`^/(${LOCALES.join('|')})(?=/|$)`);
  const clean = pathname.replace(localePattern, '');
  if (/^\/products\//.test(clean)) return 'products';
  if (/^\/collections\//.test(clean)) return 'collections';
  if (/^\/journal\//.test(clean)) return 'journal';
  return 'other';
};

const pct = (value: number): string => `${value.toFixed(2)}%`;

const main = () => {
  const sourceDir = process.argv[2];
  if (!sourceDir) {
    console.error('Usage: npm run seo:gsc -- <unzipped-gsc-export-folder>');
    process.exit(1);
  }
  const chartPath = path.join(sourceDir, 'Chart.csv');
  const pagesPath = path.join(sourceDir, 'Pages.csv');
  if (!fs.existsSync(chartPath) || !fs.existsSync(pagesPath)) {
    console.error('Chart.csv and Pages.csv are required in the export folder.');
    process.exit(1);
  }

  const chartRows = parseObjects(chartPath).map((row) => ({
    date: row.Date,
    clicks: num(row.Clicks),
    impressions: num(row.Impressions),
    position: num(row.Position),
  }));
  const pages = parseObjects(pagesPath).map((row) => ({
    url: row['Top pages'] || row['Page'] || '',
    clicks: num(row.Clicks),
    impressions: num(row.Impressions),
    position: num(row.Position),
  })).filter((row) => row.url);

  const totalClicks = chartRows.reduce((sum, row) => sum + row.clicks, 0);
  const totalImpressions = chartRows.reduce((sum, row) => sum + row.impressions, 0);
  const startDate = chartRows[0]?.date || '';
  const endDate = chartRows[chartRows.length - 1]?.date || '';

  const groups: Record<string, { pages: number; pagesWithImpressions: number; clicks: number; impressions: number; weightedPosition: number }> = {};
  for (const page of pages) {
    const key = pageGroup(page.url);
    groups[key] = groups[key] || { pages: 0, pagesWithImpressions: 0, clicks: 0, impressions: 0, weightedPosition: 0 };
    groups[key].pages++;
    if (page.impressions > 0) groups[key].pagesWithImpressions++;
    groups[key].clicks += page.clicks;
    groups[key].impressions += page.impressions;
    groups[key].weightedPosition += page.position * page.impressions;
  }

  const countries = fs.existsSync(path.join(sourceDir, 'Countries.csv'))
    ? parseObjects(path.join(sourceDir, 'Countries.csv')).map((row) => ({
        country: row.Country,
        clicks: num(row.Clicks),
        impressions: num(row.Impressions),
        position: num(row.Position),
      }))
    : [];

  const topPages = [...pages].sort((a, b) => b.impressions - a.impressions).slice(0, 12);
  const lines: string[] = [
    '# Search Console performance report',
    '',
    `- Source: \`${sourceDir}\``,
    `- Date range: ${startDate} → ${endDate}`,
    `- Clicks: ${totalClicks}`,
    `- Impressions: ${totalImpressions}`,
    `- CTR: ${pct(totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0)}`,
    '',
    '## Page groups',
    '',
    '| Group | Pages | Pages with impressions | Impressions | Clicks | CTR | Avg position |',
    '|---|---:|---:|---:|---:|---:|---:|',
  ];

  for (const key of ['products', 'collections', 'journal', 'other']) {
    const g = groups[key];
    if (!g) continue;
    const avgPos = g.impressions > 0 ? g.weightedPosition / g.impressions : 0;
    lines.push(`| ${key} | ${g.pages} | ${g.pagesWithImpressions} | ${g.impressions} | ${g.clicks} | ${pct(g.impressions > 0 ? (g.clicks / g.impressions) * 100 : 0)} | ${avgPos ? avgPos.toFixed(1) : '—'} |`);
  }

  lines.push('', '## Top pages by impressions', '', '| Impressions | Clicks | Position | Page |', '|---:|---:|---:|---|');
  for (const page of topPages) {
    const pathname = (() => { try { return new URL(page.url).pathname; } catch { return page.url; } })();
    lines.push(`| ${page.impressions} | ${page.clicks} | ${page.position.toFixed(1)} | ${pathname} |`);
  }

  if (countries.length > 0) {
    lines.push('', '## Top countries', '', '| Country | Impressions | Clicks | Avg position |', '|---|---:|---:|---:|');
    for (const c of [...countries].sort((a, b) => b.impressions - a.impressions).slice(0, 10)) {
      lines.push(`| ${c.country} | ${c.impressions} | ${c.clicks} | ${c.position ? c.position.toFixed(1) : '—'} |`);
    }
  }

  const reportDir = path.join(process.cwd(), 'server', 'seo', 'reports');
  fs.mkdirSync(reportDir, { recursive: true });
  const stamp = new Date().toISOString().slice(0, 10);
  const outFile = path.join(reportDir, `gsc-report-${stamp}.md`);
  fs.writeFileSync(outFile, `${lines.join('\n')}\n`);

  console.log(`[gsc] ${totalClicks} clicks / ${totalImpressions} impressions (${startDate} → ${endDate})`);
  for (const key of ['products', 'collections', 'journal', 'other']) {
    const g = groups[key];
    if (g) console.log(`[gsc] ${key.padEnd(11)} ${String(g.impressions).padStart(5)} impressions  ${String(g.clicks).padStart(3)} clicks  ${g.pagesWithImpressions}/${g.pages} pages`);
  }
  console.log(`[gsc] Report: ${outFile}`);
};

main();
