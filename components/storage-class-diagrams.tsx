'use client';

// Interactive diagrams for the post comparing S3 One Zone-IA with S3 Standard.

import { useState } from 'react';
import { Choices, S3Icon } from './diagram-parts';

type StorageClass = 'standard' | 'onezone';
type ZoneState = 'ok' | 'down' | 'destroyed';

const CLASSES: { id: StorageClass; label: string }[] = [
  { id: 'standard', label: 'S3 Standard' },
  { id: 'onezone', label: 'S3 One Zone-IA' },
];
const ZONE_STATES: { id: ZoneState; label: string }[] = [
  { id: 'ok', label: 'All zones working' },
  { id: 'down', label: 'Zone A is offline' },
  { id: 'destroyed', label: 'Zone A is destroyed' },
];
const OUTCOMES: Record<StorageClass, Record<ZoneState, { answer: string; result: string }>> = {
  standard: {
    ok: { answer: 'Yes', result: 'the data is spread across at least three zones.' },
    down: { answer: 'Yes', result: 'the other zones hold enough data to serve the object.' },
    destroyed: { answer: 'Yes', result: 'the object survives, because the other zones hold enough data to rebuild it.' },
  },
  onezone: {
    ok: { answer: 'Yes', result: 'reads work as they do in S3 Standard, but everything is in one zone.' },
    down: { answer: 'Not until zone A is back', result: 'the object still exists, but nothing outside zone A can serve it.' },
    destroyed: { answer: 'No, it is gone', result: 'there was no data in another zone. You have to recreate the object or copy it from somewhere else.' },
  },
};

/** Where each class keeps an object, and what happens to it when a zone fails. */
export function ZoneDiagram() {
  const [storageClass, setStorageClass] = useState<StorageClass>('standard');
  const [state, setState] = useState<ZoneState>('ok');
  const { label } = CLASSES.find((c) => c.id === storageClass)!;
  const { answer, result } = OUTCOMES[storageClass][state];
  const situation = ZONE_STATES.find((s) => s.id === state)!.label;
  return (
    <figure className="chtd">
      <Choices label="Choose a storage class" options={CLASSES} value={storageClass} onChange={setStorageClass} />
      <Choices label="Choose what happens to zone A" options={ZONE_STATES} value={state} onChange={setState} />
      <div className="chtd-scroll">
        <svg viewBox="0 0 760 308" role="img" aria-label={`One object in ${label}, in a region with three Availability Zones. ${situation}. Can you read the object? ${answer}.`}>
          <rect className="chtd-box chtd-dash" x="24" y="8" width="712" height="208" rx="8" />
          <text className="chtd-name" x="40" y="34">AWS Region</text>
          {['A', 'B', 'C'].map((zone, i) => {
            const x = 40 + i * 232;
            const failed = i === 0 && state !== 'ok';
            const lost = i === 0 && state === 'destroyed';
            const holdsData = !lost && (storageClass === 'standard' || i === 0);
            return (
              <g key={zone}>
                <rect className={`chtd-box ${failed ? 'chtd-bad' : ''}`} x={x} y="50" width="216" height="150" rx="8" />
                <text className="chtd-name" x={x + 16} y="76">{`Zone ${zone}`}</text>
                {failed && <text className="chtd-note" x={x + 200} y="76" textAnchor="end">{lost ? 'destroyed' : 'offline'}</text>}
                {holdsData ? (
                  <g className={failed ? 'chtd-off' : ''}>
                    <S3Icon x={x + 16} y={104} />
                    <text className="chtd-name" x={x + 94} y="132">Object data</text>
                    <text className="chtd-note" x={x + 94} y="151">{failed ? 'can’t be reached' : 'on several devices'}</text>
                  </g>
                ) : (
                  <text className="chtd-note" x={x + 108} y="140" textAnchor="middle">{lost ? 'Data lost' : 'Nothing stored here'}</text>
                )}
              </g>
            );
          })}
          <rect className={`chtd-box ${answer === 'Yes' ? 'chtd-on' : 'chtd-bad'}`} x="24" y="236" width="712" height="60" rx="8" />
          <text className="chtd-note" x="40" y="271">Can you read the object?</text>
          <text className="chtd-big" x="204" y="271">{answer}</text>
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite"><strong>{label}:</strong> {result}</figcaption>
    </figure>
  );
}

// US East (N. Virginia) prices in USD per GB, from the AWS price list published on 14 December 2026.
const STORED = 1000; // GB
const PRICES = [
  { name: 'S3 Standard', storage: 0.023, retrieval: 0 },
  { name: 'S3 Standard-IA', storage: 0.0125, retrieval: 0.01 },
  { name: 'S3 One Zone-IA', storage: 0.01, retrieval: 0.01 },
];
const DOLLAR = 14; // drawing units per dollar
const usd = (n: number) => `$${n.toFixed(2)}`;

/** Monthly cost of 1,000 GB in three classes as more of it is read. */
export function RetrievalCostDiagram() {
  const [read, setRead] = useState(200);
  const amount = `${read.toLocaleString('en-US')} GB`;
  const rows = PRICES.map((p) => {
    const storage = p.storage * STORED;
    const retrieval = p.retrieval * read;
    return { name: p.name, storage, retrieval, total: storage + retrieval };
  });
  const gap = Math.round((rows[0].total - rows[2].total) * 100) / 100;
  const result = gap > 0
    ? `One Zone-IA is ${usd(gap)} a month cheaper than Standard.`
    : gap === 0
      ? 'this is the break-even point. One Zone-IA and Standard cost the same.'
      : `One Zone-IA is ${usd(-gap)} a month more expensive than Standard.`;
  return (
    <figure className="chtd">
      <label className="chtd-slider">
        <span>Read per month</span>
        <output>{amount}</output>
        <input type="range" min="0" max="2000" step="50" value={read} aria-label="Data read per month" aria-valuetext={amount} onChange={(e) => setRead(Number(e.target.value))} />
      </label>
      <div className="chtd-scroll">
        <svg viewBox="0 0 760 206" role="img" aria-label={`Monthly cost of storing 1,000 GB and reading ${amount}. ${rows.map((r) => `${r.name} ${usd(r.total)}`).join(', ')}.`}>
          {rows.map((r, i) => {
            const y = 8 + i * 54;
            return (
              <g key={r.name}>
                <text className="chtd-name" x="24" y={y + 25}>{r.name}</text>
                <rect x="150" y={y} width={r.storage * DOLLAR} height="40" fill="#2f7de1" />
                <rect x={150 + r.storage * DOLLAR} y={y} width={r.retrieval * DOLLAR} height="40" fill="#d2450e" />
                <text className="chtd-big" x={162 + r.total * DOLLAR} y={y + 26}>{usd(r.total)}</text>
              </g>
            );
          })}
          <rect x="150" y="182" width="14" height="14" fill="#2f7de1" />
          <text x="172" y="194">Storage</text>
          <rect x="250" y="182" width="14" height="14" fill="#d2450e" />
          <text x="272" y="194">Retrieval fee</text>
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite"><strong>{amount} read:</strong> {result} Request and data transfer charges are left out.</figcaption>
    </figure>
  );
}
