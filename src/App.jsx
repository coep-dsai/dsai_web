import { About } from './components/About';
import { Faq } from './components/Faq';
import { Fields } from './components/Fields';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Join } from './components/Join';
import { LearningPath } from './components/LearningPath';
import { Playground } from './components/Playground';
import { Projects } from './components/Projects';
import { Stats } from './components/Stats';
import { Team } from './components/Team';

export function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Stats />
        <About />
        <LearningPath />
        <Fields />
        <Playground />
        <Projects />
        <Team />
        <Faq />
        <Join />
      </main>
      <Footer />
    </>
  );
}
