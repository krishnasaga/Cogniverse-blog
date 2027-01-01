'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { site } from '@/site.config';

type Status = { kind: 'ready' | 'sending' } | { kind: 'problem'; text: string } | { kind: 'done'; href: string; file: string };

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name', maxLength: 120 },
  { name: 'company', label: 'Company', type: 'text', autoComplete: 'organization', maxLength: 160 },
  { name: 'email', label: 'Company email', type: 'email', autoComplete: 'email', maxLength: 254 },
];

/**
 * Asks for a name, company and company email, then downloads the case study's PDF.
 * The service at site.caseStudyAction checks the email and holds the PDFs. This repository is public, so a PDF kept here could be had without the form.
 */
export function CaseStudyForm({ study, pages }: { study: string; pages: number }) {
  const [status, setStatus] = useState<Status>({ kind: 'ready' });
  const thanks = useRef<HTMLHeadingElement>(null);
  const href = status.kind === 'done' ? status.href : '';

  useEffect(() => {
    if (!href) return;
    thanks.current?.focus();
    return () => URL.revokeObjectURL(href);
  }, [href]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === 'sending') return;
    const body = new FormData(event.currentTarget);
    setStatus({ kind: 'sending' });
    try {
      const reply = await fetch(site.caseStudyAction, { method: 'POST', body });
      if (!reply.ok) {
        const text = reply.status === 429 ? 'Too many tries. Please wait a minute.' : await reply.text();
        return setStatus({ kind: 'problem', text });
      }
      const file = `Cogniverse-${study}-case-study.pdf`;
      const url = URL.createObjectURL(await reply.blob());
      setStatus({ kind: 'done', href: url, file });
      Object.assign(document.createElement('a'), { href: url, download: file }).click();
    } catch {
      setStatus({ kind: 'problem', text: 'The form could not be sent. Please check your connection and try again.' });
    }
  }

  const box = 'w-full max-lg:mt-7 scroll-mt-8 rounded-[14px] bg-brand p-6 text-white sm:p-7 lg:w-[440px] lg:flex-none';
  const title = 'text-[28px] leading-[1.15] tracking-[-0.01em] outline-none';
  const link = 'text-white underline underline-offset-3 hover:no-underline focus-visible:outline-white';
  const button = 'min-h-13 w-full rounded-[10px] bg-orange px-5 text-[18px] font-semibold text-ink hover:bg-white focus-visible:outline-white';

  if (status.kind === 'done')
    return (
      <section id="download" className={box}>
        <h2 ref={thanks} tabIndex={-1} className={title}>Thank you. Your download has started.</h2>
        <p className="mt-3">If the PDF has not appeared, <a href={status.href} download={status.file} className={link}>download it here</a>.</p>
      </section>
    );

  return (
    // Without JavaScript the browser sends the form itself, and the PDF comes back as a download
    <form id="download" action={site.caseStudyAction} method="post" onSubmit={send} className={box}>
      <h2 className={title}>Get the full case study</h2>
      <p className="mt-2 text-[16px] text-[#dbe5f0]">A {pages}-page PDF. Company email only, so no Gmail or Outlook.</p>
      <input type="hidden" name="study" value={study} />
      <p className="hidden"><label>Leave this empty <input name="website" tabIndex={-1} autoComplete="off" /></label></p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {FIELDS.map(({ label, ...field }) => (
          <label key={field.name} className={`block text-[16px] font-semibold ${field.name === 'email' ? 'sm:col-span-2' : ''}`}>
            {label}
            <input {...field} required aria-describedby={field.name === 'email' ? `${study}-status` : undefined}
              className="mt-2 block h-12 w-full rounded-[10px] bg-white px-3.5 text-[16px] font-normal text-ink focus-visible:outline-white" />
          </label>
        ))}
      </div>
      <p id={`${study}-status`} role="status" className={status.kind === 'problem' ? 'mt-4 rounded-[10px] bg-blush px-3.5 py-2.5 text-[16px] font-semibold text-red' : ''}>
        {status.kind === 'problem' && status.text}
      </p>
      <button type="submit" aria-disabled={status.kind === 'sending'} className={`${button} mt-5`}>
        {status.kind === 'sending' ? 'Checking your details…' : 'Download the PDF'}
      </button>
      <p className="mt-4 text-[14px] leading-normal text-[#dbe5f0]">
        Cogniverse keeps these details and may email you about this case study. To have them deleted, write to <a href="mailto:hello@cogniverse.one" className={link}>hello@cogniverse.one</a>.
      </p>
    </form>
  );
}
