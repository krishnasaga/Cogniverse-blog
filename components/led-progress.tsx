'use client';

import { useEffect, useRef } from 'react';

const COLUMNS = 8; // app/globals.css relies on this number too
const WORDS_PER_ROW = 40;

// Three short wires leave the display at each end: data, power and ground. Each stops at a dot of solder, as if the page were
// the circuit board. On a phone only the power wire, in the middle, is in view.

/** Above the display: the circuit symbols for a resistor, on the data wire, and a diode, on the power wire. */
function WiresIn() {
  return (
    <svg viewBox="0 0 76 96" className="led-wires">
      <path d="M14.5 3v21l5 2.5-10 5 10 5-10 5 10 5-5 2.5V96M38.5 27v28M32.5 55h12l-6 11zM32.5 66h12M38.5 66v30M62.5 58v38" />
      <circle cx="14.5" cy="3" r="3" /><circle cx="38.5" cy="27" r="3" /><circle cx="62.5" cy="58" r="3" />
    </svg>
  );
}

/** Below the display: the symbol for a capacitor, across power and ground. */
function WiresOut() {
  return (
    <svg viewBox="0 0 76 60" className="led-wires">
      <path d="M14.5 0v24M38.5 0v56M62.5 0v40" />
      <path d="M38.5 20.5h10M52.5 20.5h10M48.5 14.5v12M52.5 14.5v12" className="led-wide" />
      <circle cx="14.5" cy="24" r="3" /><circle cx="38.5" cy="56" r="3" /><circle cx="62.5" cy="40" r="3" />
    </svg>
  );
}

/**
 * Reading progress as a small matrix of blocks, like an old monochrome terminal. The panel is taller for longer posts, and its
 * blocks switch on from the top as the reader scrolls. Faint wires
 * seem to solder it to the page, as in a circuit diagram. Its look is in app/globals.css under "LED".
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
      <div className="led-mount" style={{ '--rows': rows } as React.CSSProperties}>
        <WiresIn />
        <div ref={panel} className="led-panel">
          {Array.from({ length: rows * COLUMNS }, (_, i) => <i key={i} />)}
        </div>
        <WiresOut />
      </div>
    </div>
  );
}
