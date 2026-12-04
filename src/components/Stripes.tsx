/** The four-colour Spectrum rainbow, slanted. Size it with font-size (stripe width) and height. */
export function Stripes({ className = '' }: { className?: string }) {
  return (
    <span className={`stripes ${className}`} aria-hidden="true">
      <span /><span /><span /><span />
    </span>
  );
}
