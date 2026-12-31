'use client';

import { useEffect } from 'react';

const KEY = 'reloaded-at';

/** True when a script is missing, which happens when the page is older than the latest update to the site. */
function isOutdated(error: unknown) {
  return error instanceof Error && (error.name === 'ChunkLoadError' || /failed to load chunk/i.test(error.message));
}

export default function ErrorPage({ error }: { error: unknown }) {
  useEffect(() => {
    console.error(error);
    if (!isOutdated(error)) return;
    try {
      // Reload by itself at most once a minute, so that a script that stays missing can't cause a loop.
      if (Date.now() - Number(sessionStorage.getItem(KEY)) < 60_000) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch {
      return; // storage is blocked, so leave it to the button
    }
    window.location.reload();
  }, [error]);

  return (
    <div className="wrap py-28">
      <h1 className="text-[clamp(42px,5.4vw,68px)] leading-[1.03] tracking-[-0.025em]">This page didn’t load properly</h1>
      <p className="mt-5 text-[21px] text-muted">
        The site may have been updated while you were reading.{' '}
        <button type="button" className="cursor-pointer text-red underline underline-offset-3" onClick={() => window.location.reload()}>Load it again</button>
      </p>
    </div>
  );
}
