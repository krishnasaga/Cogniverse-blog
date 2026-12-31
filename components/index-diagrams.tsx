'use client';

// Looping diagram for the post on why indexes slow down writes.

import { Loop, useLoop } from './loop';

const COLUMNS = ['id', 'name', 'city', 'total', 'status'];
const ROWS = [
  ['1', 'Zoe', 'Oslo', '75', 'paid'],
  ['2', 'Ben', 'Rome', '20', 'new'],
  ['3', 'Kim', 'Cairo', '90', 'paid'],
  ['4', 'Ana', 'Paris', '35', 'sent'],
];
const NEW_ROW = ['5', 'Mia', 'Lima', '40', 'new'];
// Each index holds one column in sorted order. `slot` is where the new value belongs.
const INDEXES = COLUMNS.map((name, c) => {
  const values = ROWS.map((row) => row[c]).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  const after = values.findIndex((v) => v.localeCompare(NEW_ROW[c], 'en', { numeric: true }) > 0);
  return { name, values, slot: after < 0 ? values.length : after };
});
const LANES = [
  { name: 'One index', count: 1 },
  { name: 'Five indexes', count: COLUMNS.length },
];
const FINISH = 1 + COLUMNS.length; // one step for the table, then one for each index
const CELL = { w: 34, h: 20 };
const INDEX = { x: 188, w: 54, gap: 58 };

/** One row being added to a table with one index, and to the same table with five. */
export function OneInsertLoop() {
  const loop = useLoop(FINISH + 5, FINISH, 900);
  return (
    <Loop
      loop={loop}
      viewBox="0 0 480 388"
      label="An animation of one new row being added to the same table twice. With one index, the database makes 2 writes: the table and the index. With five indexes it makes 6: the table, then a sorted place in each index."
      caption={<><strong>The same new row, added to both tables.</strong> The table takes it at the end. Each index needs its own copy of one value, in sorted order. Simplified: a real index is a tree of pages.</>}
    >
      {LANES.map(({ name, count }, l) => {
        const top = l * 200;
        const needed = 1 + count;
        const writes = Math.min(loop.step, needed);
        const done = writes === needed;
        const y = (r: number) => top + 58 + r * CELL.h;
        const rowY = writes > 0 ? y(ROWS.length) : y(ROWS.length) + 14; // waits just below the table
        return (
          <g key={name}>
            <text className="chtd-big" x="4" y={top + 20}>{name}</text>
            <text className={done ? 'chtd-name' : 'chtd-note'} x="476" y={top + 20} textAnchor="end">
              {done ? `Saved after ${needed} writes` : writes === 0 ? 'A new row arrives' : `${writes} of ${needed} writes`}
            </text>

            <text className="chtd-name" x="4" y={top + 48}>Table</text>
            {ROWS.map((row, r) => row.map((value, c) => (
              <g key={`${r}-${c}`} className="chtd-cell">
                <rect x={4 + c * CELL.w} y={y(r)} width={CELL.w} height={CELL.h} />
                <text x={4 + (c + 0.5) * CELL.w} y={y(r) + 14} textAnchor="middle">{value}</text>
              </g>
            )))}
            <g className="chtd-data" style={{ transform: `translate(4px, ${rowY}px)` }}>
              {NEW_ROW.map((value, c) => (
                <g key={c}>
                  <rect x={c * CELL.w} width={CELL.w} height={CELL.h} />
                  <text x={(c + 0.5) * CELL.w} y="14" textAnchor="middle">{value}</text>
                </g>
              ))}
            </g>

            {INDEXES.slice(0, count).map((index, i) => {
              const x = INDEX.x + i * INDEX.gap;
              const added = writes > i + 1;
              return (
                <g key={index.name}>
                  <text className="chtd-name" x={x + INDEX.w / 2} y={top + 48} textAnchor="middle">{index.name}</text>
                  {index.values.map((value, v) => (
                    <g key={v} className="chtd-cell chtd-shift" style={{ transform: `translate(${x}px, ${y(v + (added && v >= index.slot ? 1 : 0))}px)` }}>
                      <rect width={INDEX.w} height={CELL.h} />
                      <text x={INDEX.w / 2} y="14" textAnchor="middle">{value}</text>
                    </g>
                  ))}
                </g>
              );
            })}
            {/* Copies of the new values, drawn last so that they travel over everything else */}
            {writes > 0 && INDEXES.slice(0, count).map((index, i) => {
              const added = writes > i + 1;
              const at = added ? { x: INDEX.x + i * INDEX.gap, y: y(index.slot) } : { x: 4 + i * CELL.w, y: y(ROWS.length) };
              const width = added ? INDEX.w : CELL.w;
              return (
                <g key={index.name} className="chtd-data chtd-copy" style={{ transform: `translate(${at.x}px, ${at.y}px)`, opacity: added ? 1 : 0 }}>
                  <rect width={width} height={CELL.h} />
                  <text x={width / 2} y="14" textAnchor="middle">{NEW_ROW[i]}</text>
                </g>
              );
            })}
          </g>
        );
      })}
    </Loop>
  );
}
