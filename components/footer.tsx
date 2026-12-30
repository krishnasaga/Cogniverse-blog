import { site } from '@/site.config';

export function Footer() {
  const form = Boolean(site.newsletterAction);
  const button = 'flex h-12 items-center justify-center rounded-[10px] bg-ink px-5 text-[16px] font-semibold text-white hover:bg-black';
  return (
    <>
      <section id="follow" className="bg-red text-white">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-16 gap-y-8 py-16">
          <div className="min-w-0 flex-[1_1_320px]">
            <h2 className="text-white text-[36px] leading-[1.1] tracking-[-0.015em]">{form ? 'New articles by email' : 'Follow new articles'}</h2>
            <p className="mt-2.5 text-[#fde8e1]">
              {form ? 'One message when something is published, and nothing else.' : 'Add the RSS feed to your reader and new articles show up there.'}
            </p>
          </div>
          {form ? (
            <form action={site.newsletterAction} method="post" className="min-w-0 flex-[0_1_440px]">
              <label htmlFor="email" className="mb-2 block text-[15px]">Email address</label>
              <div className="flex gap-2">
                <input id="email" name={site.newsletterField} type="email" required autoComplete="email" placeholder="you@example.com"
                  className="h-12 min-w-0 flex-1 rounded-[10px] bg-white px-4 text-[16px] text-ink outline-offset-3 focus-visible:outline-white" />
                <button type="submit" className={button}>Subscribe</button>
              </div>
            </form>
          ) : (
            <a href={`${site.url}/rss.xml`} className={`${button} focus-visible:outline-white`}>Open the RSS feed</a>
          )}
        </div>
      </section>
      <footer className="wrap flex flex-wrap justify-between gap-x-7 gap-y-2 py-7 text-[15px] text-muted">
        <span>{site.name}. {site.tagline}.</span>
        <a href={site.company} className="underline underline-offset-3 hover:text-ink">{new URL(site.company).host}</a>
      </footer>
    </>
  );
}
