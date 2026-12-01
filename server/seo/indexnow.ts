// IndexNow submission for Bing, Yandex, Seznam and Naver.
// Google does not use IndexNow; it discovers through the sitemap and GSC.
//
// Usage:
//   npm run seo:indexnow                  # submit every URL in the live sitemap
//   npm run seo:indexnow -- <url> [url]   # submit specific changed URLs
import 'dotenv/config';

const SITE = (process.env.SITE_URL || 'https://www.tanelia.shop').replace(/\/+$/, '');
const KEY = 'c4f7e2a9b6d8135f0a7c9e4b2d6f8a31';
const KEY_LOCATION = `${SITE}/${KEY}.txt`;

const fetchSitemapUrls = async (): Promise<string[]> => {
  const response = await fetch(`${SITE}/sitemap.xml`, { headers: { 'cache-control': 'no-cache' } });
  if (!response.ok) throw new Error(`Sitemap request failed (${response.status})`);
  const xml = await response.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replace(/&amp;/g, '&'));
};

const submit = async (urls: string[]): Promise<boolean> => {
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: KEY_LOCATION, urlList: urls }),
  });
  const body = await response.text().catch(() => '');
  console.log(`[indexnow] ${urls.length} URL(s) -> HTTP ${response.status}${body ? ` — ${body.slice(0, 300)}` : ''}`);
  return response.ok;
};

const main = async () => {
  const args = process.argv.slice(2).filter((arg) => arg.startsWith('http'));
  const urls = args.length > 0 ? args : await fetchSitemapUrls();
  if (urls.length === 0) {
    console.log('[indexnow] No URLs to submit.');
    return;
  }

  // IndexNow accepts up to 10,000 URLs per request; keep batches conservative.
  let ok = true;
  for (let index = 0; index < urls.length; index += 1000) {
    const batch = urls.slice(index, index + 1000);
    ok = (await submit(batch)) && ok;
  }
  if (!ok) process.exitCode = 1;
};

main().catch((error) => {
  console.error('[indexnow] Fatal:', error?.message || error);
  process.exit(1);
});
