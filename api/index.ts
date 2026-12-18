import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load env vars first
dotenv.config();

// Route imports
import authRoutes from '../server/routes/auth.routes.js';
import productRoutes from '../server/routes/product.routes.js';
import cartRoutes from '../server/routes/cart.routes.js';
import checkoutRoutes from '../server/routes/checkout.routes.js';
import orderRoutes from '../server/routes/order.routes.js';
import contactRoutes from '../server/routes/contact.routes.js';
import adminRoutes from '../server/routes/admin.routes.js';
import contentRoutes from '../server/routes/content.routes.js';
import settingsRoutes from '../server/routes/settings.routes.js';
import { analyticsRouter } from '../server/routes/analytics.routes.js';
import { AdminController } from '../server/controllers/admin.controller.js';
import { CheckoutController } from '../server/controllers/checkout.controller.js';
import { supabase } from '../server/config/supabase.js';
import { loadCatalogProducts, selectFeaturedProducts, productUrl } from '../server/lib/featuredProducts.js';

const app = express();
const port = process.env.PORT || 3001;

const SITE_ORIGIN = (process.env.SITE_URL || 'https://www.tanelia.shop').replace(/\/+$/, '');

app.disable('x-powered-by');

// CORS
const allowedOrigins = Array.from(new Set([
  process.env.FRONTEND_URL,
  process.env.SITE_URL,
  'https://www.tanelia.shop',
  'https://tanelia.shop',
  'http://localhost:3000',
].filter(Boolean))) as string[];

app.use(cors({
  origin: (origin, callback) => {
    // Same-origin/server-to-server requests have no Origin header.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: true,
}));

// Stripe webhook needs RAW body for signature verification — register BEFORE express.json()
app.use('/api/v1/checkout/webhook', express.raw({ type: 'application/json' }), (req: any, _res, next) => {
  req.rawBody = req.body;
  next();
});

// Standard JSON body parser for all other routes
app.use(express.json());

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/checkout', checkoutRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/contact', contactRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/content', contentRoutes);
app.use('/api/v1/settings', settingsRoutes);
app.use('/api/v1/analytics', analyticsRouter);
app.post('/api/cron/generate-content', AdminController.generateScheduledDraft);
app.get('/api/cron/generate-content', AdminController.generateScheduledDraft);
app.post('/api/cron/cleanup-stale-orders', CheckoutController.cleanupStaleOrders as any);
app.get('/api/cron/cleanup-stale-orders', CheckoutController.cleanupStaleOrders as any);

// Health check
app.get('/api/health', async (_req: Request, res: Response) => {
  let database: 'ok' | 'error' = 'ok';
  let databaseError: string | undefined;

  try {
    const { error } = await supabase.from('products').select('id', { count: 'exact', head: true });
    if (error) throw error;
  } catch (error: any) {
    database = 'error';
    databaseError = process.env.NODE_ENV === 'production' ? 'Database unavailable' : error.message;
  }

  res.status(database === 'ok' ? 200 : 503).json({
    status: database === 'ok' ? 'ok' : 'degraded',
    service: 'Tanelia API',
    database,
    ...(databaseError ? { databaseError } : {}),
    timestamp: new Date().toISOString()
  });
});

// Sitemap (SEO) — dynamic, generated from the catalog and journal
app.get('/sitemap.xml', async (_req: Request, res: Response) => {
  try {
    const origin = process.env.SITE_URL || 'https://www.tanelia.shop';
    const [products, articles, productImages] = await Promise.all([
      supabase.from('products').select('id, slug, updated_at, name').eq('status', 'active'),
      supabase.from('journal_articles').select('slug, published_at, title, cover_image_url, excerpt').eq('status', 'published'),
      supabase.from('product_images').select('product_id, image_url, sort_order').order('sort_order', { ascending: true })
    ]);
    if (products.error) throw products.error;
    if (articles.error) throw articles.error;
    if (productImages.error) throw productImages.error;

    const firstImageByProduct = new Map<string, string>();
    for (const img of (productImages.data || []) as any[]) {
      if (img.image_url && !firstImageByProduct.has(img.product_id)) {
        firstImageByProduct.set(img.product_id, img.image_url);
      }
    }

    const staticPages: Array<{ loc: string; priority: string; freq: string; lastmod?: string; image?: string; imageTitle?: string; imageCaption?: string }> = [
      { loc: `${origin}/`, priority: '1.0', freq: 'daily' },
      { loc: `${origin}/shop`, priority: '0.8', freq: 'daily' },
      { loc: `${origin}/journal`, priority: '0.7', freq: 'weekly' },
      { loc: `${origin}/size-guide`, priority: '0.7', freq: 'monthly' },
      { loc: `${origin}/compare`, priority: '0.7', freq: 'monthly' },
      { loc: `${origin}/about`, priority: '0.4', freq: 'monthly' },
      { loc: `${origin}/faq`, priority: '0.4', freq: 'monthly' },
      { loc: `${origin}/contact`, priority: '0.4', freq: 'monthly' },
      { loc: `${origin}/shipping-policy`, priority: '0.2', freq: 'monthly' },
      { loc: `${origin}/returns-policy`, priority: '0.2', freq: 'monthly' }
    ];
    const productUrls = (products.data || []).map((p: any) => ({
      loc: `${origin}/products/${encodeURIComponent(p.slug)}`,
      priority: '0.8',
      freq: 'weekly',
      lastmod: p.updated_at || undefined,
      image: firstImageByProduct.get(p.id),
      imageTitle: p.name,
      imageCaption: p.name ? `${p.name} — a Tanelia creation in single-donor hair.` : undefined
    }));
    const EDITORIAL_FALLBACK_IMAGE = 'https://cdn.shopify.com/s/files/1/2465/8681/files/2085320187267063808XAthZtraG4AWmex5_59fc5448-331b-4270-8cd2-8dfbc8c32be3.png?width=1200';

    const articleUrls = (articles.data || []).map((a: any) => ({
      loc: `${origin}/journal/${encodeURIComponent(a.slug)}`,
      priority: '0.6',
      freq: 'monthly',
      lastmod: a.published_at || undefined,
      image: a.cover_image_url
        ? (/^https?:\/\//i.test(a.cover_image_url) ? a.cover_image_url : `${origin}${a.cover_image_url}`)
        : EDITORIAL_FALLBACK_IMAGE,
      imageTitle: a.title,
      imageCaption: a.excerpt || undefined
    }));

    const collectionPages: Array<{ loc: string; priority: string; freq: string; lastmod?: string; image?: string; imageTitle?: string; imageCaption?: string }> = COLLECTIONS.map((collection) => ({
      loc: `${origin}/collections/${collection.slug}`,
      priority: '0.7',
      freq: 'weekly',
    }));

    const journalCategoryPages: Array<{ loc: string; priority: string; freq: string; lastmod?: string; image?: string; imageTitle?: string; imageCaption?: string }> = JOURNAL_CATEGORIES.map((category) => ({
      loc: `${origin}/journal/category/${category.slug}`,
      priority: '0.6',
      freq: 'weekly',
    }));

    const comparisonPages: Array<{ loc: string; priority: string; freq: string; lastmod?: string; image?: string; imageTitle?: string; imageCaption?: string }> = COMPARISONS.map((comparison) => ({
      loc: `${origin}/compare/${comparison.slug}`,
      priority: '0.6',
      freq: 'monthly',
    }));

    const localizedProductUrls: Array<{ loc: string; priority: string; freq: string; lastmod?: string; image?: string; imageTitle?: string; imageCaption?: string }> = (products.data || []).flatMap((product: any) =>
      translatedLocalesForProduct(product.slug).map((locale) => ({
        loc: `${origin}/${locale}/products/${encodeURIComponent(product.slug)}`,
        priority: '0.6',
        freq: 'weekly',
        lastmod: product.updated_at || undefined,
      })),
    );

    const urls = [...staticPages, ...collectionPages, ...journalCategoryPages, ...comparisonPages, ...productUrls, ...localizedProductUrls, ...articleUrls];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(u => `  <url>
    <loc>${escapeHtml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${new Date(u.lastmod).toISOString()}</lastmod>` : ''}
    <changefreq>${u.freq}</changefreq>
    <priority>${u.priority}</priority>${u.image ? `\n    <image:image>
      <image:loc>${escapeHtml(u.image)}</image:loc>${u.imageTitle ? `\n      <image:title>${escapeHtml(u.imageTitle)}</image:title>` : ''}${u.imageCaption ? `\n      <image:caption>${escapeHtml(u.imageCaption)}</image:caption>` : ''}
    </image:image>` : ''}
  </url>`).join('\n')}
</urlset>`;

    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400');
    res.send(xml);
  } catch (error: any) {
    console.error('Sitemap generation failed:', error?.message || error);
    res.status(500).json({ error: 'Unable to generate sitemap' });
  }
});

// Google Merchant Center product feed.
app.get('/feed.xml', async (_req: Request, res: Response) => {
  try {
    const origin = process.env.SITE_URL || 'https://www.tanelia.shop';
    const { data, error } = await supabase
      .from('products')
      .select('id, name, slug, description, selling_price, currency, is_preorder, categories(name, slug), product_images(image_url, sort_order)')
      .eq('status', 'active')
      .order('created_at', { ascending: false });
    if (error) throw error;

    const esc = (value: any): string => String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    const clean = (value: any, max = 5000): string => esc(
      String(value ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max),
    );

    const items = (data || []).map((product: any) => {
      const images = (product.product_images || [])
        .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
        .map((image: any) => image.image_url)
        .filter(Boolean);
      const image = images[0] || '/brand/tanelia-favicon.png';
      const absoluteImage = /^https?:\/\//i.test(image) ? image : `${origin}${image}`;
      const link = `${origin}/products/${encodeURIComponent(product.slug)}`;
      const price = Number(product.selling_price || 0).toFixed(2);
      const category = product.categories?.name || 'Hair Extensions';
      const availability = product.is_preorder ? 'preorder' : 'in_stock';
      return `    <item>
      <g:id>${esc(product.id)}</g:id>
      <g:title>${clean(product.name, 150)}</g:title>
      <g:description>${clean(product.description || `${product.name} — single-donor hair prepared in Oslo.`, 5000)}</g:description>
      <g:link>${esc(link)}</g:link>
      <g:image_link>${esc(absoluteImage)}</g:image_link>
      <g:price>${price} EUR</g:price>
      <g:availability>${availability}</g:availability>
      <g:condition>new</g:condition>
      <g:brand>Tanelia</g:brand>
      <g:google_product_category>Health &amp; Beauty &gt; Personal Care &gt; Hair Care &gt; Hair Extensions</g:google_product_category>
      <g:product_type>${clean(category, 120)}</g:product_type>
      <g:identifier_exists>no</g:identifier_exists>
    </item>`;
    }).join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Tanelia Product Feed</title>
    <link>${origin}</link>
    <description>Single-donor hair, HD Swiss lace wigs, raw bundles and extensions prepared in Oslo.</description>
${items}
  </channel>
</rss>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400');
    res.send(xml);
  } catch (error: any) {
    console.error('Product feed failed:', error?.message || error);
    res.status(500).json({ error: 'Unable to generate product feed' });
  }
});

// SPA shell with server-side SEO meta injection (for crawlers that don't execute JS)
import fs from 'fs';
import path from 'path';

let spaShellCache: string | null = null;

const getSpaShell = (): string | null => {
  if (spaShellCache !== null) return spaShellCache;
  const candidates = [
    path.join(process.cwd(), 'dist', 'index.html'),
    path.join(process.cwd(), '..', 'dist', 'index.html'),
  ];
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        spaShellCache = fs.readFileSync(candidate, 'utf-8');
        return spaShellCache;
      }
    } catch { /* try next */ }
  }
  return null;
};

const escapeHtml = (value: any): string =>
  String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Journal locales are encoded in the slug suffix by the editorial generator
// (see server/lib/locale.ts). Used for <html lang> and hreflang.
import { languageFromSlug } from '../server/lib/locale.js';
import { COLLECTIONS, collectionBySlug } from '../src/data/collections.js';
import { JOURNAL_CATEGORIES, journalCategoryBySlug } from '../src/data/journalCategories.js';
import { COMPARISONS, comparisonBySlug } from '../src/data/comparisons.js';
import { PRODUCT_LOCALES, getProductTranslation, translatedLocalesForProduct } from '../src/data/productTranslations.js';
import { ARTICLE_FAQS } from '../server/lib/articleFaqs.js';

const LANGUAGE_SUFFIXES = ['norwegian', 'swedish', 'danish', 'italian', 'spanish', 'german', 'french'];
const baseSlugFor = (slug: string): string =>
  slug.replace(new RegExp(`-(${LANGUAGE_SUFFIXES.join('|')})$`, 'i'), '');

// Minimal server-side renderer for article markdown blocks. Used inside
// <noscript> so the article body and its links exist in the initial HTML for
// crawlers that do not execute JavaScript.
const renderArticleContent = (content: unknown): string => {
  const blocks = String(content || '')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  const inline = (text: string) =>
    escapeHtml(text)
      .replace(/\[([^\]]+)\]\((\/[^)\s]+|https?:\/\/[^)\s]+)\)/g, (_match, label, href) => `<a href="${href}">${label}</a>`)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return blocks
    .map((block) => {
      if (block.startsWith('### ')) return `<h3>${inline(block.slice(4))}</h3>`;
      if (block.startsWith('## ')) return `<h2>${inline(block.slice(3))}</h2>`;
      if (block.startsWith('# ')) return `<h2>${inline(block.slice(2))}</h2>`;
      const lines = block.split('\n');
      if (lines.length > 0 && lines.every((line) => line.trim().startsWith('- '))) {
        return `<ul>${lines.map((line) => `<li>${inline(line.trim().slice(2))}</li>`).join('')}</ul>`;
      }
      return `<p>${inline(block)}</p>`;
    })
    .join('\n');
};

// Build a full hreflang cluster for a translated article. Articles in the same
// translation group share a base slug; each language variant is a sibling.
const buildArticleAlternates = async (
  origin: string,
  slug: string,
  lang: string,
  canonical: string,
): Promise<Array<{ hreflang: string; href: string }>> => {
  const alternates: Array<{ hreflang: string; href: string }> = [{ hreflang: lang, href: canonical }];
  try {
    const { data } = await supabase.from('journal_articles').select('slug').eq('status', 'published');
    const base = baseSlugFor(slug);
    const seen = new Set([lang]);
    let englishHref: string | null = null;

    for (const row of data || []) {
      const candidate = String(row.slug);
      if (candidate !== base && baseSlugFor(candidate) !== base) continue;
      const candidateLang = languageFromSlug(candidate);
      const href = `${origin}/journal/${encodeURIComponent(candidate)}`;
      if (candidateLang === 'en') englishHref = href;
      if (seen.has(candidateLang)) continue;
      seen.add(candidateLang);
      alternates.push({ hreflang: candidateLang, href });
    }

    if (englishHref) alternates.push({ hreflang: 'x-default', href: englishHref });
  } catch (error: any) {
    console.error('hreflang cluster failed:', error?.message || error);
  }
  return alternates;
};

const OG_LOCALE_BY_LANG: Record<string, string> = {
  en: 'en_US',
  no: 'nb_NO',
  sv: 'sv_SE',
  da: 'da_DK',
  it: 'it_IT',
  es: 'es_ES',
  de: 'de_DE',
  fr: 'fr_FR',
};

interface MetaInput {
  title: string;
  description: string;
  canonical: string;
  image?: string;
  jsonLd?: object;
  lang?: string;
  alternates?: Array<{ hreflang: string; href: string }>;
  bodyHtml?: string;
}

const injectMeta = (html: string, meta: MetaInput) => {
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const image = escapeHtml(meta.image || '/brand/tanelia-favicon.png');
  const canonical = escapeHtml(meta.canonical);
  const lang = meta.lang || 'en';
  const locale = OG_LOCALE_BY_LANG[lang] || 'en_US';
  const hreflang = (meta.alternates || [{ hreflang: lang, href: meta.canonical }])
    .map((alt) => `<link rel="alternate" hreflang="${escapeHtml(alt.hreflang)}" href="${escapeHtml(alt.href)}" />`)
    .join('\n');

  let output = html
    .replace(/<html lang="[^"]*"/, `<html lang="${lang}"`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonical}" />`)
    .replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${canonical}" />`)
    .replace(/<meta property="og:locale"[^>]*>/, `<meta property="og:locale" content="${locale}" />`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${description}" />`)
    .replace(/<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${image}" />`)
    .replace(/<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${image}" />`);

  // Replace the shell's Organization JSON-LD in place so the client (which looks
  // up #tanelia-structured-data) never ends up with two blocks.
  if (meta.jsonLd) {
    const jsonLd = `<script type="application/ld+json" id="tanelia-structured-data">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>`;
    output = output.replace(
      /<script type="application\/ld\+json" id="tanelia-structured-data">[\s\S]*?<\/script>/,
      jsonLd,
    );
  }

  // Remove the shell's static homepage hreflang links; this page gets its own set.
  output = output.replace(/[ \t]*<link rel="alternate" hreflang="[^"]*" href="[^"]*" \/>\r?\n?/g, '');

  if (meta.bodyHtml) {
    output = output.replace('</body>', `${meta.bodyHtml}\n</body>`);
  }

  return output.replace(
    '</head>',
    `${(meta.alternates || []).some((alt) => alt.hreflang === 'x-default') ? '' : `<link rel="alternate" hreflang="x-default" href="${canonical}" />\n`}${hreflang}\n</head>`,
  );
};

const serveSpa = async (res: Response, meta: MetaInput) => {
  const shell = getSpaShell();
  // If the built shell is unavailable in the function bundle, fall back to the
  // deployed SPA root rather than serving a script-less blank page.
  if (!shell) return res.redirect(302, '/');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  res.send(injectMeta(shell, meta));
};

// SEO: localized product pages for hand-translated products (/:locale/products/:slug)
app.get('/:locale/products/:slug', async (req: Request, res: Response) => {
  const locale = String(req.params.locale);
  const slug = String(req.params.slug);
  if (!(PRODUCT_LOCALES as readonly string[]).includes(locale)) {
    return res.redirect(301, `/products/${encodeURIComponent(slug)}`);
  }

  const origin = SITE_ORIGIN;
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*, categories(name, slug), product_variants(attributes), product_images(image_url, sort_order)')
      .eq('slug', slug)
      .eq('status', 'active')
      .single();

    const translation = getProductTranslation(slug, locale);
    if (error || !data || !translation) {
      return res.redirect(301, `/products/${encodeURIComponent(slug)}`);
    }

    const images = Array.isArray(data.product_images) ? data.product_images.map((img: any) => img.image_url).filter(Boolean) : [];
    const image = images[0] || '/brand/tanelia-favicon.png';
    const canonical = `${origin}/${locale}/products/${encodeURIComponent(slug)}`;
    const englishUrl = `${origin}/products/${encodeURIComponent(slug)}`;

    const alternates = [
      { hreflang: 'en', href: englishUrl },
      ...translatedLocalesForProduct(slug).map((entry) => ({
        hreflang: entry,
        href: `${origin}/${entry}/products/${encodeURIComponent(slug)}`,
      })),
      { hreflang: 'x-default', href: englishUrl },
    ];

    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          name: translation.title,
          description: translation.description,
          image: images.length > 0 ? images : image,
          brand: { '@type': 'Brand', name: 'Tanelia' },
          sku: data.slug,
          offers: {
            '@type': 'Offer',
            url: canonical,
            priceCurrency: 'EUR',
            price: data.selling_price,
            availability: data.is_preorder ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock',
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Shop', item: `${origin}/shop` },
            { '@type': 'ListItem', position: 3, name: translation.title, item: canonical },
          ],
        },
      ],
    };

    const bodyHtml = `<noscript><h1>${escapeHtml(translation.title)}</h1><p>${escapeHtml(translation.description)}</p><p><a href="${englishUrl}">English version</a></p></noscript>`;

    await serveSpa(res, {
      title: translation.seoTitle,
      description: translation.seoDescription,
      canonical,
      image,
      lang: locale,
      alternates,
      jsonLd,
      bodyHtml,
    });
  } catch (error: any) {
    console.error('Localized product page failed:', error?.message || error);
    return res.redirect(301, `/products/${encodeURIComponent(slug)}`);
  }
});

// SEO: server-rendered meta for product pages
const CATEGORY_LABELS: Record<string, string> = {
  wigs: 'HD Lace Wig',
  bundles: 'Raw Hair Bundle',
  frontals: 'HD Lace Frontal',
  closures: 'HD Lace Closure',
  extensions: 'Clip-In Extensions',
  accessories: 'Hair Care',
};

const PRODUCT_FAQ_ENTRIES = [
  {
    q: 'How long does delivery take?',
    a: 'In-stock pieces ship within 24 hours and arrive in 2–4 business days in Norway, Sweden and Denmark, or 3–5 business days in the EU. Made-to-order pieces take 10–18 business days.',
  },
  {
    q: 'Can I return this piece?',
    a: 'Yes — within 14 days of delivery, provided the lace is untouched, the hygiene seal is intact and the original packaging is complete.',
  },
  {
    q: 'Is the hair single-donor?',
    a: 'Yes. Every bundle and unit is selected for cuticle alignment from a single donor, which is why it tangles less and lasts for years.',
  },
  {
    q: 'How should I care for it?',
    a: 'Wash with sulphate-free shampoo, condition mid-length to ends, dry on a stand and store in silk. Avoid rubbing or wringing the lace.',
  },
];

app.get('/products/:slug', async (req: Request, res: Response) => {
  const slug = String(req.params.slug);
  const origin = process.env.SITE_URL || 'https://www.tanelia.shop';
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*, categories(name, slug), product_variants(attributes), product_images(image_url, sort_order)')
      .eq('slug', slug)
      .eq('status', 'active')
      .single();
    if (error || !data) {
      return serveSpa(res, {
        title: 'Tanelia | Single-Donor Hair, Fine Swiss Lace & Care',
        description: 'Discover Tanelia hair: single-donor wigs, fine Swiss lace, raw bundles, extensions, and considered care prepared in Oslo.',
        canonical: `${origin}/products/${encodeURIComponent(slug)}`,
      });
    }
    const images = Array.isArray(data.product_images) ? data.product_images.map((img: any) => img.image_url).filter(Boolean) : [];
    const image = images[0] || '/brand/tanelia-favicon.png';
    const attrs = (Array.isArray(data.product_variants) ? data.product_variants[0]?.attributes : null) || {};
    const texture = Array.isArray(attrs.textures) ? String(attrs.textures[0] || '') : '';
    const categorySlug = String(data.categories?.slug || '');
    const categoryLabel = CATEGORY_LABELS[categorySlug] || 'Single-Donor Hair';
    const keywordTitle = [texture, categoryLabel].filter(Boolean).join(' ');
    const title = data.seo_title || `${data.name} — ${keywordTitle} | Tanelia`;
    const description = data.seo_description
      || `${data.name}${texture ? ` in ${texture}` : ''} — a ${categoryLabel.toLowerCase()} crafted from single-donor human hair and prepared in Oslo.`;
    const canonical = `${origin}/products/${encodeURIComponent(data.slug)}`;
    const productLocales = translatedLocalesForProduct(data.slug);
    const productAlternates = productLocales.length > 0
      ? [
          { hreflang: 'en', href: canonical },
          ...productLocales.map((locale) => ({
            hreflang: locale,
            href: `${origin}/${locale}/products/${encodeURIComponent(data.slug)}`,
          })),
          { hreflang: 'x-default', href: canonical },
        ]
      : undefined;
    await serveSpa(res, {
      title,
      description,
      canonical,
      image,
      alternates: productAlternates,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Product',
            name: data.name,
            description: data.description || description,
            image: images.length > 0 ? images : image,
            brand: { '@type': 'Brand', name: 'Tanelia' },
            category: categoryLabel,
            sku: data.slug,
            offers: {
              '@type': 'Offer',
              url: canonical,
              priceCurrency: 'EUR',
              price: data.selling_price,
              availability: data.is_preorder ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock',
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              { '@type': 'ListItem', position: 2, name: 'Shop', item: `${origin}/shop` },
              { '@type': 'ListItem', position: 3, name: data.name, item: canonical },
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: PRODUCT_FAQ_ENTRIES.map((entry) => ({
              '@type': 'Question',
              name: entry.q,
              acceptedAnswer: { '@type': 'Answer', text: entry.a },
            })),
          },
        ],
      },
    });
  } catch (error: any) {
    return serveSpa(res, {
      title: 'Tanelia | Single-Donor Hair, Fine Swiss Lace & Care',
      description: 'Discover Tanelia hair: single-donor wigs, fine Swiss lace, raw bundles, extensions, and considered care prepared in Oslo.',
      canonical: `${origin}/products/${encodeURIComponent(slug)}`,
    });
  }
});

// SEO: indexable journal category hubs (/journal/category/:slug)
app.get('/journal/category/:slug', async (req: Request, res: Response) => {
  const config = journalCategoryBySlug(String(req.params.slug));
  if (!config) return res.redirect(301, '/journal');

  const canonical = `${SITE_ORIGIN}/journal/category/${config.slug}`;
  let items: any[] = [];
  try {
    const { data } = await supabase
      .from('journal_articles')
      .select('slug, title, excerpt')
      .eq('status', 'published')
      .eq('category', config.category)
      .order('published_at', { ascending: false })
      .limit(40);
    items = data || [];
  } catch (error: any) {
    console.error('Journal category query failed:', error?.message || error);
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', name: config.title, description: config.description, url: canonical },
      ...(items.length > 0 ? [{
        '@type': 'ItemList',
        itemListElement: items.map((item: any, index: number) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: `${SITE_ORIGIN}/journal/${encodeURIComponent(item.slug)}`,
          name: item.title,
        })),
      }] : []),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Journal', item: `${SITE_ORIGIN}/journal` },
          { '@type': 'ListItem', position: 3, name: config.label, item: canonical },
        ],
      },
    ],
  };

  const bodyHtml = `<noscript><h1>${escapeHtml(config.title)}</h1><p>${escapeHtml(config.description)}</p><ul>${items.map((item: any) => `<li><a href="${SITE_ORIGIN}/journal/${encodeURIComponent(item.slug)}">${escapeHtml(item.title)}</a></li>`).join('')}</ul></noscript>`;

  await serveSpa(res, {
    title: config.title,
    description: config.description,
    canonical,
    lang: 'en',
    jsonLd,
    bodyHtml,
  });
});

// SEO: server-rendered meta for journal articles
app.get('/journal/:slug', async (req: Request, res: Response) => {
  const slug = String(req.params.slug);
  const origin = process.env.SITE_URL || 'https://www.tanelia.shop';
  try {
    const { data, error } = await supabase
      .from('journal_articles')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .single();
    if (error || !data) {
      return serveSpa(res, {
        title: 'The Tanelia Journal | Hair Craft, Care & Sourcing',
        description: 'Read the Tanelia Journal for thoughtful guidance on hair craft, lace construction, sourcing, styling, and care.',
        canonical: `${origin}/journal/${encodeURIComponent(slug)}`,
      });
    }
    const title = data.seo_title || `${data.title} | Tanelia`;
    const description = data.seo_description || data.excerpt || 'A Tanelia Journal story on hair craft, care, and sourcing.';
    const lang = data.language || languageFromSlug(data.slug);
    const canonical = `${origin}/journal/${encodeURIComponent(data.slug)}`;
    const alternates = await buildArticleAlternates(origin, data.slug, lang, canonical);
    const image = data.cover_image_url || '/brand/tanelia-favicon.png';

    const blogPosting = {
      '@type': 'BlogPosting',
      headline: data.title,
      description: data.excerpt || description,
      image,
      author: { '@type': 'Organization', name: data.author || 'Tanelia Editorial' },
      publisher: { '@type': 'Organization', name: 'Tanelia', url: origin },
      datePublished: data.published_at || undefined,
      dateModified: data.updated_at || data.published_at || undefined,
      inLanguage: lang,
      articleSection: data.category || undefined,
      wordCount: String(data.content || '').split(/\s+/).filter(Boolean).length,
      mainEntityOfPage: canonical,
    };
    const faqs = ARTICLE_FAQS[data.slug];
    const jsonLd = faqs
      ? {
          '@context': 'https://schema.org',
          '@graph': [
            blogPosting,
            {
              '@type': 'FAQPage',
              mainEntity: faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.q,
                acceptedAnswer: { '@type': 'Answer', text: faq.a },
              })),
            },
          ],
        }
      : { '@context': 'https://schema.org', ...blogPosting };

    // Crawlable related links and featured products so every guide has
    // server-side links to other guides and to localized product pages.
    let relatedHtml = '';
    if (data.category) {
      try {
        const { data: related } = await supabase
          .from('journal_articles')
          .select('slug, title')
          .eq('status', 'published')
          .eq('category', data.category)
          .neq('slug', data.slug)
          .order('published_at', { ascending: false })
          .limit(4);
        if (related && related.length > 0) {
          relatedHtml = `<nav aria-label="Related reading"><ul>${related.map((entry: any) => `<li><a href="${origin}/journal/${encodeURIComponent(entry.slug)}">${escapeHtml(entry.title)}</a></li>`).join('')}</ul></nav>`;
        }
      } catch { /* related links are optional */ }
    }

    let featuredHtml = '';
    try {
      const catalog = await loadCatalogProducts();
      const featured = selectFeaturedProducts(data, catalog, 2);
      if (featured.length > 0) {
        featuredHtml = `<nav aria-label="Featured products"><ul>${featured
          .map((product) => `<li><a href="${escapeHtml(productUrl(origin, product.slug, lang))}">${escapeHtml(product.name)}</a></li>`)
          .join('')}</ul></nav>`;
      }
    } catch { /* featured links are optional */ }

    const articleHtml = `<article><h1>${escapeHtml(data.title)}</h1>${renderArticleContent(data.content)}</article>`;
    const bodyHtml = `<noscript>${articleHtml}${relatedHtml}${featuredHtml}</noscript>`;

    await serveSpa(res, {
      title,
      description,
      canonical,
      image,
      lang,
      alternates,
      jsonLd,
      bodyHtml,
    });
  } catch (error: any) {
    return serveSpa(res, {
      title: 'The Tanelia Journal | Hair Craft, Care & Sourcing',
      description: 'Read the Tanelia Journal for thoughtful guidance on hair craft, lace construction, sourcing, styling, and care.',
      canonical: `${origin}/journal/${encodeURIComponent(slug)}`,
    });
  }
});

// SEO: standalone comparison pages (/compare/:slug)
app.get('/compare/:slug', async (req: Request, res: Response) => {
  const config = comparisonBySlug(String(req.params.slug));
  if (!config) return res.redirect(301, '/compare');

  const canonical = `${SITE_ORIGIN}/compare/${config.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', name: config.seoTitle, description: config.description, url: canonical },
      {
        '@type': 'FAQPage',
        mainEntity: config.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Compare', item: `${SITE_ORIGIN}/compare` },
          { '@type': 'ListItem', position: 3, name: config.title, item: canonical },
        ],
      },
    ],
  };

  const rows = config.rows.map((row) => `<tr><th>${escapeHtml(row.feature)}</th><td>${escapeHtml(row.a)}</td><td>${escapeHtml(row.b)}</td></tr>`).join('');
  const bodyHtml = `<noscript><h1>${escapeHtml(config.h1)}</h1><p>${escapeHtml(config.intro)}</p><table><thead><tr><th>Feature</th><th>${escapeHtml(config.aLabel)}</th><th>${escapeHtml(config.bLabel)}</th></tr></thead><tbody>${rows}</tbody></table><p>${escapeHtml(config.verdict)}</p></noscript>`;

  await serveSpa(res, {
    title: config.seoTitle,
    description: config.description,
    canonical,
    lang: 'en',
    jsonLd,
    bodyHtml,
  });
});

// SEO: indexable collection landing pages (/collections/:slug)
app.get('/collections/:slug', async (req: Request, res: Response) => {
  const config = collectionBySlug(String(req.params.slug));
  if (!config) return res.redirect(301, '/shop');

  const canonical = `${SITE_ORIGIN}/collections/${config.slug}`;

  let items: any[] = [];
  try {
    const { data } = await supabase
      .from('products')
      .select('id, name, slug, selling_price, categories!inner(slug), product_variants(attributes), product_images(image_url, sort_order)')
      .eq('status', 'active')
      .limit(200);

    items = (data || []).filter((product: any) => {
      if (config.category && !['new-arrivals', 'best-sellers'].includes(config.category)) {
        if (product.categories?.slug !== config.category) return false;
      }
      if (config.texture) {
        const attrs = (Array.isArray(product.product_variants) ? product.product_variants[0]?.attributes : null) || {};
        const textures = Array.isArray(attrs.textures) ? attrs.textures : [];
        if (!textures.includes(config.texture)) return false;
      }
      return true;
    }).slice(0, 12);
  } catch (error: any) {
    console.error('Collection products query failed:', error?.message || error);
  }

  const itemList = items.map((product: any, index: number) => ({
    '@type': 'ListItem',
    position: index + 1,
    url: `${SITE_ORIGIN}/products/${encodeURIComponent(product.slug)}`,
    name: product.name,
  }));

  await serveSpa(res, {
    title: config.title,
    description: config.description,
    canonical,
    lang: 'en',
    alternates: [{ hreflang: 'en', href: canonical }],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: config.h1,
          description: config.description,
          url: canonical,
        },
        ...(itemList.length > 0 ? [{ '@type': 'ItemList', itemListElement: itemList }] : []),
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Shop', item: `${SITE_ORIGIN}/shop` },
            { '@type': 'ListItem', position: 3, name: config.h1, item: canonical },
          ],
        },
      ],
    },
  });
});

// Bare catalog path — consolidate onto the canonical /shop URL.
app.get('/products', (_req: Request, res: Response) => {
  res.redirect(301, '/shop');
});

// FAQ structured data for the /faq landing page.
const FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      q: 'What is 100% raw virgin single-donor temple hair?',
      a: 'Tanelia hair is sourced directly from single donors, with every cuticle aligned in the same direction. This preserves natural moisture, tensile strength, and luster for years rather than months.',
    },
    {
      q: 'What makes fine Swiss HD lace look invisible on skin?',
      a: 'Our Swiss HD lace is woven from ultrathin micro-filament threads measuring around 0.03mm, with irregular honeycomb pores that mimic the skin epidermis and melt without heavy makeup.',
    },
    {
      q: 'Why is my piece made to order?',
      a: 'Pieces are finished to order so the hair that arrives has been prepared recently and in full, rather than warehoused for months.',
    },
    {
      q: 'Can I bleach and dye Tanelia hair?',
      a: 'Yes. Because the hair has not been acid-stripped or coated, it can be lifted and toned while retaining cuticle softness.',
    },
    {
      q: 'Which hair density should I choose?',
      a: '150% reads natural and lightweight, 180% is our most popular full finish, 200% suits longer lengths, and 250% gives editorial volume.',
    },
  ].map((entry) => ({
    '@type': 'Question',
    name: entry.q,
    acceptedAnswer: { '@type': 'Answer', text: entry.a },
  })),
};

const SIZE_GUIDE_FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      q: 'How do I measure my wig cap size?',
      a: 'Measure around your head at the hairline, above the ears and around the nape. Under 54 cm is small, 54–56 cm is medium, and over 56 cm is large.',
    },
    {
      q: 'How many hair bundles do I need?',
      a: 'Fine hair needs 3 bundles up to 20 inches; medium hair 3–4; thick hair 4–5. Add a closure or frontal to finish the install, and one extra bundle for lengths of 24 inches or more.',
    },
    {
      q: 'Does wavy or curly hair look shorter?',
      a: 'Yes. Wave and curl patterns pull length up, so a 20-inch deep wave can sit like an 18-inch straight. Order one length longer than your target for textured patterns.',
    },
    {
      q: 'Which lace should I choose for my skin tone?',
      a: 'HD lace is the most undetectable in daylight and suits most tones. Transparent lace is more durable and blends well when tinted.',
    },
  ].map((entry) => ({
    '@type': 'Question',
    name: entry.q,
    acceptedAnswer: { '@type': 'Answer', text: entry.a },
  })),
};

// Static SPA pages that deserve server-rendered meta. Without these, a direct
// request to /shop, /about, /faq, /contact or /journal would fall through to the
// JSON 404 (the /:path* rewrites route bare paths into this function).
const STATIC_PAGE_META: Record<string, { title: string; description: string }> = {
  '/shop': {
    title: 'Shop the Tanelia Collection | Wigs, Bundles & Fine Lace',
    description: 'Explore Tanelia single-donor wigs, raw bundles, fine Swiss lace frontals, closures, extensions, and silk care pieces.',
  },
  '/journal': {
    title: 'The Tanelia Journal | Hair Craft, Care & Sourcing',
    description: 'Read the Tanelia Journal for thoughtful guidance on hair craft, lace construction, sourcing, styling, and care.',
  },
  '/about': {
    title: 'About Tanelia | Hair, Considered',
    description: 'Learn how Tanelia selects single-donor hair, constructs fine Swiss lace, and prepares each piece in Oslo.',
  },
  '/faq': {
    title: 'Tanelia FAQ | Hair, Lace, Care & Delivery',
    description: 'Find answers about Tanelia hair origins, Swiss lace, care, release timing, delivery, and returns.',
  },
  '/contact': {
    title: 'Contact Tanelia | Client Services in Oslo',
    description: 'Contact Tanelia Client Services for help with textures, lace, sizing, delivery, and your order.',
  },
  '/size-guide': {
    title: 'Wig Size, Length & Density Guide | Tanelia',
    description: 'Wig cap size chart, hair length conversion, density guide and a bundle quantity calculator for single-donor wigs and extensions.',
  },
  '/compare': {
    title: 'Compare Lace, Textures & Construction | Tanelia',
    description: 'Side-by-side comparisons: HD vs transparent lace, body wave vs deep wave, 13x6 frontal vs 5x5 closure, and single-donor vs blended remy.',
  },
};

for (const [route, meta] of Object.entries(STATIC_PAGE_META)) {
  app.get(route, (_req: Request, res: Response) => {
    serveSpa(res, {
      ...meta,
      canonical: `${SITE_ORIGIN}${route}`,
      lang: 'en',
      alternates: [{ hreflang: 'en', href: `${SITE_ORIGIN}${route}` }],
      jsonLd: route === '/faq' ? FAQ_JSON_LD : route === '/size-guide' ? SIZE_GUIDE_FAQ_JSON_LD : undefined,
    });
  });
}

// 404 fallback
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

if (process.env.NODE_ENV !== 'production') {
  app.listen(port, () => {
    console.log(`\n🚀 Tanelia backend running on http://localhost:${port}`);
    console.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 Supabase: ${process.env.SUPABASE_URL ? '✓ Connected' : '✗ Missing URL'}\n`);
  });
}

export default app;
