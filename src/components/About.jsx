import { MISSION, VISION } from '../config/content';

export function About() {
  return (
    <div className="wrap about" id="about">
      <section aria-labelledby="vision-h">
        <h2 className="h2" id="vision-h">Our Vision</h2>
        <ol>
          {VISION.map((point) => <li key={point}>{point}</li>)}
        </ol>
      </section>
      <section aria-labelledby="mission-h">
        <h2 className="h2" id="mission-h">Our Mission</h2>
        <p>{MISSION.intro}</p>
        <ol>
          {MISSION.objectives.map((point) => <li key={point}>{point}</li>)}
        </ol>
      </section>
    </div>
  );
}
