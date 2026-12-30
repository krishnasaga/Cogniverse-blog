'use client';

import { useEffect, useRef } from 'react';

const COLUMNS = 3;
const WORDS_PER_ROW = 40;

/**
 * Reading progress as a small matrix of lights, like an old monochrome terminal. The panel is taller for longer posts, and its
 * LEDs light up from the top as the reader scrolls. Its look is in app/globals.css under "LED".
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
      <div ref={panel} className="led-panel" style={{ '--rows': rows } as React.CSSProperties}>
        {Array.from({ length: rows * COLUMNS }, (_, i) => (
          // Old displays were never even, so each light glows a little differently
          <i key={i} style={{ '--glow': 0.8 + ((i * 7) % 5) * 0.05 } as React.CSSProperties} />
        ))}
      </div>
    </div>
  );
}
