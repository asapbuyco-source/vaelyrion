import React, { useState } from 'react';
import { ArrowRight, Ruler, Scale, Layers, HelpCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Breadcrumbs } from '../common/Breadcrumbs';

const CAP_SIZES = [
  { size: 'Small', cm: '52–54 cm', inches: '20.5–21.3 in', fit: 'Petite head, snug hairline' },
  { size: 'Medium', cm: '54–56 cm', inches: '21.3–22.0 in', fit: 'Most wearers (default)' },
  { size: 'Large', cm: '56–58 cm', inches: '22.0–22.8 in', fit: 'Fuller hair or larger crown' },
];

const LENGTHS = [
  { inches: '14"', cm: '35 cm', falls: 'Collarbone' },
  { inches: '16"', cm: '40 cm', falls: 'Shoulder' },
  { inches: '18"', cm: '45 cm', falls: 'Upper chest' },
  { inches: '20"', cm: '50 cm', falls: 'Chest' },
  { inches: '22"', cm: '55 cm', falls: 'Below chest' },
  { inches: '24"', cm: '60 cm', falls: 'Waist' },
  { inches: '26"', cm: '65 cm', falls: 'Hip' },
  { inches: '28"', cm: '70 cm', falls: 'Lower hip' },
  { inches: '30"', cm: '75 cm', falls: 'Tailbone' },
];

const DENSITIES = [
  { density: '150%', feel: 'Natural, lightweight', best: 'Everyday wear, fine natural hair' },
  { density: '180%', feel: 'Full with movement', best: 'Most popular; balanced volume' },
  { density: '200%', feel: 'High-glamour', best: 'Longer lengths (24"+) and events' },
  { density: '250%', feel: 'Editorial, maximum volume', best: 'Statement looks and photography' },
];

const FAQS = [
  {
    q: 'How do I measure my wig cap size?',
    a: 'Measure around your head at the hairline, just above the ears and around the nape. Keep the tape snug but not tight. Under 54 cm is small, 54–56 cm is medium, and over 56 cm is large.',
  },
  {
    q: 'How many bundles do I need?',
    a: 'As a guide: fine hair needs 3 bundles up to 20", medium hair needs 3–4, and thick hair needs 4–5. Add a closure or frontal to finish the install. Longer lengths (24"+) need one extra bundle for fullness.',
  },
  {
    q: 'Does wavy or curly hair look shorter?',
    a: 'Yes. Wave and curl patterns pull the length up, so a 20" deep wave can sit like an 18" straight. Order one length longer than your target if you choose a textured pattern.',
  },
  {
    q: 'Which lace should I choose for my skin tone?',
    a: 'HD lace is the most undetectable in daylight and suits most tones. Transparent lace is more durable and blends well when tinted. We recommend HD for wigs and frontals where the hairline is visible.',
  },
];

export const SizeGuidePage: React.FC = () => {
  const { setCurrentView, setCollection } = useStore();
  const [thickness, setThickness] = useState<'fine' | 'medium' | 'thick'>('medium');
  const [length, setLength] = useState<'short' | 'mid' | 'long'>('mid');

  const bundleCount = (() => {
    const base = thickness === 'fine' ? 3 : thickness === 'medium' ? 4 : 5;
    return length === 'long' ? base + 1 : base;
  })();

  return (
    <div className="bg-[#FAF8F5] min-h-screen pb-24">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/', onClick: () => setCurrentView('home') },
          { label: 'Size & Fit Guide' },
        ]}
      />

      <section className="bg-[#F4EFEA] border-b border-[#141414]/10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <p className="text-xs uppercase tracking-[0.25em] text-[#8E7348] font-semibold">Fit, Length & Density</p>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#141414]">
            Wig Size, Length & Bundle Guide
          </h1>
          <p className="text-sm text-stone-600 font-light max-w-xl mx-auto">
            Measure once, order correctly. Cap sizes, lengths in inches and centimetres, density guidance and how many
            bundles your install needs.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Ruler className="w-5 h-5 text-[#8E7348]" />
            <h2 className="font-serif text-2xl text-stone-900">Wig cap size chart</h2>
          </div>
          <div className="overflow-x-auto bg-white border border-[#141414]/10 rounded-sm">
            <table className="w-full text-sm">
              <thead className="bg-[#FAF5ED] text-left text-[11px] uppercase tracking-wider text-stone-600">
                <tr>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Circumference</th>
                  <th className="px-4 py-3">Inches</th>
                  <th className="px-4 py-3">Best for</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#141414]/6 text-stone-600 font-light">
                {CAP_SIZES.map((row) => (
                  <tr key={row.size}>
                    <td className="px-4 py-3 font-medium text-stone-900">{row.size}</td>
                    <td className="px-4 py-3">{row.cm}</td>
                    <td className="px-4 py-3">{row.inches}</td>
                    <td className="px-4 py-3">{row.fit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-[#8E7348]" />
            <h2 className="font-serif text-2xl text-stone-900">Hair length chart</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {LENGTHS.map((row) => (
              <div key={row.inches} className="bg-white border border-[#141414]/10 rounded-sm p-4">
                <p className="font-serif text-lg text-stone-900">{row.inches}</p>
                <p className="text-xs text-stone-500 font-light">{row.cm}</p>
                <p className="text-[11px] uppercase tracking-wider text-[#8E7348] mt-1">{row.falls}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-stone-500 font-light">
            Lengths are measured from the crown to the longest tip when stretched. Textured patterns sit shorter.
          </p>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-[#8E7348]" />
            <h2 className="font-serif text-2xl text-stone-900">Density guide</h2>
          </div>
          <div className="space-y-3">
            {DENSITIES.map((row) => (
              <div key={row.density} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 bg-white border border-[#141414]/10 rounded-sm px-4 py-3 text-sm">
                <span className="font-medium text-stone-900 w-16">{row.density}</span>
                <span className="text-stone-600 font-light w-48">{row.feel}</span>
                <span className="text-stone-500 font-light text-xs">{row.best}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 bg-white border border-[#141414]/10 rounded-sm p-6 sm:p-8">
          <h2 className="font-serif text-2xl text-stone-900">How many bundles do I need?</h2>
          <p className="text-sm text-stone-600 font-light">
            Choose your natural hair thickness and target length. This is a styling guide, not a stock calculation.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-stone-600 mb-2">Natural hair thickness</p>
              <div className="flex gap-2">
                {(['fine', 'medium', 'thick'] as const).map((option) => (
                  <button
                    key={option}
                    onClick={() => setThickness(option)}
                    className={`px-3 py-2 text-xs uppercase tracking-wider border rounded-xs cursor-pointer ${thickness === option ? 'bg-[#141414] text-white border-[#141414]' : 'border-[#141414]/15 text-stone-600'}`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-stone-600 mb-2">Target length</p>
              <div className="flex gap-2">
                {([['short', '14–18"'], ['mid', '20–22"'], ['long', '24"+']] as const).map(([option, label]) => (
                  <button
                    key={option}
                    onClick={() => setLength(option)}
                    className={`px-3 py-2 text-xs uppercase tracking-wider border rounded-xs cursor-pointer ${length === option ? 'bg-[#141414] text-white border-[#141414]' : 'border-[#141414]/15 text-stone-600'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="bg-[#FAF5ED] border border-[#E8DFC8] rounded-xs px-4 py-4 text-sm text-[#7A5B28]">
            Suggested: <strong>{bundleCount} bundles</strong> plus a <strong>closure or frontal</strong> to finish the install.
          </div>
          <div className="flex flex-wrap gap-4 text-xs uppercase tracking-wider font-semibold">
            <a href="/collections/bundles" onClick={(event) => { event.preventDefault(); setCollection('bundles'); }} className="inline-flex items-center gap-1 text-[#8E7348] hover:text-[#141414]">
              Shop bundles <ArrowRight className="w-3 h-3" />
            </a>
            <a href="/collections/closures" onClick={(event) => { event.preventDefault(); setCollection('closures'); }} className="inline-flex items-center gap-1 text-[#8E7348] hover:text-[#141414]">
              Shop closures <ArrowRight className="w-3 h-3" />
            </a>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-[#8E7348]" />
            <h2 className="font-serif text-2xl text-stone-900">Size & fit questions</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.q} className="bg-white border border-[#141414]/10 rounded-sm p-4">
                <summary className="font-serif text-base text-stone-900 cursor-pointer">{faq.q}</summary>
                <p className="text-sm text-stone-600 font-light mt-2 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-2xl text-stone-900">Size guides in other languages</h2>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs uppercase tracking-wider font-semibold">
            <a href="/journal/storrelsesguide-parykk-norwegian" className="text-[#8E7348] hover:text-[#141414]">Norsk</a>
            <a href="/journal/storleksguide-peruk-swedish" className="text-[#8E7348] hover:text-[#141414]">Svenska</a>
            <a href="/journal/stoerrelsesguide-paryk-danish" className="text-[#8E7348] hover:text-[#141414]">Dansk</a>
            <a href="/journal/groessentabelle-peruecke-german" className="text-[#8E7348] hover:text-[#141414]">Deutsch</a>
            <a href="/journal/guide-des-tailles-perruque-french" className="text-[#8E7348] hover:text-[#141414]">Français</a>
            <a href="/journal/guia-de-tallas-peluca-spanish" className="text-[#8E7348] hover:text-[#141414]">Español</a>
            <a href="/journal/guida-alle-taglie-parrucca-italian" className="text-[#8E7348] hover:text-[#141414]">Italiano</a>
          </div>
        </section>
      </div>
    </div>
  );
};
