'use client';

// Animated diagram: ClickHouse keeps 7 days on local disk and the rest in S3.
// Text and borders follow the page's text colour.

import { useState } from 'react';

type Part = 'hot' | 'cache' | 's3';
type Query = { id: string; label: string; where: string[]; uses: Part[]; result: string };
type Position = { x: number; y: number };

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

const CSS = `
.chtd { margin: 2rem 0; color: inherit; font-family: inherit; }
.chtd-scroll { overflow-x: auto; }
.chtd svg { display: block; width: 100%; min-width: 600px; height: auto; }
.chtd text { fill: currentColor; font-size: 13px; }
.chtd .chtd-name { font-weight: 600; }
.chtd .chtd-big { font-size: 15px; font-weight: 600; }
.chtd .chtd-note { font-size: 12px; opacity: 0.72; }
.chtd .chtd-code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; white-space: pre; }
.chtd .chtd-box { fill: none; stroke: currentColor; stroke-opacity: 0.35; stroke-width: 1.25; transition: stroke 0.3s, stroke-opacity 0.3s, fill 0.3s; }
.chtd .chtd-dash { stroke-dasharray: 5 4; }
.chtd .chtd-on { stroke: #2f7de1; stroke-opacity: 1; stroke-width: 2; fill: rgba(47, 125, 225, 0.12); }
.chtd .chtd-line { stroke: currentColor; stroke-opacity: 0.45; stroke-width: 1.25; fill: none; }
.chtd .chtd-head { fill: currentColor; fill-opacity: 0.55; }
.chtd .chtd-line-on { stroke: #2f7de1; stroke-opacity: 1; stroke-width: 2; }
.chtd .chtd-head-on { fill: #2f7de1; fill-opacity: 1; }
.chtd .chtd-part { fill: #7aa116; animation: chtd-right 3.6s linear infinite; }
.chtd .chtd-read { fill: #2f7de1; animation: chtd-left 1.5s linear infinite; }
.chtd .chtd-ask { fill: #2f7de1; animation: chtd-down 1.5s linear infinite; }
@keyframes chtd-right { 0% { transform: translateX(0); opacity: 0; } 12%, 85% { opacity: 1; } 100% { transform: translateX(104px); opacity: 0; } }
@keyframes chtd-left { 0% { transform: translateX(0); opacity: 0; } 12%, 85% { opacity: 1; } 100% { transform: translateX(-104px); opacity: 0; } }
@keyframes chtd-down { 0% { transform: translateY(0); opacity: 0; } 20%, 80% { opacity: 1; } 100% { transform: translateY(26px); opacity: 0; } }
.chtd-buttons { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.chtd-buttons button { font: inherit; font-size: 14px; line-height: 1.3; padding: 7px 12px; margin: 0; border: 1px solid rgba(128, 128, 128, 0.55); border-radius: 6px; background: transparent; color: inherit; cursor: pointer; }
.chtd-buttons button:hover { border-color: #2f7de1; }
.chtd-buttons button:focus-visible { outline: 2px solid #2f7de1; outline-offset: 2px; }
.chtd-buttons button[aria-pressed="true"] { border-color: #2f7de1; background: rgba(47, 125, 225, 0.14); font-weight: 600; }
.chtd-result { margin: 8px 0 0; font-size: 14px; line-height: 1.5; min-height: 3em; }
@media (prefers-reduced-motion: reduce) {
  .chtd .chtd-part, .chtd .chtd-read, .chtd .chtd-ask { animation: none; opacity: 0; }
  .chtd .chtd-box { transition: none; }
}
`;

function ClickHouseIcon({ x, y }: Position) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="40" height="40" rx="6" fill="#1e1e1e" />
      <path
        transform="translate(8 8)"
        fill="#faff69"
        d="M21.333 10H24v4h-2.667ZM16 1.335h2.667v21.33H16Zm-5.333 0h2.666v21.33h-2.666ZM0 22.665V1.335h2.667v21.33zm5.333-21.33H8v21.33H5.333Z"
      />
    </g>
  );
}

function EbsIcon({ x, y }: Position) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      fill="#7aa116"
      fillRule="evenodd"
      d="M13.419 4H33.88l4.416 5.873H9.005zM7 11.873h33.3a1 1 0 0 0 .894-.554 1 1 0 0 0-.096-1.047l-5.92-7.873A1 1 0 0 0 34.38 2H12.92a1 1 0 0 0-.8.399l-5.918 7.873a1 1 0 0 0-.096 1.047c.168.34.516.554.894.554m1.06 32.112H39.3V15.371H8.06zM40.3 13.371H7.06a1 1 0 0 0-1 1v30.614a1 1 0 0 0 1 1H40.3a1 1 0 0 0 1-1V14.371a1 1 0 0 0-1-1"
    />
  );
}

function S3Icon({ x, y }: Position) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="#7aa116" d="M0 0h64v64H0z" />
      <path
        fill="#fff"
        fillRule="evenodd"
        d="m47.759 33.948.234-1.817c2.173 1.254 2.849 1.99 3.044 2.293-.324.061-1.205.085-3.278-.476M30.499 21c-10.374 0-17.117-2.512-17.5-4.304v-.185c.35-1.119 6.14-4.51 17.5-4.51 11.34 0 17.133 3.38 17.5 4.504v.111C47.725 18.446 40.962 21 30.5 21m15.319 12.362c-4.765-1.565-10.906-4.383-13.224-5.474a2.09 2.09 0 0 0-2.082-1.982A2.097 2.097 0 0 0 28.418 28c0 1.154.94 2.094 2.094 2.094.457 0 .877-.152 1.22-.4 2.4 1.128 8.887 4.104 13.826 5.686l-1.721 13.344C43.583 50.352 38.919 52 30.497 52c-8.425 0-13.092-1.648-13.342-3.249l-3.72-28.937C16.945 21.915 23.749 23 30.5 23c6.75 0 13.554-1.085 17.065-3.185zM50 16.5c0-3.069-8.34-6.5-19.5-6.5S11 13.431 11 16.5v.543l4.174 31.99C15.874 53.516 26.123 54 30.497 54c4.372 0 14.616-.484 15.32-4.993l1.684-13.06c1.277.332 2.31.51 3.115.508.99 0 1.657-.252 2.08-.758.35-.416.489-.94.389-1.476-.228-1.22-1.682-2.509-4.715-4.177l-.1-.055L50 17.044z"
      />
    </g>
  );
}

export function TieringDiagram() {
  const [selected, setSelected] = useState('recent');
  const query = QUERIES.find((q) => q.id === selected)!;
  const hot = query.uses.includes('hot');
  const cache = query.uses.includes('cache');
  const s3 = query.uses.includes('s3');
  const box = (on: boolean, extra = '') => `chtd-box ${extra} ${on ? 'chtd-on' : ''}`;

  return (
    <figure className="chtd">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <div className="chtd-buttons" role="group" aria-label="Choose a query to run">
        {QUERIES.map((q) => (
          <button
            key={q.id}
            type="button"
            aria-pressed={q.id === selected}
            onClick={() => setSelected(q.id)}
          >
            {q.label}
          </button>
        ))}
      </div>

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
