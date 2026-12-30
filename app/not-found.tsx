import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap py-28">
      <h1 className="text-[clamp(42px,5.4vw,68px)] leading-[1.03] tracking-[-0.025em]">This page does not exist</h1>
      <p className="mt-5 text-[21px] text-muted">It may have moved. <Link href="/" className="text-red underline underline-offset-3">See all articles</Link></p>
    </div>
  );
}
