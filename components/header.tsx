import Link from 'next/link';
import { site } from '@/site.config';
import { Logo } from './logo';

const LINKS = [['Articles', '/'], ['About', '/#about'], ['Follow', '#follow']];

export function Header() {
  return (
    <header className="border-b border-line">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 py-3">
        <Link href="/" className="flex items-center gap-2.5 py-1 text-[23px] font-medium tracking-[0.01em] text-brand">
          <Logo className="size-10 flex-none" />
          {site.name}
          <span className="ml-1 border-l border-line pl-3 text-[16px] tracking-normal text-muted">{site.section}</span>
        </Link>
        <nav aria-label="Main" className="flex gap-7 text-[16px] font-medium text-muted">
          {LINKS.map(([name, href], i) => (
            <Link key={name} href={href} className={`py-3 hover:text-ink ${i === 0 ? 'font-semibold text-ink' : ''}`}>
              {name}
            </Link>
          ))}
        </nav>
      </div>
      <div className="wrap -mb-px"><div className="h-1 w-26 bg-orange" /></div>
    </header>
  );
}
