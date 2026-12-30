const ART = {
  drawer: {
    shape: 'M56 12L112 6L118 60L62 66Z',
    line: 'M20 60H140V118H20Z M66 82H94V96H66Z M50 60L46 20L98 15L102 60 M60 32L84 30 M61 44L78 42',
  },
  watch: {
    shape: 'M90 36a44 44 0 1 1-.1 0Z',
    line: 'M78 28a44 44 0 1 1-.1 0Z M78 28V14 M66 14H90 M78 72V46 M78 72L98 82 M112 36L121 27',
  },
  screen: {
    shape: 'M36 34H148V120H36Z',
    line: 'M18 16H130V104H18Z M18 36H130 M36 56L50 68L36 80 M60 82H90',
  },
  cable: {
    shape: 'M100 24H150V72H100Z',
    line: 'M12 48H62V114H12Z M12 70H62 M12 92H62 M24 59H30 M24 81H30 M90 12H140V60H90Z M90 36H140 M102 24H108 M62 103C108 114 126 96 116 60',
  },
  branch: {
    shape: 'M124 18a22 22 0 1 1-.1 0Z',
    line: 'M42 34V94 M42 80C44 54 112 76 116 46 M42 10a12 12 0 1 1-.1 0Z M42 94a12 12 0 1 1-.1 0Z M116 22a12 12 0 1 1-.1 0Z',
  },
  layers: {
    shape: 'M80 56L146 86L80 118L14 86Z',
    line: 'M80 10L146 40L80 72L14 40Z M14 60L80 92L146 60 M14 80L80 112L146 80',
  },
} as const;

export type ArtName = keyof typeof ART;
export const artNames = Object.keys(ART) as ArtName[];

/** A line drawing over one orange shape. Add drawings to ART on a 160 by 130 grid. */
export function Art({ name, className = '' }: { name: ArtName; className?: string }) {
  return (
    <svg viewBox="0 0 160 130" aria-hidden="true" className={`block h-auto ${className}`}>
      <path d={ART[name].shape} className="fill-ember" />
      <path d={ART[name].line} className="fill-none stroke-ink stroke-[3.6]" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
