// Curated guide maps for product pages. Keeps related reading relevant even when
// a product description does not mention the guide keywords.
export const GUIDES_BY_CATEGORY: Record<string, string[]> = {
  wigs: ['hd-lace-vs-transparent-lace', 'glueless-wig-care-guide', 'frontal-vs-closure-guide'],
  bundles: ['single-donor-hair-guide', 'body-wave-vs-deep-wave'],
  frontals: ['frontal-vs-closure-guide', 'hd-lace-vs-transparent-lace'],
  closures: ['frontal-vs-closure-guide', 'glueless-wig-care-guide'],
  extensions: ['body-wave-vs-deep-wave', 'single-donor-hair-guide'],
  accessories: ['glueless-wig-care-guide'],
};

export const GUIDES_BY_TEXTURE: Record<string, string[]> = {
  'Body Wave': ['body-wave-vs-deep-wave'],
  'Deep Wave': ['body-wave-vs-deep-wave'],
  'Water Wave': ['body-wave-vs-deep-wave'],
  Straight: ['single-donor-hair-guide'],
  'Kinky Curly': ['single-donor-hair-guide'],
  'Loose Wave': ['body-wave-vs-deep-wave'],
};
