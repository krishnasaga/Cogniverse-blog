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
  talk: {
    shape: 'M66 46H146V98H122L106 116V98H66Z',
    line: 'M14 14H110V70H54L34 90V70H14Z M34 34H90 M34 50H70',
  },
  report: {
    shape: 'M52 30H138V126H52Z',
    line: 'M34 10H98L122 34V116H34Z M98 10V34H122 M56 96V76 M78 96V60 M100 96V48',
  },
  notebook: {
    shape: 'M40 30H112V126H40Z',
    line: 'M24 14H100V114H24Z M40 14V114 M56 38H84 M56 54H84 M112 92L138 40L150 46L124 98L110 108Z',
  },
  dial: {
    shape: 'M44 86a30 30 0 0 1 60 0Z',
    line: 'M14 18H146V108H14Z M34 80a30 30 0 0 1 60 0Z M64 80L80 60 M120 36a8 8 0 1 1-.1 0Z M120 72a8 8 0 1 1-.1 0Z',
  },
  bulb: {
    shape: 'M94 24a34 34 0 1 1-.1 0Z',
    line: 'M80 10a36 36 0 0 1 20 66V90H60V76A36 36 0 0 1 80 10Z M62 102H98 M70 114H90 M80 90V62 M68 50L80 62L92 50',
  },
} as const;

export type ArtName = keyof typeof ART;
export const artNames = Object.keys(ART) as ArtName[];

/** A line drawing over one shape in the theme's colour. Add drawings to ART on a 160 by 130 grid. */
export function Art({ name, className = '' }: { name: ArtName; className?: string }) {
  return (
    <svg viewBox="0 0 160 130" aria-hidden="true" className={`block h-auto ${className}`}>
      <path d={ART[name].shape} className="fill-shape" />
      <path d={ART[name].line} className="fill-none stroke-ink stroke-[3.6]" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
