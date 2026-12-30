import type { MDXComponents } from 'mdx/types';
import { Callout } from '@/components/callout';
import { ScanSpectrum } from '@/components/scan-spectrum';

/** Components that every post can use without importing them. */
const components: MDXComponents = { Callout, ScanSpectrum };

export function useMDXComponents(): MDXComponents {
  return components;
}
