import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { site, posts, getPost, getPage, getCachedPostHtml, loadPostHtml, formatDate, type PostMeta } from '../content';
import { Seo, absoluteUrl } from '../components/Seo';
import { Markdown } from '../components/Markdown';
import { Comments } from '../components/Comments';
import { NotFound } from './Pages';

export function PostList({ posts: list, headingLevel = 3 }: { posts: PostMeta[]; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <ul className="post-list" role="list">
      {list.map((p) => (
        <li key={p.key} className="post-list__item">
          <p className="post-list__meta">
            <time dateTime={p.date}>{formatDate(p.date, 'short')}</time>
            {p.series && <span className="post-list__series">{p.series}</span>}
            {p.draft && <span className="badge">Draft</span>}
          </p>
          <H className="post-list__title"><Link to={p.path}>{p.title}</Link></H>
          {p.description && <p className="post-list__description">{p.description}</p>}
        </li>
      ))}
    </ul>
  );
}

export function Blog() {
  const page = getPage('blog');
  const years = [...new Set(posts.map((p) => p.date.slice(0, 4)))];
  return (
    <article className="page">
      <Seo path="/blog" title={page.title} description={page.description} />
      <header className="page-header">
        <h1>{page.title}</h1>
        <p><a href="/feed.rss">Subscribe via RSS</a></p>
      </header>
      {page.html && <Markdown html={page.html} />}
      {years.map((year) => (
        <section key={year} aria-labelledby={`y${year}`} className="year-group">
          <h2 id={`y${year}`} className="year-group__title">{year}</h2>
          <PostList posts={posts.filter((p) => p.date.startsWith(year))} />
        </section>
      ))}
    </article>
  );
}

export function BlogPost({ postKey }: { postKey: string }) {
  const post = getPost(postKey);
  const [html, setHtml] = useState(() => getCachedPostHtml(postKey));

  useEffect(() => {
    let live = true;
    setHtml(getCachedPostHtml(postKey));
    loadPostHtml(postKey).then((h) => live && setHtml(h));
    return () => { live = false; };
  }, [postKey]);

  if (!post) return <NotFound />;

  const index = posts.findIndex((p) => p.key === postKey);
  const newer = index > 0 ? posts[index - 1] : undefined;
  const older = index < posts.length - 1 ? posts[index + 1] : undefined;
  const heading = post.subtitle ?? post.title;
  const coffee = site.socials.find((s) => s.icon === 'coffee');

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    url: absoluteUrl(post.path),
    author: { '@type': 'Person', name: site.author, url: site.url },
  };

  return (
    <article className="page post">
      <Seo path={post.path} title={post.title} description={post.description} type="article" publishedTime={post.date} jsonLd={ld} />
      <p className="breadcrumb"><Link to="/blog">All posts</Link></p>
      <header className="page-header">
        {post.series && <p className="kicker">{post.series}</p>}
        <h1>{heading}</h1>
        <p className="post__meta">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </p>
      </header>
      {html ? <Markdown html={html} className="post__body" /> : <p className="loading" role="status">Loading…</p>}

      <aside className="post__footer" aria-label="After the post">
        {coffee && <a className="button button--coffee" href={coffee.url}>{coffee.label}</a>}
        <nav className="post-nav" aria-label="More posts">
          {older && <Link to={older.path} rel="prev"><span>Older</span>{older.title}</Link>}
          {newer && <Link to={newer.path} rel="next"><span>Newer</span>{newer.title}</Link>}
        </nav>
        <Comments path={post.path} title={post.title} />
      </aside>
    </article>
  );
}
