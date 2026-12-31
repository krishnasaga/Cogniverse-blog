import type { MDXComponents } from 'mdx/types';
import { Callout } from '@/components/callout';
import { RowsAndColumnsLoop, SharedCountLoop } from '@/components/counting-diagrams';
import { ChainedReadsDiagram, ExpressCostDiagram, ExpressPlacementDiagram, OneObjectLoop, SessionDiagram } from '@/components/express-diagrams';
import { LeakChecker, PrivatePageLoop } from '@/components/private-page-diagrams';
import { ScanSpectrum } from '@/components/scan-spectrum';
import { BucketDiagram, FreeSpaceDiagram, PartitionDiagram, StoragePolicyDiagram } from '@/components/storage-diagrams';
import { TieringDiagram } from '@/components/tiering-diagram';

/** Components that every post can use without importing them. */
const components: MDXComponents = {
  ChainedReadsDiagram, OneObjectLoop, ExpressPlacementDiagram, SessionDiagram, ExpressCostDiagram,
  RowsAndColumnsLoop, SharedCountLoop,
  Callout, ScanSpectrum,
  TieringDiagram, StoragePolicyDiagram, PartitionDiagram, FreeSpaceDiagram, BucketDiagram,
  PrivatePageLoop, LeakChecker,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
