import type { MDXComponents } from 'mdx/types';
import { Callout } from '@/components/callout';
import { ScanSpectrum } from '@/components/scan-spectrum';
import { BucketDiagram, FreeSpaceDiagram, PartitionDiagram, StoragePolicyDiagram } from '@/components/storage-diagrams';
import { RetrievalCostDiagram, ZoneDiagram } from '@/components/storage-class-diagrams';
import { TieringDiagram } from '@/components/tiering-diagram';

/** Components that every post can use without importing them. */
const components: MDXComponents = {
  Callout, ScanSpectrum,
  TieringDiagram, StoragePolicyDiagram, PartitionDiagram, FreeSpaceDiagram, BucketDiagram,
  ZoneDiagram, RetrievalCostDiagram,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
