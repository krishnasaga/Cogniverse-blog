'use client';

// The player behind the diagrams that loop by themselves.

import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Counts steps from 0 to `steps - 1` over and over while the figure is on screen. */
export function useLoop(steps: number, last: number, ms: number) {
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

/** A drawing that plays by itself, with a caption and a Pause button. */
export function Loop({ loop, viewBox, label, children, caption }: { loop: ReturnType<typeof useLoop>; viewBox: string; label: string; children: ReactNode; caption: ReactNode }) {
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
