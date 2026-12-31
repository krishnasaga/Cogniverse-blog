'use client';

// Diagrams for the post on signed URLs that expire during a download.

import { useState } from 'react';
import { Choices } from './diagram-parts';
import { Loop, useLoop } from './loop';

const END = 30; // minutes on the time line
const EXPIRES = 15;
const NEEDED = 25; // minutes of downloading to get the whole file
const x = (minute: number) => 10 + minute * 15.2;

type Request = { at: number; until: number }; // a request made at or after EXPIRES is refused
type Lane = { name: string; requests: Request[]; status: (now: number) => string };
const LANES: Lane[] = [
  {
    name: 'The connection holds',
    requests: [{ at: 0, until: NEEDED }],
    status: (now) => (now >= NEEDED ? 'Finished' : now >= EXPIRES ? 'Expired, but still downloading' : 'Downloading'),
  },
  {
    name: 'The connection drops',
    requests: [{ at: 0, until: 18 }, { at: 20, until: 20 }],
    status: (now) => (now >= 20 ? '403: resume refused' : now >= 18 ? 'Connection lost' : now >= EXPIRES ? 'Expired, but still downloading' : 'Downloading'),
  },
  {
    name: 'Fetched in pieces',
    requests: [{ at: 0, until: 6 }, { at: 6, until: 12 }, { at: 12, until: 18 }, { at: 18, until: 18 }],
    status: (now) => (now >= 18 ? '403: piece 4 refused' : `Downloading piece ${Math.floor(now / 6) + 1}`),
  },
];

/** The same link and the same file, fetched in three ways while the link expires. */
export function ExpiryLoop() {
  const loop = useLoop(END + 12, END, 300);
  const now = Math.min(loop.step, END);
  return (
    <Loop
      loop={loop}
      viewBox="0 0 480 336"
      label="An animation of three downloads that use the same link, which expires after 15 minutes. With one unbroken connection, the download carries on past the expiry and finishes at 25 minutes. When the connection drops at 18 minutes, the attempt to resume at 20 minutes is refused with a 403. When the file is fetched in pieces, the piece already on its way finishes, and the next one, at 18 minutes, is refused with a 403."
      caption={<><strong>One link, three downloads.</strong> Each circle is a new request, and the only moment CloudFront checks the link.</>}
    >
      <text className="chtd-note" x={x(0)} y="16">{`${now} min`}</text>
      <text className="chtd-name" x={x(EXPIRES)} y="16" textAnchor="middle">Link expires</text>
      <path className="chtd-line chtd-dash" d={`M${x(EXPIRES)} 24V328`} />
      {LANES.map(({ name, requests, status }, l) => {
        const top = 34 + l * 102;
        const over = now >= requests[requests.length - 1].until;
        return (
          <g key={name}>
            <rect x={x(EXPIRES) - 3} y={top} width="6" height="28" fill="#fff" />
            <text className="chtd-big" x={x(0) - 6} y={top + 18}>{name}</text>
            <text className={over ? 'chtd-name' : 'chtd-note'} x="476" y={top + 18} textAnchor="end">{status(now)}</text>
            <rect className="chtd-box chtd-dash" x={x(0)} y={top + 38} width={x(NEEDED) - x(0)} height="30" rx="4" />
            {requests.filter((r) => now >= r.at).map((r) => {
              const refused = r.at >= EXPIRES;
              const color = refused ? '#ba2207' : '#2f7de1';
              return (
                <g key={r.at}>
                  {!refused && <rect x={x(r.at)} y={top + 38} width={x(Math.min(now, r.until)) - x(r.at)} height="30" rx="4" fill={color} fillOpacity="0.25" stroke={color} />}
                  <circle cx={x(r.at)} cy={top + 53} r="9" fill={color} />
                  <path
                    d={refused ? 'M-3.5 -3.5L3.5 3.5M3.5 -3.5L-3.5 3.5' : 'M-4 0L-1 3.5L4.5 -3.5'}
                    transform={`translate(${x(r.at)} ${top + 53})`} fill="none" stroke="#fff" strokeWidth="2"
                  />
                </g>
              );
            })}
          </g>
        );
      })}
    </Loop>
  );
}

type Size = '0.5' | '5' | '20';
type Life = '15' | '60' | '360';
const SIZES: { id: Size; label: string }[] = [
  { id: '0.5', label: '500 MB file' },
  { id: '5', label: '5 GB file' },
  { id: '20', label: '20 GB file' },
];
const LIVES: { id: Life; label: string }[] = [
  { id: '15', label: '15-minute link' },
  { id: '60', label: '1-hour link' },
  { id: '360', label: '6-hour link' },
];

function duration(minutes: number) {
  if (minutes < 1) return `${Math.round(minutes * 60)} sec`;
  const whole = Math.round(minutes);
  const [h, m] = [Math.floor(whole / 60), whole % 60];
  return h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** How a link's life compares with the time a download takes. */
export function LinkLifeDiagram() {
  const [size, setSize] = useState<Size>('5');
  const [life, setLife] = useState<Life>('15');
  const [speed, setSpeed] = useState(20); // megabits per second
  const needed = (Number(size) * 8000) / speed / 60;
  const lasts = Number(life);
  const safe = needed <= lasts;
  const scale = 330 / Math.max(needed, lasts);
  const exposed = Math.max(1, Math.round((1 - lasts / needed) * 100));
  const rows = [
    { name: 'Link', minutes: lasts, color: '#6b7280' },
    { name: 'Download', minutes: needed, color: safe ? '#2f7de1' : '#ba2207' },
  ];
  return (
    <figure className="chtd">
      <Choices label="Choose the file size" options={SIZES} value={size} onChange={setSize} />
      <Choices label="Choose how long the link lasts" options={LIVES} value={life} onChange={setLife} />
      <label className="chtd-slider">
        <span>Reader’s speed</span>
        <output>{speed} Mbps</output>
        <input type="range" min="5" max="200" step="5" value={speed} aria-label="Reader’s speed in megabits per second" onChange={(e) => setSpeed(Number(e.target.value))} />
      </label>
      <div className="chtd-fit">
        <svg viewBox="0 0 480 92" role="img" aria-label={`The link lasts ${duration(lasts)}. The download takes ${duration(needed)}.`}>
          {rows.map((r, i) => {
            const width = Math.max(2, r.minutes * scale);
            const inside = width > 250;
            return (
              <g key={r.name}>
                <text className="chtd-name" x="4" y={27 + i * 46}>{r.name}</text>
                <rect x="78" y={6 + i * 46} width={width} height="34" rx="4" fill={r.color} />
                <text className="chtd-big" x={inside ? 68 + width : 88 + width} y={28 + i * 46} textAnchor={inside ? 'end' : 'start'} style={inside ? { fill: '#fff' } : undefined}>{duration(r.minutes)}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="chtd-result" aria-live="polite">
        {safe
          ? <><strong>Room to resume:</strong> the download takes less time than the link lasts, with {duration(lasts - needed)} left over for dropped connections.</>
          : <><strong>At risk:</strong> the last {exposed}% arrives after the link expires. If the connection drops in that part, the download can’t be resumed.</>}
        {' '}This assumes a steady speed and a download that starts as soon as the link is made.
      </figcaption>
    </figure>
  );
}
