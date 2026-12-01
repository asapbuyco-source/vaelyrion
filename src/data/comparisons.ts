export interface ComparisonRow {
  feature: string;
  a: string;
  b: string;
}

export interface ComparisonFaq {
  q: string;
  a: string;
}

export interface ComparisonConfig {
  slug: string;
  title: string;
  h1: string;
  seoTitle: string;
  description: string;
  intro: string;
  aLabel: string;
  bLabel: string;
  summary: string;
  rows: ComparisonRow[];
  verdict: string;
  faqs: ComparisonFaq[];
  relatedArticleSlug: string;
  collectionSlugs: string[];
}

export const COMPARISONS: ComparisonConfig[] = [
  {
    slug: 'hd-lace-vs-transparent-lace',
    title: 'HD Lace vs Transparent Lace',
    h1: 'HD Lace vs Transparent Lace',
    seoTitle: 'HD Lace vs Transparent Lace: Which Hairline? | Tanelia',
    description: 'HD lace vs transparent lace compared: thickness, melting, durability and skin tones. Choose the right Swiss lace hairline for your install.',
    intro: 'Both disappear against skin, but they are different materials for different wearers. Here is the practical difference.',
    aLabel: 'HD Lace',
    bLabel: 'Transparent Lace',
    summary: 'The most invisible hairline versus the most forgiving lace.',
    rows: [
      { feature: 'Thickness', a: 'Ultra-fine Swiss lace', b: 'Slightly thicker, more durable' },
      { feature: 'Hairline', a: 'Closest to bare skin', b: 'Natural when tinted correctly' },
      { feature: 'Durability', a: 'Delicate; needs careful handling', b: 'More resilient to repeat installs' },
      { feature: 'Best for', a: 'Frontals and wigs where the hairline is visible', b: 'Beginners and frequent install/removal' },
      { feature: 'Styling heat', a: 'Keep heat away from the edge', b: 'Better tolerance near the hairline' },
      { feature: 'Skill level', a: 'Experienced', b: 'Beginner-friendly' },
    ],
    verdict: 'Choose HD lace when the hairline is the focal point and you handle the piece carefully. Choose transparent lace when you install often, are new to lace, or want a more forgiving everyday unit.',
    faqs: [
      { q: 'Is HD lace better than transparent lace?', a: 'HD lace is thinner and less visible, but it is also more delicate. Transparent lace is more durable and easier to maintain. The better choice depends on how often you wear and install the piece.' },
      { q: 'Can I tint transparent lace?', a: 'Yes. Transparent lace is usually tinted to match the skin tone. Match the lace to your skin, not the hair colour, and test in daylight before an event.' },
      { q: 'Does HD lace work on all skin tones?', a: 'HD lace is designed to blend across most tones, but the knots and lace tint still matter. A professional can adjust the tint if needed.' },
    ],
    relatedArticleSlug: 'hd-lace-vs-transparent-lace',
    collectionSlugs: ['frontals', 'wigs', 'closures'],
  },
  {
    slug: 'body-wave-vs-deep-wave',
    title: 'Body Wave vs Deep Wave',
    h1: 'Body Wave vs Deep Wave',
    seoTitle: 'Body Wave vs Deep Wave: Which Texture Suits You? | Tanelia',
    description: 'Body wave vs deep wave compared: curl pattern, volume, maintenance and styling. Find the right single-donor texture for your look.',
    intro: 'Both are wavy, both are versatile, and both look different in motion than in a photograph. Here is how to choose.',
    aLabel: 'Body Wave',
    bLabel: 'Deep Wave',
    summary: 'Soft brushed-out movement versus defined, high-volume waves.',
    rows: [
      { feature: 'Pattern', a: 'Loose S-wave', b: 'Deep, defined wave' },
      { feature: 'Volume', a: 'Natural body', b: 'More volume at the root' },
      { feature: 'Maintenance', a: 'Low; straightens easily', b: 'Moderate; comb with the pattern' },
      { feature: 'Best for', a: 'Everyday wear and first-time raw hair', b: 'Editorial looks and humidity' },
      { feature: 'Length appearance', a: 'True to length', b: 'Looks shorter because the pattern pulls up' },
      { feature: 'Styling', a: 'Blends with straight or wavy hair', b: 'Needs leave-in and deliberate shaping' },
    ],
    verdict: 'Choose body wave for soft everyday movement and easy straightening. Choose deep wave for definition, volume and a more dramatic finish — and order one length longer than your target.',
    faqs: [
      { q: 'Does deep wave hair look shorter than body wave?', a: 'Yes. The deeper pattern pulls the length up, so a 20-inch deep wave can sit like an 18-inch body wave. Order one length longer than your target if you choose deep wave.' },
      { q: 'Which texture is easier to maintain?', a: 'Body wave is easier. It straightens predictably and needs less deliberate styling. Deep wave needs a leave-in and combing in the direction of the pattern.' },
      { q: 'Can both textures be straightened?', a: 'Yes, both are single-donor human hair and can be heat-styled. Deep wave will return to its pattern after washing unless it is chemically straightened.' },
    ],
    relatedArticleSlug: 'body-wave-vs-deep-wave',
    collectionSlugs: ['wigs', 'bundles', 'extensions'],
  },
  {
    slug: 'frontal-vs-closure',
    title: '13x6 Frontal vs 5x5 Closure',
    h1: '13x6 Frontal vs 5x5 Closure',
    seoTitle: '13x6 Frontal vs 5x5 Closure: Which Do You Need? | Tanelia',
    description: '13x6 frontal vs 5x5 closure compared: coverage, parting space, styling options and maintenance. Choose the right lace finish for your install.',
    intro: 'The choice is really about how you wear your hair: full hairline styling or a lower-maintenance protective finish.',
    aLabel: '13x6 Frontal',
    bLabel: '5x5 Closure',
    summary: 'Full ear-to-ear hairline versus a low-maintenance crown finish.',
    rows: [
      { feature: 'Coverage', a: 'Ear to ear, six inches deep', b: 'Five-by-five-inch crown area' },
      { feature: 'Parting', a: 'Middle, side or deep part', b: 'Natural middle or side part' },
      { feature: 'Styling', a: 'Updos, ponytails, visible hairline', b: 'Protective styles and forward wear' },
      { feature: 'Install time', a: 'Longer', b: 'Faster' },
      { feature: 'Maintenance', a: 'More attention at the edge', b: 'Simpler routine' },
      { feature: 'Best for', a: 'Frequent part changes and events', b: 'Everyday protective wear' },
    ],
    verdict: 'Choose a frontal if you change your part, wear updos or want a complete hairline. Choose a closure if you prefer protective styling, wear your hair forward, or want a faster install.',
    faqs: [
      { q: 'Can I wear a closure instead of a frontal?', a: 'Yes. A 5x5 closure finishes a weave or bundle install at the crown while leaving your own hairline exposed. It is quicker to install and easier to maintain.' },
      { q: 'Which is more natural?', a: 'Both can look natural when the lace is matched and the knots are bleached. A frontal covers more of the hairline, so it has more styling freedom but needs more careful installation.' },
      { q: 'Can I combine a closure with bundles?', a: 'Yes. A closure is designed to finish a bundle install. Match the closure texture, origin and colour to the bundles so the hair behaves consistently.' },
    ],
    relatedArticleSlug: 'frontal-vs-closure-guide',
    collectionSlugs: ['frontals', 'closures', 'bundles'],
  },
  {
    slug: 'single-donor-vs-remy',
    title: 'Single-Donor vs Blended Remy',
    h1: 'Single-Donor vs Blended Remy',
    seoTitle: 'Single-Donor Hair vs Blended Remy: What Lasts? | Tanelia',
    description: 'Single-donor hair vs blended remy compared: cuticle alignment, tangling, lifespan and cost. Understand what you are actually buying.',
    intro: 'The label on the bundle matters less than the cuticles inside it. Here is the difference that shows up after the first month.',
    aLabel: 'Single-Donor',
    bLabel: 'Blended Remy',
    summary: 'Aligned cuticles from one donor versus mixed strands.',
    rows: [
      { feature: 'Source', a: 'One donor per bundle', b: 'Hair blended from multiple donors' },
      { feature: 'Cuticles', a: 'Intact and aligned', b: 'Mixed directions; often stripped' },
      { feature: 'Tangling', a: 'Rare when cared for', b: 'Common over time' },
      { feature: 'Lifespan', a: 'Years with proper care', b: 'Months before noticeable decline' },
      { feature: 'Colour', a: 'Takes colour evenly', b: 'Can process unevenly' },
      { feature: 'Cost', a: 'Higher upfront', b: 'Lower upfront, replaced sooner' },
    ],
    verdict: 'Blended remy can look good on day one. Single-donor hair is the better value if you plan to wear, wash and restyle the hair for more than a season — the cuticles stay aligned, so it tangles less and lasts longer.',
    faqs: [
      { q: 'Is remy hair the same as single-donor hair?', a: 'No. Remy usually means the cuticles are meant to face one direction, but bundles can still be blended from multiple donors. Single-donor means all the hair in the bundle comes from one person.' },
      { q: 'Why does single-donor hair cost more?', a: 'It is slower to collect and requires more careful matching. The upside is less tangling, more even colour and a longer useful life, which usually costs less per year of wear.' },
      { q: 'Can I tell by touching it?', a: 'Often yes. Run your fingers from mid-length to ends: aligned cuticles feel smooth one way and slightly rough the other. Blended or coated hair can feel uniformly slick until the coating washes out.' },
    ],
    relatedArticleSlug: 'single-donor-hair-guide',
    collectionSlugs: ['wigs', 'bundles'],
  },
];

export const comparisonBySlug = (slug?: string | null): ComparisonConfig | null =>
  COMPARISONS.find((comparison) => comparison.slug === slug) || null;
