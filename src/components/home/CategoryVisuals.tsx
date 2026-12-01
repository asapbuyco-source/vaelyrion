import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CategoryType } from '../../types';
import { SmartImage } from '../common/SmartImage';
import { CATEGORY_TO_COLLECTION } from '../../data/collections';

export const CategoryVisuals: React.FC = () => {
  const { setCurrentView, setFilters, setCollection } = useStore();

  const categories = [
    {
      title: 'HD Swiss Lace Wigs',
      subtitle: 'Undetectable melt — 13x6 frontals',
      category: 'wigs' as CategoryType,
      image: '/journal-covers/tanelia-opaline-deep-wave.webp',
      tag: 'Most Popular',
      span: 'lg:col-span-2 lg:row-span-2'
    },
    {
      title: 'Raw Virgin Bundles',
      subtitle: 'Single-donor temple cuticle aligned',
      category: 'bundles' as CategoryType,
      image: '/journal-covers/tanelia-fleur-bone-straight.webp',
      tag: 'Bestseller',
      span: ''
    },
    {
      title: 'HD Frontals & Closures',
      subtitle: '0.03mm invisible skin partings',
      category: 'frontals' as CategoryType,
      image: '/journal-covers/tanelia-camille-hd-closure.webp',
      tag: 'Micro Knots',
      span: ''
    },
    {
      title: 'Clip-In Extensions',
      subtitle: 'Ultra-flat polyurethane band sets',
      category: 'extensions' as CategoryType,
      image: '/journal-covers/tanelia-honorine-bone-straight.webp',
      tag: 'Instant Volume',
      span: ''
    },
    {
      title: 'Silk & Care Kits',
      subtitle: '22-momme mulberry silk bonnets',
      category: 'accessories' as CategoryType,
      image: '/brand/tanelia-care-kit.svg',
      tag: 'Longevity',
      span: ''
    },
  ];

  const handleClick = (cat: CategoryType) => {
    const collectionSlug = CATEGORY_TO_COLLECTION[cat];
    if (collectionSlug) {
      setCollection(collectionSlug);
      return;
    }
    setFilters(prev => ({ ...prev, category: cat, searchQuery: '' }));
    setCurrentView('shop');
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
      {/* Section Header */}
      <div className="flex items-end justify-between mb-10">
        <div>
          <p className="section-label text-xs uppercase tracking-[0.25em] text-[#B5935A] font-semibold mb-2">
            The Collections
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#141414] font-medium">
            Explore the House
          </h2>
        </div>
        <button
          onClick={() => {
            setFilters(prev => ({ ...prev, category: 'all' }));
            setCurrentView('shop');
          }}
          className="hidden sm:flex items-center gap-1.5 text-xs uppercase tracking-widest font-semibold text-[#141414] hover:text-[#8E7348] transition-colors cursor-pointer group"
        >
          <span>View the Collection</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Masonry-style category grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 auto-rows-[220px] lg:auto-rows-[200px]">
        {categories.map((item, idx) => (
          <a
            key={idx}
            href={CATEGORY_TO_COLLECTION[item.category] ? `/collections/${CATEGORY_TO_COLLECTION[item.category]}` : '/shop'}
            onClick={(event) => { event.preventDefault(); handleClick(item.category); }}
            className={`group relative overflow-hidden rounded-none cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-500 ${item.span}`}
          >
            <SmartImage
              src={item.image}
              alt={item.title}
              fallbackKind={item.category === 'accessories' ? 'care' : 'editorial'}
              className="w-full h-full object-cover object-center transition-transform duration-700 ease-out will-change-transform group-hover:scale-[1.06]"
              loading={idx < 2 ? 'eager' : 'lazy'}
              width={600}
              height={400}
            />

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

            {/* Top tag */}
            <div className="absolute top-4 left-4">
              <span className="bg-[#171614]/90 text-[#E8DFC8] text-[10px] uppercase font-bold tracking-widest px-3 py-1.5 border border-[#C8AD7F]/35 shadow-lg">
                {item.tag}
              </span>
            </div>

            {/* Bottom info */}
            <div className="absolute bottom-0 inset-x-0 p-5 text-white">
              <h3 className="font-serif text-xl lg:text-2xl font-medium leading-tight group-hover:text-[#E8DFC8] transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-stone-300 font-light mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {item.subtitle}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#B5935A]">
                <span>Explore</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform duration-300" />
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
