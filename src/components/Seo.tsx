import { createContext, useContext, useEffect } from 'react';
import { site } from '../content';

export interface SeoProps {
  title?: string;
  description?: string;
  /** Path of this page, e.g. /about. Used for the canonical URL. */
  path: string;
  image?: string;
  type?: 'website' | 'article' | 'profile';
  publishedTime?: string;
  jsonLd?: Record<string, unknown>;
  noIndex?: boolean;
}

/** During prerendering the server passes an object here and reads the page's head tags back out. */
export const SeoContext = createContext<{ head?: string } | null>(null);

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const absoluteUrl = (p: string) => (/^https?:/.test(p) ? p : site.url.replace(/\/$/, '') + p);

function buildTags(props: SeoProps) {
  const title = props.title ? `${props.title} | ${site.title}` : `${site.title} - ${site.author}`;
  const description = props.description ?? site.description;
  const url = absoluteUrl(props.path);
  const image = absoluteUrl(props.image ?? '/og-image.png');
  const meta: [string, string, string][] = [
    ['name', 'description', description],
    ['name', 'author', site.author],
    ['property', 'og:site_name', site.title],
    ['property', 'og:title', props.title ?? site.title],
    ['property', 'og:description', description],
    ['property', 'og:type', props.type ?? 'website'],
    ['property', 'og:url', url],
    ['property', 'og:image', image],
    ['property', 'og:locale', site.language.replace('-', '_')],
    ['name', 'twitter:card', 'summary_large_image'],
  ];
  if (props.publishedTime) meta.push(['property', 'article:published_time', props.publishedTime]);
  if (props.noIndex) meta.push(['name', 'robots', 'noindex']);
  return { title, url, meta };
}

export function Seo(props: SeoProps) {
  const ctx = useContext(SeoContext);
  const { title, url, meta } = buildTags(props);

  if (ctx && typeof window === 'undefined') {
    ctx.head = [
      `<title>${escape(title)}</title>`,
      `<link rel="canonical" href="${escape(url)}" />`,
      ...meta.map(([attr, key, value]) => `<meta ${attr}="${key}" content="${escape(value)}" />`),
      props.jsonLd
        ? `<script type="application/ld+json">${JSON.stringify(props.jsonLd).replace(/</g, '\\u003c')}</script>`
        : '',
    ].join('\n    ');
  }

  useEffect(() => {
    document.title = title;
    const setLink = (rel: string, href: string) => {
      let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
      if (!el) { el = document.createElement('link'); el.rel = rel; document.head.appendChild(el); }
      el.href = href;
    };
    setLink('canonical', url);
    for (const [attr, key, value] of meta) {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
      el.content = value;
    }
    document.head.querySelectorAll('script[type="application/ld+json"]').forEach((s) => s.remove());
    if (props.jsonLd) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.textContent = JSON.stringify(props.jsonLd);
      document.head.appendChild(s);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, url, JSON.stringify(meta), JSON.stringify(props.jsonLd)]);

  return null;
}
