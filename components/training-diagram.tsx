'use client';

// Looping diagram for the post on S3 Express One Zone: one use case, from start to finish.

import ec2 from './aws-icons/ec2-instance.svg';
import express from './aws-icons/s3-express-one-zone.svg';
import standard from './aws-icons/s3-standard.svg';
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

/** An official AWS icon, at its original size. */
function Icon({ x, y, src }: { x: number; y: number; src: string }) {
  return <image x={x} y={y} width="48" height="48" href={src} />;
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
      viewBox="0 0 480 346"
      label="An animation of training a model on photos. The photos are copied once from S3 Standard to S3 Express One Zone. Three Amazon EC2 servers in the same zone then read them from Express in every round. The finished model is saved in S3 Standard, and the Express bucket is emptied. The original photos stay in S3 Standard throughout."
      caption={<><strong>Training a model on small photos.</strong> The slow trip happens once. The repeated reads all stay in one zone. Simplified: real training takes many more rounds.</>}
    >
      <text className="chtd-big" x="4" y="20">{status}</text>

      <path className={line(copying)} d="M140 120H206" />
      <path className={line(saving)} d="M206 297H140" />
      {SERVERS.map((x) => <path key={x} className={line(training)} d={`M${x + 39} 148V206`} />)}

      <rect className={`chtd-box ${copying || saving ? 'chtd-on' : ''}`} x="4" y="68" width="136" height="250" rx="8" />
      <Icon x={48} y={78} src={standard.src} />
      <text className="chtd-name" x="72" y="145" textAnchor="middle">S3 Standard</text>
      <text className="chtd-note" x="72" y="338" textAnchor="middle">Keeps the originals</text>

      <rect className="chtd-box chtd-dash" x="190" y="38" width="286" height="304" rx="8" />
      <text className="chtd-note" x="462" y="57" textAnchor="end">One zone</text>
      <rect className={`chtd-box ${copying || training ? 'chtd-on' : ''}`} x="206" y="68" width="254" height="80" rx="8" />
      <Icon x={220} y={84} src={express.src} />
      <text className="chtd-name" x="282" y="94">S3 Express One Zone</text>
      {cleaning && <text className="chtd-note" x="282" y="126">Empty, so nothing more to pay</text>}
      {SERVERS.map((x, i) => (
        <g key={x}>
          <rect className={`chtd-box ${training || saving ? 'chtd-on' : ''}`} x={x} y="206" width="78" height="112" rx="8" />
          <Icon x={x + 15} y={212} src={ec2.src} />
          <text className="chtd-name" x={x + 39} y="275" textAnchor="middle">{`Server ${i + 1}`}</text>
        </g>
      ))}

      <Block x={41} y={160} text="photos" />
      {!cleaning && !(copying && step === 0) && <Block x={282} y={107} text="photos" />}
      {copying && <Block x={step === 0 ? 41 : 282} y={step === 0 ? 160 : 107} text="photos" />}
      {/* A new set of blocks each round, so they never slide back up */}
      {training && SERVERS.map((x) => (
        <Block key={`${round}-${x}`} x={reading ? x + 8 : 282} y={reading ? 284 : 107} text="photos" />
      ))}
      {step >= TRAIN && <Block x={step === TRAIN ? 302 : 41} y={284} text="model" copy />}
    </Loop>
  );
}
