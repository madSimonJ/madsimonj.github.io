import { Link } from 'react-router';
import {
  site, getPage, talks, posts, podcasts, podcastIntro, upcomingAppearances, pastAppearances,
  appearancesIntro, getTalk, formatDate, type Appearance,
} from '../content';
import { Seo } from '../components/Seo';
import { Markdown } from '../components/Markdown';
import { SocialLinks } from '../components/SocialLinks';
import { Stripes } from '../components/Stripes';
import { TapeBorder } from '../components/TapeBorder';
import { PostList } from './Blog';

function PageHeader({ title, kicker }: { title: string; kicker?: string }) {
  return (
    <header className="page-header">
      {kicker && <p className="kicker">{kicker}</p>}
      <h1>{title}</h1>
    </header>
  );
}

// ---------- Home ----------
export function Home() {
  const book = getPage('book');
  const personLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.author,
    url: site.url,
    sameAs: site.socials.filter((s) => s.url.startsWith('http')).map((s) => s.url),
  };
  return (
    <>
      <Seo path="/" jsonLd={personLd} type="profile" />
      <section className="hero" aria-labelledby="hero-title">
        <TapeBorder>
          <div className="hero__screen">
            <p className="hero__prompt" aria-hidden="true">LOAD ""</p>
            <h1 id="hero-title" className="hero__title">{site.title}<span className="cursor" aria-hidden="true">L</span></h1>
            <p className="hero__name">{site.author}</p>
            <p className="hero__tagline">{site.tagline}</p>
            <Stripes className="hero__stripes" />
          </div>
        </TapeBorder>
        <SocialLinks variant="keys" className="hero__socials" />
      </section>

      <section className="section" aria-labelledby="latest-posts">
        <h2 id="latest-posts" className="section__title"><Link to="/blog">Blog</Link></h2>
        <PostList posts={posts.slice(0, 3)} />
        <p><Link className="button" to="/blog">All posts</Link></p>
      </section>

      <section className="section" aria-labelledby="featured-talks">
        <h2 id="featured-talks" className="section__title"><Link to="/talks">Talks</Link></h2>
        <TalkGrid limit={3} />
        <p><Link className="button" to="/talks">All talks</Link></p>
      </section>

      <section className="section book-feature" aria-labelledby="book-title">
        <h2 id="book-title" className="section__title"><Link to="/book">Book</Link></h2>
        <div className="media">
          {book.image && (
            <Link to="/book" className="media__image">
              <img src={book.image} alt={book.imageAlt ?? ''} width="250" height="328" loading="lazy" />
            </Link>
          )}
          <Markdown html={book.html} />
        </div>
      </section>
    </>
  );
}

// ---------- Simple Markdown pages (About, Book) ----------
export function MarkdownPage({ slug, path }: { slug: string; path: string }) {
  const page = getPage(slug);
  const img = page.image && (
    <img src={page.image} alt={page.imageAlt ?? ''} className="page-image" loading="eager" />
  );
  return (
    <article className={`page page--${slug}`}>
      <Seo path={path} title={page.title} description={page.description} image={page.image} />
      <PageHeader title={page.title} />
      <div className="media">
        {img && (page.imageLink ? <a className="media__image" href={page.imageLink}>{img}</a> : <div className="media__image">{img}</div>)}
        <Markdown html={page.html} />
      </div>
    </article>
  );
}

// ---------- Contact ----------
export function Contact() {
  const page = getPage('contact');
  return (
    <article className="page">
      <Seo path="/contact" title={page.title} description={page.description} />
      <PageHeader title={page.title} />
      <Markdown html={page.html} />
      <SocialLinks variant="keys" className="socials--large" />
    </article>
  );
}

// ---------- Talks ----------
function TalkGrid({ limit, headingLevel = 3 }: { limit?: number; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as const;
  return (
    <ul className="card-grid" role="list">
      {talks.slice(0, limit).map((t) => (
        <li key={t.slug} className="card">
          {t.image ? (
            <img src={t.image} alt="" className="card__image" loading="lazy" />
          ) : (
            <div className="card__image card__image--placeholder" aria-hidden="true"><Stripes /></div>
          )}
          <div className="card__body">
            <H className="card__title"><Link to={`/talks/${t.slug}`}>{t.title}</Link></H>
            <p>{t.summary}</p>
            {t.presentedAt.length > 0 && (
              <p className="card__meta">Presented {t.presentedAt.length} time{t.presentedAt.length === 1 ? '' : 's'}</p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Talks() {
  const page = getPage('talks');
  return (
    <article className="page">
      <Seo path="/talks" title={page.title} description={page.description} />
      <PageHeader title={page.title} />
      <Markdown html={page.html} />
      <TalkGrid headingLevel={2} />
    </article>
  );
}

export function TalkDetail({ slug }: { slug: string }) {
  const talk = getTalk(slug);
  if (!talk) return <NotFound />;
  const booked = upcomingAppearances.filter((a) => a.talk === slug);
  return (
    <article className="page">
      <Seo path={`/talks/${slug}`} title={talk.title} description={talk.summary} image={talk.image} />
      <p className="breadcrumb"><Link to="/talks">All talks</Link></p>
      <PageHeader title={talk.title} kicker="Talk" />
      {(talk.heroImage ?? talk.image) && (
        <img src={talk.heroImage ?? talk.image} alt={talk.imageAlt ?? ''} className="talk-hero" />
      )}
      <Markdown html={talk.html} />
      {booked.length > 0 && (
        <section aria-labelledby="talk-upcoming">
          <h2 id="talk-upcoming">Coming up</h2>
          <AppearanceList items={booked} />
        </section>
      )}
      {talk.presentedAt.length > 0 && (
        <section aria-labelledby="presented-at">
          <h2 id="presented-at">Presented at:</h2>
          <ul className="event-list" role="list">
            {talk.presentedAt.map((e, i) => (
              <li key={i}>
                <strong>{e.url ? <a href={e.url}>{e.event}</a> : e.event}</strong>
                {e.location && <> - {e.location}</>} - <small>{e.when}</small>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

// ---------- Podcasts ----------
export function Podcasts() {
  return (
    <article className="page">
      <Seo path="/podcasts" title="Podcasts" description={`Podcast episodes featuring ${site.author}.`} />
      <PageHeader title="Podcasts" />
      <p>{podcastIntro}</p>
      <ul className="event-list" role="list">
        {podcasts.map((p) => (
          <li key={p.url}>
            <strong><a href={p.url}>{p.podcast}{p.episode != null && ` #${p.episode}`}</a></strong>
            {' '}- {p.title} - <small><time dateTime={p.date}>{formatDate(p.date)}</time></small>
          </li>
        ))}
      </ul>
    </article>
  );
}

// ---------- Upcoming ----------
function AppearanceList({ items }: { items: Appearance[] }) {
  return (
    <ul className="event-list" role="list">
      {items.map((a, i) => {
        const talk = a.talk ? getTalk(a.talk) : undefined;
        const event = a.url ? <a href={a.url}>{a.event}</a> : a.event;
        return (
          <li key={i}>
            {a.title ? (
              <><strong>{talk ? <Link to={`/talks/${talk.slug}`}>{a.title}</Link> : a.title}</strong> - {event}</>
            ) : (
              <strong>{event}</strong>
            )}
            {a.location && <> ({a.location})</>}
            {' '}- {a.date ? <time dateTime={a.date}>{formatDate(a.date)}</time> : 'Date to be confirmed'}
          </li>
        );
      })}
    </ul>
  );
}

export function Upcoming() {
  return (
    <article className="page">
      <Seo path="/upcoming" title="Upcoming Appearances" description={`Where to see ${site.author} speak next.`} />
      <PageHeader title="Upcoming Appearances" />
      <p>{appearancesIntro}</p>
      {upcomingAppearances.length > 0 ? (
        <AppearanceList items={upcomingAppearances} />
      ) : (
        <p className="notice">Nothing booked right now. If you'd like me to speak at your event, <Link to="/contact">get in touch</Link>.</p>
      )}
      {pastAppearances.length > 0 && (
        <section aria-labelledby="past-appearances">
          <h2 id="past-appearances">Past appearances</h2>
          <AppearanceList items={pastAppearances} />
        </section>
      )}
    </article>
  );
}

// ---------- 404 ----------
export function NotFound() {
  return (
    <article className="page not-found">
      <Seo path="/404" title="Page not found" noIndex />
      <PageHeader title="Page not found" />
      <p className="zx-report" aria-hidden="true">R Tape loading error, 0:1</p>
      <p>Sorry, there's nothing at this address. Try the <Link to="/">home page</Link> or the <Link to="/blog">blog</Link>.</p>
    </article>
  );
}
