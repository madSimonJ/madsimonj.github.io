import { siGithub, siX, siInstagram, siReddit, siBluesky, siMastodon, siYoutube, siBuymeacoffee, siRss } from 'simple-icons';
import type { SocialIcon } from '../content';

const filled: Partial<Record<SocialIcon, string>> = {
  github: siGithub.path,
  x: siX.path,
  instagram: siInstagram.path,
  reddit: siReddit.path,
  bluesky: siBluesky.path,
  mastodon: siMastodon.path,
  youtube: siYoutube.path,
  coffee: siBuymeacoffee.path,
  rss: siRss.path,
  // Simple "in" mark (LinkedIn's own logo isn't distributed by simple-icons).
  linkedin: 'M2 2h20v20H2z M5 5v3h3V5z M5 10v9h3v-9z M10 10v9h3v-9z M13 10v3h3v-3z M16 11v8h3v-8z',
};

/** Decorative icon; the surrounding link always carries a text label. */
export function Icon({ name, size = 24 }: { name: SocialIcon; size?: number }) {
  const d = filled[name];
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" className="icon">
      {d ? (
        <path d={d} fill="currentColor" fillRule="evenodd" />
      ) : (
        <path d="M3 6h18v12H3z M3 6l9 7 9-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
      )}
    </svg>
  );
}
