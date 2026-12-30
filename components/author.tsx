import { site } from '@/site.config';
import { Logo } from './logo';

/** A very small byline: the logo for posts by the company, an initial for posts by a person. */
export function Author({ name, className = '' }: { name: string; className?: string }) {
  return (
    <span className={`flex items-center gap-1.5 text-[13px] leading-none text-muted ${className}`}>
      <span aria-hidden="true" className="grid size-4.5 flex-none place-items-center rounded-full border border-edge/50 bg-white text-[10px] font-semibold">
        {name === site.name ? <Logo className="size-3 text-brand" /> : name[0].toUpperCase()}
      </span>
      <span className="sr-only">By </span>
      <span className="truncate py-0.5">{name}</span>
    </span>
  );
}
