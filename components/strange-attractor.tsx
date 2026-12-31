'use client';

// The moving drawing from the homepage of cogniverse.one, with the same numbers, colours and speed.
// It is the `lorenz` scene in the website's scenes.js. If one changes, change the other.

import { useEffect, useRef, useState } from 'react';

const END = 14000, TAIL = 3600, SPEED = 180; // points in all, points kept on screen, points a second
const STILL = 7000; // the point shown to readers who have asked for less motion, well after the paths part
const FADE = [0.18, 0.4, 0.7, 1]; // the tail fades in four steps

type Point = [number, number, number];

/** The Lorenz equations, followed from (x0, 0, 0). */
function follow(x0: number) {
  let x = x0, y = 0, z = 0;
  const points: Point[] = [];
  for (let i = 0; i < END; i++) {
    const dx = 10 * (y - x), dy = x * (28 - z) - y, dz = x * y - (8 / 3) * z;
    x += dx * 0.006; y += dy * 0.006; z += dz * 0.006;
    points.push([x, y, z - 25]);
  }
  return points;
}

function draw(c: CanvasRenderingContext2D, w: number, h: number, paths: Point[][], time: number) {
  const s = Math.min(w / 74, h / 54), head = Math.floor((time * SPEED) % END);
  const turn = 0.5 + Math.sin(time * 0.15) * 0.45, cos = Math.cos(turn), sin = Math.sin(turn);
  const at = ([x, y, z]: Point) => [w / 2 + (x * cos + y * sin) * s, h / 2 - z * s] as const;
  c.clearRect(0, 0, w, h);
  c.lineJoin = 'round';
  // The orange path is thinner and on top, so both show while they run as one
  for (const [path, color, width, dot] of [[paths[0], '#1a1a1a', 2.6, 6.5], [paths[1], '#f15e27', 1.4, 4]] as const) {
    c.strokeStyle = c.fillStyle = color;
    c.lineWidth = width;
    FADE.forEach((alpha, k) => {
      const from = Math.max(0, head - TAIL + (k * TAIL) / 4), to = head - TAIL + ((k + 1) * TAIL) / 4;
      if (to <= from) return;
      c.globalAlpha = alpha;
      c.beginPath();
      c.moveTo(...at(path[from]));
      for (let i = from + 1; i <= to; i++) c.lineTo(...at(path[i]));
      c.stroke();
    });
    c.globalAlpha = 1;
    c.beginPath();
    c.arc(...at(path[head]), dot, 0, 7);
    c.fill();
  }
}

/** Two paths of the Lorenz attractor that start 0.00000001 apart. They run as one for about 27 seconds, then part. */
export function StrangeAttractor() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef(0);
  const paths = useRef<Point[][]>(null);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      time.current = STILL / SPEED;
    }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(canvas.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = canvas.current!, c = el.getContext('2d')!;
    const both = (paths.current ??= [follow(0.1), follow(0.1 + 1e-8)]);
    const paint = () => draw(c, el.clientWidth, el.clientHeight, both, time.current);
    const sizes = new ResizeObserver(() => {
      const r = Math.min(2, window.devicePixelRatio || 1);
      el.width = el.clientWidth * r;
      el.height = el.clientHeight * r;
      c.setTransform(r, 0, 0, r, 0, 0);
      paint();
    });
    sizes.observe(el);

    let frame = 0, last = 0;
    const loop = (now: number) => {
      if (last) time.current += Math.min(0.05, (now - last) / 1000);
      last = now;
      paint();
      frame = requestAnimationFrame(loop);
    };
    if (playing && visible) frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); sizes.disconnect(); };
  }, [playing, visible]);

  return (
    <figure className="chtd">
      <canvas ref={canvas} role="img" className="block aspect-[74/54] w-full"
        aria-label="Two lines, one black and one orange, trace the two wings of the Lorenz attractor. They move as one at first, then take different routes around the same shape." />
      <figcaption className="chtd-result">
        σ 10, ρ 28, β 8/3. x₀ 0.1 and x₀ 0.1 + ε, with ε 1×10⁻⁸. The two lines run as one for about 27 seconds, then part.
      </figcaption>
      <div className="chtd-buttons" style={{ marginTop: 8 }}>
        <button type="button" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
      </div>
    </figure>
  );
}
