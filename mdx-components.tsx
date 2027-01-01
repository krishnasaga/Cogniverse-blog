import type { MDXComponents } from 'mdx/types';
import { LeakChecker, PrivatePageLoop } from '@/components/private-page-diagrams';
import { Callout } from '@/components/callout';
import { CaseStudyForm } from '@/components/case-study-form';
import { RowsAndColumnsLoop, SharedCountLoop } from '@/components/counting-diagrams';
import { ExpiryLoop, LinkLifeDiagram } from '@/components/expiry-diagrams';
import { ChainedReadsDiagram, ExpressCostDiagram, ExpressPlacementDiagram, OneObjectLoop, SessionDiagram } from '@/components/express-diagrams';
import { Figure } from '@/components/figure';
import { OneInsertLoop } from '@/components/index-diagrams';
import { ScanSpectrum } from '@/components/scan-spectrum';
import { BucketDiagram, FreeSpaceDiagram, PartitionDiagram, StoragePolicyDiagram } from '@/components/storage-diagrams';
import { StrangeAttractor } from '@/components/strange-attractor';
import { TieringDiagram } from '@/components/tiering-diagram';

/** Components that every post can use without importing them. */
const components: MDXComponents = {
  PrivatePageLoop, LeakChecker,
  ChainedReadsDiagram, OneObjectLoop, ExpressPlacementDiagram, SessionDiagram, ExpressCostDiagram,
  RowsAndColumnsLoop, SharedCountLoop,
  ExpiryLoop, LinkLifeDiagram,
  OneInsertLoop,
  CaseStudyForm,
  Callout, Figure, ScanSpectrum, StrangeAttractor,
  TieringDiagram, StoragePolicyDiagram, PartitionDiagram, FreeSpaceDiagram, BucketDiagram,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
