import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { App } from './App';
import { SeoContext } from './components/Seo';
import { site, posts, talks, preloadAllPosts, buildDate } from './content';

export { site, posts, talks, buildDate, preloadAllPosts };

/** Every route that gets a prerendered HTML file. */
export const routes = [
  '/', '/about', '/talks', '/podcasts', '/upcoming', '/blog', '/book', '/contact',
  ...talks.map((t) => `/talks/${t.slug}`),
  ...posts.map((p) => p.path),
];

export function render(url: string) {
  const seo: { head?: string } = {};
  const html = renderToString(
    <StrictMode>
      <SeoContext.Provider value={seo}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </SeoContext.Provider>
    </StrictMode>,
  );
  return { html, head: seo.head ?? '' };
}
