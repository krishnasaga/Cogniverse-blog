'use client';

import { useEffect, useRef } from 'react';

const COLUMNS = 8; // app/globals.css relies on this number too
const WORDS_PER_ROW = 40;

// The wires sit at x = 13, 38 and 63 in a 76px wide strip: data, power and ground. On a phone only power is in view.
const WIRES = [13, 38, 63];

/** Where the wires go into the page, at the top and the end of a post. */
function Terminal({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 76 18" className={`led-terminal ${className}`}>
      <rect x=".75" y=".75" width="74.5" height="16.5" rx="3" className="led-body" />
      {WIRES.map((x) => (
        <g key={x}>
          <circle cx={x} cy="9" r="4.5" className="led-metal" />
          <path d={`M${x - 3} 12l6-6`} className="led-line" />
        </g>
      ))}
    </svg>
  );
}

/** A resistor on the data wire and a diode on the power wire, its band towards the display. */
function PartsIn() {
  return (
    <svg viewBox="0 0 76 96" className="led-parts">
      <g className="led-wide">
        <path d="M8 13q0-3 3-3h4q3 0 3 3v4q0 2-1 3v14q1 1 1 3v4q0 3-3 3h-4q-3 0-3-3v-4q0-2 1-3V20q-1-1-1-3z" className="led-body" />
        <path d="M9 22h8M9 27h8M9 32h8" className="led-band" />
      </g>
      <rect x="33" y="44" width="10" height="26" rx="2" className="led-dark" />
      <path d="M33.5 63.5h9" className="led-stripe" />
      {WIRES.map((x) => <rect key={x} x={x - 2.5} y="89" width="5" height="7" className={x === 38 ? 'led-pin' : 'led-pin led-wide'} />)}
    </svg>
  );
}

/** A capacitor across power and ground. */
function PartsOut() {
  return (
    <svg viewBox="0 0 76 60" className="led-parts">
      {WIRES.map((x) => <rect key={x} x={x - 2.5} y="0" width="5" height="7" className={x === 38 ? 'led-pin' : 'led-pin led-wide'} />)}
      <g className="led-wide">
        <path d="M38 34h8M55 34h8" className="led-lead" />
        <circle cx="38" cy="34" r="2.5" className="led-joint" />
        <circle cx="63" cy="34" r="2.5" className="led-joint" />
        <circle cx="50.5" cy="34" r="7.5" className="led-body" />
        <path d="M48.5 30v8M52.5 30v8" className="led-line" />
      </g>
    </svg>
  );
}

/**
 * Reading progress as a small matrix of blocks, like an old monochrome terminal. The panel is taller for longer posts, and its
 * blocks switch on from the top as the reader scrolls. It is set into the page and wired up like a real display: three wires run
 * the length of the post, and the display and its parts slide along them. Its look is in app/globals.css under "LED".
 * Place it inside a positioned element that wraps the post; `target` is the id of the post's text.
 */
export function LedProgress({ words, target }: { words: number; target: string }) {
  const rows = Math.min(48, Math.max(8, Math.round(words / WORDS_PER_ROW)));
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const leds = panel.current!.children;
    const text = document.getElementById(target)!;
    let lit = 0;
    let frame = 0;
    const draw = () => {
      frame = 0;
      const end = text.getBoundingClientRect().bottom + scrollY - innerHeight; // the last line is in view
      const progress = end <= 0 ? 1 : Math.min(1, Math.max(0, scrollY / end));
      const next = Math.round(progress * leds.length);
      for (; lit < next; lit++) leds[lit].setAttribute('data-lit', '');
      for (; lit > next; lit--) leds[lit - 1].removeAttribute('data-lit');
    };
    const queue = () => { frame ||= requestAnimationFrame(draw); };
    const resized = new ResizeObserver(queue); // images and fonts can change the length of the post
    resized.observe(text);
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      removeEventListener('scroll', queue);
      removeEventListener('resize', queue);
    };
  }, [target]);

  return (
    <div aria-hidden="true" className="led-rail">
      <Terminal className="top-0" />
      <div className="led-mount" style={{ '--rows': rows } as React.CSSProperties}>
        <PartsIn />
        <div ref={panel} className="led-panel">
          {Array.from({ length: rows * COLUMNS }, (_, i) => <i key={i} />)}
        </div>
        <PartsOut />
      </div>
      <Terminal className="bottom-0" />
    </div>
  );
}
