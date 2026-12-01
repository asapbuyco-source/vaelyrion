import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { JOURNAL_CATEGORIES, journalCategoryBySlug } from '../../data/journalCategories';

export const JournalCategoryPage: React.FC = () => {
  const {
    articles,
    activeJournalCategorySlug,
    setJournalCategory,
    setCurrentView,
    setSelectedArticleId,
    setCollection,
  } = useStore();

  const config = journalCategoryBySlug(activeJournalCategorySlug) || JOURNAL_CATEGORIES[0];
  const matching = articles.filter((entry) => entry.category === config.category);
  const list = (matching.length > 0 ? matching : articles).slice(0, 24);

  return (
    <div className="bg-[#FAF8F5] min-h-screen pb-24">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/', onClick: () => setCurrentView('home') },
          { label: 'Journal', href: '/journal', onClick: () => setCurrentView('discover') },
          { label: config.label },
        ]}
      />

      <section className="bg-[#F4EFEA] border-b border-[#141414]/10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-3">
          <p className="text-xs uppercase tracking-[0.25em] text-[#8E7348] font-semibold">The Tanelia Journal</p>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#141414]">{config.title.split('|')[0].trim()}</h1>
          <p className="text-sm text-stone-600 font-light max-w-xl mx-auto">{config.intro}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex flex-wrap items-center justify-center gap-2 pb-8">
          {JOURNAL_CATEGORIES.map((category) => (
            <a
              key={category.slug}
              href={`/journal/category/${category.slug}`}
              onClick={(event) => { event.preventDefault(); setJournalCategory(category.slug); }}
              className={`px-4 py-2 text-[11px] uppercase tracking-wider font-semibold rounded-full border transition-colors ${
                category.slug === config.slug
                  ? 'bg-[#141414] text-white border-[#141414]'
                  : 'bg-white text-stone-600 border-[#141414]/10 hover:border-[#B5935A]'
              }`}
            >
              {category.label}
            </a>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {list.map((entry) => (
            <a
              key={entry.id}
              href={entry.slug ? `/journal/${entry.slug}` : '/journal'}
              onClick={(event) => { event.preventDefault(); setSelectedArticleId(entry.id); setCurrentView('discover-article'); }}
              className="group bg-white border border-[#141414]/8 overflow-hidden hover:shadow-xl transition-all duration-300"
            >
              <div className="aspect-[16/10] overflow-hidden bg-stone-100">
                <img
                  src={entry.image}
                  alt={entry.title}
                  width={480}
                  height={300}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-5 space-y-2">
                <span className="text-[10px] uppercase tracking-wider text-[#B5935A] font-semibold">{entry.category} · {entry.readTime}</span>
                <h2 className="font-serif text-lg text-stone-900 leading-snug group-hover:text-[#8E7348] transition-colors">{entry.title}</h2>
                <p className="text-xs text-stone-500 font-light line-clamp-2">{entry.subtitle}</p>
                <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider font-semibold text-[#8E7348]">
                  Read <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </a>
          ))}
        </div>

        {list.length === 0 && (
          <p className="text-center text-sm text-stone-500 font-light py-16">New stories are being prepared for this category.</p>
        )}

        <div className="mt-12 bg-[#141414] text-[#FAF8F5] rounded-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl">Ready to choose your piece?</h2>
            <p className="text-xs text-stone-400 font-light mt-1">Browse the collection or use the size and bundle guide first.</p>
          </div>
          <div className="flex gap-3">
            <a href="/size-guide" onClick={(event) => { event.preventDefault(); setCurrentView('size-guide'); }} className="border border-[#B5935A] text-[#E8DFC8] text-xs uppercase tracking-wider font-semibold px-5 py-3 rounded-xs">Size guide</a>
            <a href="/collections/wigs" onClick={(event) => { event.preventDefault(); setCollection('wigs'); }} className="bg-[#B5935A] text-[#141414] text-xs uppercase tracking-wider font-semibold px-5 py-3 rounded-xs">Shop wigs</a>
          </div>
        </div>
      </div>
    </div>
  );
};
