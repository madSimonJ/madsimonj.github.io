import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { site, buildDate } from '../content';
import { SocialLinks } from './SocialLinks';
import { Icon } from './Icon';

export function Stripes({ className = '' }: { className?: string }) {
  return (
    <span className={`stripes ${className}`} aria-hidden="true">
      <span /><span /><span /><span />
    </span>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu and go back to the top whenever the page changes.
  useEffect(() => {
    setMenuOpen(false);
    if (!hash) window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="brand" aria-label={`${site.title} home`}>
            <img src="/logo.svg" alt="" width="340" height="32" />
          </Link>
          <button
            type="button"
            className="menu-button"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
          <nav id="site-nav" className="site-nav" data-open={menuOpen} aria-label="Main">
            <ul role="list">
              {site.nav.map((item) => (
                <li key={item.path}>
                  <NavLink to={item.path}>{item.label}</NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <SocialLinks variant="icons" filter={(s) => !!s.header} className="site-header__socials" />
        </div>
      </header>

      <main id="main" tabIndex={-1}>{children}</main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <p className="site-footer__title">Find me online</p>
          <SocialLinks variant="keys" />
          <p className="site-footer__meta">
            <a href="/feed.rss" className="rss-link"><Icon name="rss" size={16} /> RSS feed</a>
            <span>© {buildDate.slice(0, 4)} {site.author}</span>
          </p>
        </div>
      </footer>
    </>
  );
}
