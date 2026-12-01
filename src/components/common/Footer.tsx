import React, { useState } from 'react';
import { ArrowRight, ShieldCheck, Truck, RefreshCw, Sparkles, Phone, Facebook, Instagram, MessageCircle } from 'lucide-react';
import { useStore, ViewType } from '../../context/StoreContext';

const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/taneliashop01/',
  instagram: 'https://www.instagram.com/taneliehairs',
  whatsapp: 'https://wa.me/16728720703',
};

export const Footer: React.FC = () => {
  const { setCurrentView, setCollection, showToast, siteSettings } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      showToast('Welcome to the Circle', `You have been granted priority access to ${siteSettings.newsletterBatch}.`, 'gold');
      setEmail('');
    }
  };

  return (
    <footer className="bg-[#141414] text-[#FAF8F5] pt-16 pb-32 lg:pb-12 border-t border-[#262626]">
      {/* Brand Value Pillars */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 border-b border-[#2A2A2A]">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center md:text-left">
          
          <div className="flex flex-col items-center md:items-start space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#242424] flex items-center justify-center text-[#B5935A] mb-1">
              <Sparkles className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg tracking-wide text-[#FAF8F5]">100% Single-Donor Raw Hair</h4>
            <p className="text-xs text-stone-400 leading-relaxed max-w-xs font-light">
              Cuticle-aligned hair selected for its natural movement, softness, and lasting wear.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-start space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#242424] flex items-center justify-center text-[#B5935A] mb-1">
              <Truck className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg tracking-wide text-[#FAF8F5]">Curated Collections</h4>
            <p className="text-xs text-stone-400 leading-relaxed max-w-xs font-light">
              Each piece is selected with intention, then finished and inspected by hand before it reaches you.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-start space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#242424] flex items-center justify-center text-[#B5935A] mb-1">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg tracking-wide text-[#FAF8F5]">Prepared in Oslo</h4>
            <p className="text-xs text-stone-400 leading-relaxed max-w-xs font-light">
              Every piece is inspected, conditioned, and presented in signature magnetic packaging.
            </p>
          </div>

          <div className="flex flex-col items-center md:items-start space-y-2">
            <div className="w-10 h-10 rounded-full bg-[#242424] flex items-center justify-center text-[#B5935A] mb-1">
              <RefreshCw className="w-5 h-5" />
            </div>
            <h4 className="font-serif text-lg tracking-wide text-[#FAF8F5]">Uncompromised Guarantee</h4>
            <p className="text-xs text-stone-400 leading-relaxed max-w-xs font-light">
              A considered 14-day lace inspection period, with clear returns for untouched pieces.
            </p>
          </div>

        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Brand Manifesto & Newsletter */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <img src="/brand/tanelia-logo.webp" alt="Tanelia" width={440} height={147} loading="lazy" className="brand-logo brand-logo-footer w-[170px] h-auto object-contain" />
              <p className="text-xs tracking-widest text-[#B5935A] uppercase">Beyond What You Expect.</p>
            </div>
            
            <p className="text-stone-400 text-xs sm:text-sm font-light leading-relaxed max-w-md">
              Tanelia is a modern hair house dedicated to single-origin hair, fine Swiss lace, and a considered arrival.
            </p>

            {/* Newsletter */}
            <div className="pt-2">
              <p className="text-xs uppercase tracking-wider font-semibold text-[#FAF8F5] mb-2">
                Join the Private Circle
              </p>
              <p className="text-xs text-stone-400 mb-3 font-light">
                Receive release notes, private lookbooks, and early access to new pieces.
              </p>
              
              <form onSubmit={handleSubscribe} className="flex max-w-md">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="bg-[#222222] border border-stone-700 text-[#FAF8F5] text-xs px-4 py-3 w-full rounded-l-sm focus:outline-none focus:border-[#B5935A] placeholder-stone-500 font-light"
                />
                <button
                  type="submit"
                  className="bg-[#B5935A] hover:bg-[#C5A880] text-black text-xs font-semibold uppercase tracking-wider px-5 py-3 rounded-r-sm transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
              {subscribed && (
                <p className="text-[11px] text-[#B5935A] mt-2">✓ Priority invitation confirmed.</p>
              )}
            </div>
          </div>

          {/* Links Column 1: Collections */}
          <div className="lg:col-span-2 space-y-4">
            <h5 className="text-xs uppercase tracking-widest font-semibold text-[#B5935A]">Collections</h5>
            <ul className="space-y-2.5 text-xs text-stone-400 font-light">
              {[
                { slug: 'wigs', label: 'HD Melt Swiss Wigs' },
                { slug: 'bundles', label: 'Raw Virgin Bundles' },
                { slug: 'frontals', label: '13x6 HD Frontals' },
                { slug: 'closures', label: '5x5 Skin Closures' },
                { slug: 'extensions', label: 'Seamless Clip-Ins' },
                { slug: 'accessories', label: 'Mulberry Silk & Care' },
                { slug: 'new-arrivals', label: 'New Arrivals' },
                { slug: 'best-sellers', label: 'Best Sellers' },
              ].map((collection) => (
                <li key={collection.slug}>
                  <a
                    href={`/collections/${collection.slug}`}
                    onClick={(event) => { event.preventDefault(); setCollection(collection.slug); }}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {collection.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Links Column 2: Experience & Model */}
          <div className="lg:col-span-2 space-y-4">
            <h5 className="text-xs uppercase tracking-widest font-semibold text-[#B5935A]">Experience</h5>
            <ul className="space-y-2.5 text-xs text-stone-400 font-light">
              <li>
                <a
                  href="/about"
                  onClick={(event) => { event.preventDefault(); setCurrentView('about'); }}
                  className="hover:text-white transition-colors cursor-pointer text-[#E8DFC8]"
                >
                  About Tanelia
                </a>
              </li>
              <li>
                <a
                  href="/journal"
                  onClick={(event) => { event.preventDefault(); setCurrentView('discover'); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  The Journal
                </a>
              </li>
              <li>
                <a
                  href="/size-guide"
                  onClick={(event) => { event.preventDefault(); setCurrentView('size-guide'); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Size & Fit Guide
                </a>
              </li>
              <li>
                <a
                  href="/compare"
                  onClick={(event) => { event.preventDefault(); setCurrentView('compare'); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Compare Hair & Lace
                </a>
              </li>
              <li>
                <a
                  href="/shop"
                  onClick={(event) => { event.preventDefault(); setCurrentView('shop'); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  The Collection
                </a>
              </li>
              <li>
                <a
                  href="/shipping-policy"
                  onClick={(event) => { event.preventDefault(); setCurrentView('shipping-policy'); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Shipping & Delivery
                </a>
              </li>
              <li>
                <a
                  href="/tracking"
                  onClick={(event) => { event.preventDefault(); setCurrentView('tracking'); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Order Tracking
                </a>
              </li>
            </ul>
          </div>

          {/* Links Column 3: Concierge & Trust */}
          <div className="lg:col-span-3 space-y-4">
            <h5 className="text-xs uppercase tracking-widest font-semibold text-[#B5935A]">Client Services</h5>
            <ul className="space-y-2.5 text-xs text-stone-400 font-light">
              <li>
                <a
                  href="/faq"
                  onClick={(event) => { event.preventDefault(); setCurrentView('faq'); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Frequently Asked Questions
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(event) => { event.preventDefault(); setCurrentView('contact'); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact Tanelia · Oslo
                </a>
              </li>
              <li>
                <a
                  href="/shipping-policy"
                  onClick={(event) => { event.preventDefault(); setCurrentView('shipping-policy'); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Shipping & Oslo Preparation
                </a>
              </li>
              <li>
                <a
                  href="/returns-policy"
                  onClick={(event) => { event.preventDefault(); setCurrentView('returns-policy'); }}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Returns & Authenticity Policy
                </a>
              </li>
              <li>
                <a 
                  href="mailto:taneliashop17@gmail.com"
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Bespoke Stylist Concierge
                </a>
              </li>
<li>
                <div className="pt-2 text-[11px] text-stone-400">
                  <p className="text-stone-300 font-medium">Oslo Fulfillment HQ:</p>
                  <p>Tanelia Nordic Logistics Hub</p>
                  <p>Karenslyst Allé 16, 0278 Oslo, Norway</p>
                  <p className="mt-1 text-[#B5935A]">taneliashop17@gmail.com</p>
                  <a
                    href="tel:+16728720703"
                    className="mt-1 block text-[#B5935A] hover:text-white transition-colors"
                  >
                    +1 672 872 0703
                  </a>
                </div>
              </li>
              <li>
                <div className="flex items-center gap-3 pt-1">
                  <a
                    href={SOCIAL_LINKS.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Tanelia on Facebook"
                    className="w-9 h-9 rounded-full border border-stone-700 hover:border-[#B5935A] hover:bg-[#B5935A]/10 flex items-center justify-center text-stone-300 hover:text-[#B5935A] transition-colors"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Tanelia on Instagram"
                    className="w-9 h-9 rounded-full border border-stone-700 hover:border-[#B5935A] hover:bg-[#B5935A]/10 flex items-center justify-center text-stone-300 hover:text-[#B5935A] transition-colors"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a
                    href={SOCIAL_LINKS.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Chat with Tanelia on WhatsApp"
                    className="w-9 h-9 rounded-full border border-stone-700 hover:border-[#B5935A] hover:bg-[#B5935A]/10 flex items-center justify-center text-stone-300 hover:text-[#B5935A] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                  <a
                    href="tel:+16728720703"
                    aria-label="Call Tanelia"
                    className="w-9 h-9 rounded-full border border-stone-700 hover:border-[#B5935A] hover:bg-[#B5935A]/10 flex items-center justify-center text-stone-300 hover:text-[#B5935A] transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                </div>
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* Bottom Legal & Payment Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-[#222222] flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-stone-500 font-light">
        <div>
          © {new Date().getFullYear()} TANELIA AS. All rights reserved. Registered in Norway (Org. nr 932 401 882).
        </div>

        <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-6 gap-y-2 text-[11px]">
          <span className="text-stone-400">Stripe Encrypted Payments</span>
          <span>•</span>
          <span className="text-stone-400">Insured Tracked Delivery</span>
          <span>•</span>
          <span className="text-stone-400">14-Day Lace Inspection</span>
        </div>
      </div>
    </footer>
  );
};
