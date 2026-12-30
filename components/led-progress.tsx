'use client';

import { useEffect, useRef } from 'react';

const COLUMNS = 8; // app/globals.css relies on this number too
const WORDS_PER_ROW = 40;

// The wires sit at x = 13, 38 and 63 in a 76px wide strip: data, power and ground. On a phone only power is in view.
const WIRES = [13, 38, 63];

/** The open ends of the wires, at the top and the end of a post. */
function Ends({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 76 8" className={`led-ends ${className}`}>
      {WIRES.map((x) => <circle key={x} cx={x} cy="4" r="3" />)}
    </svg>
  );
}

/** The circuit symbols for a resistor, on the data wire, and a diode, on the power wire. Each blank hides the wire behind it. */
function PartsIn() {
  return (
    <svg viewBox="0 0 76 96" className="led-parts">
      <path d="M10 12h6v25h-6z" className="led-blank" />
      <path d="M13 12l5 2.5-10 5 10 5-10 5 10 5-5 2.5" />
      <path d="M32 52h12l-6 11zM32 63h12" />
    </svg>
  );
}

/** The symbol for a capacitor, across power and ground. */
function PartsOut() {
  return (
    <svg viewBox="0 0 76 60" className="led-parts">
      <path className="led-wide" d="M38 34h10.5M52.5 34H63M48.5 28v12M52.5 28v12" />
    </svg>
  );
}

/**
 * Reading progress as a small matrix of blocks, like an old monochrome terminal. The panel is taller for longer posts, and its
 * blocks switch on from the top as the reader scrolls. It is wired into the page as in a circuit diagram: three faint
 * wires run the length of the post, and the display and its symbols slide along them. Its look is in app/globals.css under "LED".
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
      <Ends className="top-0" />
      <div className="led-mount" style={{ '--rows': rows } as React.CSSProperties}>
        <PartsIn />
        <div ref={panel} className="led-panel">
          {Array.from({ length: rows * COLUMNS }, (_, i) => <i key={i} />)}
        </div>
        <PartsOut />
      </div>
      <Ends className="bottom-0" />
    </div>
  );
}
