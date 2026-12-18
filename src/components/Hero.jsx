import { Link } from 'react-router';
import { useHeroCanvas } from '../hero/useHeroCanvas';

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
    <section id="top" ref={trackRef} className="hero" aria-label="Noise, a neural network, then the club">
      <div ref={stageRef} className="hero__stage" onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
        <canvas
          ref={canvasRef}
          className="hero__canvas"
          onClick={onClick}
          role="img"
          aria-label="Particles form a neural network and the DS·AI wordmark. Select an input on the left to change its value."
        />
        <div className="fade herowrap" style={show(ho)}>
          <div className="herowrap__in">
            <h1>
              <span>COEP Tech's data science and AI club.</span>
            </h1>
            <p className="hero__sub">We learn machine learning by building it, together. Since 2018.</p>
            <div className="hero__ctas">
              <Link className="btn" to="#join">
                Join DSAI
              </Link>
              <Link to="#learn">See what we do</Link>
            </div>
            <p className="hero__hint">
              Move your mouse through the noise. Scroll down and watch it train into a neural network.
            </p>
          </div>
        </div>
        <div className="fade hero__net" style={show(netO)}>
          <p>Noise in. Structure out.</p>
          <p>A real network running forward passes. Click an input on the left to change it.</p>
        </div>
        <div className="fade hero__end" style={show(endO)}>
          <p>Every dot here was noise a moment ago.</p>
          <Link className="btn" to="#join" tabIndex={endO > 0 ? 0 : -1}>
            Join DSAI
          </Link>
        </div>
      </div>
    </section>
  );
}
