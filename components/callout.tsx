import type { ReactNode } from 'react';

export function Callout({ children }: { children: ReactNode }) {
  return <aside className="mt-8! rounded-[14px] bg-blush px-6 py-5 [&>*+*]:mt-3">{children}</aside>;
}
