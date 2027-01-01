'use client';

import { useEffect, useRef } from 'react';

// One loop, in seconds: static, tune in, hold the clean wave, drift back to static
const STATIC = 1, TUNED = 4, DRIFT = 7, LOOP = 9;
const POINTS = 56;

const ease = (x: number) => x * x * (3 - 2 * x);

function clarity(time: number) {
  const t = time % LOOP;
  if (t < STATIC) return 0;
  if (t < TUNED) return ease((t - STATIC) / (TUNED - STATIC));
  if (t < DRIFT) return 1;
  return 1 - ease((t - DRIFT) / (LOOP - DRIFT));
}

/** The line on the screen. Each point of the static drifts at its own speed, so it is jagged but never flickers. */
function trace(time: number, clear: number) {
  let d = '';
  for (let i = 0; i <= POINTS; i++) {
    const x = 14 + (i / POINTS) * 172;
    const wave = Math.sin((i / POINTS) * Math.PI * 5 - time * 1.4) * 20;
    const noise = Math.sin(i * i * 12.9898 + time * (2 + ((i * 7) % 5) * 0.6)) * 27;
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${(50 + wave * clear + noise * (1 - clear)).toFixed(1)}`;
  }
  return d;
}

const START = DRIFT - 1; // open on the clean wave, which is also what shows when nothing moves

/** A screen being tuned from static to a clear signal. Decoration beside the homepage title. */
export function Signal({ className }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const line = useRef<SVGPathElement>(null);
  const dial = useRef<SVGGElement>(null);

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let frame = 0;
    let last = 0;
    let time = START;
    const draw = (now: number) => {
      if (!line.current) return; // the page can change just before a frame is drawn
      time += last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const clear = clarity(time);
      line.current!.setAttribute('d', trace(time, clear));
      dial.current!.setAttribute('transform', `rotate(${clear * 120 - 60} 100 128)`);
      frame = requestAnimationFrame(draw);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !calm.matches) frame = requestAnimationFrame(draw);
      if (calm.matches) {
        time = START;
        line.current!.setAttribute('d', trace(START, 1));
        dial.current!.setAttribute('transform', 'rotate(60 100 128)');
      }
    };
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    seen.observe(svg.current!);
    calm.addEventListener('change', update);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      calm.removeEventListener('change', update);
    };
  }, []);

  return (
    <svg ref={svg} viewBox="0 0 200 146" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="196" height="96" rx="14" />
      <path ref={line} d={trace(START, 1)} className="stroke-orange" suppressHydrationWarning />
      <circle cx="100" cy="128" r="15" />
      <g ref={dial} transform="rotate(60 100 128)"><path d="M100 126V118" /></g>
    </svg>
  );
}
