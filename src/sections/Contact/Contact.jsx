import React from 'react';
import AuroraCanvas from './AuroraCanvas';
import BookingCalendar from './BookingCalendar';
import './Contact.css';

const MARQUEE_TRACK_1 = [
  'SEIZE THE MOMENTUM',
  '瞬息万変',
  'ARCHITECT THE UNSEEN',
  '刻一刻',
  'CODE BECOMES ART',
  '技と心',
  'VELOCITY AT 60FPS',
];

const MARQUEE_TRACK_2 = [
  'WHERE CRAFT MEETS CODE',
  '改善は進歩',
  'UNYIELDING QUALITY',
  '百戦錬磨',
  'E2E PLAYWRIGHT RIGOR',
  '一意専心',
  'FRONTEND SORCERY',
];

export default function Contact() {
  const scrollToBooking = () => {
    const el = document.getElementById('dialogue-stage');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="contact-wrapper" id="contact">
      {/* ── Transition Ribbon / Marquee Strips ── */}
      <section className="marquee-ribbon-section" aria-label="Transition Ribbon">
        {/* Opposing infinite scrolling typography ribbons */}
        <div className="marquee-ribbon-container">
          {/* Track 1: Moving Left */}
          <div className="marquee-track marquee-track-left">
            <div className="marquee-content">
              {MARQUEE_TRACK_1.concat(MARQUEE_TRACK_1).map((item, idx) => (
                <span key={`t1-${idx}`} className="marquee-item">
                  <span className="marquee-text">{item}</span>
                  <span className="marquee-separator">✦</span>
                </span>
              ))}
            </div>
          </div>

          {/* Track 2: Moving Right */}
          <div className="marquee-track marquee-track-right">
            <div className="marquee-content marquee-content-reverse">
              {MARQUEE_TRACK_2.concat(MARQUEE_TRACK_2).map((item, idx) => (
                <span key={`t2-${idx}`} className="marquee-item marquee-item-outline">
                  <span className="marquee-text">{item}</span>
                  <span className="marquee-separator">✦</span>
                </span>
              ))}
            </div>
          </div>

          {/* Center Crimson Call-To-Action Pill Button */}
          <div className="marquee-cta-anchor">
            <button
              type="button"
              className="marquee-cta-pill"
              onClick={scrollToBooking}
            >
              <span>Are you ready to architect something extraordinary?</span>
              <span className="cta-arrow">↗</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── Main Contact & Booking Section (06) ── */}
      <section className="dialogue-section" id="dialogue-stage">
        {/* Undulating Crimson Aurora Wave Canvas */}
        <AuroraCanvas />

        <div className="dialogue-container">
          {/* Unified Section 06 Header System */}
          <div className="dialogue-header-wrapper">
            <div className="dialogue-header-area">
              <div className="dialogue-meta-label">
                <span className="dialogue-kanji-badge">約</span>
                <span className="dialogue-meta-title">BOOK A DIALOGUE</span>
              </div>

              <div className="dialogue-header-right">
                <span className="dialogue-header-num">06</span>
                <span className="dialogue-header-subtext">SCHEDULE A SESSION</span>
              </div>
            </div>

            {/* Dotted horizontal red divider line */}
            <div className="dialogue-header-divider" />
          </div>

          {/* Outline circle under 06 */}
          <div className="dialogue-bg-circle" />

          {/* Editorial Headline & Subtitle */}
          <div className="dialogue-hero-block">
            <h2 className="dialogue-headline">
              LET’S FORGE<br />SOMETHING EXTRAORDINARY.
            </h2>
            <p className="dialogue-subline">
              Pick a slot below — zero back-and-forth emails. Whether it’s high-velocity frontend architecture,
              Playwright E2E automation, or turning bold vision into production reality.
            </p>
          </div>

          {/* Interactive Scheduling Calendar Widget */}
          <div className="dialogue-calendar-wrap">
            <BookingCalendar />
          </div>

          {/* Direct Channels (The Old-Fashioned Way) */}
          <div className="direct-channels-block">
            <div className="direct-channels-header">
              <span className="channels-kanji">連絡</span>
              <span className="channels-title">OR REACH OUT THE OLD-FASHIONED WAY</span>
            </div>

            <div className="direct-channels-list">
              {/* Row 1: Email */}
              <a
                href="mailto:bhanusaiyarasu07@gmail.com"
                className="channel-row"
              >
                <span className="channel-label">EMAIL</span>
                <span className="channel-value channel-value-email">bhanusaiyarasu07@gmail.com</span>
                <span className="channel-arrow">↗</span>
              </a>

              {/* Row 2: LinkedIn */}
              <a
                href="https://linkedin.com/in/bhanusaiyarasu"
                target="_blank"
                rel="noopener noreferrer"
                className="channel-row"
              >
                <span className="channel-label">LINKEDIN</span>
                <span className="channel-desc">Professional DMs welcome. Exploring technical synergy &amp; collaborations.</span>
                <span className="channel-arrow">↗</span>
              </a>

              {/* Row 3: GitHub */}
              <a
                href="https://github.com/bhanusaiyarasu"
                target="_blank"
                rel="noopener noreferrer"
                className="channel-row"
              >
                <span className="channel-label">GITHUB</span>
                <span className="channel-desc">Open source, Playwright test suites &amp; production architecture.</span>
                <span className="channel-arrow">↗</span>
              </a>

              {/* Row 4: Cyvoryx (Freelance Platform) */}
              <a
                href="https://cyvoryx.onrender.com"
                target="_blank"
                rel="noopener noreferrer"
                className="channel-row"
              >
                <span className="channel-label">CYVORYX</span>
                <span className="channel-desc">Freelance engineering platform. Crafting bespoke digital experiences.</span>
                <span className="channel-arrow">↗</span>
              </a>
            </div>
          </div>

          {/* Minimalist Footer */}
          <footer className="contact-footer">
            <div className="footer-left">
              <span>Y. BHANU SAI &nbsp;·&nbsp; 永続 &nbsp;·&nbsp; © 2026</span>
            </div>
            <div className="footer-right">
              <span>FRONTEND SORCERY &nbsp;·&nbsp; ARCHITECTED FOR 60FPS</span>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
}
