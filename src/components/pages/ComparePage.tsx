import React from 'react';
import { ArrowRight, Columns3 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Breadcrumbs } from '../common/Breadcrumbs';

interface ComparisonEntry {
  title: string;
  slug: string;
  category: string;
  summary: string;
  rows: Array<{ label: string; left: string; right: string }>;
}

const COMPARISONS: ComparisonEntry[] = [
  {
    title: 'HD Lace vs Transparent Lace',
    slug: 'hd-lace-vs-transparent-lace',
    category: 'Lace',
    summary: 'The most invisible hairline versus the most forgiving lace.',
    rows: [
      { label: 'Best for', left: 'Undetectable hairline', right: 'Repeated installs' },
      { label: 'Durability', left: 'Delicate', right: 'More resilient' },
      { label: 'Skill level', left: 'Experienced', right: 'Beginner-friendly' },
    ],
  },
  {
    title: 'Body Wave vs Deep Wave',
    slug: 'body-wave-vs-deep-wave',
    category: 'Texture',
    summary: 'Soft brushed-out movement versus defined, high-volume waves.',
    rows: [
      { label: 'Pattern', left: 'Loose S-wave', right: 'Deep defined wave' },
      { label: 'Maintenance', left: 'Low', right: 'Moderate' },
      { label: 'Effect', left: 'Everyday natural', right: 'Editorial volume' },
    ],
  },
  {
    title: '13x6 Frontal vs 5x5 Closure',
    slug: 'frontal-vs-closure-guide',
    category: 'Construction',
    summary: 'Full ear-to-ear hairline versus a low-maintenance crown finish.',
    rows: [
      { label: 'Coverage', left: 'Ear to ear', right: '5x5 crown area' },
      { label: 'Styling', left: 'Updos and deep parts', right: 'Protective, forward styles' },
      { label: 'Install time', left: 'Longer', right: 'Faster' },
    ],
  },
  {
    title: 'Single-Donor vs Blended Remy',
    slug: 'single-donor-hair-guide',
    category: 'Hair quality',
    summary: 'Aligned cuticles from one donor versus mixed strands.',
    rows: [
      { label: 'Cuticles', left: 'Aligned, intact', right: 'Mixed directions' },
      { label: 'Tangling', left: 'Rare', right: 'Common over time' },
      { label: 'Lifespan', left: 'Years', right: 'Months' },
    ],
  },
];

export const ComparePage: React.FC = () => {
  const { setCurrentView, setSelectedArticleId, articles } = useStore();

  const openComparison = (slug: string) => {
    const article = articles.find((entry) => entry.slug === slug);
    if (article) {
      setSelectedArticleId(article.id);
      setCurrentView('discover-article');
    } else {
      window.location.href = `/journal/${slug}`;
    }
  };

  return (
    <div className="bg-[#FAF8F5] min-h-screen pb-24">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/', onClick: () => setCurrentView('home') },
          { label: 'Compare' },
        ]}
      />

      <section className="bg-[#F4EFEA] border-b border-[#141414]/10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <p className="text-xs uppercase tracking-[0.25em] text-[#8E7348] font-semibold">Choose With Confidence</p>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#141414]">
            Compare Lace, Textures & Construction
          </h1>
          <p className="text-sm text-stone-600 font-light max-w-xl mx-auto">
            Side-by-side comparisons for the decisions that matter most: lace type, wave pattern, frontal or closure,
            and hair quality.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        {COMPARISONS.map((comparison) => (
          <a
            key={comparison.slug}
            href={`/journal/${comparison.slug}`}
            onClick={(event) => { event.preventDefault(); openComparison(comparison.slug); }}
            className="group bg-white border border-[#141414]/10 rounded-sm p-6 space-y-4 hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#8E7348] font-semibold">{comparison.category}</span>
              <Columns3 className="w-4 h-4 text-[#B5935A]" />
            </div>
            <h2 className="font-serif text-2xl text-stone-900 group-hover:text-[#8E7348] transition-colors">{comparison.title}</h2>
            <p className="text-xs text-stone-500 font-light leading-relaxed">{comparison.summary}</p>
            <div className="divide-y divide-[#141414]/6 text-xs">
              {comparison.rows.map((row) => (
                <div key={row.label} className="grid grid-cols-3 gap-2 py-2">
                  <span className="text-stone-400 uppercase tracking-wider text-[9px]">{row.label}</span>
                  <span className="text-stone-700">{row.left}</span>
                  <span className="text-stone-700">{row.right}</span>
                </div>
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wider font-semibold text-[#8E7348]">
              Read the comparison <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </span>
          </a>
        ))}
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#141414] text-[#FAF8F5] rounded-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl">Not sure which size or length?</h2>
            <p className="text-xs text-stone-400 font-light mt-1">Use the size and bundle guide, then shop the collection.</p>
          </div>
          <div className="flex gap-3">
            <a
              href="/size-guide"
              onClick={(event) => { event.preventDefault(); setCurrentView('size-guide'); }}
              className="border border-[#B5935A] text-[#E8DFC8] text-xs uppercase tracking-wider font-semibold px-5 py-3 rounded-xs"
            >
              Size guide
            </a>
            <a
              href="/shop"
              onClick={(event) => { event.preventDefault(); setCurrentView('shop'); }}
              className="bg-[#B5935A] text-[#141414] text-xs uppercase tracking-wider font-semibold px-5 py-3 rounded-xs"
            >
              Shop all
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
