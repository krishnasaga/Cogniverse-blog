'use client';

// Looping diagrams for the post on how ClickHouse counts a billion rows.

import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Counts steps from 0 to `steps - 1` over and over while the figure is on screen. */
function useLoop(steps: number, last: number, ms: number) {
  const figure = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      setStep(last); // the finished picture
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (figure.current) observer.observe(figure.current);
    return () => observer.disconnect();
  }, [last]);

  useEffect(() => {
    if (!playing || !visible) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % steps), ms);
    return () => clearInterval(timer);
  }, [playing, visible, steps, ms]);

  return { figure, step, playing, toggle: () => setPlaying(!playing) };
}

function Loop({ loop, viewBox, label, children, caption }: { loop: ReturnType<typeof useLoop>; viewBox: string; label: string; children: ReactNode; caption: ReactNode }) {
  return (
    <figure className="chtd" ref={loop.figure}>
      <div className="chtd-fit">
        <svg viewBox={viewBox} role="img" aria-label={label}>{children}</svg>
      </div>
      <figcaption className="chtd-result">{caption}</figcaption>
      <div className="chtd-buttons" style={{ marginTop: 8 }}>
        <button type="button" onClick={loop.toggle}>{loop.playing ? 'Pause' : 'Play'}</button>
      </div>
    </figure>
  );
}

const COLUMNS = ['time', 'user', 'country', 'page', 'status', 'bytes'];
const STATUS = COLUMNS.indexOf('status');
const ROWS = [
  ['09:01', '4417', 'IN', '/home', '200', '5120'],
  ['09:01', '0932', 'US', '/cart', '200', '8204'],
  ['09:02', '7750', 'DE', '/pay', '500', '312'],
  ['09:02', '4417', 'IN', '/search', '200', '9911'],
  ['09:03', '1286', 'BR', '/home', '404', '640'],
  ['09:03', '6603', 'US', '/home', '200', '5120'],
  ['09:04', '0932', 'US', '/pay', '500', '312'],
  ['09:05', '3158', 'GB', '/cart', '200', '7788'],
];
const PER_STEP = COLUMNS.length; // both sides read the same number of values in each step
const TOTAL = ROWS.length * COLUMNS.length;
const FINISH = TOTAL / PER_STEP; // the step on which the slower side is done
const CELL = { w: 70, h: 18 };

/** The same count over the same table, stored row by row and column by column. */
export function RowsAndColumnsLoop() {
  const loop = useLoop(FINISH + 5, FINISH, 700);
  const lanes = [
    { name: 'Stored row by row', byRow: true, needed: TOTAL },
    { name: 'Stored column by column', byRow: false, needed: ROWS.length },
  ];
  return (
    <Loop
      loop={loop}
      viewBox="0 0 480 446"
      label="An animation of counting the errors in a table of eight rows and six columns. Stored row by row, all 48 values are read. Stored column by column, only the 8 values in the status column are read. Both find 2 errors."
      caption={<><strong>How many rows have status 500?</strong> Both sides read six values per step. Blue values are needed, and orange ones are read for nothing.</>}
    >
      {lanes.map(({ name, byRow, needed }, l) => {
        const top = l * 242;
        const read = Math.min(loop.step * PER_STEP, needed);
        const done = read === needed;
        // The order in which this side reads a value, or -1 if it never does.
        const order = (r: number, c: number) => (byRow ? r * COLUMNS.length + c : c === STATUS ? r : -1);
        const seen = (r: number, c: number) => order(r, c) >= 0 && order(r, c) < read;
        const errors = ROWS.filter((row, r) => row[STATUS] === '500' && seen(r, STATUS)).length;
        // Gaps show what sits together on disk: whole rows, or whole columns.
        const x = (c: number) => (byRow ? 30 + c * CELL.w : 4 + c * (CELL.w + 10.4));
        const y = (r: number) => top + 54 + r * (CELL.h + (byRow ? 4 : 0));
        return (
          <g key={name}>
            <text className="chtd-big" x="4" y={top + 20}>{name}</text>
            <text className={done ? 'chtd-name' : 'chtd-note'} x="476" y={top + 20} textAnchor="end">
              {`${done ? 'Done: ' : ''}${read} values read, ${errors} ${errors === 1 ? 'error' : 'errors'}`}
            </text>
            {COLUMNS.map((column, c) => (
              <text key={column} className={c === STATUS ? 'chtd-name' : 'chtd-note'} x={x(c) + CELL.w / 2} y={top + 46} textAnchor="middle">{column}</text>
            ))}
            {ROWS.map((row, r) => row.map((value, c) => {
              const state = !seen(r, c) ? '' : c === STATUS ? 'chtd-cell-used' : 'chtd-cell-wasted';
              return (
                <g key={`${r}-${c}`} className={`chtd-cell ${state}`}>
                  <rect x={x(c)} y={y(r)} width={CELL.w} height={CELL.h} />
                  <text x={x(c) + CELL.w / 2} y={y(r) + 13} textAnchor="middle">{value}</text>
                </g>
              );
            }))}
          </g>
        );
      })}
    </Loop>
  );
}

const PIECES = 16;
const FOUND = [3, 1, 4, 2, 0, 5, 2, 3, 1, 4, 2, 2, 3, 0, 1, 4]; // errors in each piece
const CORES = ['#2f7de1', '#7aa116', '#d2450e', '#8a5bd1'];

/** One column cut into pieces, counted by one core and by four. */
export function SharedCountLoop() {
  const loop = useLoop(PIECES + 5, PIECES, 500);
  return (
    <Loop
      loop={loop}
      viewBox="0 0 480 232"
      label="An animation of a column cut into 16 pieces. One core counts one piece at a time and needs 16 steps. Four cores count four pieces at a time and need 4 steps. Both reach the same total."
      caption={<><strong>One column, cut into pieces.</strong> The number in each piece is how many errors a core found there. An ideal case: real cores also share memory and disk.</>}
    >
      {[1, 4].map((cores, l) => {
        const top = l * 120;
        const counted = Math.min(loop.step * cores, PIECES);
        const done = counted === PIECES;
        const total = FOUND.slice(0, counted).reduce((a, b) => a + b, 0);
        return (
          <g key={cores}>
            <text className="chtd-big" x="4" y={top + 20}>{cores === 1 ? 'One core' : 'Four cores'}</text>
            <text className={done ? 'chtd-name' : 'chtd-note'} x="476" y={top + 20} textAnchor="end">{`${done ? 'Done' : 'Total so far'}: ${total} errors`}</text>
            {FOUND.map((found, i) => {
              const color = CORES[i % cores];
              const on = i < counted;
              return (
                <g key={i}>
                  <rect className="chtd-box" x={4 + i * 29.6} y={top + 34} width="26" height="40" rx="4" style={on ? { fill: color, fillOpacity: 0.2, stroke: color, strokeOpacity: 1 } : undefined} />
                  {on && <text className="chtd-name" x={17 + i * 29.6} y={top + 59} textAnchor="middle">{found}</text>}
                </g>
              );
            })}
            {CORES.slice(0, cores).map((color, i) => (
              <g key={color}>
                <rect x={4 + i * 80} y={top + 87} width="12" height="12" rx="2" fill={color} />
                <text x={22 + i * 80} y={top + 98}>{`Core ${i + 1}`}</text>
              </g>
            ))}
          </g>
        );
      })}
    </Loop>
  );
}
