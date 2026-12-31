import type { MDXComponents } from 'mdx/types';
import { Callout } from '@/components/callout';
import { ChainedReadsDiagram, ExpressCostDiagram, ExpressPlacementDiagram, OneFileDiagram, ReadPathDiagram, SessionDiagram, WritePathDiagram } from '@/components/express-diagrams';
import { ScanSpectrum } from '@/components/scan-spectrum';
import { BucketDiagram, FreeSpaceDiagram, PartitionDiagram, StoragePolicyDiagram } from '@/components/storage-diagrams';
import { TieringDiagram } from '@/components/tiering-diagram';

/** Components that every post can use without importing them. */
const components: MDXComponents = {
  ChainedReadsDiagram, ReadPathDiagram, WritePathDiagram, OneFileDiagram, ExpressPlacementDiagram, SessionDiagram, ExpressCostDiagram,
  Callout, ScanSpectrum,
  TieringDiagram, StoragePolicyDiagram, PartitionDiagram, FreeSpaceDiagram, BucketDiagram,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
