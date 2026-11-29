import React from 'react';
import Header from './components/common/Header';
import Hero from './sections/Hero/Hero';
import Manifesto from './sections/Manifesto/Manifesto';
import KatanaExperience from './sections/KatanaExperience/KatanaExperience';
import About from './sections/About/About';
import ByTheNumbers from './sections/ByTheNumbers/ByTheNumbers';
import BattleExperience from './sections/BattleExperience/BattleExperience';
import HitomiExperience from './sections/HitomiExperience/HitomiExperience';
import Contact from './sections/Contact/Contact';

function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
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
