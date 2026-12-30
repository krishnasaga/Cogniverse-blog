const PLANS = [
  ['Index scan', 'A few rows', 'grow-2 bg-accent text-white'],
  ['Bitmap scan', 'Too many to fetch one at a time', 'grow-3 bg-shape'],
  ['Sequential scan', 'A large share of the table', 'grow-5 bg-coal text-white'],
];

export function ScanSpectrum() {
  return (
    <figure>
      <div className="flex flex-col overflow-hidden rounded-[14px] text-[17px] leading-normal sm:flex-row">
        {PLANS.map(([name, when, look]) => (
          <div key={name} className={`min-w-0 px-4 py-4.5 sm:basis-0 ${look}`}>
            <strong className="block">{name}</strong>
            <span className="mt-1 block text-[15px] leading-[1.4]">{when}</span>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 text-[15px] leading-normal text-muted">
        What the planner tends to pick as a query matches more rows. The widths are illustrative; the real crossing
        points depend on your table and settings.
      </figcaption>
    </figure>
  );
}
