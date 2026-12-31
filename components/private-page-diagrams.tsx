'use client';

// Diagrams for the post on how CloudFront's minimum TTL can leak a private page.

import { useState } from 'react';
import { Choices } from './diagram-parts';
import { Loop, useLoop } from './loop';

type Trip = 'asha' | 'ben';
type Spot = 'asha' | 'ben' | 'cloudfront' | 'server';
type Card = 'request' | 'asha' | 'ben' | 'leak';
type Step = { spot: Spot; card: Card; status: string };

const SPOTS: Record<Spot, { x: number; y: number }> = {
  asha: { x: 10, y: 57 },
  ben: { x: 10, y: 117 },
  cloudfront: { x: 197, y: 60 },
  server: { x: 384, y: 88 },
};
const CARDS: Record<Card, { text: string; look: string }> = {
  request: { text: '/account', look: 'chtd-plain' },
  asha: { text: 'Asha’s page', look: '' },
  ben: { text: 'Ben’s page', look: 'chtd-cold' },
  leak: { text: 'Asha’s page', look: 'chtd-leak' },
};

const BEN = 5; // the step on which Ben asks
const KEPT = 3; // the step on which CloudFront can keep a copy
const FINISH = 9;
const asha = (reply: string): Step[] => [
  { spot: 'asha', card: 'request', status: 'Asha asks for /account' },
  { spot: 'cloudfront', card: 'request', status: 'No copy here, so ask the server' },
  { spot: 'server', card: 'request', status: 'The server reads Asha’s cookie' },
  { spot: 'cloudfront', card: 'asha', status: reply },
  { spot: 'asha', card: 'asha', status: 'Asha gets Asha’s page' },
  { spot: 'ben', card: 'request', status: 'Ben asks for /account' },
];
const LANES: { name: string; keeps: boolean; steps: Step[] }[] = [
  {
    name: 'Minimum TTL: 60 seconds',
    keeps: true,
    steps: [
      ...asha('It says no-store. Kept anyway'),
      { spot: 'cloudfront', card: 'request', status: 'Copy found. The server isn’t asked' },
      { spot: 'ben', card: 'leak', status: 'Ben gets Asha’s page' },
    ],
  },
  {
    name: 'Minimum TTL: 0',
    keeps: false,
    steps: [
      ...asha('It says no-store. Not kept'),
      { spot: 'cloudfront', card: 'request', status: 'No copy here, so ask the server' },
      { spot: 'server', card: 'request', status: 'The server reads Ben’s cookie' },
      { spot: 'cloudfront', card: 'ben', status: 'It says no-store. Not kept' },
      { spot: 'ben', card: 'ben', status: 'Ben gets Ben’s page' },
    ],
  },
];

function PageCard({ card, spot }: { card: Card; spot: { x: number; y: number } }) {
  const { text, look } = CARDS[card];
  return (
    <g className={`chtd-data ${look}`} style={{ transform: `translate(${spot.x}px, ${spot.y}px)` }}>
      <rect width="86" height="26" rx="5" />
      <text x="43" y="17" textAnchor="middle">{text}</text>
    </g>
  );
}

/** Two people ask for the same address, with a minimum TTL of 60 seconds and of 0. */
export function PrivatePageLoop() {
  const loop = useLoop(FINISH + 5, FINISH, 1100);
  return (
    <Loop
      loop={loop}
      viewBox="0 0 480 344"
      label="An animation of Asha and then Ben asking CloudFront for /account. With a minimum TTL of 60 seconds, CloudFront keeps Asha’s page although the server said no-store, and gives it to Ben. With a minimum TTL of 0, it keeps nothing, and Ben gets the right page from the server."
      caption={<><strong>Same server, same <code>no-store</code> header.</strong> Only the minimum TTL is different. Ben asks a few seconds after Asha.</>}
    >
      {LANES.map(({ name, keeps, steps }, l) => {
        const top = l * 184;
        const { spot, card, status } = steps[Math.min(loop.step, steps.length - 1)];
        const trip: Trip = loop.step < BEN ? 'asha' : 'ben';
        const done = loop.step >= steps.length - 1;
        const copy = keeps && loop.step >= KEPT;
        const box = (at: Spot) => (spot === at ? (card === 'leak' ? 'chtd-bad' : 'chtd-on') : '');
        return (
          <g key={name} transform={`translate(0 ${top})`}>
            <text className="chtd-big" x="4" y="20">{name}</text>
            <text className={done ? 'chtd-name' : 'chtd-note'} x="476" y="20" textAnchor="end">{status}</text>

            <path className="chtd-line" d="M102 61H168M102 121H168M312 91H378" />
            <rect className={`chtd-box ${box('asha')}`} x="4" y="34" width="98" height="54" rx="8" />
            <text className="chtd-name" x="53" y="51" textAnchor="middle">Asha</text>
            <rect className={`chtd-box ${box('ben')}`} x="4" y="94" width="98" height="54" rx="8" />
            <text className="chtd-name" x="53" y="111" textAnchor="middle">Ben</text>
            <rect className={`chtd-box ${box('cloudfront')}`} x="168" y="34" width="144" height="114" rx="8" />
            <text className="chtd-name" x="240" y="52" textAnchor="middle">CloudFront</text>
            <rect className={`chtd-box ${box('server')}`} x="378" y="34" width="98" height="114" rx="8" />
            <text className="chtd-name" x="427" y="52" textAnchor="middle">Your server</text>

            <text className="chtd-note" x="240" y="103" textAnchor="middle">Kept copy</text>
            {copy ? <PageCard card="asha" spot={{ x: 197, y: 110 }} /> : (
              <g>
                <rect className="chtd-box chtd-dash" x="197" y="110" width="86" height="26" rx="5" />
                <text className="chtd-note" x="240" y="127" textAnchor="middle">none</text>
              </g>
            )}
            {trip === 'ben' && <PageCard card="asha" spot={SPOTS.asha} />}
            <PageCard key={trip} card={card} spot={SPOTS[spot]} />
          </g>
        );
      })}
    </Loop>
  );
}

type Ttl = '60' | '0';
type Key = 'path' | 'session';
type Header = 'no-store' | 'none';
const TTLS: { id: Ttl; label: string }[] = [
  { id: '60', label: 'Minimum TTL 60 seconds' },
  { id: '0', label: 'Minimum TTL 0' },
];
const KEYS: { id: Key; label: string }[] = [
  { id: 'path', label: 'Key: path only' },
  { id: 'session', label: 'Key: path and session cookie' },
];
const HEADERS: { id: Header; label: string }[] = [
  { id: 'no-store', label: 'Server sends no-store' },
  { id: 'none', label: 'Server sends no caching header' },
];

/** Which combinations of settings let Ben see Asha's page. */
export function LeakChecker() {
  const [ttl, setTtl] = useState<Ttl>('60');
  const [key, setKey] = useState<Key>('path');
  const [header, setHeader] = useState<Header>('no-store');
  // Without a header, CloudFront uses the longer of the minimum TTL and the default TTL, which is 24 hours.
  const kept = header === 'none' ? '24 hours' : ttl === '60' ? '60 seconds' : null;
  const leak = kept !== null && key === 'path';
  const cacheKey = (name: string) => (key === 'path' ? '/account' : `/account + session=${name}`);
  const answer = leak ? 'Asha’s page' : 'Ben’s own page';
  const why = !kept
    ? 'CloudFront obeys no-store and keeps nothing, so every request goes to the server.'
    : leak
      ? `both requests have the same key, so CloudFront treats them as the same page for up to ${kept}.`
      : 'the keys are different, so Ben’s request goes to the server. Asha’s page is still stored, but only for requests with Asha’s cookie.';
  const rows = [
    { label: 'Asha’s page is saved as', value: kept ? cacheKey('asha') : 'not saved' },
    { label: 'It is kept for', value: kept ? `up to ${kept}` : '–' },
    { label: 'Ben’s request looks for', value: cacheKey('ben') },
  ];
  return (
    <figure className="chtd">
      <Choices label="Choose the minimum TTL" options={TTLS} value={ttl} onChange={setTtl} />
      <Choices label="Choose what is in the cache key" options={KEYS} value={key} onChange={setKey} />
      <Choices label="Choose what the server sends" options={HEADERS} value={header} onChange={setHeader} />
      <div className="chtd-fit">
        <svg viewBox="0 0 480 172" role="img" aria-label={`${rows.map((r) => `${r.label}: ${r.value}`).join('. ')}. Ben gets ${answer}.`}>
          {rows.map((r, i) => (
            <g key={r.label}>
              <text className="chtd-note" x="20" y={28 + i * 26}>{r.label}</text>
              <text className="chtd-mono" x="200" y={28 + i * 26}>{r.value}</text>
            </g>
          ))}
          <rect className={`chtd-box ${leak ? 'chtd-bad' : 'chtd-on'}`} x="4" y="104" width="472" height="60" rx="8" />
          <text className="chtd-note" x="20" y="139">Ben gets</text>
          <text className="chtd-big" x="200" y="139">{answer}</text>
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite"><strong>{leak ? 'Leak' : 'No leak'}:</strong> {why}</figcaption>
    </figure>
  );
}
