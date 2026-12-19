import { Link } from 'react-router';
import { useHeroCanvas } from '../hero/useHeroCanvas';

const fade = 'motion-safe:transition-[opacity,visibility] motion-safe:duration-400 motion-safe:ease-[ease]';
const joinButton =
  'inline-flex min-h-13 items-center bg-ink px-7 font-semibold whitespace-nowrap text-white hover:bg-copy';

const show = (o) => ({
  opacity: o,
  visibility: o > 0 ? 'visible' : 'hidden',
});

export function Hero() {
  const { trackRef, stageRef, canvasRef, phase, onPointerMove, onPointerLeave, onClick } = useHeroCanvas();
  const { a, b, ho } = phase;
  const netO = Math.max(0, Math.min(1, (a - 0.6) / 0.3)) * Math.max(0, 1 - b * 3);
  const endO = Math.max(0, Math.min(1, (b - 0.6) / 0.3));
  return (
    <section
      id="top"
      ref={trackRef}
      className="h-[2400px] motion-reduce:h-auto"
      aria-label="Noise, a neural network, then the club"
    >
      <div
        ref={stageRef}
        className="sticky top-header h-[min(760px,calc(100svh-var(--spacing-header)))] min-h-[520px] overflow-hidden bg-white motion-reduce:relative motion-reduce:top-auto motion-reduce:flex motion-reduce:h-auto motion-reduce:flex-col"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 size-full cursor-crosshair motion-reduce:static motion-reduce:order-3 motion-reduce:h-[clamp(480px,60vw,700px)]"
          onClick={onClick}
          role="img"
          aria-label="Particles form a neural network and the DS·AI wordmark. Select an input on the left to change its value."
        />
        <div
          className={`pointer-events-none absolute inset-0 mx-auto flex max-w-7xl flex-col justify-center px-6 compact:justify-start compact:pt-10 motion-reduce:static motion-reduce:order-1 motion-reduce:w-full motion-reduce:py-10 ${fade}`}
          style={show(ho)}
        >
          <div className="pointer-events-auto max-w-[560px]">
            <h1 className="mb-4.5 text-[clamp(38px,5vw,70px)] leading-[1.02]">
              <span>COEP Tech's data science and AI club.</span>
            </h1>
            <p className="mb-7 max-w-[460px] bg-white/85 text-[19px] text-copy">
              We learn machine learning by building it, together. Since 2018.
            </p>
            <div className="flex flex-wrap items-center gap-5.5">
              <Link className={joinButton} to="#join">
                Join DSAI
              </Link>
              <Link className="inline-flex min-h-11 items-center font-medium underline hover:text-muted" to="#learn">
                See what we do
              </Link>
            </div>
            <p className="mt-6.5 max-w-[420px] bg-white/85 text-[14px] text-muted motion-reduce:hidden">
              Move your mouse through the noise. Scroll down and watch it train into a neural network.
            </p>
          </div>
        </div>
        <div
          className={`pointer-events-none absolute inset-x-0 top-7.5 px-6 text-center motion-reduce:static motion-reduce:order-2 ${fade}`}
          style={show(netO)}
        >
          <p className="mb-1 font-display text-[clamp(24px,2.8vw,36px)] leading-[1.1] font-bold">
            Noise in. Structure out.
          </p>
          <p className="text-[15px] text-copy">
            A real network running forward passes. Click an input on the left to change it.
          </p>
        </div>
        <div
          className={`absolute inset-x-0 bottom-10 flex flex-col items-center gap-4.5 px-6 text-center ${fade}`}
          style={show(endO)}
        >
          <p className="max-w-[760px] bg-white/85 font-display text-[clamp(22px,2.4vw,32px)] leading-[1.2] font-semibold">
            Every dot here was noise a moment ago.
          </p>
          <Link className={joinButton} to="#join" tabIndex={endO > 0 ? 0 : -1}>
            Join DSAI
          </Link>
        </div>
      </div>
    </section>
  );
}
