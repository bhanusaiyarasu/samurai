import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Header from './components/common/Header';
import SideNavRail from './components/common/SideNavRail';
import OpeningCard from './sections/OpeningCard/OpeningCard';
import Hero from './sections/Hero/Hero';
import Manifesto from './sections/Manifesto/Manifesto';
import KatanaExperience from './sections/KatanaExperience/KatanaExperience';
import About from './sections/About/About';
import ByTheNumbers from './sections/ByTheNumbers/ByTheNumbers';
import BattleExperience from './sections/BattleExperience/BattleExperience';
import HitomiExperience from './sections/HitomiExperience/HitomiExperience';
import Contact from './sections/Contact/Contact';

gsap.registerPlugin(ScrollTrigger);
// Prevent iOS/Android URL bar show/hide resize events from tearing down & lagging pinned ScrollTriggers
ScrollTrigger.config({ ignoreMobileResize: true });

function App() {
  const [introStartedExit, setIntroStartedExit] = useState(false);
  const [introRemoved, setIntroRemoved] = useState(false);

  // Recalculate ScrollTrigger positions once after below-the-fold sections mount & curtain removes
  useEffect(() => {
    if (!introStartedExit) return;
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    return () => window.clearTimeout(id);
  }, [introStartedExit]);

  return (
    <>
      {!introRemoved && (
        <OpeningCard
          onRevealStart={() => setIntroStartedExit(true)}
          onComplete={() => setIntroRemoved(true)}
        />
      )}
      <Header />
      <SideNavRail visible={introStartedExit} />
      <main>
        <Hero introReady={introStartedExit} />
        {introStartedExit && (
          <>
            <Manifesto />
            <KatanaExperience />
            <About />
            <ByTheNumbers />
            <BattleExperience />
            <HitomiExperience />
            <Contact />
          </>
        )}
      </main>
    </>
  );
}

export default App;
