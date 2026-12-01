import React from 'react';
import { ArrowRight, Check, HelpCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { comparisonBySlug } from '../../data/comparisons';

export const ComparisonDetailPage: React.FC = () => {
  const { selectedComparisonSlug, setCurrentView, setComparison, setCollection } = useStore();
  const comparison = comparisonBySlug(selectedComparisonSlug);

  if (!comparison) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <p className="text-sm text-stone-600">This comparison could not be found.</p>
        <button onClick={() => setCurrentView('compare')} className="bg-[#141414] text-white text-xs uppercase tracking-widest px-6 py-3 cursor-pointer">
          All comparisons
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F5] min-h-screen pb-24">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/', onClick: () => setCurrentView('home') },
          { label: 'Compare', href: '/compare', onClick: () => setCurrentView('compare') },
          { label: comparison.title },
        ]}
      />

      <section className="bg-[#F4EFEA] border-b border-[#141414]/10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-3">
          <p className="text-xs uppercase tracking-[0.25em] text-[#8E7348] font-semibold">Compare</p>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#141414]">{comparison.h1}</h1>
          <p className="text-sm text-stone-600 font-light max-w-2xl mx-auto">{comparison.intro}</p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <div className="overflow-x-auto bg-white border border-[#141414]/10 rounded-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#141414] text-[#FAF8F5] text-left text-[11px] uppercase tracking-wider">
                <th className="px-4 py-4 font-medium">Feature</th>
                <th className="px-4 py-4 font-medium">{comparison.aLabel}</th>
                <th className="px-4 py-4 font-medium">{comparison.bLabel}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141414]/6">
              {comparison.rows.map((row) => (
                <tr key={row.feature}>
                  <td className="px-4 py-3.5 text-[11px] uppercase tracking-wider text-stone-500">{row.feature}</td>
                  <td className="px-4 py-3.5 text-stone-800">{row.a}</td>
                  <td className="px-4 py-3.5 text-stone-800">{row.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-[#FAF5ED] border border-[#E8DFC8] rounded-sm p-6 sm:p-8 space-y-3">
          <h2 className="font-serif text-xl text-stone-900">The short answer</h2>
          <p className="text-sm text-[#7A5B28] font-light leading-relaxed">{comparison.verdict}</p>
          <div className="flex flex-wrap gap-4 pt-2 text-[11px] uppercase tracking-wider font-semibold">
            {comparison.collectionSlugs.map((slug) => (
              <a
                key={slug}
                href={`/collections/${slug}`}
                onClick={(event) => { event.preventDefault(); setCollection(slug); }}
                className="inline-flex items-center gap-1 text-[#8E7348] hover:text-[#141414]"
              >
                Shop {slug} <ArrowRight className="w-3 h-3" />
              </a>
            ))}
            <a
              href={`/journal/${comparison.relatedArticleSlug}`}
              className="inline-flex items-center gap-1 text-[#8E7348] hover:text-[#141414]"
            >
              Read the full guide <ArrowRight className="w-3 h-3" />
            </a>
          </div>
        </div>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#8E7348]" />
            <h2 className="font-serif text-2xl text-stone-900">Frequently asked questions</h2>
          </div>
          <div className="space-y-3">
            {comparison.faqs.map((faq) => (
              <details key={faq.q} className="bg-white border border-[#141414]/10 rounded-sm p-4">
                <summary className="font-serif text-base text-stone-900 cursor-pointer flex items-center justify-between gap-3">
                  {faq.q}
                  <Check className="w-4 h-4 text-[#B5935A] shrink-0" />
                </summary>
                <p className="text-sm text-stone-600 font-light mt-2 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-4 text-[11px] uppercase tracking-wider font-semibold">
          <a href="/compare" onClick={(event) => { event.preventDefault(); setCurrentView('compare'); }} className="text-[#8E7348] hover:text-[#141414]">All comparisons</a>
          <a href="/size-guide" onClick={(event) => { event.preventDefault(); setCurrentView('size-guide'); }} className="text-[#8E7348] hover:text-[#141414]">Size & fit guide</a>
        </div>
      </div>
    </div>
  );
};
