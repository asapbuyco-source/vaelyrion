import React, { useEffect, lazy, Suspense } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { CartDrawer } from './components/common/CartDrawer';
import { ToastContainer } from './components/common/ToastContainer';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { LiveChat } from './components/common/LiveChat';

// Pages
import { HomePage } from './components/home/HomePage';
import { ShopPage } from './components/shop/ShopPage';
import { WishlistPage } from './components/wishlist/WishlistPage';
import { OrderConfirmationPage } from './components/orders/OrderConfirmationPage';
import { OrderTrackingPage } from './components/orders/OrderTrackingPage';
import { AboutPage } from './components/pages/AboutPage';
import { ShippingPolicyPage } from './components/pages/ShippingPolicyPage';
import { ReturnsPolicyPage } from './components/pages/ReturnsPolicyPage';
import { FaqPage } from './components/pages/FaqPage';
import { ContactPage } from './components/pages/ContactPage';

// Content-heavy views are split into their own chunks.
const ProductDetailPage = lazy(() => import('./components/shop/ProductDetailPage').then((module) => ({ default: module.ProductDetailPage })));
const DiscoverPage = lazy(() => import('./components/discover/DiscoverPage').then((module) => ({ default: module.DiscoverPage })));
const ArticleDetailPage = lazy(() => import('./components/discover/ArticleDetailPage').then((module) => ({ default: module.ArticleDetailPage })));
const JournalCategoryPage = lazy(() => import('./components/discover/JournalCategoryPage').then((module) => ({ default: module.JournalCategoryPage })));
const SizeGuidePage = lazy(() => import('./components/pages/SizeGuidePage').then((module) => ({ default: module.SizeGuidePage })));
const ComparePage = lazy(() => import('./components/pages/ComparePage').then((module) => ({ default: module.ComparePage })));
const ComparisonDetailPage = lazy(() => import('./components/pages/ComparisonDetailPage').then((module) => ({ default: module.ComparisonDetailPage })));

// Heavy, non-home views are split into their own chunks.
const CheckoutPage = lazy(() =>
  import('./components/checkout/CheckoutPage').then((module) => ({ default: module.CheckoutPage })),
);
const AccountPage = lazy(() =>
  import('./components/account/AccountPage').then((module) => ({ default: module.AccountPage })),
);
const AdminPage = lazy(() =>
  import('./components/admin/AdminPage').then((module) => ({ default: module.AdminPage })),
);
import { collectionBySlug } from './data/collections';
import { getProductTranslation } from './data/productTranslations';

const AppContent: React.FC = () => {
  const { currentView, selectedProduct, articles, selectedArticleId, activeCollectionSlug, activeLocale } = useStore();
  const activeCollection = currentView === 'shop' ? collectionBySlug(activeCollectionSlug) : null;
  const productTranslation = currentView === 'product' && selectedProduct && activeLocale
    ? getProductTranslation(selectedProduct.slug, activeLocale)
    : null;

  useEffect(() => {
    const pageMeta: Record<string, { title: string; description: string }> = {
      home: {
        title: 'Tanelia | Single-Donor Hair, Fine Swiss Lace & Care',
        description: 'Discover Tanelia hair: single-donor wigs, fine Swiss lace, raw bundles, extensions, and considered care prepared in Oslo.'
      },
      shop: {
        title: 'Shop the Tanelia Collection | Wigs, Bundles & Fine Lace',
        description: 'Explore Tanelia single-donor wigs, raw bundles, fine Swiss lace frontals, closures, extensions, and silk care pieces.'
      },
      discover: {
        title: 'The Tanelia Journal | Hair Craft, Care & Sourcing',
        description: 'Read the Tanelia Journal for thoughtful guidance on hair craft, lace construction, sourcing, styling, and care.'
      },
      about: {
        title: 'About Tanelia | Hair, Considered',
        description: 'Learn how Tanelia selects single-donor hair, constructs fine Swiss lace, and prepares each piece in Oslo.'
      },
      faq: {
        title: 'Tanelia FAQ | Hair, Lace, Care & Delivery',
        description: 'Find answers about Tanelia hair origins, Swiss lace, care, release timing, delivery, and returns.'
      },
      contact: {
        title: 'Contact Tanelia | Client Services in Oslo',
        description: 'Contact Tanelia at taneliashop17@gmail.com for help with textures, lace, sizing, delivery, and your order.'
      }
    };
    const fallback = pageMeta[currentView] || pageMeta.home;
    const selectedArticle = articles.find(a => a.id === selectedArticleId) || (currentView === 'discover-article' ? articles[0] : undefined);
    const isProduct = currentView === 'product' && selectedProduct;
    const isArticle = currentView === 'discover-article' && selectedArticle;

    const title = isProduct
      ? (productTranslation?.seoTitle || productTranslation?.title || selectedProduct.seoTitle || `${selectedProduct.title} | Tanelia`)
      : isArticle
        ? (selectedArticle.title || 'Tanelia Journal')
        : activeCollection
          ? activeCollection.title
          : fallback.title;
    const description = isProduct
      ? (productTranslation?.seoDescription || productTranslation?.description || selectedProduct.seoDescription || selectedProduct.description)
      : isArticle
        ? (selectedArticle.subtitle || 'A Tanelia Journal story on hair craft, care, and sourcing.')
        : activeCollection
          ? activeCollection.description
          : fallback.description;

    document.title = title;
    document.documentElement.lang = productTranslation && activeLocale ? activeLocale : isArticle ? (selectedArticle.language || 'en') : 'en';
    const descriptionTag = document.querySelector('meta[name="description"]');
    descriptionTag?.setAttribute('content', description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    ogTitle?.setAttribute('content', title);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    ogDescription?.setAttribute('content', description);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${window.location.origin}${window.location.pathname}`;

    let schema = document.querySelector<HTMLScriptElement>('#tanelia-structured-data');
    if (!schema) {
      schema = document.createElement('script');
      schema.id = 'tanelia-structured-data';
      schema.type = 'application/ld+json';
      document.head.appendChild(schema);
    }

    const origin = window.location.origin;
    if (isProduct) {
      schema.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: selectedProduct.title,
        description: selectedProduct.description,
        image: selectedProduct.images?.[0] || `${origin}/brand/tanelia-favicon.png`,
        brand: { '@type': 'Brand', name: 'Tanelia' },
        sku: selectedProduct.slug,
        offers: {
          '@type': 'Offer',
          url: canonical.href,
          priceCurrency: 'EUR',
          price: selectedProduct.price,
          availability: selectedProduct.isPreOrder ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock'
        }
      });
    } else if (isArticle) {
      schema.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: selectedArticle.title,
        description: selectedArticle.subtitle,
        image: selectedArticle.image,
        author: { '@type': 'Organization', name: selectedArticle.author || 'Tanelia Editorial' },
        publisher: { '@type': 'Organization', name: 'Tanelia', url: origin },
        datePublished: selectedArticle.date || undefined,
        mainEntityOfPage: canonical.href
      });
    } else {
      schema.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            name: 'Tanelia',
            url: origin,
            logo: `${origin}/brand/tanelia-favicon.png`,
            email: 'taneliashop17@gmail.com',
            telephone: '+16728720703',
            sameAs: [
              'https://www.facebook.com/taneliashop01/',
              'https://www.instagram.com/taneliehairs',
              'https://wa.me/16728720703'
            ],
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'Karenslyst Allé 16',
              postalCode: '0278',
              addressLocality: 'Oslo',
              addressCountry: 'NO'
            },
            description: 'A modern hair house based in Oslo, dedicated to single-origin hair, fine Swiss lace, and considered care.'
          },
          {
            '@type': 'LocalBusiness',
            name: 'Tanelia',
            image: `${origin}/brand/tanelia-logo.png`,
            url: origin,
            telephone: '+16728720703',
            email: 'taneliashop17@gmail.com',
            priceRange: '€€€',
            currenciesAccepted: 'EUR',
            paymentAccepted: 'Credit Card, Cryptocurrency',
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'Karenslyst Allé 16',
              postalCode: '0278',
              addressLocality: 'Oslo',
              addressCountry: 'NO'
            },
            areaServed: ['Norway', 'Sweden', 'Denmark', 'European Union']
          },
          { 
            '@type': 'WebSite', 
            name: 'Tanelia', 
            url: origin, 
            inLanguage: 'en',
            potentialAction: {
              '@type': 'SearchAction',
              target: {
                '@type': 'EntryPoint',
                urlTemplate: `${origin}/shop?search={search_term_string}`
              },
              'query-input': 'required name=search_term_string'
            }
          },
          {
            '@type': 'SiteNavigationElement',
            name: ['Shop All', 'HD Swiss Lace Wigs', 'Raw Hair Bundles', 'The Journal', 'About Tanelia', 'Contact', 'FAQ'],
            url: [
              `${origin}/shop`,
              `${origin}/collections/wigs`,
              `${origin}/collections/bundles`,
              `${origin}/journal`,
              `${origin}/about`,
              `${origin}/contact`,
              `${origin}/faq`
            ]
          }
        ]
      });
    }
  }, [currentView, selectedProduct, articles, selectedArticleId, activeCollectionSlug, activeLocale]);

  // Scroll to top upon navigation
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentView]);

  const isFocusedView = currentView === 'checkout';

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#141414] font-sans antialiased flex flex-col selection:bg-[#E8DFC8] selection:text-[#141414] relative">

      {/* Universal Header (hidden on Checkout for focused UX) */}
      {!isFocusedView && <Header />}

      {/* Main Dynamic View Content (with padding on mobile for the floating bottom navigation bar) */}
      <main className={`flex-1 ${!isFocusedView ? 'pb-24 lg:pb-0' : ''}`}>
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center" role="status" aria-live="polite">
              <div className="h-8 w-8 rounded-full border-2 border-[#B5935A]/30 border-t-[#B5935A] animate-spin" />
            </div>
          }
        >
          {currentView === 'home' && <HomePage />}
          {currentView === 'shop' && <ShopPage />}
          {currentView === 'product' && <ProductDetailPage />}
          {currentView === 'discover' && <DiscoverPage />}
          {currentView === 'discover-article' && <ArticleDetailPage />}
          {currentView === 'journal-category' && <JournalCategoryPage />}
          {currentView === 'wishlist' && <WishlistPage />}
          {currentView === 'checkout' && <CheckoutPage />}
          {currentView === 'order-confirmation' && <OrderConfirmationPage />}
          {currentView === 'tracking' && <OrderTrackingPage />}
          {currentView === 'account' && <AccountPage />}
          {currentView === 'about' && <AboutPage />}
          {currentView === 'shipping-policy' && <ShippingPolicyPage />}
          {currentView === 'returns-policy' && <ReturnsPolicyPage />}
          {currentView === 'faq' && <FaqPage />}
          {currentView === 'contact' && <ContactPage />}
          {currentView === 'size-guide' && <SizeGuidePage />}
          {currentView === 'compare' && <ComparePage />}
          {currentView === 'comparison' && <ComparisonDetailPage />}
          {currentView === 'admin' && <AdminPage />}
        </Suspense>
      </main>

      {/* Universal Footer (hidden on Checkout) */}
      {!isFocusedView && <Footer />}

      {/* Mobile Fixed Bottom Navigation Bar (hidden on Checkout) */}
      {!isFocusedView && <MobileBottomNav />}

      {/* Global Interactive Elements */}
      <CartDrawer />
      <ToastContainer />

      {/* Custom live chat launcher (Tawk.to widget opened after email capture) */}
      <LiveChat />
    </div>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <StoreProvider>
          <AppContent />
        </StoreProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
