'use client';

// Interactive diagrams for the post on tiering ClickHouse data to S3. The first one is in tiering-diagram.tsx.

import { useState } from 'react';
import { Choices, ClickHouseIcon, EbsIcon, S3Icon } from './diagram-parts';

const box = (on: boolean, extra = '') => `chtd-box ${extra} ${on ? 'chtd-on' : ''}`;

/** A short arrow to the right, 40 wide. It turns blue and carries a dot when it is in use. */
function Hop({ x, y, on }: { x: number; y: number; on: boolean }) {
  return (
    <g>
      <path className={`chtd-line ${on ? 'chtd-line-on' : ''}`} d={`M${x} ${y}h30`} />
      <path className={`chtd-head ${on ? 'chtd-head-on' : ''}`} d={`M${x + 29} ${y - 5}v10l10-5z`} />
      {on && <circle className="chtd-hop" cx={x + 4} cy={y} r="4.5" />}
    </g>
  );
}

const ROUTES = [
  {
    id: 'new',
    label: 'New rows',
    result: 'the policy lists the hot volume first, so inserts go to default, ClickHouse’s built-in local disk.',
  },
  {
    id: 'old',
    label: 'Rows older than 7 days',
    result: 'the TTL rule names the cold volume. Its disk, s3_cold_cached, is a cache wrapped around s3_cold, which points at the bucket.',
  },
] as const;

/** How the table, policy, volumes and disks in storage.xml refer to each other. */
export function StoragePolicyDiagram() {
  const [route, setRoute] = useState<'new' | 'old'>('new');
  const hot = route === 'new';
  const { label, result } = ROUTES.find((r) => r.id === route)!;
  return (
    <figure className="chtd">
      <Choices label="Choose which rows to follow" options={[...ROUTES]} value={route} onChange={setRoute} />
      <div className="chtd-scroll">
        <svg viewBox="0 0 760 332" role="img" aria-label="The app_logs table uses the hot_cold policy. The policy has two volumes. Hot uses the default disk on local storage. Cold uses the s3_cold_cached disk, which wraps s3_cold and stores data in the S3 bucket.">
          <rect className="chtd-box chtd-on" x="24" y="8" width="280" height="60" rx="8" />
          <text className="chtd-note" x="40" y="32">Table</text>
          <text className="chtd-mono" x="40" y="52">app_logs</text>
          <path className="chtd-line chtd-line-on" d="M99 68V104" />
          <path className="chtd-head chtd-head-on" d="M94 102h10l-5 10z" />
          <text className="chtd-note" x="114" y="94">storage_policy</text>

          <rect className="chtd-box chtd-on" x="24" y="114" width="150" height="206" rx="8" />
          <text className="chtd-note" x="99" y="210" textAnchor="middle">Storage policy</text>
          <text className="chtd-mono" x="99" y="231" textAnchor="middle">hot_cold</text>

          <Hop x={174} y={150} on={hot} />
          <rect className={box(hot)} x="214" y="114" width="90" height="72" rx="8" />
          <text className="chtd-note" x="259" y="144" textAnchor="middle">Volume 1</text>
          <text className="chtd-mono" x="259" y="165" textAnchor="middle">hot</text>
          <Hop x={304} y={150} on={hot} />
          <rect className={box(hot)} x="344" y="114" width="160" height="72" rx="8" />
          <text className="chtd-note" x="360" y="144">Disk</text>
          <text className="chtd-mono" x="360" y="165">default</text>
          <Hop x={504} y={150} on={hot} />
          <rect className={box(hot)} x="544" y="114" width="192" height="72" rx="8" />
          <EbsIcon x={556} y={126} />
          <text className="chtd-name" x="620" y="146">Local disk</text>
          <text className="chtd-note" x="620" y="165">Amazon EBS</text>

          <Hop x={174} y={264} on={!hot} />
          <rect className={box(!hot)} x="214" y="208" width="90" height="112" rx="8" />
          <text className="chtd-note" x="259" y="258" textAnchor="middle">Volume 2</text>
          <text className="chtd-mono" x="259" y="279" textAnchor="middle">cold</text>
          <Hop x={304} y={264} on={!hot} />
          <rect className={box(!hot, 'chtd-dash')} x="344" y="208" width="160" height="112" rx="8" />
          <text className="chtd-note" x="360" y="228">Disk (cache)</text>
          <text className="chtd-mono" x="360" y="246">s3_cold_cached</text>
          <rect className={box(!hot)} x="360" y="258" width="128" height="50" rx="6" />
          <text className="chtd-note" x="374" y="278">Disk (S3)</text>
          <text className="chtd-mono" x="374" y="296">s3_cold</text>
          <Hop x={504} y={264} on={!hot} />
          <rect className={box(!hot)} x="544" y="208" width="192" height="112" rx="8" />
          <S3Icon x={560} y={232} />
          <text className="chtd-name" x="640" y="260">Amazon</text>
          <text className="chtd-name" x="640" y="278">S3 bucket</text>
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite"><strong>{label}:</strong> {result}</figcaption>
    </figure>
  );
}

// Ten days of rows, Dec 17 to 26. The slider runs from Dec 27 to Jan 3.
const DAYS = Array.from({ length: 10 }, (_, i) => `Dec ${17 + i}`);
const LAST_STEP = 7;
const LAYOUTS: { id: 'daily' | 'single'; label: string }[] = [
  { id: 'daily', label: 'Daily partitions' },
  { id: 'single', label: 'All days in one part' },
];

/** Why a part moves only when its newest row is old enough. */
export function PartitionDiagram() {
  const [layout, setLayout] = useState<'daily' | 'single'>('daily');
  const [step, setStep] = useState(3);
  const today = step < 5 ? `Dec ${27 + step}` : `Jan ${step - 4}`;
  const expired = step + 3; // a day is past the limit once its last second is 7 days old
  const single = layout === 'single';
  const moved = single ? (expired === DAYS.length ? DAYS.length : 0) : expired;
  const result = moved === DAYS.length
    ? 'every row is now past 7 days, so all 10 days are in S3.'
    : single
      ? `${expired} of 10 days are past the limit, but they stay on local disk. The part still holds rows that are too new to move.`
      : `${moved} of 10 days are in S3. Each day left as soon as its own newest row was 7 days old.`;
  return (
    <figure className="chtd">
      <Choices label="Choose how the rows are stored" options={LAYOUTS} value={layout} onChange={setLayout} />
      <label className="chtd-slider">
        <span>Today is</span>
        <output>{today}</output>
        <input type="range" min="0" max={LAST_STEP} value={step} aria-label="Today’s date" aria-valuetext={today} onChange={(e) => setStep(Number(e.target.value))} />
      </label>
      <div className="chtd-scroll">
        <svg viewBox="0 0 760 186" role="img" aria-label={`Ten days of rows. ${10 - moved} days are on local disk and ${moved} are in S3.`}>
          <rect className="chtd-box" x="24" y="8" width="330" height="168" rx="8" />
          <text className="chtd-name" x="41" y="36">Hot volume: local disk</text>
          <rect className="chtd-box" x="406" y="8" width="330" height="168" rx="8" />
          <text className="chtd-name" x="423" y="36">Cold volume: S3</text>
          <path className="chtd-line" d="M358 92H392" />
          <path className="chtd-head" d="M391 87v10l10-5z" />
          {DAYS.map((day, i) => (
            <g
              key={day}
              className={`chtd-data ${i < moved ? 'chtd-cold' : i < expired ? 'chtd-late' : ''}`}
              style={{ transform: `translateX(${i < moved ? 382 : 0}px)` }}
            >
              <rect x={41 + (i % 5) * 60} y={i < 5 ? 62 : 114} width="56" height="40" rx="5" />
              <text x={69 + (i % 5) * 60} y={i < 5 ? 86 : 138} textAnchor="middle">{day}</text>
            </g>
          ))}
          {single && <rect className="chtd-wrap" x="33" y="54" width="312" height="108" rx="8" style={{ transform: `translateX(${moved ? 382 : 0}px)` }} />}
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite"><strong>{today}:</strong> {result}</figcaption>
    </figure>
  );
}

// An example 1,000 GB disk. Sizes are in GB.
const DISK = 1000;
const GB = 0.68; // drawing units per GB
const WEEK = Array.from({ length: 8 }, (_, i) => `Dec ${23 + i}`);
const BUSY = 6; // Dec 29
type Load = 'quiet' | 'spike' | 'after';
const LOADS: { id: Load; label: string; result: string }[] = [
  { id: 'quiet', label: 'Quiet week', result: '36% of the disk is free. Only the 7-day rule moves data.' },
  { id: 'spike', label: 'Traffic spike', result: 'Dec 29 grew to 370 GB and only 7% of the disk is free. That is below move_factor, so ClickHouse has to make room.' },
  { id: 'after', label: 'After the move', result: 'the largest part went to S3 when it was one day old. The disk is 44% free again.' },
];

/** How move_factor sends the largest part to S3 before it is 7 days old. */
export function FreeSpaceDiagram() {
  const [load, setLoad] = useState<Load>('quiet');
  const { label, result } = LOADS.find((l) => l.id === load)!;
  const sizes = WEEK.map((_, i) => (i === BUSY && load !== 'quiet' ? 370 : 80));
  const local = (i: number) => !(i === BUSY && load === 'after');
  const used = sizes.reduce((sum, size, i) => sum + (local(i) ? size : 0), 0);
  const free = Math.round(100 - (used / DISK) * 100);
  return (
    <figure className="chtd">
      <Choices label="Choose a situation" options={LOADS} value={load} onChange={setLoad} />
      <div className="chtd-scroll">
        <svg viewBox="0 0 760 296" role="img" aria-label={`An example 1,000 GB local disk that is ${free}% free. ${load === 'after' ? 'The part for Dec 29 is in S3.' : 'All 8 days are on local disk.'}`}>
          <rect className="chtd-box" x="24" y="8" width="712" height="138" rx="8" />
          <text className="chtd-name" x="40" y="36">Hot volume: 1,000 GB local disk</text>
          <text className="chtd-name" x="720" y="36" textAnchor="end">{free}% free</text>
          <rect className="chtd-box" x="40" y="62" width={DISK * GB} height="48" />
          <text className="chtd-note" x={40 + 900 * GB} y="135" textAnchor="middle">moves start past this line</text>

          <path className="chtd-line" d="M380 150V170" />
          <path className="chtd-head" d="M375 168h10l-5 10z" />
          <rect className="chtd-box" x="24" y="182" width="712" height="104" rx="8" />
          <S3Icon x={40} y={202} />
          <text className="chtd-name" x="120" y="230">Cold volume</text>
          <text className="chtd-note" x="120" y="249">Amazon S3 bucket</text>

          {WEEK.map((day, i) => {
            const x = local(i) ? 40 + sizes.slice(0, i).reduce((sum, size, j) => sum + (local(j) ? size : 0), 0) * GB : 400;
            const width = sizes[i] * GB;
            const late = i === BUSY && load === 'spike';
            return (
              <g key={day} className={`chtd-data ${late ? 'chtd-late' : local(i) ? '' : 'chtd-cold'}`} style={{ transform: `translate(${x}px, ${local(i) ? 62 : 210}px)` }}>
                <rect width={width} height="48" style={{ width }} />
                <text x={width / 2} y="29" textAnchor="middle">{day}</text>
              </g>
            );
          })}
          <path className="chtd-line-bad" d={`M${40 + 900 * GB} 54V118`} />
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite"><strong>{label}:</strong> {result} Sizes are an example.</figcaption>
    </figure>
  );
}

// Object names in the bucket are random. These are made up.
const FILES = [
  { file: 'service.bin', object: 'kqv/aodtrwzmyhc' },
  { file: 'event_time.bin', object: 'bfe/xpnqluvdsgi' },
  { file: 'message.bin', object: 'ztm/hgcwrkeyobj' },
];
type Health = 'ok' | 'deleted' | 'lost';
const HEALTH: { id: Health; label: string; result: string }[] = [
  { id: 'ok', label: 'Everything in place', result: 'ClickHouse looks up a file in its local metadata, then reads the matching object from S3.' },
  { id: 'deleted', label: 'An object is deleted', result: 'a lifecycle rule or a person removed one object. Queries that need message.bin fail, and you need the backup.' },
  { id: 'lost', label: 'The server’s disk is lost', result: 'the objects are still in the bucket, but the record of which file each one holds is gone. You need the backup.' },
];

/** Why the bucket alone is not a backup. */
export function BucketDiagram() {
  const [health, setHealth] = useState<Health>('ok');
  const { label, result } = HEALTH.find((h) => h.id === health)!;
  const lost = health === 'lost';
  return (
    <figure className="chtd">
      <Choices label="Choose what happens" options={HEALTH} value={health} onChange={setHealth} />
      <div className="chtd-scroll">
        <svg viewBox="0 0 760 330" role="img" aria-label="Metadata on the ClickHouse server maps each table file to an object with a random name in the S3 bucket. A separate backup sits outside both.">
          <g className={lost ? 'chtd-off' : ''}>
            <rect className="chtd-box" x="24" y="8" width="300" height="226" rx="8" />
            <ClickHouseIcon x={40} y={24} />
            <text className="chtd-big" x="92" y="41">ClickHouse server</text>
            <text className="chtd-note" x="92" y="59">Metadata on its local disk</text>
          </g>
          <rect className="chtd-box" x="436" y="8" width="300" height="226" rx="8" />
          <g transform="translate(452 24) scale(.625)"><S3Icon x={0} y={0} /></g>
          <text className="chtd-big" x="504" y="41">Amazon S3 bucket</text>
          <text className="chtd-note" x="504" y="59">The data itself</text>

          {FILES.map(({ file, object }, i) => {
            const y = 82 + i * 48;
            const gone = health === 'deleted' && i === 2;
            return (
              <g key={file}>
                <g className={lost ? 'chtd-off' : ''}>
                  <rect className={gone ? 'chtd-box chtd-bad' : lost ? 'chtd-box chtd-dash' : 'chtd-box chtd-on'} x="40" y={y} width="268" height="38" rx="6" />
                  <text className="chtd-code" x="54" y={y + 23}>{file}</text>
                </g>
                {!lost && <path className={gone ? 'chtd-line-bad' : 'chtd-line chtd-line-on'} d={`M308 ${y + 19}H442`} />}
                {!lost && !gone && <path className="chtd-head chtd-head-on" d={`M441 ${y + 14}v10l10-5z`} />}
                <rect className={gone ? 'chtd-box chtd-dash chtd-bad' : box(!lost)} x="452" y={y} width="268" height="38" rx="6" />
                <text className="chtd-code" x="466" y={y + 23}>{gone ? 'deleted' : object}</text>
                {lost && <text className="chtd-note" x="706" y={y + 23} textAnchor="end">which file?</text>}
              </g>
            );
          })}

          <rect className={box(health !== 'ok')} x="24" y="258" width="712" height="60" rx="8" />
          <text className="chtd-name" x="40" y="284">Backup in a separate location</text>
          <text className="chtd-note" x="40" y="303">{health === 'ok' ? 'Made with the BACKUP command' : 'Restore from here'}</text>
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite"><strong>{label}:</strong> {result}</figcaption>
    </figure>
  );
}
