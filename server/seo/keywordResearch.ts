// Autocomplete keyword sweep + keyword map.
// Uses Google Suggest (no volume data) to surface real query phrasing per market,
// then maps the strongest clusters to the pages that should rank for them.
//
// Usage: npm run seo:research
import 'dotenv/config';
import fs from 'fs';
import path from 'path';

const REPORT_DIR = path.join(process.cwd(), 'server', 'seo', 'research');

const LANGUAGES: Record<string, { hl: string; seeds: string[] }> = {
  en: {
    hl: 'en',
    seeds: ['single donor hair', 'hd lace wig', 'raw hair bundles', 'body wave vs deep wave', 'glueless wig', 'hair extensions oslo'],
  },
  no: {
    hl: 'no',
    seeds: ['parykk oslo', 'ekte hår parykk', 'hair extensions oslo', 'parykk pleie', 'størrelsesguide parykk'],
  },
  sv: {
    hl: 'sv',
    seeds: ['peruk äkta hår', 'hårförlängning', 'peruk stockholm', 'peruk vård'],
  },
  da: {
    hl: 'da',
    seeds: ['paryk ægte hår', 'hair extensions danmark', 'paryk københavn', 'paryk pleje'],
  },
  de: {
    hl: 'de',
    seeds: ['echthaar perücke', 'hd lace perücke', 'haarverlängerung', 'perücke größe'],
  },
  fr: {
    hl: 'fr',
    seeds: ['perruque cheveux naturels', 'lace wig', 'extension cheveux', 'perruque taille'],
  },
  es: {
    hl: 'es',
    seeds: ['peluca cabello humano', 'lace frontal', 'extensiones cabello', 'talla peluca'],
  },
  it: {
    hl: 'it',
    seeds: ['parrucca capelli veri', 'lace front', 'extension capelli', 'taglia parrucca'],
  },
};

// Primary keyword -> page that should own it.
const KEYWORD_TARGETS: Array<{ keyword: string; market: string; page: string }> = [
  { keyword: 'single donor hair', market: 'en', page: '/journal/single-donor-hair-guide' },
  { keyword: 'hd lace wig', market: 'en', page: '/collections/wigs' },
  { keyword: 'hd lace vs transparent lace', market: 'en', page: '/compare/hd-lace-vs-transparent-lace' },
  { keyword: 'body wave vs deep wave', market: 'en', page: '/compare/body-wave-vs-deep-wave' },
  { keyword: 'frontal vs closure', market: 'en', page: '/compare/frontal-vs-closure' },
  { keyword: 'glueless wig care', market: 'en', page: '/journal/glueless-wig-care-guide' },
  { keyword: 'wig size guide', market: 'en', page: '/size-guide' },
  { keyword: 'parykk oslo', market: 'no', page: '/journal/parykk-oslo-ekte-har-norwegian' },
  { keyword: 'hair extensions norge', market: 'no', page: '/journal/hair-extensions-norge-norwegian' },
  { keyword: 'parykk bergen', market: 'no', page: '/journal/parykk-bergen-norwegian' },
  { keyword: 'størrelsesguide parykk', market: 'no', page: '/journal/storrelsesguide-parykk-norwegian' },
  { keyword: 'peruk stockholm', market: 'sv', page: '/journal/peruk-stockholm-swedish' },
  { keyword: 'hårförlängning sverige', market: 'sv', page: '/journal/harforlangning-sverige-swedish' },
  { keyword: 'storleksguide peruk', market: 'sv', page: '/journal/storleksguide-peruk-swedish' },
  { keyword: 'paryk københavn', market: 'da', page: '/journal/paryk-kobenhavn-danish' },
  { keyword: 'hair extensions danmark', market: 'da', page: '/journal/har-extensions-danmark-danish' },
  { keyword: 'echthaar perücke', market: 'de', page: '/journal/echthaar-peruecke-kaufen-deutschland-german' },
  { keyword: 'hd lace perücke', market: 'de', page: '/compare/hd-lace-vs-transparent-lace' },
  { keyword: 'perruque cheveux naturels', market: 'fr', page: '/journal/perruque-cheveux-naturels-livraison-france-french' },
  { keyword: 'peluca cabello humano', market: 'es', page: '/journal/peluca-cabello-humano-envio-espana-spanish' },
  { keyword: 'parrucca capelli veri', market: 'it', page: '/journal/parrucca-capelli-veri-spedizione-italia-italian' },
];

const fetchSuggestions = async (hl: string, seed: string): Promise<string[]> => {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=${encodeURIComponent(hl)}&q=${encodeURIComponent(seed)}`;
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
      },
    });
    if (!response.ok) return [];
    const data: any = await response.json();
    return Array.isArray(data?.[1]) ? data[1].map(String) : [];
  } catch {
    return [];
  }
};

const main = async () => {
  fs.mkdirSync(REPORT_DIR, { recursive: true });
  const date = new Date().toISOString().slice(0, 10);
  const rows: Array<{ language: string; seed: string; suggestion: string }> = [];

  for (const [language, config] of Object.entries(LANGUAGES)) {
    for (const seed of config.seeds) {
      const suggestions = await fetchSuggestions(config.hl, seed);
      for (const suggestion of suggestions) {
        rows.push({ language, seed, suggestion });
      }
    }
  }

  const unique = new Map<string, { language: string; seed: string; suggestion: string }>();
  for (const row of rows) {
    unique.set(`${row.language}|${row.suggestion.toLowerCase()}`, row);
  }
  const suggestions = [...unique.values()];

  const csv = ['language,seed,suggestion', ...suggestions.map((row) => `${row.language},"${row.seed.replace(/"/g, '""')}","${row.suggestion.replace(/"/g, '""')}"`)].join('\n');
  fs.writeFileSync(path.join(REPORT_DIR, `autocomplete-${date}.csv`), `${csv}\n`);

  const byLanguage = new Map<string, string[]>();
  for (const row of suggestions) {
    const list = byLanguage.get(row.language) || [];
    list.push(row.suggestion);
    byLanguage.set(row.language, list);
  }

  const md = [
    `# Autocomplete keyword sweep — ${date}`,
    '',
    'Source: Google Suggest (client=firefox). No search-volume data; use for phrasing and intent, not prioritisation.',
    '',
    `- Unique suggestions: ${suggestions.length}`,
    `- Markets: ${Object.keys(LANGUAGES).join(', ')}`,
    '',
    ...Object.entries(LANGUAGES).flatMap(([language, config]) => [
      `## ${language.toUpperCase()} (${config.hl})`,
      '',
      ...config.seeds.map((seed) => {
        const list = suggestions.filter((row) => row.language === language && row.seed === seed).map((row) => row.suggestion);
        return `### ${seed}\n${list.length > 0 ? list.map((item) => `- ${item}`).join('\n') : '- No suggestions returned.'}`;
      }),
      '',
    ]),
  ].join('\n');
  fs.writeFileSync(path.join(REPORT_DIR, `autocomplete-${date}.md`), `${md}\n`);

  const map = [
    `# Keyword map — ${date}`,
    '',
    'Primary clusters mapped to the page that should own them. Suggestions above inform supporting headings and FAQs.',
    '',
    '| Keyword | Market | Target page |',
    '| --- | --- | --- |',
    ...KEYWORD_TARGETS.map((row) => `| ${row.keyword} | ${row.market} | ${row.page} |`),
    '',
    '## Notes',
    '- Collections own category terms (wigs, bundles, frontals, closures, extensions).',
    '- Comparisons own “vs” queries; guides own informational queries.',
    '- Size guide owns cap/length/density/bundle questions.',
    '- Location pages own city and country intent; hubs link down to them.',
    '- Product pages own long-tail product names and colour/texture modifiers.',
  ].join('\n');
  fs.writeFileSync(path.join(REPORT_DIR, `keyword-map-${date}.md`), `${map}\n`);

  console.log(`[research] ${suggestions.length} unique suggestions across ${Object.keys(LANGUAGES).length} markets.`);
  console.log(`[research] Reports in server/seo/research/ (autocomplete + keyword map, ${date}).`);
};

main().catch((error) => {
  console.error('[research] Fatal:', error?.message || error);
  process.exit(1);
});
