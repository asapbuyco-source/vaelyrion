import { Request, Response } from 'express';
import { supabase } from '../config/supabase.js';
import { languageFromSlug } from '../lib/locale.js';
import { loadCatalogProducts, selectFeaturedProducts, type CatalogProduct } from '../lib/featuredProducts.js';

const formatArticle = (article: any, catalog: CatalogProduct[] = []) => ({
  id: article.id,
  title: article.title,
  subtitle: article.excerpt || '',
  category: article.category || 'Editorial',
  readTime: `${Math.max(3, Math.ceil((article.content || '').split(/\s+/).length / 220))} min read`,
  image: article.cover_image_url || '/brand/tanelia-care-kit.svg',
  author: article.author || 'Tanelia Editorial',
  date: article.published_at ? new Date(article.published_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '',
  featuredProductIds: selectFeaturedProducts(article, catalog, 2).map((product) => product.id),
  // Preserve markdown-style headings and lists so the article renderer can emit
  // real H2/H3/UL structure (better on-page SEO than flat paragraphs).
  content: String(article.content || '').split(/\n\s*\n/).map((paragraph: string) => paragraph.trim()).filter(Boolean),
  quote: undefined,
  tags: article.focus_keyword ? [article.focus_keyword] : [],
  slug: article.slug,
  language: languageFromSlug(article.slug),
  seoTitle: article.seo_title,
  seoDescription: article.seo_description,
});

export class ContentController {
  static async listArticles(_req: Request, res: Response) {
    try {
      const [{ data, error }, catalog] = await Promise.all([
        supabase.from('journal_articles').select('*').eq('status', 'published').order('published_at', { ascending: false }).limit(500),
        loadCatalogProducts().catch(() => [] as CatalogProduct[]),
      ]);
      if (error) throw error;
      res.json((data || []).map((article: any) => formatArticle(article, catalog)));
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Unable to load journal' });
    }
  }

  static async getArticle(req: Request, res: Response) {
    try {
      const [{ data, error }, catalog] = await Promise.all([
        supabase.from('journal_articles').select('*').eq('status', 'published').eq('slug', req.params.slug).single(),
        loadCatalogProducts().catch(() => [] as CatalogProduct[]),
      ]);
      if (error || !data) return res.status(404).json({ error: 'Article not found' });
      res.json(formatArticle(data, catalog));
    } catch (error: any) { res.status(500).json({ error: error.message || 'Unable to load article' }); }
  }
}
