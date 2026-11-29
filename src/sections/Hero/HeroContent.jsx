import React from 'react';

export default function HeroContent() {
  return (
    <div className="hero-content-inner">
      <div className="hero-main">
        {/* Subtle Scroll Indicator */}
        <div className="hero-scroll-cue">
          <span className="scroll-text">SCROLL</span>
          <div className="scroll-track">
            <div className="scroll-bullet" />
          </div>
        </div>
      </div>
    </div>
  );
}
