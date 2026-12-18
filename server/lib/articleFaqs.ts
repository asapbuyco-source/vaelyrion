// FAQ content for the core guides. The same entries are rendered visibly in the
// article body and emitted as FAQPage structured data.
import { GENERATED_ARTICLE_FAQS } from './articleFaqs.generated.js';

export interface ArticleFaq {
  q: string;
  a: string;
}

export const ARTICLE_FAQS: Record<string, ArticleFaq[]> = {
  'single-donor-hair-guide': [
    {
      q: 'Is remy hair the same as single-donor hair?',
      a: 'No. Remy usually means the cuticles are intended to face one direction, but bundles can still be blended from multiple donors. Single-donor means every strand in the bundle comes from one person.',
    },
    {
      q: 'Why does single-donor hair cost more?',
      a: 'It is slower to collect and requires more careful matching. The upside is less tangling, more even colour and a longer useful life, which usually costs less per year of wear.',
    },
    {
      q: 'How long does single-donor hair last?',
      a: 'With sulphate-free washing, gentle drying and silk storage, single-donor hair can last years. The lace on a wig may need maintenance before the hair itself does.',
    },
  ],
  'hd-lace-vs-transparent-lace': [
    {
      q: 'Is HD lace better than transparent lace?',
      a: 'HD lace is thinner and less visible, but it is also more delicate. Transparent lace is more durable and easier to maintain. The better choice depends on how often you wear and install the piece.',
    },
    {
      q: 'Can I tint transparent lace?',
      a: 'Yes. Transparent lace is usually tinted to match the skin tone. Match the lace to your skin, not the hair colour, and test it in daylight before an event.',
    },
    {
      q: 'Does HD lace work on all skin tones?',
      a: 'HD lace is designed to blend across most tones, but the knots and lace tint still matter. A professional can adjust the tint if needed.',
    },
  ],
  'body-wave-vs-deep-wave': [
    {
      q: 'Does deep wave hair look shorter than body wave?',
      a: 'Yes. The deeper pattern pulls the length up, so a 20-inch deep wave can sit like an 18-inch body wave. Order one length longer than your target if you choose deep wave.',
    },
    {
      q: 'Which texture is easier to maintain?',
      a: 'Body wave is easier. It straightens predictably and needs less deliberate styling. Deep wave needs a leave-in and combing in the direction of the pattern.',
    },
    {
      q: 'Can both textures be straightened?',
      a: 'Yes, both are single-donor human hair and can be heat-styled. Deep wave will return to its pattern after washing unless it is chemically straightened.',
    },
  ],
  'glueless-wig-care-guide': [
    {
      q: 'How often should I wash a glueless wig?',
      a: 'Wash every 8–12 wears, or sooner if you use heavy product. Use cool water and a sulphate-free shampoo, and never scrub the lace.',
    },
    {
      q: 'How should I store a wig between wears?',
      a: 'Store it on a stand under a silk bonnet, or fold it loosely into a mulberry silk pouch. Avoid airtight boxes and direct sunlight.',
    },
    {
      q: 'Can I sleep in a glueless wig?',
      a: 'It is not recommended for HD lace. If you must, wrap the hair in silk and avoid pressure on the hairline. Removing the unit overnight protects both the lace and your edges.',
    },
  ],
  'frontal-vs-closure-guide': [
    {
      q: 'Can I wear a closure instead of a frontal?',
      a: 'Yes. A 5x5 closure finishes a weave or bundle install at the crown while leaving your own hairline exposed. It is quicker to install and easier to maintain.',
    },
    {
      q: 'Which is more natural?',
      a: 'Both can look natural when the lace is matched and the knots are bleached. A frontal covers more of the hairline, so it has more styling freedom but needs more careful installation.',
    },
    {
      q: 'Can I combine a closure with bundles?',
      a: 'Yes. A closure is designed to finish a bundle install. Match the closure texture, origin and colour to the bundles so the hair behaves consistently.',
    },
  ],
  ...GENERATED_ARTICLE_FAQS,
};
