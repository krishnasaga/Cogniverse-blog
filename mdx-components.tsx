import type { MDXComponents } from 'mdx/types';
import { Callout } from '@/components/callout';
import { ScanSpectrum } from '@/components/scan-spectrum';
import { TieringDiagram } from '@/components/tiering-diagram';

/** Components that every post can use without importing them. */
const components: MDXComponents = { Callout, ScanSpectrum, TieringDiagram };

export function useMDXComponents(): MDXComponents {
  return components;
}
