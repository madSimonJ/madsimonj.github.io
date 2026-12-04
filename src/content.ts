// Everything the site shows comes from the /content folder. This module loads it.
import siteData from '../content/site.yaml';
import podcastData from '../content/podcasts.yaml';
import appearanceData from '../content/appearances.yaml';

// ---------- Types ----------
export type SocialIcon =
  | 'email' | 'github' | 'linkedin' | 'x' | 'instagram' | 'reddit'
  | 'bluesky' | 'mastodon' | 'youtube' | 'coffee' | 'rss';

export interface Social { label: string; icon: SocialIcon; url: string; header?: boolean }
export interface Site {
  title: string; author: string; tagline: string; description: string; url: string; language: string;
  nav: { label: string; path: string }[];
  socials: Social[];
  comments?: { disqusShortname?: string };
}

export interface Page { slug: string; title: string; description?: string; image?: string; imageAlt?: string; imageLink?: string; html: string }

export interface PresentedAt { event: string; url?: string; location?: string; when: string }
export interface Talk {
  slug: string; title: string; order: number; summary: string;
  image?: string; heroImage?: string; imageAlt?: string;
  presentedAt: PresentedAt[]; html: string;
}

export interface PostMeta {
  /** URL path, e.g. /blog/20211219/oregontrail_1 */
  path: string; key: string;
  title: string; description?: string; date: string;
  series?: string; subtitle?: string; draft?: boolean;
}

export interface Podcast { podcast: string; episode?: number; title: string; date: string; url: string }
/** `date` is YYYY-MM-DD or YYYY-MM; leave it out when the date isn't set yet. */
export interface Appearance { title?: string; talk?: string; event: string; date?: string; location?: string; url?: string }

type MdModule = { frontmatter: Record<string, unknown>; html: string };

// ---------- Site ----------
export const site = siteData as Site;
export const buildDate = __BUILD_DATE__;

// ---------- Pages ----------
const pageModules = import.meta.glob<MdModule>('/content/pages/*.md', { eager: true });
const fileSlug = (file: string) => file.split('/').pop()!.replace(/\.md$/, '');

export const pages: Record<string, Page> = Object.fromEntries(
  Object.entries(pageModules).map(([file, mod]) => {
    const slug = fileSlug(file);
    return [slug, { slug, ...(mod.frontmatter as Omit<Page, 'slug' | 'html'>), html: mod.html }];
  }),
);
export const getPage = (slug: string): Page => pages[slug] ?? { slug, title: slug, html: '' };

// ---------- Talks ----------
const talkModules = import.meta.glob<MdModule>('/content/talks/*.md', { eager: true });
export const talks: Talk[] = Object.entries(talkModules)
  .map(([file, mod]) => ({
    slug: fileSlug(file),
    presentedAt: [],
    order: 999,
    ...(mod.frontmatter as Partial<Talk>),
    html: mod.html,
  }) as Talk)
  .sort((a, b) => a.order - b.order);
export const getTalk = (slug: string) => talks.find((t) => t.slug === slug);

// ---------- Blog ----------
// Front matter for every post is bundled (small); each post's HTML is a separate chunk loaded on demand.
const postMetaModules = import.meta.glob<Record<string, unknown>>('/content/blog/*/*.md', {
  eager: true, query: '?meta', import: 'frontmatter',
});
const postHtmlLoaders = import.meta.glob<string>('/content/blog/*/*.md', { import: 'html' });

const keyFromFile = (file: string) => file.replace(/^\/content\/blog\//, '').replace(/\.md(\?.*)?$/, '');

const allPosts: PostMeta[] = Object.entries(postMetaModules)
  .map(([file, fm]) => {
    const key = keyFromFile(file);
    return { key, path: `/blog/${key}`, ...(fm as Omit<PostMeta, 'key' | 'path'>) };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

/** Published posts, newest first. Posts with `draft: true` are only shown by `npm run dev`. */
export const posts = import.meta.env.DEV ? allPosts : allPosts.filter((p) => !p.draft);
export const getPost = (key: string) => posts.find((p) => p.key === key);

const postHtmlCache = new Map<string, string>();
export const getCachedPostHtml = (key: string) => postHtmlCache.get(key);
export async function loadPostHtml(key: string): Promise<string | undefined> {
  if (postHtmlCache.has(key)) return postHtmlCache.get(key);
  const loader = postHtmlLoaders[`/content/blog/${key}.md`];
  if (!loader) return undefined;
  const html = await loader();
  postHtmlCache.set(key, html);
  return html;
}
export const preloadAllPosts = () => Promise.all(posts.map((p) => loadPostHtml(p.key)));

// ---------- Podcasts & appearances ----------
const pd = podcastData as { intro: string; episodes: Podcast[] };
export const podcastIntro = pd.intro.replace('{year}', buildDate.slice(0, 4));
export const podcasts = [...pd.episodes].sort((a, b) => String(b.date).localeCompare(String(a.date)));

const ad = appearanceData as { intro: string; appearances: Appearance[] };
export const appearancesIntro = ad.intro;
const appearances = ad.appearances.map((a) => ({ ...a, date: a.date == null ? undefined : String(a.date) }));
// Undated bookings sort after dated ones. A month-only date counts as upcoming until that month is over.
const sortKey = (a: Appearance) => a.date ?? '9999';
const isUpcoming = (a: Appearance) => !a.date || a.date >= buildDate.slice(0, a.date.length);
const sortedAppearances = [...appearances].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
export const upcomingAppearances = sortedAppearances.filter(isUpcoming);
export const pastAppearances = sortedAppearances.filter((a) => !isUpcoming(a)).reverse();

// ---------- Helpers ----------
/** Formats YYYY-MM-DD as "2 January 2023", or YYYY-MM as "January 2023". */
export const formatDate = (iso: string, style: 'long' | 'short' = 'long') => {
  const monthOnly = iso.length === 7;
  return new Date(`${monthOnly ? `${iso}-01` : iso}T12:00:00Z`).toLocaleDateString('en-GB', {
    day: monthOnly ? undefined : 'numeric', month: style === 'long' ? 'long' : 'short', year: 'numeric', timeZone: 'UTC',
  });
};
