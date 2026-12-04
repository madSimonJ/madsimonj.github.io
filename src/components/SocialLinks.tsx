import type { CSSProperties } from 'react';
import { site, type Social } from '../content';
import { Icon } from './Icon';

interface Props {
  /** "keys": big colourful buttons. "icons": compact icon-only row (labels kept for screen readers). */
  variant?: 'keys' | 'icons';
  filter?: (s: Social) => boolean;
  className?: string;
}

export function SocialLinks({ variant = 'keys', filter, className = '' }: Props) {
  const links = filter ? site.socials.filter(filter) : site.socials;
  return (
    <ul className={`socials socials--${variant} ${className}`} role="list">
      {links.map((s, i) => (
        <li key={s.url} style={{ '--i': i } as CSSProperties}>
          <a href={s.url} rel={s.url.startsWith('mailto:') ? undefined : 'me noopener'} title={variant === 'icons' ? s.label : undefined}>
            <Icon name={s.icon} size={variant === 'icons' ? 20 : 28} />
            <span className={variant === 'icons' ? 'visually-hidden' : 'socials__label'}>{s.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
