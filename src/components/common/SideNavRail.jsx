import { useEffect, useState } from 'react';
import { samuraiAudio } from '../../utils/samuraiAudio';
import './SideNavRail.css';

const NAV_CHAPTERS = [
  { id: 'hero', kanji: '零', label: 'HERO' },
  { id: 'manifesto', kanji: '一', label: 'MANIFESTO' },
  { id: 'katana-experience', kanji: '二', label: 'KATANA' },
  { id: 'about', kanji: '三', label: 'ABOUT' },
  { id: 'numbers', kanji: '四', label: 'NUMBERS' },
  { id: 'battle-experience', kanji: '五', label: 'KITSUNE' },
  { id: 'hitomi-experience', kanji: '六', label: 'HITOMI' },
  { id: 'contact', kanji: '七', label: 'CONTACT' },
];

function getSectionWrapper(id) {
  const el = document.getElementById(id);
  if (!el) return null;
  if (el.parentElement && el.parentElement.classList.contains('pin-spacer')) {
    return el.parentElement;
  }
  return el;
}

export default function SideNavRail({ visible = true }) {
  const [activeId, setActiveId] = useState('hero');
  const [hoveredId, setHoveredId] = useState(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Accurate active-section tracking across normal and GSAP-pinned sections
  useEffect(() => {
    let rafPending = false;

    const updateActiveSection = () => {
      rafPending = false;
      const probeY = window.innerHeight * 0.45;
      let current = 'hero';

      for (let i = 0; i < NAV_CHAPTERS.length; i++) {
        const wrapper = getSectionWrapper(NAV_CHAPTERS[i].id);
        if (!wrapper) continue;
        const rect = wrapper.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = NAV_CHAPTERS[i].id;
        }
      }

      setActiveId(current);
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(updateActiveSection);
      }
    };

    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    const unsubscribe = samuraiAudio.subscribe((playing) => {
      setIsMusicPlaying(playing);
    });
    return () => {
      unsubscribe();
      samuraiAudio.stop();
    };
  }, []);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const wrapper = getSectionWrapper(id);
    if (!wrapper) return;
    const top = wrapper.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const handleToggleMusic = () => {
    const playing = samuraiAudio.toggle();
    setIsMusicPlaying(playing);
  };

  const activeChapter = NAV_CHAPTERS.find((c) => c.id === activeId) || NAV_CHAPTERS[0];

  return (
    <aside
      className={`side-nav-rail ${visible ? 'is-visible' : ''}`}
      aria-label="Chapter Navigation & Sound Control"
    >
      {/* Desktop Vertical Kanji Rail */}
      <nav className="side-nav-list">
        {NAV_CHAPTERS.map((item) => {
          const isActive = activeId === item.id;
          const isHovered = hoveredId === item.id;
          const showLabel = isActive || isHovered;

          return (
            <button
              key={item.id}
              type="button"
              className={`side-nav-item ${isActive ? 'is-active' : ''} ${isHovered ? 'is-hovered' : ''}`}
              onClick={() => scrollToSection(item.id)}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              aria-label={`Jump to ${item.label}`}
              aria-current={isActive ? 'location' : undefined}
            >
              <span className="side-nav-kanji">{item.kanji}</span>
              <span className={`side-nav-label ${showLabel ? 'show' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Mobile & Tablet Compact Popover Chapter Drawer */}
      {mobileMenuOpen && (
        <nav className="mobile-nav-drawer" aria-label="Mobile Chapter Selector">
          {NAV_CHAPTERS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`mobile-nav-item ${isActive ? 'is-active' : ''}`}
                onClick={() => scrollToSection(item.id)}
              >
                <span className="mobile-nav-kanji">{item.kanji}</span>
                <span className="mobile-nav-label">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Bottom Controls Row (Audio Toggle + Mobile Chapter Trigger) */}
      <div className="side-nav-bottom-controls">
        <div className="side-nav-audio-wrap">
          <button
            type="button"
            className={`side-nav-audio-btn ${isMusicPlaying ? 'is-playing' : ''}`}
            onClick={handleToggleMusic}
            aria-label={isMusicPlaying ? 'Pause ambient soundtrack' : 'Play ambient soundtrack'}
            title={isMusicPlaying ? 'Mute Ambient Sound' : 'Play Samurai Ambient Sound'}
          >
            {isMusicPlaying ? (
              <svg className="side-audio-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fillOpacity="0.22" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg className="side-audio-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" opacity="0.45" />
                <line x1="22" y1="9" x2="16" y2="15" stroke="#ff2038" strokeWidth="1.8" />
                <line x1="16" y1="9" x2="22" y2="15" stroke="#ff2038" strokeWidth="1.8" />
              </svg>
            )}
          </button>
        </div>

        <button
          type="button"
          className={`mobile-nav-pill ${mobileMenuOpen ? 'is-open' : ''}`}
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-expanded={mobileMenuOpen}
          aria-label="Open chapter navigation"
        >
          <span className="mobile-pill-kanji">{activeChapter.kanji}</span>
          <span className="mobile-pill-label">{activeChapter.label}</span>
          <span className="mobile-pill-caret" aria-hidden="true">{mobileMenuOpen ? '▾' : '▴'}</span>
        </button>
      </div>
    </aside>
  );
}
