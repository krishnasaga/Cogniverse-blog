'use client';

// Animated diagram: ClickHouse keeps 7 days on local disk and the rest in S3.
// Text and borders follow the page's text colour.

import { useState } from 'react';
import { Choices, ClickHouseIcon, EbsIcon, S3Icon } from './diagram-parts';

type Part = 'hot' | 'cache' | 's3';
type Query = { id: string; label: string; where: string[]; uses: Part[]; result: string };

// Row and request counts come from a test on ClickHouse 26.12 with a local S3 emulator.
const QUERIES: Query[] = [
  {
    id: 'recent',
    label: 'Last 2 days',
    where: ['WHERE event_time >= now() - INTERVAL 2 DAY'],
    uses: ['hot'],
    result: '231,240 rows read, 0 S3 requests. Everything came from local disk.',
  },
  {
    id: 'old',
    label: 'Two older days',
    where: ['WHERE event_time >= today() - 14', '  AND event_time < today() - 12'],
    uses: ['s3', 'cache'],
    result: '200,000 rows read, 4 S3 requests. The data was also saved in the local cache.',
  },
  {
    id: 'again',
    label: 'Same days again',
    where: ['WHERE event_time >= today() - 14', '  AND event_time < today() - 12'],
    uses: ['cache'],
    result: '200,000 rows read, 0 S3 requests. The local cache had the data.',
  },
  {
    id: 'all',
    label: 'No date filter',
    where: ['-- no filter on event_time'],
    uses: ['hot', 's3', 'cache'],
    result: '2,000,000 rows read, 28 S3 requests. Every cold day had to be read.',
  },
];

export function TieringDiagram() {
  const [selected, setSelected] = useState('recent');
  const query = QUERIES.find((q) => q.id === selected)!;
  const hot = query.uses.includes('hot');
  const cache = query.uses.includes('cache');
  const s3 = query.uses.includes('s3');
  const box = (on: boolean, extra = '') => `chtd-box ${extra} ${on ? 'chtd-on' : ''}`;

  return (
    <figure className="chtd">
      <Choices label="Choose a query to run" options={QUERIES} value={selected} onChange={setSelected} />

      <div className="chtd-scroll">
      <svg
        viewBox="0 0 760 404"
        role="img"
        aria-label="ClickHouse server with a hot volume on local disk and a cache, connected to a cold volume in Amazon S3. Data moves to S3 after 7 days, and queries on older dates read it back."
      >
        {/* Query */}
        <rect className="chtd-box" x="24" y="8" width="432" height="64" rx="8" />
        {['SELECT ... FROM app_logs', ...query.where].map((line, i, lines) => (
          <text key={i} className="chtd-code" x="40" y={44 - (lines.length - 1) * 8.5 + i * 17}>{line}</text>
        ))}
        <path className="chtd-line chtd-line-on" d="M240 72V104" />
        <path className="chtd-head chtd-head-on" d="M235 102h10l-5 10z" />
        <circle className="chtd-ask" cx="240" cy="74" r="5" />

        {/* ClickHouse server */}
        <rect className="chtd-box" x="24" y="112" width="432" height="268" rx="8" />
        <ClickHouseIcon x={40} y={128} />
        <text className="chtd-big" x="92" y="153">ClickHouse server</text>

        {/* Hot volume */}
        <rect className={box(hot)} x="40" y="184" width="400" height="80" rx="8" />
        <EbsIcon x={52} y={200} />
        <text className="chtd-name" x="116" y="212">Hot volume: local disk (Amazon EBS)</text>
        <text className="chtd-note" x="116" y="231">New inserts land here</text>
        <text className="chtd-note" x="116" y="248">Holds roughly the last 7 days</text>

        {/* Cache */}
        <rect className={box(cache, 'chtd-dash')} x="40" y="284" width="400" height="80" rx="8" />
        <text className="chtd-name" x="116" y="320">Local cache for S3 reads</text>
        <text className="chtd-note" x="116" y="339">Speeds up repeat queries on old dates</text>

        {/* Cold volume */}
        <rect className={box(s3)} x="560" y="184" width="176" height="180" rx="8" />
        <S3Icon x={616} y={204} />
        <text className="chtd-name" x="648" y="296" textAnchor="middle">Cold volume</text>
        <text className="chtd-name" x="648" y="316" textAnchor="middle">Amazon S3 bucket</text>
        <text className="chtd-note" x="648" y="338" textAnchor="middle">Holds everything older</text>

        {/* Expired data parts moving to S3 */}
        <text className="chtd-note" x="508" y="208" textAnchor="middle">after 7 days</text>
        <path className="chtd-line" d="M440 224H550" />
        <path className="chtd-head" d="M549 219v10l10-5z" />
        <rect className="chtd-part" x="442" y="218" width="12" height="12" rx="2" />
        <rect className="chtd-part" x="442" y="218" width="12" height="12" rx="2" style={{ animationDelay: '-1.8s' }} />

        {/* Old data read back from S3 */}
        <text className="chtd-note" x="508" y="308" textAnchor="middle">older dates</text>
        <path className={`chtd-line ${s3 ? 'chtd-line-on' : ''}`} d="M560 324H450" />
        <path className={`chtd-head ${s3 ? 'chtd-head-on' : ''}`} d="M451 319v10l-10-5z" />
        {s3 && [0, 0.5, 1].map((delay) => (
          <circle key={delay} className="chtd-read" cx="554" cy="324" r="5" style={{ animationDelay: `-${delay}s` }} />
        ))}
      </svg>
      </div>

      <figcaption className="chtd-result" aria-live="polite">
        <strong>{query.label}:</strong> {query.result}
      </figcaption>
    </figure>
  );
}
