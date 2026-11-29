import React from 'react';
import Magnet from '../ui/Magnet';

export default function Header() {
  return (
    <header className="global-header">
      <div className="header-inner container">
        {/* Left: Dragon Monogram Branding Logo */}
        <div className="header-logo">
          <Magnet range={40} strength={10}>
            <a href="#hero" className="logo-link" aria-label="Bhanu Sai Home">
              <div className="logo-emblem-wrap">
                <img
                  src="/bs_dragon_duotone.png"
                  alt="BS Dragon Logo Emblem"
                  className="logo-emblem-img"
                />
                <div className="logo-emblem-glow" aria-hidden="true" />
              </div>
              <div className="logo-text-group">
                <span className="logo-name">BHANU SAI</span>
                <span className="logo-kanji-sub">暁の侍</span>
              </div>
            </a>
          </Magnet>
        </div>
      </div>
    </header>
  );
}
