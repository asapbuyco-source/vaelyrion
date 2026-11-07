// Publishes the curated SEO article set (English pillars + NO/DE/FR/ES/IT
// localisations) into journal_articles. Idempotent: upserts by slug.
//
// Usage: npm run content:publish
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { supabase } from '../config/supabase.js';

interface SeoArticle {
  slug: string;
  language: string;
  translationKey: string;
  title: string;
  excerpt: string;
  category: string;
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  coverImage?: string;
  publishedAt: string;
  content: string[];
}

const contentDir = path.join(process.cwd(), 'server', 'content');

const main = async () => {
  const files = fs.readdirSync(contentDir).filter((file) => file.endsWith('.json'));
  const articles: SeoArticle[] = files.flatMap((file) =>
    JSON.parse(fs.readFileSync(path.join(contentDir, file), 'utf-8')),
  );
  console.log(`[content] Publishing ${articles.length} articles from ${files.join(', ')}`);

  let published = 0;
  const failures: string[] = [];

  for (const article of articles) {
    const row = {
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: article.content.join('\n\n'),
      cover_image_url: article.coverImage || null,
      category: article.category,
      author: 'Tanelia Editorial',
      status: 'published',
      seo_title: article.seoTitle,
      seo_description: article.seoDescription,
      focus_keyword: article.focusKeyword,
      published_at: article.publishedAt,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('journal_articles')
      .upsert(row, { onConflict: 'slug' });

    if (error) {
      failures.push(`${article.slug}: ${error.message}`);
      console.error(`[content] FAILED ${article.slug} — ${error.message}`);
    } else {
      published++;
    }
  }

  console.log(`[content] Published ${published}/${articles.length}.`);
  if (failures.length > 0) {
    console.error(`[content] ${failures.length} failure(s).`);
    process.exit(1);
  }
};

main().catch((error) => {
  console.error('[content] Fatal:', error?.message || error);
  process.exit(1);
});
