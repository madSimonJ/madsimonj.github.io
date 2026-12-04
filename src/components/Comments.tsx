import { useEffect, useState } from 'react';
import { site } from '../content';
import { absoluteUrl } from './Seo';

declare global {
  interface Window {
    DISQUS?: { reset: (o: { reload: boolean; config: () => void }) => void };
    disqus_config?: () => void;
  }
}

/**
 * Disqus comments, loaded only when the reader asks for them.
 * This keeps third-party scripts and cookies off the page unless someone wants to read or write comments.
 */
export function Comments({ path, title }: { path: string; title: string }) {
  const shortname = site.comments?.disqusShortname;
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!show || !shortname) return;
    const url = absoluteUrl(path);
    const config = function (this: { page: { url: string; title: string } }) {
      this.page.url = url;
      this.page.title = title;
    };
    if (window.DISQUS) {
      window.DISQUS.reset({ reload: true, config });
      return;
    }
    window.disqus_config = config;
    const s = document.createElement('script');
    s.src = `https://${shortname}.disqus.com/embed.js`;
    s.setAttribute('data-timestamp', String(Date.now()));
    document.body.appendChild(s);
  }, [show, shortname, path, title]);

  useEffect(() => setShow(false), [path]);

  if (!shortname) return null;
  return (
    <section className="comments" aria-label="Comments">
      {show ? (
        <div id="disqus_thread" />
      ) : (
        <button type="button" className="button" onClick={() => setShow(true)}>
          Show comments
        </button>
      )}
    </section>
  );
}
