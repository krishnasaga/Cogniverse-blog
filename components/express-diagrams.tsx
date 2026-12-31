'use client';

// Interactive diagrams for the post on S3 Express One Zone.

import { useEffect, useRef, useState } from 'react';
import { Choices, S3Icon } from './diagram-parts';

/** An arrow from x1 to x2 at height y. */
function Arrow({ x1, x2, y, on }: { x1: number; x2: number; y: number; on: boolean }) {
  const dir = x2 > x1 ? 1 : -1;
  return (
    <g>
      <path className={`chtd-line ${on ? 'chtd-line-on' : 'chtd-dash'}`} d={`M${x1} ${y}H${x2 - 9 * dir}`} />
      <path className={`chtd-head ${on ? 'chtd-head-on' : ''}`} d={`M${x2 - 10 * dir} ${y - 5}v10l${10 * dir}-5z`} />
    </g>
  );
}

// AWS describes Standard as roughly 100-200 ms and Express as single-digit ms.
// These are the fast end of Standard and the slow end of Express, so the gap is not exaggerated.
const WAITS = [
  { name: 'S3 Standard', ms: 100 },
  { name: 'S3 Express One Zone', ms: 10 },
];
type Order = 'chain' | 'together';
const ORDERS: { id: Order; label: string }[] = [
  { id: 'chain', label: 'One after another' },
  { id: 'together', label: 'All at once' },
];
const wait = (ms: number) => (ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`);

/** How the wait adds up when each read has to finish before the next one starts. */
export function ChainedReadsDiagram() {
  const [order, setOrder] = useState<Order>('chain');
  const [reads, setReads] = useState(20);
  const amount = `${reads} small ${reads === 1 ? 'file' : 'files'}`;
  const rows = WAITS.map((w) => ({ ...w, total: w.ms * (order === 'chain' ? reads : 1) }));
  const saved = wait(rows[0].total - rows[1].total);
  const result = order === 'chain'
    ? `each read waits for the one before it, so the delays add up. Express saves about ${saved}.`
    : `the reads overlap, so you wait about as long as for one. Express saves about ${saved}, however many files there are.`;
  return (
    <figure className="chtd">
      <Choices label="Choose how the files are read" options={ORDERS} value={order} onChange={setOrder} />
      <label className="chtd-slider">
        <span>Files to read</span>
        <output>{reads}</output>
        <input type="range" min="1" max="50" value={reads} aria-label="Files to read" onChange={(e) => setReads(Number(e.target.value))} />
      </label>
      <div className="chtd-scroll">
        <svg viewBox="0 0 760 112" role="img" aria-label={`Time spent waiting for ${amount}. ${rows.map((r) => `${r.name} ${wait(r.total)}`).join(', ')}.`}>
          {rows.map((r, i) => {
            const y = 8 + i * 54;
            const width = Math.max(2, r.total * 0.094);
            return (
              <g key={r.name}>
                <text className="chtd-name" x="24" y={y + 25}>{r.name}</text>
                <rect x="190" y={y} width={width} height="40" fill={i ? '#7aa116' : '#2f7de1'} />
                <text className="chtd-big" x={202 + width} y={y + 26}>{wait(r.total)}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite"><strong>{amount}:</strong> {result} This is arithmetic using 100 ms and 10 ms per read, not a benchmark.</figcaption>
    </figure>
  );
}

type Place = 'same' | 'other' | 'lost';
const PLACES: { id: Place; label: string; answer: string; result: string }[] = [
  { id: 'same', label: 'Server in the same zone', answer: 'The lowest latency', result: 'requests stay inside one zone. This is the setup to aim for.' },
  { id: 'other', label: 'Server in another zone', answer: 'It works, slightly slower', result: 'requests cross to the bucket’s zone. AWS doesn’t charge for that transfer inside a Region, but you lose some of the speed you are paying for.' },
  { id: 'lost', label: 'The bucket’s zone is destroyed', answer: 'The data is gone', result: 'a server in another zone keeps running, but there is no other copy of the bucket for it to read.' },
];

/** Where the server and the bucket sit, and what that does to speed and safety. */
export function ExpressPlacementDiagram() {
  const [place, setPlace] = useState<Place>('same');
  const { label, answer, result } = PLACES.find((p) => p.id === place)!;
  const lost = place === 'lost';
  const serverX = place === 'same' ? 56 : 304;
  return (
    <figure className="chtd">
      <Choices label="Choose a situation" options={PLACES} value={place} onChange={setPlace} />
      <div className="chtd-scroll">
        <svg viewBox="0 0 760 308" role="img" aria-label={`A directory bucket in zone A of a Region with three zones. ${label}: ${answer}.`}>
          <rect className="chtd-box chtd-dash" x="24" y="8" width="712" height="208" rx="8" />
          <text className="chtd-name" x="40" y="34">AWS Region</text>
          {['A', 'B', 'C'].map((zone, i) => (
            <g key={zone}>
              <rect className={`chtd-box ${lost && i === 0 ? 'chtd-bad' : ''}`} x={40 + i * 232} y="50" width="216" height="150" rx="8" />
              <text className="chtd-name" x={56 + i * 232} y="76">{`Zone ${zone}`}</text>
            </g>
          ))}
          {lost ? (
            <text className="chtd-note" x="148" y="140" textAnchor="middle">Bucket lost</text>
          ) : (
            <g>
              <S3Icon x={176} y={96} />
              <text className="chtd-note" x="240" y="180" textAnchor="end">Directory bucket</text>
              <Arrow x1={place === 'same' ? 176 : 240} x2={place === 'same' ? 128 : 304} y={128} on />
            </g>
          )}
          <rect className={`chtd-box ${lost ? '' : 'chtd-on'}`} x={serverX} y="96" width="72" height="64" rx="8" />
          <text className="chtd-name" x={serverX + 36} y="125" textAnchor="middle">Your</text>
          <text className="chtd-name" x={serverX + 36} y="142" textAnchor="middle">server</text>
          <rect className={`chtd-box ${lost ? 'chtd-bad' : 'chtd-on'}`} x="24" y="236" width="712" height="60" rx="8" />
          <text className="chtd-note" x="40" y="271">What you get</text>
          <text className="chtd-big" x="136" y="271">{answer}</text>
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite"><strong>{label}:</strong> {result}</figcaption>
    </figure>
  );
}

type Moment = 'first' | 'next' | 'later';
const MOMENTS: { id: Moment; label: string; token: string; result: string }[] = [
  { id: 'first', label: 'First request', token: 'New, valid for 5 minutes', result: 'the SDK asks for a session first. S3 checks your permissions and returns a short-lived token, then the read goes through.' },
  { id: 'next', label: '2 minutes later', token: 'Reused', result: 'the token is still valid, so the SDK goes straight to the read. This is the fast path.' },
  { id: 'later', label: '6 minutes later', token: 'Expired, so replaced', result: 'the old token has expired. The SDK gets a new one, and the next requests are on the fast path again.' },
];

/** One permission check opens a session that later requests reuse. */
export function SessionDiagram() {
  const [moment, setMoment] = useState<Moment>('first');
  const { label, token, result } = MOMENTS.find((m) => m.id === moment)!;
  const opens = moment !== 'next';
  return (
    <figure className="chtd">
      <Choices label="Choose when the request is made" options={MOMENTS} value={moment} onChange={setMoment} />
      <div className="chtd-scroll">
        <svg viewBox="0 0 760 208" role="img" aria-label={`${label}. ${opens ? 'The app calls CreateSession, then GetObject.' : 'The app calls GetObject only.'} Session token: ${token}.`}>
          <rect className="chtd-box chtd-on" x="24" y="8" width="230" height="192" rx="8" />
          <text className="chtd-big" x="40" y="38">Your app</text>
          <text className="chtd-note" x="40" y="57">AWS SDK or CLI</text>
          <text className="chtd-note" x="40" y="118">Session token</text>
          <text className="chtd-name" x="40" y="138">{token}</text>
          <rect className="chtd-box chtd-on" x="544" y="8" width="192" height="192" rx="8" />
          <S3Icon x={608} y={48} />
          <text className="chtd-name" x="640" y="138" textAnchor="middle">Directory bucket</text>

          <g className={opens ? '' : 'chtd-off'}>
            <text className="chtd-mono" x="399" y="62" textAnchor="middle">CreateSession</text>
            <Arrow x1={254} x2={544} y={74} on={opens} />
            <text className="chtd-note" x="399" y="94" textAnchor="middle">{opens ? 'checks permissions' : 'not needed'}</text>
          </g>
          <text className="chtd-mono" x="399" y="138" textAnchor="middle">GetObject</text>
          <Arrow x1={254} x2={544} y={150} on />
          <text className="chtd-note" x="399" y="170" textAnchor="middle">uses the token</text>
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite"><strong>{label}:</strong> {result}</figcaption>
    </figure>
  );
}

// US East (N. Virginia) prices in USD, from the AWS price list published on 14 December 2026.
const STORED = 100; // GB
const PRICES = [
  { name: 'S3 Standard', storage: 0.023, perMillion: 0.4, perGB: 0 },
  { name: 'S3 Express One Zone', storage: 0.11, perMillion: 0.03, perGB: 0.0006 },
];
type Size = '16' | '256' | '1000';
const SIZES: { id: Size; label: string }[] = [
  { id: '16', label: '16 KB reads' },
  { id: '256', label: '256 KB reads' },
  { id: '1000', label: '1 MB reads' },
];
const DOLLAR = 9; // drawing units per dollar
const usd = (n: number) => `$${n.toFixed(2)}`;

/** Monthly cost of 100 GB in both classes as the number of reads grows. */
export function ExpressCostDiagram() {
  const [size, setSize] = useState<Size>('16');
  const [millions, setMillions] = useState(10);
  const amount = `${millions} million`;
  const rows = PRICES.map((p) => {
    const storage = p.storage * STORED;
    const requests = p.perMillion * millions;
    const retrieval = p.perGB * Number(size) * millions; // a million reads of 1 KB is 1 GB
    return { name: p.name, storage, requests, retrieval, total: storage + requests + retrieval };
  });
  const gap = rows[1].total - rows[0].total;
  const result = gap > 0
    ? `Express costs ${usd(gap)} a month more than Standard.`
    : `Express costs ${usd(-gap)} a month less than Standard, and it is faster.`;
  return (
    <figure className="chtd">
      <Choices label="Choose the size of each read" options={SIZES} value={size} onChange={setSize} />
      <label className="chtd-slider">
        <span>Reads per month</span>
        <output>{amount}</output>
        <input type="range" min="0" max="60" value={millions} aria-label="Reads per month, in millions" aria-valuetext={amount} onChange={(e) => setMillions(Number(e.target.value))} />
      </label>
      <div className="chtd-scroll">
        <svg viewBox="0 0 760 152" role="img" aria-label={`Monthly cost of storing 100 GB with ${amount} reads. ${rows.map((r) => `${r.name} ${usd(r.total)}`).join(', ')}.`}>
          {rows.map((r, i) => {
            const y = 8 + i * 54;
            return (
              <g key={r.name}>
                <text className="chtd-name" x="24" y={y + 25}>{r.name}</text>
                <rect x="190" y={y} width={r.storage * DOLLAR} height="40" fill="#2f7de1" />
                <rect x={190 + r.storage * DOLLAR} y={y} width={r.requests * DOLLAR} height="40" fill="#7aa116" />
                <rect x={190 + (r.storage + r.requests) * DOLLAR} y={y} width={r.retrieval * DOLLAR} height="40" fill="#d2450e" />
                <text className="chtd-big" x={202 + r.total * DOLLAR} y={y + 26}>{usd(r.total)}</text>
              </g>
            );
          })}
          <rect x="190" y="128" width="14" height="14" fill="#2f7de1" />
          <text x="212" y="140">Storage</text>
          <rect x="290" y="128" width="14" height="14" fill="#7aa116" />
          <text x="312" y="140">Read requests</text>
          <rect x="430" y="128" width="14" height="14" fill="#d2450e" />
          <text x="452" y="140">Fee per GB read</text>
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite"><strong>{amount} reads:</strong> {result} Uploads are left out.</figcaption>
    </figure>
  );
}

type Spot = 'server' | 's3' | 'zones';
type LaneStep = { until: number; spot: Spot; status: string };
type Lane = { name: string; zones: number; time: string; write: LaneStep[]; read: LaneStep[] };
const TICK = 450; // milliseconds
const PHASE = 15; // ticks for a write, and the same for a read
// Each entry says where the object is, and what is going on, until that tick.
const LANES: Lane[] = [
  {
    name: 'S3 Standard',
    zones: 3,
    time: 'roughly 100–200 ms',
    write: [
      { until: 1, spot: 'server', status: 'Your server sends a file' },
      { until: 4, spot: 's3', status: 'S3 checks your permissions' },
      { until: 10, spot: 'zones', status: 'Waiting for disks in three zones…' },
      { until: PHASE, spot: 'zones', status: 'Saved' },
    ],
    read: [
      { until: 1, spot: 'zones', status: 'Your server asks for the file' },
      { until: 3, spot: 'zones', status: 'S3 checks your permissions' },
      { until: 8, spot: 'zones', status: 'Waiting for disks in several zones…' },
      { until: 10, spot: 's3', status: 'S3 puts the file together' },
      { until: PHASE, spot: 'server', status: 'Received' },
    ],
  },
  {
    name: 'S3 Express One Zone',
    zones: 1,
    time: 'single-digit ms',
    write: [
      { until: 1, spot: 'server', status: 'Your server sends a file' },
      { until: 2, spot: 's3', status: 'The session is already approved' },
      { until: 4, spot: 'zones', status: 'Waiting for one zone…' },
      { until: PHASE, spot: 'zones', status: 'Saved' },
    ],
    read: [
      { until: 1, spot: 'zones', status: 'Your server asks for the file' },
      { until: 2, spot: 'zones', status: 'The session is already approved' },
      { until: 3, spot: 's3', status: 'Coming from one zone…' },
      { until: PHASE, spot: 'server', status: 'Received' },
    ],
  },
];
type Phase = 'write' | 'read';
const PHASES: { id: Phase; label: string }[] = [
  { id: 'write', label: 'Write' },
  { id: 'read', label: 'Read' },
];

/** One object written and read back in both classes, over and over. */
export function OneObjectLoop() {
  const figure = useRef<HTMLElement>(null);
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      setTick(PHASE - 1);
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (figure.current) observer.observe(figure.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const timer = setInterval(() => setTick((t) => (t + 1) % (PHASE * 2)), TICK);
    return () => clearInterval(timer);
  }, [playing, visible]);

  const phase: Phase = tick < PHASE ? 'write' : 'read';
  const now = tick % PHASE;
  // While paused, the buttons show the end of a write or read, because nothing would move.
  const jump = (id: Phase) => setTick((id === 'write' ? 0 : PHASE) + (playing ? 0 : PHASE - 1));
  return (
    <figure className="chtd" ref={figure}>
      <div className="chtd-player">
        <Choices label="Jump to a write or a read" options={PHASES} value={phase} onChange={jump} />
        <div className="chtd-buttons">
          <button type="button" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
        </div>
      </div>
      <div className="chtd-fit">
        <svg viewBox="0 0 480 388" role="img" aria-label="An animation of one file being written and then read. In S3 Standard, S3 checks permissions and waits for disks in three zones. In S3 Express One Zone, the session is already approved and only one zone is involved, so it finishes much sooner.">
          {LANES.map((lane, l) => {
            const top = l * 200;
            const { spot, status } = lane[phase].find((m) => now < m.until)!;
            const done = status === 'Saved' || status === 'Received';
            const stored = phase === 'read' || status === 'Saved';
            const color = lane.zones === 1 ? 'chtd-cold' : '';
            const blocks = lane.zones === 1 ? 2 : 3;
            // Express keeps its data on several devices in one zone. Standard uses all three zones.
            const slot = (i: number) => (lane.zones === 1 ? { x: 346 + i * 62, y: top + 41 } : { x: 408, y: top + 41 + i * 48 });
            const place = (i: number) => (spot === 'zones' ? slot(i) : { x: spot === 's3' ? 152 : 24, y: top + 106 });
            return (
              <g key={lane.name}>
                <text className="chtd-big" x="4" y={top + 20}>{lane.name}</text>
                <text className={done ? 'chtd-name' : 'chtd-note'} x="476" y={top + 20} textAnchor="end">{done ? `${status}: ${lane.time}` : status}</text>

                <path className="chtd-line" d={`M100 ${top + 104}H132`} />
                <rect className={`chtd-box ${spot === 'server' ? 'chtd-on' : ''}`} x="4" y={top + 62} width="96" height="84" rx="8" />
                <text className="chtd-name" x="52" y={top + 88} textAnchor="middle">Your server</text>
                <rect className={`chtd-box ${spot === 's3' ? 'chtd-on' : ''}`} x="132" y={top + 62} width="96" height="84" rx="8" />
                <text className="chtd-name" x="180" y={top + 88} textAnchor="middle">S3</text>

                {['A', 'B', 'C'].map((zone, i) => {
                  const y = top + 34 + i * 48;
                  const used = i < lane.zones;
                  return (
                    <g key={zone} className={used ? '' : 'chtd-off'}>
                      {used && <path className="chtd-line" d={`M228 ${top + 104}C248 ${top + 104} 248 ${y + 20} 268 ${y + 20}`} />}
                      <rect className={`chtd-box ${used ? (stored ? 'chtd-on' : '') : 'chtd-dash'}`} x="268" y={y} width="208" height="40" rx="8" />
                      <text className="chtd-name" x="280" y={y + 25}>{`Zone ${zone}`}</text>
                      {!used && <text className="chtd-note" x="464" y={y + 25} textAnchor="end">not used</text>}
                    </g>
                  );
                })}

                {Array.from({ length: blocks }, (_, i) => {
                  const { x, y } = slot(i);
                  const at = place(i);
                  const word = spot === 'zones' ? 'data' : 'file';
                  return (
                    <g key={i}>
                      {phase === 'read' && (
                        <g className={`chtd-data ${color}`}>
                          <rect x={x} y={y} width="56" height="26" rx="5" />
                          <text x={x + 28} y={y + 17} textAnchor="middle">data</text>
                        </g>
                      )}
                      <g className={`chtd-data ${color}`} style={{ transform: `translate(${at.x}px, ${at.y}px)` }}>
                        <rect width="56" height="26" rx="5" />
                        <text x="28" y="17" textAnchor="middle">{word}</text>
                      </g>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="chtd-result">
        <strong>One file, {phase === 'write' ? 'being written' : 'being read'}.</strong> Slowed down so you can follow it, and not to scale.
      </figcaption>
    </figure>
  );
}
