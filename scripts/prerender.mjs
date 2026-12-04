// Turns the built app into static HTML files - one per page - so GitHub Pages can serve every URL directly,
// search engines and link previews see real content, and pages work before JavaScript loads.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import YAML from 'yaml';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const server = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
const { render, routes, site, posts, preloadAllPosts, buildDate } = server;
await preloadAllPosts();

const siteUrl = site.url.replace(/\/$/, '');
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// GitHub Pages serves /about from about.html, so URLs need no trailing slash and old links keep working.
const fileFor = (route) => (route === '/' ? 'index.html' : `${decodeURIComponent(route).replace(/^\//, '')}.html`);
const write = (file, contents) => {
  const full = path.join(dist, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, contents);
};

const page = (route) => {
  const { html, head } = render(route);
  return template.replace('<!--app-head-->', head).replace('<!--app-html-->', html);
};

for (const route of routes) write(fileFor(route), page(route));
write('404.html', page('/404'));

// Redirects for old addresses
const redirects = YAML.parse(fs.readFileSync(path.join(root, 'content', 'redirects.yaml'), 'utf8')) ?? {};
for (const [from, to] of Object.entries(redirects)) {
  write(fileFor(from), `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>Redirecting…</title>
<link rel="canonical" href="${esc(siteUrl + to)}"><meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${esc(to)}"></head>
<body><p>This page has moved to <a href="${esc(to)}">${esc(siteUrl + to)}</a>.</p></body></html>`);
}

// RSS feed (kept at the same address as the old site's feed)
const items = posts.map((p) => `    <item>
      <title>${esc(p.title)}</title>
      <link>${siteUrl}${p.path}</link>
      <guid isPermaLink="true">${siteUrl}${p.path}</guid>
      <pubDate>${new Date(`${p.date}T12:00:00Z`).toUTCString()}</pubDate>
      ${p.description ? `<description>${esc(p.description)}</description>` : ''}
    </item>`).join('\n');
write('feed.rss', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>The ${esc(site.title)} Blog</title>
    <link>${siteUrl}/blog</link>
    <atom:link href="${siteUrl}/feed.rss" rel="self" type="application/rss+xml" />
    <description>${esc(site.author)}'s technical blog</description>
    <language>${esc(site.language)}</language>
${items}
  </channel>
</rss>
`);

// Sitemap and robots.txt
const lastmod = (route) => posts.find((p) => p.path === route)?.date ?? buildDate;
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${siteUrl}${r === '/' ? '/' : r}</loc><lastmod>${lastmod(r)}</lastmod></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);

fs.rmSync(ssrDir, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} pages, 404 page, ${Object.keys(redirects).length} redirects, feed and sitemap.`);
