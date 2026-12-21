import { Link } from 'react-router';
import { useHeroCanvas } from '../hero/useHeroCanvas';

const fade = 'motion-safe:transition-[opacity,visibility] motion-safe:duration-400 motion-safe:ease-[ease]';
const joinButton =
  'inline-flex min-h-13 items-center bg-ink px-7 font-semibold whitespace-nowrap text-white hover:bg-copy phone:min-h-12 phone:px-5 phone:text-base';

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
        className="sticky top-header h-[min(760px,calc(100svh-var(--spacing-header)))] min-h-[520px] phone:min-h-[480px] overflow-hidden bg-white motion-reduce:relative motion-reduce:top-auto motion-reduce:flex motion-reduce:h-auto motion-reduce:flex-col"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div className="contents phone:motion-reduce:relative phone:motion-reduce:order-2 phone:motion-reduce:block">
          <canvas
            ref={canvasRef}
            className="absolute inset-0 size-full cursor-crosshair motion-reduce:static motion-reduce:order-3 motion-reduce:h-[clamp(480px,60vw,700px)] phone:motion-reduce:h-[600px]"
            onClick={onClick}
            role="img"
            aria-label="Particles form a neural network and the DS·AI wordmark. Select an input to change its value."
          />
          <div
            className={`pointer-events-none absolute inset-x-0 top-7.5 px-6 text-center phone:top-6 phone:px-4 motion-reduce:static motion-reduce:order-2 phone:motion-reduce:absolute ${fade}`}
            style={show(netO)}
          >
            <p className="mb-1 font-display text-[clamp(24px,2.8vw,36px)] leading-[1.1] font-bold">
              Noise in. Structure out.
            </p>
            <p className="text-[15px] text-copy">
              <span className="phone:hidden">
                A real network running forward passes. Select an input on the left to change it.
              </span>
              <span className="hidden phone:inline">Tap an input to change the prediction.</span>
            </p>
          </div>
        </div>
        <div
          className={`pointer-events-none absolute inset-0 mx-auto flex max-w-7xl flex-col justify-center px-6
            compact:bottom-auto compact:justify-start compact:pt-10 compact:motion-safe:pb-24
            compact:bg-linear-to-b compact:from-white compact:from-[calc(100%-6rem)] compact:to-transparent
            phone:px-5 phone:pt-[clamp(28px,5svh,52px)]
            motion-reduce:static motion-reduce:order-1 motion-reduce:w-full motion-reduce:py-10 ${fade}`}
          style={show(ho)}
        >
          <div className="pointer-events-auto max-w-[560px]">
            <h1 className="mb-4.5 text-[clamp(38px,5vw,70px)] leading-[1.02] phone:mb-4 phone:text-[clamp(33px,10.5vw,48px)] phone:text-balance">
              <span>COEP Tech's data science and AI club.</span>
            </h1>
            <p className="mb-7 max-w-[460px] bg-white/85 text-[19px] text-copy phone:mb-6 phone:text-[17px] phone:leading-normal">
              We learn machine learning by building it, together. Since 2018.
            </p>
            <div className="flex flex-wrap items-center gap-5.5 phone:gap-4 phone:text-base">
              <Link className={joinButton} to="#join">
                Join DSAI
              </Link>
              <Link className="inline-flex min-h-11 items-center font-medium underline hover:text-muted" to="#learn">
                See what we do
              </Link>
            </div>
            <p className="mt-6.5 max-w-[420px] bg-white/85 text-[14px] text-muted compact:hidden motion-reduce:hidden">
              Move your mouse through the noise. Scroll down and watch it train into a neural network.
            </p>
            <p className="mt-6 hidden items-center gap-2 text-sm text-muted compact:motion-safe:flex">
              <svg aria-hidden="true" width="14" height="16" viewBox="0 0 14 16" fill="none">
                <path d="M7 1v13m-5-5 5 5 5-5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              Scroll to see the network train
            </p>
          </div>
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
