'use client';

// Interactive diagrams for the post on S3 Express One Zone.

import { useState } from 'react';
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

type StorageClass = 'standard' | 'express';
type Step = { asks: string[]; done: string; time: string; result: string };
const CLASSES: { id: StorageClass; label: string }[] = [
  { id: 'standard', label: 'S3 Standard' },
  { id: 'express', label: 'S3 Express One Zone' },
];
const PATHS: Record<'read' | 'write', Record<StorageClass, Step>> = {
  read: {
    standard: {
      asks: ['Checks permissions', 'on every request'],
      done: 'Enough pieces have arrived to rebuild the file',
      time: 'Roughly 100–200 ms',
      result: 'the pieces come off hard disks, and some may be in other zones. You wait for the slowest piece S3 needs.',
    },
    express: {
      asks: ['Checks the session', 'you already have'],
      done: 'The data has arrived from one zone',
      time: 'Single-digit ms',
      result: 'the data is close to your server, on hardware built for speed, and the full permission check is already done.',
    },
  },
  write: {
    standard: {
      asks: ['Checks permissions', 'on every request'],
      done: 'The pieces are saved in three zones',
      time: 'Roughly 100–200 ms',
      result: 'S3 replies only after the data is safely stored on many disks across three zones.',
    },
    express: {
      asks: ['Checks the session', 'you already have'],
      done: 'The data is saved in one zone',
      time: 'Single-digit ms',
      result: 'the data still goes to several devices, but they are all in one zone, so there is no other zone to wait for.',
    },
  },
};
// How many of the three devices drawn in each zone take part. A read doesn't need every piece.
const DEVICES: Record<'read' | 'write', Record<StorageClass, number[]>> = {
  read: { standard: [2, 2, 1], express: [2, 0, 0] },
  write: { standard: [3, 3, 3], express: [3, 0, 0] },
};

function RequestPath({ kind }: { kind: 'read' | 'write' }) {
  const [storageClass, setStorageClass] = useState<StorageClass>('standard');
  const { label } = CLASSES.find((c) => c.id === storageClass)!;
  const { asks, done, time, result } = PATHS[kind][storageClass];
  const read = kind === 'read';
  const flow = `chtd-line chtd-line-on chtd-flow ${read ? 'chtd-flow-back' : ''}`;
  return (
    <figure className="chtd">
      <Choices label="Choose a storage class" options={CLASSES} value={storageClass} onChange={setStorageClass} />
      <div className="chtd-scroll">
        <svg viewBox="0 0 760 318" role="img" aria-label={`A ${kind} in ${label}. ${asks.join(' ')}. The ${kind} is done when: ${done}. ${time}.`}>
          <rect className="chtd-box chtd-on" x="24" y="83" width="112" height="72" rx="8" />
          <text className="chtd-name" x="80" y="115" textAnchor="middle">Your server</text>
          <text className="chtd-note" x="80" y="134" textAnchor="middle">in zone A</text>
          <path className={flow} d="M136 119H196" />
          <rect className="chtd-box chtd-on" x="196" y="71" width="156" height="96" rx="8" />
          <text className="chtd-name" x="274" y="101" textAnchor="middle">S3</text>
          <text className="chtd-note" x="274" y="123" textAnchor="middle">{asks[0]}</text>
          <text className="chtd-note" x="274" y="140" textAnchor="middle">{asks[1]}</text>

          {['A', 'B', 'C'].map((zone, i) => {
            const y = 8 + i * 78;
            const active = DEVICES[kind][storageClass][i];
            return (
              <g key={zone}>
                {active > 0 && <path className={flow} d={`M352 119C392 119 392 ${y + 33} 432 ${y + 33}`} />}
                <g className={active ? '' : 'chtd-off'}>
                  <rect className={`chtd-box ${active ? '' : 'chtd-dash'}`} x="432" y={y} width="304" height="66" rx="8" />
                  <text className="chtd-name" x="448" y={y + 30}>{`Zone ${zone}`}</text>
                  <text className="chtd-note" x="448" y={y + 48}>{!active ? 'not used' : storageClass === 'standard' ? 'hard disks' : 'fast hardware'}</text>
                  {active > 0 && [0, 1, 2].map((d) => (
                    <g key={d} className={`chtd-data ${storageClass === 'express' ? 'chtd-cold' : ''} ${d < active ? '' : 'chtd-off'}`}>
                      <rect x={544 + d * 60} y={y + 15} width="52" height="36" rx="5" />
                      <text x={570 + d * 60} y={y + 37} textAnchor="middle">{storageClass === 'standard' ? 'piece' : 'data'}</text>
                    </g>
                  ))}
                </g>
              </g>
            );
          })}

          <rect className="chtd-box" x="24" y="246" width="712" height="60" rx="8" />
          <text className="chtd-note" x="40" y="281">Done when</text>
          <text className="chtd-name" x="112" y="281">{done}</text>
          <text className="chtd-big" x="720" y="281" textAnchor="end">{time}</text>
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite"><strong>{label}:</strong> {result} The number of devices is simplified.</figcaption>
    </figure>
  );
}

/** What S3 has to do before a read comes back. */
export function ReadPathDiagram() {
  return <RequestPath kind="read" />;
}

/** What S3 has to do before it confirms a write. */
export function WritePathDiagram() {
  return <RequestPath kind="write" />;
}

type Trip = 'write' | 'read' | 'offline';
type TripStep = {
  name: string;
  text: string;
  waits: boolean;
  /** What S3 is holding: nothing, the whole file, or the listed pieces. */
  holds: 'file' | number[];
  disks: 'empty' | 'saving' | 'saved';
};
const TRIPS: { id: Trip; label: string }[] = [
  { id: 'write', label: 'Write' },
  { id: 'read', label: 'Read' },
  { id: 'offline', label: 'Read with zone A offline' },
];
const PIECES = ['1', '2', '3', '4', 'P1', 'P2']; // two per zone, in order
const TRIP_STEPS: Record<Trip, TripStep[]> = {
  write: [
    { name: 'Arrive', waits: false, holds: 'file', disks: 'empty', text: 'S3 checks your permissions and starts a checksum of the file.' },
    { name: 'Split', waits: false, holds: [0, 1, 2, 3, 4, 5], disks: 'empty', text: 'S3 cuts the file into four pieces and calculates two parity pieces from them.' },
    { name: 'Save', waits: true, holds: [], disks: 'saving', text: 'the pieces travel to disks in three zones and are written there. Nothing can be confirmed until this is done.' },
    { name: 'Check', waits: false, holds: [], disks: 'saved', text: 'S3 checks that what it stored still matches what you sent.' },
    { name: 'Reply', waits: false, holds: [], disks: 'saved', text: 'only now does S3 answer “200 OK”. The file can already survive losing a zone.' },
  ],
  read: [
    { name: 'Ask', waits: false, holds: [], disks: 'saved', text: 'S3 checks your permissions and looks up where the pieces are.' },
    { name: 'Fetch', waits: true, holds: [0, 1, 2, 3], disks: 'saved', text: 'four pieces come off their disks. S3 waits for the slowest of them.' },
    { name: 'Join', waits: false, holds: 'file', disks: 'saved', text: 'the four pieces are the file, so S3 only has to put them in order. The parity pieces aren’t used.' },
    { name: 'Reply', waits: false, holds: 'file', disks: 'saved', text: 'the file is sent to you.' },
  ],
  offline: [
    { name: 'Ask', waits: false, holds: [], disks: 'saved', text: 'S3 looks up the pieces. Pieces 1 and 2 can’t be reached.' },
    { name: 'Fetch', waits: true, holds: [2, 3, 4, 5], disks: 'saved', text: 'S3 fetches the four pieces that are left, parity included.' },
    { name: 'Rebuild', waits: false, holds: 'file', disks: 'saved', text: 'this is where parity earns its place. S3 works out pieces 1 and 2 from the other four.' },
    { name: 'Reply', waits: false, holds: 'file', disks: 'saved', text: 'S3 checks the rebuilt file and sends it to you.' },
  ],
};

/** One small file being written to S3 Standard and read back, step by step. */
export function OneFileDiagram() {
  const [trip, setTrip] = useState<Trip>('write');
  const [step, setStep] = useState(0);
  const steps = TRIP_STEPS[trip];
  const { name, text, waits, holds, disks } = steps[step];
  const offline = trip === 'offline';
  const held = holds === 'file' ? [] : holds;
  const slot = (i: number) => ({ x: 56 + Math.floor(i / 2) * 232 + (i % 2) * 102, y: 178 });
  const color = (i: number) => (i > 3 ? 'chtd-cold' : '');
  return (
    <figure className="chtd">
      <Choices label="Choose what happens to the file" options={TRIPS} value={trip} onChange={(t) => { setTrip(t); setStep(0); }} />
      <Choices label="Choose a step" options={steps.map((s, i) => ({ id: String(i), label: `${i + 1}. ${s.name}` }))} value={String(step)} onChange={(i) => setStep(Number(i))} />
      <div className="chtd-scroll">
        <svg viewBox="0 0 760 318" role="img" aria-label={`Step ${step + 1} of ${steps.length}, ${name}: ${text} ${waits ? 'This is where most of the wait is.' : 'This is a small part of the wait.'}`}>
          <rect className="chtd-box chtd-on" x="24" y="8" width="712" height="84" rx="8" />
          <text className="chtd-name" x="40" y="46">S3</text>
          <text className="chtd-note" x="40" y="65">{trip === 'write' ? ['has the file', 'splits it', 'waits', 'checks it', 'replies 200 OK'][step] : ['finds the pieces', 'has the pieces', 'has the file', 'sends the file'][step]}</text>
          {holds === 'file' && (
            <g className="chtd-data">
              <rect x="180" y="30" width="348" height="40" rx="5" />
              <text x="354" y="54" textAnchor="middle">your file</text>
            </g>
          )}
          {['A', 'B', 'C'].map((zone, i) => {
            const down = offline && i === 0;
            return (
              <g key={zone}>
                <rect className={`chtd-box ${down ? 'chtd-bad' : ''}`} x={40 + i * 232} y="116" width="216" height="118" rx="8" />
                <text className="chtd-name" x={56 + i * 232} y="142">{`Zone ${zone}`}</text>
                <text className="chtd-note" x={240 + i * 232} y="142" textAnchor="end">{down ? 'offline' : disks === 'saving' ? 'saving…' : disks === 'saved' ? 'saved' : 'empty'}</text>
              </g>
            );
          })}
          {PIECES.map((piece, i) => {
            const { x, y } = slot(i);
            const lost = offline && i < 2;
            const up = held.includes(i);
            return (
              <g key={piece}>
                {disks !== 'empty' && (
                  <g className={`chtd-data ${color(i)} ${lost || disks === 'saving' ? 'chtd-off' : ''}`}>
                    <rect x={x} y={y} width="82" height="40" rx="5" />
                    <text x={x + 41} y={y + 24} textAnchor="middle">{piece}</text>
                  </g>
                )}
                {(up || (disks !== 'empty' && !lost)) && (
                  <g className={`chtd-data ${color(i)}`} style={{ transform: up ? `translate(${180 + i * 90}px, 30px)` : `translate(${x}px, ${y}px)` }}>
                    <rect width="82" height="40" rx="5" />
                    <text x="41" y="24" textAnchor="middle">{piece}</text>
                  </g>
                )}
              </g>
            );
          })}
          <rect className={`chtd-box ${waits ? 'chtd-bad' : ''}`} x="24" y="254" width="712" height="52" rx="8" />
          <text className="chtd-note" x="40" y="285">Time</text>
          <text className="chtd-big" x="80" y="285">{waits ? 'Most of the wait is here' : 'A small part of the wait'}</text>
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite"><strong>{name}:</strong> {text}</figcaption>
    </figure>
  );
}
