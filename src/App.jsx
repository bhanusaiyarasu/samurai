import { useState } from 'react';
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

function App() {
  const [introStartedExit, setIntroStartedExit] = useState(false);
  const [introRemoved, setIntroRemoved] = useState(false);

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
        <Manifesto />
        <KatanaExperience />
        <About />
        <ByTheNumbers />
        <BattleExperience />
        <HitomiExperience />
        <Contact />
      </main>
    </>
  );
}

export default App;
