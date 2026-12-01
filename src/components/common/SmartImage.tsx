import React, { useState } from 'react';
import { buildSrcSet } from '../../lib/images';

/**
 * Curated, always-available fallbacks so a broken source (e.g. an expired
 * Shopify CDN link) never leaves an empty box. Original sources are kept —
 * we only swap in a fallback if the primary source fails to load.
 */
const FALLBACKS: Record<string, string> = {
  hair: '/brand/single_donor_hair.jpg',
  portrait: '/brand/washing_raw_hair.jpg',
  bundles: '/brand/single_donor_hair.jpg',
  editorial: '/brand/swiss_lace_frontal.jpg',
  care: '/brand/tanelia-care-kit.svg',
};

export type FallbackKind = keyof typeof FALLBACKS;

interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  /** Which curated fallback to use if the primary source fails. */
  fallbackKind?: FallbackKind;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  fallbackKind = 'hair',
  className,
  loading = 'lazy',
  srcSet,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  ...rest
}) => {
  const [errored, setErrored] = useState(false);
  const resolved = errored ? FALLBACKS[fallbackKind] : src;
  const resolvedSrcSet = srcSet ?? (errored ? undefined : buildSrcSet(src));

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      srcSet={resolvedSrcSet}
      sizes={resolvedSrcSet ? sizes : undefined}
      onError={() => {
        if (!errored) setErrored(true);
      }}
      className={className}
      {...rest}
    />
  );
};
