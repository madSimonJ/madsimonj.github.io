import { useEffect, useRef, type ReactNode } from 'react';

// Timings in Spectrum T-states (3.5 MHz), taken from the ROM's tape loader.
const T_FRAME = 69888; // one 50 Hz frame
const T_LINE = 224; // one scan line
const PILOT = 2168; // half-wave of the pilot tone: the slow red/cyan bands
const BIT0 = 855; // half-wave of a 0 bit
const BIT1 = 1710; // half-wave of a 1 bit
const SECOND = 3_500_000;
const SPEED = 0.75; // a touch slower than a real Spectrum, so the stages are easier to see

type Pulse = { t: number; colours: [string, string] };

/**
 * The sound a tape makes as the border sees it: pilot tone, a short header, a pause, then the data block,
 * which carries on for ever. With `intro` false it goes straight to the data.
 */
function* tape(c: Record<'red' | 'cyan' | 'blue' | 'yellow', string>, intro: boolean): Generator<Pulse> {
  const pilot = (seconds: number) => Array.from({ length: Math.round((seconds * SECOND) / PILOT) }, () => ({ t: PILOT, colours: [c.red, c.cyan] as [string, string] }));
  function* data(bytes: number) {
    for (let i = 0; i < bytes * 8; i++) {
      const t = Math.random() < 0.5 ? BIT0 : BIT1;
      yield { t, colours: [c.blue, c.yellow] as [string, string] };
      yield { t, colours: [c.blue, c.yellow] as [string, string] };
    }
  }
  if (intro) {
    yield* pilot(1.2);
    yield* data(19);
    yield { t: 0.25 * SECOND, colours: [c.red, c.red] };
    yield* pilot(0.6);
  }
  for (;;) yield* data(64);
}

/**
 * Wraps the home page "screen" in a Spectrum border that plays the tape-loading stripes: the full sequence
 * on the first visit of a session, then the blue/yellow data stripes on a loop (straight away on later visits).
 * People who prefer reduced motion see the static rainbow border drawn in CSS instead.
 */
export function TapeBorder({ children }: { children: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const intro = !sessionStorage.getItem('mollycode-loaded');
    sessionStorage.setItem('mollycode-loaded', '1');

    const css = getComputedStyle(document.documentElement);
    const colour = (name: string) => css.getPropertyValue(`--zx-${name}`).trim();
    const pulses = tape({ red: colour('red'), cyan: colour('cyan'), blue: colour('blue'), yellow: colour('yellow') }, intro);

    let current = pulses.next();
    let left = current.done ? 0 : current.value.t;
    let level = 0;
    let frame = 0;
    let last = performance.now();
    let owed = T_FRAME; // T-states of tape still to play; drawn one 50 Hz frame at a time whatever the screen's refresh rate

    const tick = (now: number) => {
      owed += ((now - last) / 1000) * SECOND * SPEED;
      last = now;
      // If the browser is running slowly, skip the frames it missed and only draw the latest one.
      while (owed >= T_FRAME && !current.done) { owed -= T_FRAME; draw(owed < T_FRAME); }
      if (current.done) { canvas.hidden = true; return; }
      frame = requestAnimationFrame(tick);
    };

    /** Plays one 50 Hz frame of tape, painting it on the border if `paint` is set. */
    const draw = (paint: boolean) => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (paint && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
      const linePx = Math.max(1.2, h / 312);
      let y = 0;
      let budget = T_FRAME;
      while (budget > 0 && !current.done) {
        const step = Math.min(left, budget);
        const height = (step / T_LINE) * linePx;
        if (paint && y < h) {
          ctx.fillStyle = current.value.colours[level];
          ctx.fillRect(0, Math.floor(y), w, Math.ceil(height) + 1);
        }
        y += height;
        budget -= step;
        left -= step;
        if (left <= 0) {
          current = pulses.next();
          if (!current.done) left = current.value.t;
          level ^= 1;
        }
      }
      // Lines below the last pulse of this frame keep the current colour.
      if (paint && !current.done && y < h) { ctx.fillStyle = current.value.colours[level]; ctx.fillRect(0, Math.floor(y), w, h - y + 1); }
    };
    canvas.hidden = false;
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="tape-border">
      <canvas ref={canvasRef} className="tape-border__canvas" aria-hidden="true" hidden />
      {children}
    </div>
  );
}
