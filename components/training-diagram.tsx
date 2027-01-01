'use client';

// Looping diagram for the post on S3 Express One Zone: one use case, from start to finish.

import { Loop, useLoop } from './loop';

const ROUNDS = 3;
const COPY = 3; // steps for copying the photos in
const TRAIN = COPY + ROUNDS * 3; // each round has a step to start, one to read and one to hold
const SAVE = TRAIN + 3;
const CLEAN = SAVE + 4;
const SERVERS = [206, 294, 382]; // left edges

function Block({ x, y, text, copy = false }: { x: number; y: number; text: string; copy?: boolean }) {
  return (
    <g className={`chtd-data ${copy ? 'chtd-copy' : ''}`} style={{ transform: `translate(${x}px, ${y}px)` }}>
      <rect width="62" height="26" rx="5" />
      <text x="31" y="17" textAnchor="middle">{text}</text>
    </g>
  );
}

/** Training a model: copy the photos in, read them every round, save the model, empty the bucket. */
export function TrainingLoop() {
  const loop = useLoop(CLEAN, TRAIN - 1, 800);
  const { step } = loop;
  const copying = step < COPY;
  const training = step >= COPY && step < TRAIN;
  const saving = step >= TRAIN && step < SAVE;
  const cleaning = step >= SAVE;
  const round = Math.floor((step - COPY) / 3) + 1;
  const reading = training && (step - COPY) % 3 > 0;
  const status = copying ? '1. Copy the photos in, once'
    : training ? `2. Train: round ${round} of ${ROUNDS}`
      : saving ? '3. Save the model in S3 Standard'
        : '4. Empty the fast bucket';
  const line = (on: boolean) => `chtd-line ${on ? 'chtd-line-on' : ''}`;
  return (
    <Loop
      loop={loop}
      viewBox="0 0 480 306"
      label="An animation of training a model on photos. The photos are copied once from S3 Standard to S3 Express One Zone. Three servers in the same zone then read them from Express in every round. The finished model is saved in S3 Standard, and the Express bucket is emptied. The original photos stay in S3 Standard throughout."
      caption={<><strong>Training a model on small photos.</strong> The slow trip happens once. The repeated reads all stay in one zone. Simplified: real training takes many more rounds.</>}
    >
      <text className="chtd-big" x="4" y="20">{status}</text>

      <path className={line(copying)} d="M140 120H206" />
      <path className={line(saving)} d="M206 242H140" />
      {SERVERS.map((x) => <path key={x} className={line(training)} d={`M${x + 39} 148V206`} />)}

      <rect className={`chtd-box ${copying || saving ? 'chtd-on' : ''}`} x="4" y="68" width="136" height="210" rx="8" />
      <text className="chtd-name" x="72" y="92" textAnchor="middle">S3 Standard</text>
      <text className="chtd-note" x="72" y="298" textAnchor="middle">Keeps the originals</text>

      <rect className="chtd-box chtd-dash" x="190" y="38" width="286" height="264" rx="8" />
      <text className="chtd-note" x="462" y="57" textAnchor="end">One zone</text>
      <rect className={`chtd-box ${copying || training ? 'chtd-on' : ''}`} x="206" y="68" width="254" height="80" rx="8" />
      <text className="chtd-name" x="222" y="92">S3 Express One Zone</text>
      {cleaning && <text className="chtd-note" x="333" y="126" textAnchor="middle">Empty, so nothing more to pay</text>}
      {SERVERS.map((x, i) => (
        <g key={x}>
          <rect className={`chtd-box ${training || saving ? 'chtd-on' : ''}`} x={x} y="206" width="78" height="72" rx="8" />
          <text className="chtd-name" x={x + 39} y="228" textAnchor="middle">{`Server ${i + 1}`}</text>
        </g>
      ))}

      <Block x={41} y={107} text="photos" />
      {!cleaning && !(copying && step === 0) && <Block x={302} y={107} text="photos" />}
      {copying && <Block x={step === 0 ? 41 : 302} y={107} text="photos" />}
      {/* A new set of blocks each round, so they never slide back up */}
      {training && SERVERS.map((x) => (
        <Block key={`${round}-${x}`} x={reading ? x + 8 : 302} y={reading ? 240 : 107} text="photos" />
      ))}
      {step >= TRAIN && <Block x={step === TRAIN ? 302 : 41} y={step === TRAIN ? 240 : 229} text="model" copy />}
    </Loop>
  );
}
