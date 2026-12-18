import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Star, 
  Truck, 
  ShieldCheck, 
  Sparkles, 
  Calendar, 
  Package, 
  ChevronRight, 
  Share2, 
  Check, 
  ArrowLeft,
  Ruler,
  HelpCircle,
  Clock,
  Plus,
  Minus,
  CheckCircle2
} from 'lucide-react';
import { Product, HairDensity, LaceType, HairColor } from '../../types';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from './ProductCard';
import { SmartImage } from '../common/SmartImage';
import { Breadcrumbs } from '../common/Breadcrumbs';
import { CATEGORY_TO_COLLECTION, collectionBySlug } from '../../data/collections';
import { lengthSurchargeEuros } from '../../lib/pricing';
import { track } from '../../lib/analytics';
import { GUIDES_BY_CATEGORY, GUIDES_BY_TEXTURE } from '../../data/guideMaps';
import { getProductTranslation, translatedLocalesForProduct } from '../../data/productTranslations';

const PRODUCT_FAQS = [
  {
    q: 'How long does delivery take?',
    a: 'In-stock pieces ship within 24 hours and arrive in 2–4 business days in Norway, Sweden and Denmark, or 3–5 business days in the EU and UK. Made-to-order pieces take 10–18 business days.',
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

export const ProductDetailPage: React.FC = () => {
  const { 
    selectedProduct, 
    setCurrentView, 
    formatPrice, 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    products,
    articles,
    showToast,
    setCollection,
    activeLocale
  } = useStore();

  const product = selectedProduct || (products.length > 0 ? products[0] : null);

  useEffect(() => {
    if (product?.id) track('product_view', { productId: product.id });
  }, [product?.id]);

  // Variant States
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedLength, setSelectedLength] = useState<string>(product?.lengths?.[0] || '');
  const [selectedDensity, setSelectedDensity] = useState<HairDensity>((product?.densities?.[0] as HairDensity) || '180%');
  const [selectedLace, setSelectedLace] = useState<LaceType>((product?.laceTypes?.[0] as LaceType) || '13x4 HD Swiss Lace');
  const [selectedColor, setSelectedColor] = useState<HairColor>((product?.colors?.[0] as HairColor) || 'Natural Black (#1B)');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'unboxing' | 'shipping' | 'care'>('details');

  // Reset variant selections when navigating between products (related items, quick links)
  useEffect(() => {
    if (!product) return;
    setActiveImageIdx(0);
    setQuantity(1);
    setSelectedLength(product.lengths?.[0] || '20 inch');
    setSelectedDensity((product.densities?.[0] as HairDensity) || '180%');
    setSelectedLace((product.laceTypes?.[0] as LaceType) || '13x4 HD Swiss Lace');
    setSelectedColor((product.colors?.[0] as HairColor) || 'Natural Black (#1B)');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  // Swipe Gesture State
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const minSwipeDistance = 40;

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd || !product) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (isLeftSwipe && activeImageIdx < (product.images?.length || 1) - 1) {
      setActiveImageIdx(prev => prev + 1);
    }
    if (isRightSwipe && activeImageIdx > 0) {
      setActiveImageIdx(prev => prev - 1);
    }
  };

  // Loading / not-found guard — deep links render while the catalog is still fetching.
  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4" role="status" aria-live="polite">
        <div className="h-8 w-8 rounded-full border-2 border-[#B5935A]/30 border-t-[#B5935A] animate-spin" />
        <p className="text-xs uppercase tracking-[0.18em] text-stone-500">Preparing this piece</p>
      </div>
    );
  }

  // Not every attribute applies to every product type. Keep irrelevant
  // selectors (lace on bundles, density on accessories) out of the UI.
  const showDensity = product.densities.length > 0 && ['wigs', 'closures', 'frontals', 'extensions'].includes(product.category);
  const showLace = product.laceTypes.length > 0 && ['wigs', 'closures', 'frontals'].includes(product.category);
  const isAccessory = product.category === 'accessories';
  const displayDetails = product.details.length > 0
    ? product.details
    : [
        product.textures.length > 0 ? `Texture: ${product.textures.join(', ')}` : null,
        product.lengths.length > 0 ? `Lengths: ${product.lengths.join(', ')}` : null,
        showDensity ? `Density: ${product.densities.join(', ')}` : null,
        showLace ? `Lace: ${product.laceTypes.join(', ')}` : null,
      ].filter(Boolean) as string[];

  // Length price calculation — mirrors the server rule (server/lib/pricing.ts)
  const currentUnitPrice = product.price + lengthSurchargeEuros(selectedLength);
  const translation = activeLocale ? getProductTranslation(product.slug, activeLocale) : null;
  const displayTitle = translation?.title || product.title;
  const displayDescription = translation?.description || product.description;
  const isSaved = isInWishlist(product.id);

  const handleAddToBag = () => {
    addToCart(product, {
      length: selectedLength,
      density: selectedDensity,
      lace: selectedLace,
      color: selectedColor,
      quantity
    });
  };

  const handleBuyNow = () => {
    addToCart(product, {
      length: selectedLength,
      density: selectedDensity,
      lace: selectedLace,
      color: selectedColor,
      quantity
    });
    setCurrentView('checkout');
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Link Copied', 'Product link copied to clipboard.', 'gold');
    }
  };

  const fallbackFor = (category: string) => {
    if (category === 'bundles') return 'bundles';
    if (category === 'accessories') return 'care';
    return 'portrait';
  };

  // Related products
  const relatedProducts = products
    .filter(p => p.id !== product.id && (p.category === product.category || p.isTrending))
    .slice(0, 3);

  // Curated guide maps by category/texture, with a latest-guides fallback.
  const guideSlugs = [
    ...(GUIDES_BY_CATEGORY[product.category] || []),
    ...product.textures.flatMap((texture) => GUIDES_BY_TEXTURE[texture] || []),
  ];
  const mappedGuides = [...new Set(guideSlugs)]
    .map((slug) => articles.find((entry) => entry.slug === slug))
    .filter(Boolean) as typeof articles;
  const relatedGuides = (mappedGuides.length > 0 ? mappedGuides : articles).slice(0, 3);

  return (
    <div className="bg-[#FAF8F5] min-h-screen pb-24">
      {(() => {
        const collectionSlug = CATEGORY_TO_COLLECTION[product.category];
        const collection = collectionBySlug(collectionSlug || null);
        return (
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/', onClick: () => setCurrentView('home') },
              { label: 'Shop', href: '/shop', onClick: () => setCurrentView('shop') },
              ...(collection
                ? [{ label: collection.h1, href: `/collections/${collection.slug}`, onClick: () => setCollection(collection.slug) }]
                : []),
              { label: displayTitle },
            ]}
          />
        );
      })()}

      {/* Top Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 border-b border-[#141414]/6">
        <div className="flex items-center justify-between text-xs text-stone-500 font-light">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setCurrentView('shop')}
              className="hover:text-black transition-colors flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Collection</span>
            </button>
            <span>/</span>
            <span className="capitalize">{product.category}</span>
            <span>/</span>
            <span className="text-black font-medium truncate max-w-[200px] sm:max-w-xs">{displayTitle}</span>
          </div>

          <button 
            onClick={handleShare}
            className="flex items-center gap-1.5 hover:text-black transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </div>

      {/* Main PDP Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          
          {/* LEFT: Editorial Gallery (7 cols on lg) */}
          <div className="lg:col-span-7 space-y-4 select-none">
            {/* Primary Large Image */}
            <div 
              className="relative aspect-4/5 w-full bg-[#EFEAE4] rounded-sm overflow-hidden border border-[#141414]/8 shadow-xs touch-pan-y"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <SmartImage
                src={product.images[activeImageIdx] || product.images[0]}
                alt={`${product.title}${product.textures?.length ? ` - ${product.textures.join(', ')}` : ''}${product.lengths?.length ? ` ${product.lengths.join(', ')}` : ''} | Tanelia hair`}
                fallbackKind={fallbackFor(product.category)}
                className="w-full h-full object-cover object-center transition-opacity duration-300 pointer-events-none"
                draggable={false}
              />

              {/* Status Badge */}
              <div className="absolute top-4 left-4 flex flex-col gap-2 pointer-events-none">
                {product.isPreOrder ? (
                  <span className="bg-[#141414]/90 backdrop-blur-md text-[#FAF8F5] text-xs uppercase font-semibold tracking-widest px-3.5 py-1.5 rounded-xs border border-[#B5935A]/40 flex items-center gap-1.5 shadow-md">
                    <Calendar className="w-3.5 h-3.5 text-[#B5935A]" />
                    <span>Made to Order</span>
                  </span>
                ) : (
                  <span className="bg-emerald-950/90 backdrop-blur-md text-emerald-100 text-xs uppercase font-semibold tracking-widest px-3.5 py-1.5 rounded-xs border border-emerald-400/40 flex items-center gap-1.5 shadow-md">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>In Stock · Prepared in Oslo</span>
                  </span>
                )}
              </div>

              {/* Wishlist Heart */}
              <button
                onClick={() => toggleWishlist(product.id)}
                className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 backdrop-blur-xs hover:bg-white text-stone-800 transition-all shadow-md cursor-pointer z-10"
              >
                <Heart className={`w-5 h-5 ${isSaved ? 'fill-[#B5935A] text-[#B5935A]' : ''}`} />
              </button>

              {/* Mobile Swipe Indicators (Dots) */}
              {product.images.length > 1 && (
                <div className="absolute bottom-4 inset-x-0 flex justify-center gap-1.5 sm:hidden">
                  {product.images.map((_, idx) => (
                    <div 
                      key={idx} 
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        activeImageIdx === idx ? 'w-4 bg-[#B5935A]' : 'w-1.5 bg-white/60'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Thumbnails Row */}
            {product.images.length > 1 && (
              <div className="hidden sm:grid grid-cols-4 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative aspect-4/5 rounded-xs overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImageIdx === idx ? 'border-[#B5935A] shadow-xs' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <SmartImage
                      src={img}
                      alt={`${product.title} — gallery view ${idx + 1}`}
                      fallbackKind={fallbackFor(product.category)}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Product Information & Purchase Configurator (5 cols on lg) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Header & Rating */}
            <div className="space-y-2 border-b border-[#141414]/10 pb-5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8E7348] font-medium uppercase tracking-widest">{product.hairOrigin}</span>
                <div className="flex items-center gap-1.5 text-stone-800">
                  <div className="flex text-[#B5935A]">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#B5935A]" />
                    ))}
                  </div>
                  <span className="font-semibold">{product.rating}</span>
                  <span className="text-stone-400">({product.reviewCount} reviews)</span>
                </div>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-[#141414] leading-tight">
                {displayTitle}
              </h1>

              {translatedLocalesForProduct(product.slug).length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-wider">
                  <a href={`/products/${product.slug}`} className={!activeLocale ? 'font-bold text-stone-900' : 'text-stone-500 hover:text-[#8E7348]'}>EN</a>
                  {translatedLocalesForProduct(product.slug).map((locale) => (
                    <a
                      key={locale}
                      href={`/${locale}/products/${product.slug}`}
                      className={activeLocale === locale ? 'font-bold text-stone-900' : 'text-stone-500 hover:text-[#8E7348]'}
                    >
                      {locale.toUpperCase()}
                    </a>
                  ))}
                </div>
              )}

              <p className="text-xs sm:text-sm text-stone-600 font-light leading-relaxed">
                {displayDescription}
              </p>

              {/* Price */}
              <div className="flex items-baseline gap-3 pt-2">
                <span className="font-mono text-2xl sm:text-3xl font-semibold text-[#141414]">
                  {formatPrice(currentUnitPrice)}
                </span>
                {product.originalPrice && (
                  <span className="font-mono text-sm text-stone-400 line-through">
                    {formatPrice(product.originalPrice + lengthSurchargeEuros(selectedLength))}
                  </span>
                )}
                <span className="text-xs text-stone-500 font-light">VAT included · Duty-Free to EU & Norway</span>
              </div>
            </div>

            {/* Delivery Status Box */}
            <div className={`p-4 rounded-2xl border ${product.isPreOrder ? 'bg-[#FAF5ED] border-[#E5DAC8]' : 'bg-emerald-50/50 border-emerald-200'} shadow-sm`}>
              <div className="flex items-start gap-3">
                {product.isPreOrder ? (
                  <Clock className="w-4 h-4 text-[#8E7348] shrink-0 mt-0.5" />
                ) : (
                  <Truck className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                )}
                <div className="text-xs space-y-1">
                  <p className="font-semibold text-stone-900">
                    {product.isPreOrder ? 'Made to Order' : 'In Stock — Ships from Oslo'}
                  </p>
                  <p className="text-stone-600 font-light leading-relaxed">
                    {product.estimatedDelivery}
                  </p>
                  {product.isPreOrder && (
                    <p className="text-[11px] text-[#8E7348] font-medium pt-1">
                      Finished by hand in the atelier, then dispatched from Oslo.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Variant Selectors */}
            <div className="space-y-6 pt-2">
              
              {/* Length Selector */}
              <div>
                <div className="flex items-center justify-between text-xs mb-2.5">
                  <span className="font-semibold uppercase tracking-wider text-stone-800">
                    Hair Length: <span className="text-[#8E7348] font-mono">{selectedLength}</span>
                  </span>
                  <button 
                    onClick={() => setActiveTab('care')}
                    className="text-stone-500 hover:text-black transition-colors flex items-center gap-1 font-light cursor-pointer text-[11px]"
                  >
                    <Ruler className="w-3 h-3" />
                    <span>Length Guide</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.lengths.map((len) => {
                    const isSelected = selectedLength === len;
                    const num = parseInt(len);
                    const diff = num > 20 ? (num - 20) * 15 : 0;
                    return (
                      <button
                        key={len}
                        onClick={() => setSelectedLength(len)}
                        className={`py-2 px-4 text-xs font-mono rounded-xl border transition-all duration-200 cursor-pointer ${
                          isSelected 
                            ? 'bg-[#141414] text-[#FAF8F5] border-[#141414] font-semibold shadow-md' 
                            : 'bg-white text-stone-700 border-[#141414]/10 hover:border-black/30 hover:shadow-sm'
                        }`}
                      >
                        <span>{len}</span>
                        {diff > 0 && <span className="text-[10px] text-stone-400 ml-1">(+{formatPrice(diff)})</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Density Selector */}
              {showDensity && (
                <div>
                  <div className="text-xs mb-2.5">
                    <span className="font-semibold uppercase tracking-wider text-stone-800">
                      Hair Density: <span className="text-[#8E7348] font-mono">{selectedDensity}</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {product.densities.map((den) => (
                      <button
                        key={den}
                        onClick={() => setSelectedDensity(den)}
                        className={`py-2 px-2 text-xs text-center rounded-xl border transition-all duration-200 cursor-pointer ${
                          selectedDensity === den 
                            ? 'bg-[#141414] text-[#FAF8F5] border-[#141414] font-semibold shadow-md' 
                            : 'bg-white text-stone-700 border-[#141414]/10 hover:border-black/30 hover:shadow-sm'
                        }`}
                      >
                        {den}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Lace Type Selector */}
              {showLace && (
                <div>
                  <div className="text-xs mb-2.5">
                    <span className="font-semibold uppercase tracking-wider text-stone-800">
                      Lace Architecture: <span className="text-[#8E7348]">{selectedLace}</span>
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {product.laceTypes.map((lace) => (
                      <button
                        key={lace}
                        onClick={() => setSelectedLace(lace)}
                        className={`py-3 px-4 text-xs text-left rounded-xl border flex items-center justify-between transition-all duration-200 cursor-pointer ${
                          selectedLace === lace 
                            ? 'bg-[#FAF5ED] border-[#B5935A] text-stone-900 font-medium shadow-sm' 
                            : 'bg-white border-[#141414]/10 text-stone-700 hover:border-[#141414]/30 hover:shadow-sm'
                        }`}
                      >
                        <span>{lace}</span>
                        {selectedLace === lace && <Check className="w-3.5 h-3.5 text-[#B5935A]" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Selector */}
              <div>
                <div className="text-xs mb-2.5">
                  <span className="font-semibold uppercase tracking-wider text-stone-800">
                    Color Shade: <span className="text-[#8E7348]">{selectedColor}</span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`py-2 px-4 text-xs rounded-xl border transition-all duration-200 cursor-pointer ${
                        selectedColor === color
                          ? 'bg-[#141414] text-white border-[#141414] font-medium shadow-md'
                          : 'bg-white text-stone-700 border-[#141414]/10 hover:border-[#141414]/30 hover:shadow-sm'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity & CTAs */}
              <div className="pt-4 space-y-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  {/* Quantity Counter */}
                  <div className="flex items-center justify-between sm:justify-start border border-[#141414]/15 rounded-2xl bg-white shadow-sm p-1">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-3.5 hover:bg-[#EFEAE4] rounded-xl transition-colors cursor-pointer text-stone-600"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-4 text-xs font-mono font-semibold">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-3.5 hover:bg-[#EFEAE4] rounded-xl transition-colors cursor-pointer text-stone-600"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Add to Bag CTA */}
                  <button
                    onClick={handleAddToBag}
                    className="flex-1 bg-[#141414] hover:bg-[#2A2A2A] text-[#FAF8F5] py-4 px-6 rounded-2xl text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-[0.98]"
                  >
                    <span>Add to Bag</span>
                    <span>•</span>
                    <span className="font-mono">{formatPrice(currentUnitPrice * quantity)}</span>
                  </button>
                </div>

                {/* Buy Now */}
                <button
                  onClick={handleBuyNow}
                  className="w-full bg-[#B5935A] hover:bg-[#C5A880] text-black py-4 px-6 rounded-2xl text-xs uppercase tracking-widest font-bold transition-all cursor-pointer shadow-sm active:scale-[0.98]"
                >
                  Buy Now
                </button>
              </div>

              {/* Guarantees & Pillars */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#141414]/8 text-[11px] text-stone-600 font-light">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#B5935A] shrink-0" />
                  <span>14-Day Lace Inspection</span>
                </div>
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#B5935A] shrink-0" />
                  <span>Tanelia Hard Box Packaging</span>
                </div>
              </div>

            </div>

          </div>

        </div>

        {/* Tabbed In-Depth Information Section */}
        <div className="mt-16 sm:mt-24 border-t border-[#141414]/10 pt-10">
          <div className="flex border-b border-[#141414]/10 overflow-x-auto gap-8">
            {[
              { id: 'details', label: 'Hair Specifications' },
              { id: 'unboxing', label: 'Luxury Unboxing Experience' },
              { id: 'shipping', label: 'Delivery & Preparation' },
              { id: 'care', label: 'Care & Maintenance Guide' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`pb-3 text-xs uppercase tracking-widest font-semibold whitespace-nowrap transition-colors relative cursor-pointer ${
                  activeTab === tab.id ? 'text-[#141414]' : 'text-stone-400 hover:text-stone-700'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#B5935A]"></span>
                )}
              </button>
            ))}
          </div>

          <div className="py-8">
            {activeTab === 'details' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs leading-relaxed text-stone-700">
                <div className="space-y-4">
                  <h4 className="font-serif text-lg text-stone-900">Atelier Construction & Specifications</h4>
                  <ul className="space-y-2 font-light">
                    {displayDetails.map((d, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#B5935A] font-bold">•</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-4 bg-[#F4EFEA] p-6 rounded-sm">
                  <h4 className="font-serif text-lg text-stone-900">Material Provenance</h4>
                  <p className="font-light">
                    <strong>{isAccessory ? 'Material' : 'Hair Origin'}:</strong> {product.hairOrigin}.
                    {!isAccessory && ' Each piece is inspected and finished by hand in Oslo.'}
                  </p>
                  {showLace && product.laceTypes.length > 0 && (
                    <p className="font-light">
                      <strong>Lace options:</strong> {product.laceTypes.join(', ')}.
                    </p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'unboxing' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-5 bg-white border border-[#141414]/10 rounded-sm space-y-2">
                  <div className="w-8 h-8 rounded-full bg-[#FAF5ED] flex items-center justify-center text-[#B5935A] font-serif font-bold">1</div>
                  <h5 className="font-serif text-base text-stone-900">Rigid Magnetic Black Box</h5>
                  <p className="text-xs text-stone-600 font-light">
                    Sturdy velvet-lined hard storage chest featuring gold-foil stamped Tanelia crest.
                  </p>
                </div>
                <div className="p-5 bg-white border border-[#141414]/10 rounded-sm space-y-2">
                  <div className="w-8 h-8 rounded-full bg-[#FAF5ED] flex items-center justify-center text-[#B5935A] font-serif font-bold">2</div>
                  <h5 className="font-serif text-base text-stone-900">22-Momme Silk Storage Pouch</h5>
                  <p className="text-xs text-stone-600 font-light">
                    Protective mulberry silk pouch and signature silk sleeping bonnet to preserve hydration.
                  </p>
                </div>
                <div className="p-5 bg-white border border-[#141414]/10 rounded-sm space-y-2">
                  <div className="w-8 h-8 rounded-full bg-[#FAF5ED] flex items-center justify-center text-[#B5935A] font-serif font-bold">3</div>
                  <h5 className="font-serif text-base text-stone-900">Certificate of Authenticity & QR</h5>
                  <p className="text-xs text-stone-600 font-light">
                    Numbered certificate of origin, wide-tooth detangling comb, and stylist masterclass link.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="space-y-6 text-xs text-stone-700">
                <div className="bg-[#FAF5ED] p-6 rounded-sm border border-[#E5DAC8] space-y-3">
                  <h4 className="font-serif text-lg text-stone-900">The Tanelia Delivery Promise</h4>
                  <p className="font-light leading-relaxed">
                    To maintain the quality of every piece, your order is finished by hand and dispatched fresh — nothing sits in a warehouse.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div className="p-3 bg-white/80 rounded-xs">
                      <span className="font-semibold text-stone-900 block">1. Atelier Preparation</span>
                      <span className="text-[11px] text-stone-600">Your piece is finished by hand and inspected.</span>
                    </div>
                    <div className="p-3 bg-white/80 rounded-xs">
                      <span className="font-semibold text-stone-900 block">2. Journey to Oslo</span>
                      <span className="text-[11px] text-stone-600">Temperature-controlled transit to the Tanelia house.</span>
                    </div>
                    <div className="p-3 bg-white/80 rounded-xs">
                      <span className="font-semibold text-stone-900 block">3. Oslo Preparation</span>
                      <span className="text-[11px] text-stone-600">Conditioned, placed in its keepsake box, and sent with care.</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'care' && (
              <div className="space-y-4 text-xs text-stone-700">
                <h4 className="font-serif text-lg text-stone-900">How to Maintain Your Tanelia Crown</h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 font-light">
                  {product.careInstructions.map((inst, i) => (
                    <li key={i} className="p-4 bg-white border border-[#141414]/10 rounded-sm flex items-start gap-3">
                      <Sparkles className="w-4 h-4 text-[#B5935A] shrink-0 mt-0.5" />
                      <span>{inst}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Customer Reviews Section */}
        <div className="mt-16 pt-12 border-t border-[#141414]/10">
          <div className="mb-8">
            <h3 className="font-serif text-2xl text-stone-900">Client Reviews</h3>
            <p className="text-xs text-stone-500 font-light mt-1">Reviews from verified Tanelia clients</p>
          </div>

          {(product.reviewCount || 0) > 0 && (product.rating || 0) > 0 ? (
            <div className="bg-white border border-[#141414]/10 rounded-sm p-5">
              <p className="font-serif text-lg text-stone-900">Rated {product.rating} / 5</p>
              <p className="text-xs text-stone-500 font-light mt-1">
                Based on {product.reviewCount} verified client review{product.reviewCount === 1 ? '' : 's'}.
              </p>
            </div>
          ) : (
            <div className="p-10 bg-white border border-[#141414]/10 rounded-sm text-center space-y-3">
              <Star className="w-6 h-6 text-[#B5935A] mx-auto" />
              <p className="font-serif text-lg text-stone-900">No reviews yet</p>
              <p className="text-xs text-stone-500 font-light max-w-xs mx-auto">
                This piece is new to the collection. Once clients share their experience, their verified reviews will appear here.
              </p>
            </div>
          )}
        </div>

        {/* Product FAQ + related reading */}
        <section className="mt-14 pt-10 border-t border-[#141414]/10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div>
              <h2 className="font-serif text-2xl text-stone-900">Questions, answered</h2>
              <div className="mt-4 space-y-2">
                {PRODUCT_FAQS.map((faq) => (
                  <details key={faq.q} className="bg-white border border-[#141414]/10 rounded-sm px-4 py-3">
                    <summary className="font-serif text-sm text-stone-900 cursor-pointer">{faq.q}</summary>
                    <p className="text-xs text-stone-600 font-light mt-2 leading-relaxed">{faq.a}</p>
                  </details>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-serif text-2xl text-stone-900">Related reading</h2>
              <ul className="mt-4 space-y-3">
                {relatedGuides.map((entry) => (
                  <li key={entry.id}>
                    <a
                      href={entry.slug ? `/journal/${entry.slug}` : '/journal'}
                      className="group block"
                    >
                      <span className="text-[10px] uppercase tracking-wider text-[#B5935A]">{entry.category}</span>
                      <span className="block font-serif text-base text-stone-900 group-hover:text-[#8E7348] transition-colors leading-snug">
                        {entry.title}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-4 text-[11px] uppercase tracking-wider font-semibold">
                <a href="/size-guide" onClick={(event) => { event.preventDefault(); setCurrentView('size-guide'); }} className="text-[#8E7348] hover:text-[#141414]">Size guide</a>
                <a href="/compare" onClick={(event) => { event.preventDefault(); setCurrentView('compare'); }} className="text-[#8E7348] hover:text-[#141414]">Compare lace & textures</a>
              </div>
            </div>
          </div>
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-12 border-t border-[#141414]/10">
            <div className="text-center max-w-xl mx-auto mb-10">
              <span className="text-xs uppercase tracking-widest text-[#B5935A] font-semibold">Complementary Looks</span>
              <h3 className="font-serif text-2xl sm:text-3xl text-stone-900 mt-1">Complete Your Curation</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Sticky Mobile Purchase Bar (Sitting neatly above mobile bottom nav) */}
      <div className="lg:hidden fixed bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] inset-x-0 bg-[#FAF8F5]/98 backdrop-blur-md border-t border-[#141414]/10 px-4 py-2.5 z-40 shadow-2xl flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="font-mono text-sm font-semibold text-stone-900">{formatPrice(currentUnitPrice)}</span>
          <p className="text-[10px] text-stone-500 truncate max-w-[120px]">{selectedLength} · {selectedDensity}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleAddToBag}
            className="bg-[#141414] hover:bg-black text-[#FAF8F5] text-[11px] uppercase tracking-widest font-semibold py-2.5 px-4 rounded-xs active:scale-98 transition-transform"
          >
            Add to Bag
          </button>
          <button
            onClick={handleBuyNow}
            className="bg-[#B5935A] hover:bg-[#C5A880] text-black text-[11px] uppercase tracking-widest font-bold py-2.5 px-4 rounded-xs active:scale-98 transition-transform"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};
