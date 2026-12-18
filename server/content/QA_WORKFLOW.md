# Content & Localization QA Workflow

Phase 0 quality gate for product pages, collection pages, and translations.

## Quality bar

### Product pages
- **Unique description:** 150–300 words, written for the specific product (texture, lace,
  density, lengths, colours, styling, care). No copied template paragraphs.
- **Specs:** 3–5 `details` bullets covering construction, attributes and finish.
- **Care:** 3–4 `care_instructions` bullets tailored to the texture or product type.
- **SEO description:** 120–160 characters, specific, no keyword stuffing.
- **Images:** minimum 1 lifestyle image + 1 detail shot; product must have at least one
  unique image of the actual piece. Never borrow another product's photo.
- **Facts:** every claim must be supported by product data or verified brand facts.
  Do not invent origin stories, lace thickness, cap construction, stock status or
  delivery promises.
- **Schema/meta:** `seo_title` ≤ 62 characters, `seo_description` 120–160; canonical
  and hreflang unchanged when localizing.

### Collection pages (Phase 1+)
- **Query-shaped:** targets one clear intent (e.g. `hd-lace-wigs`, `18-inch-bundles`).
- **Eligibility:** only create if **≥ 5 qualifying products**; otherwise wait or merge.
- **Copy:** 250–400 words of genuinely useful guidance: who it suits, how to choose
  length/density/texture, what fits it, care or styling notes.
- **Visible products:** only products that match the collection filter; no filler.
- **Schema/SEO:** unique `title` and `description`; CollectionPage/ItemList schema;
  internal links from related products and guides; included in sitemap only when live.
- **No doorway pages:** if two collections would have the same products and the same
  copy, combine them.

### Journal / guides
- Keep the deepened guides (≈1,000+ words) as the quality benchmark.
- Do not add new city pages until Phase 2 decisions; local queries are owned by
  physical salons unless the page has a real angle.
- Product-led internal links from every guide.

## Localization QA checklist (Phase 1)

1. **Source first:** English copy is approved before translation.
2. **Translate, don't transcreate facts:** numbers, lengths, densities, lace names,
   colours, prices and delivery promises must match the English source and live data.
3. **Native review:** a native speaker reviews every product/collection translation.
   Machine output without review is never published.
4. **Keywords:** use the target-market term from the research file (e.g. `paryk`,
   `echthaar perücke`, `perruque`, `peluca`, `parrucca`) naturally in title, H1,
   meta description and once in the body.
5. **Fields required per locale:**
   - product: `title`, `description` (150–300 words or an approved localized summary),
     `seoTitle`, `seoDescription`
   - collection: `h1`, `title`, `description`, `intro`
6. **URLs:** locale prefix (`/da/products/...`), self-canonical, full hreflang cluster
   including `x-default`.
7. **No mixed language:** navigation/buttons may stay English until the UI shell is
   localized, but product copy, meta and schema must be fully in the target language.
8. **QA pass:** run a scripted check for missing fields, title/description lengths,
   hreflang pairs, and 200 status on every localized URL before sitemap inclusion.
9. **Sign-off:** one named reviewer per language; record the reviewer and date in the
   translation batch file.

## Weekly GSC tracking

- Export GSC Performance (Web) for the last 28 days and 3 months.
- Unzip the export and run:
  `npm run seo:gsc -- <path-to-unzipped-export>`
- The report groups pages into `products`, `collections`, `journal`, `other`.
- Track monthly: commercial impressions, commercial clicks, pages with impressions,
  average position for product/collection pages, and number of localized commercial
  URLs indexed. Do not judge by total URL count.
- Baseline (17 Sep–16 Dec 2026): 1,206 impressions, 4 clicks; products 2 impressions,
  collections 1 impression, journal 1,112 impressions, other 111 impressions.
