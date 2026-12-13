import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './About.css';

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const sectionRef = useRef(null);
  const headlineRef = useRef(null);
  const leftColRef = useRef(null);
  const rightColRef = useRef(null);
  const topBarRef = useRef(null);
  const interactiveBgRef = useRef(null);

  // 1. Scroll-driven entrance reveals & smooth mouse spotlight setup
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    // Fast GSAP quickTo setters for 60-120fps buttery mouse spotlight tracking
    const setMaskX = gsap.quickTo(section, '--mouse-x', {
      duration: 0.28,
      ease: 'power2.out',
      unit: 'px',
    });
    const setMaskY = gsap.quickTo(section, '--mouse-y', {
      duration: 0.28,
      ease: 'power2.out',
      unit: 'px',
    });

    const handlePointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      const rect = section.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setMaskX(x);
      setMaskY(y);
    };

    const handlePointerEnter = (e) => {
      if (e.pointerType === 'touch') return;
      gsap.to(section, {
        '--mask-opacity': 1,
        duration: 0.45,
        ease: 'power2.out',
      });
    };

    const handlePointerLeave = (e) => {
      if (e.pointerType === 'touch') return;
      gsap.to(section, {
        '--mask-opacity': 0,
        duration: 0.6,
        ease: 'power2.out',
      });
    };

    section.addEventListener('pointermove', handlePointerMove);
    section.addEventListener('pointerenter', handlePointerEnter);
    section.addEventListener('pointerleave', handlePointerLeave);

    const ctx = gsap.context(() => {
      // 1. Top bar & Header elements reveal
      gsap.fromTo(
        topBarRef.current,
        { opacity: 0, y: -20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        '.about-header-divider',
        { scaleX: 0, transformOrigin: 'left center', opacity: 0 },
        {
          scaleX: 1,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        '.about-bg-circle',
        { opacity: 0, scale: 0.8 },
        {
          opacity: 1,
          scale: 1,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // 2. Headline stroked text reveal
      gsap.fromTo(
        headlineRef.current,
        { opacity: 0, y: 40, letterSpacing: '0.12em' },
        {
          opacity: 1,
          y: 0,
          letterSpacing: '0.04em',
          duration: 1.2,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: headlineRef.current,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // 3. Left column bio reveal
      if (leftColRef.current) {
        gsap.fromTo(
          leftColRef.current.children,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.18,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: leftColRef.current,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 4. Right column specs reveal
      if (rightColRef.current) {
        gsap.fromTo(
          rightColRef.current.querySelectorAll('.about-spec-row'),
          { opacity: 0, x: 25 },
          {
            opacity: 1,
            x: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: rightColRef.current,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 5. Subtle background parallax on scroll
      if (interactiveBgRef.current) {
        gsap.to(interactiveBgRef.current, {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
      }
    }, section);

    return () => {
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerenter', handlePointerEnter);
      section.removeEventListener('pointerleave', handlePointerLeave);
      ctx.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="about-section" id="about">
      {/* Background Dual-Layer Artwork: B&W Base + Mouse Spotlight Colored Reveal */}
      <div ref={interactiveBgRef} className="about-interactive-bg" aria-hidden="true">
        {/* Layer 1: High-contrast Black & White Base (Always visible) */}
        <div className="about-bg-layer about-bg-base" />

        {/* Layer 2: Deep atmospheric scrim for the B&W base */}
        <div className="about-bg-scrim" />

        {/* Layer 3: Vivid Full-Color Image with mouse-following radial spotlight (Above scrim, 100% unmasked actual bright image) */}
        <div className="about-bg-layer about-bg-reveal" />

        {/* Layer 4: Clean subtle boundary rim around cursor spotlight */}
        <div className="about-spotlight-lens" />
      </div>

      {/* Background ambient radial glow */}
      <div className="about-bg-radial" />

      {/* Background outline circle under 02 */}
      <div className="about-bg-circle" />

      {/* Main Container */}
      <div className="about-container">
        {/* Header Block matching Manifesto editorial standard */}
        <div ref={topBarRef} className="about-header-area">
          <div className="about-meta-label">
            <span className="meta-title">— ABOUT</span>
          </div>

          <div className="about-header-right">
            <span className="about-header-num">02</span>
            <span className="about-header-subtext">SO_ WHO STANDS BEFORE YOU?</span>
          </div>
        </div>

        {/* Dotted/Dashed red divider line */}
        <div className="about-header-divider" />

        {/* Hero Outline Headline */}
        <div className="about-headline-wrap">
          <h2 ref={headlineRef} className="about-headline-stroked">
            I AM STILL ALIVE.
          </h2>
        </div>

        {/* Content Body: Two Columns */}
        <div className="about-content-grid">
          {/* Left Column: Bio & Philosophy */}
          <div ref={leftColRef} className="about-left-col">
            <p className="about-lead-text">
              Frontend developer &amp; QA engineer. Based in{' '}
              <span className="about-accent-crimson">andhra pradesh — india.</span>
              <br />
              Spent 2+ years mastering frontend sorcery and modern test automation. Still debugging my life.
            </p>

            <p className="about-philosophy-text">
              I build interfaces the way a sword gets forged — slow,
              <br />
              obsessive, a little dramatic. Motion, pixels, and bulletproof
              <br />
              automated tests nobody notices when they're done right.
            </p>
          </div>

          {/* Right Column: Spec Sheet / Metadata HUD */}
          <div ref={rightColRef} className="about-right-col">
            <div className="about-spec-table">
              <div className="about-spec-row">
                <span className="spec-label">LOCATION</span>
                <span className="spec-value">
                  ANDHRA PRADESH — INDIA
                </span>
              </div>

              <div className="about-spec-row">
                <span className="spec-label">ROLE</span>
                <span className="spec-value">FRONTEND &amp; TEST AUTOMATION</span>
              </div>

              <div className="about-spec-row">
                <span className="spec-label">TOOLING</span>
                <span className="spec-value">PLAYWRIGHT • TYPESCRIPT • REACT</span>
              </div>

              <div className="about-spec-row">
                <span className="spec-label">YEARS</span>
                <span className="spec-value">2+ IN THE CRAFT</span>
              </div>

              <div className="about-spec-row">
                <span className="spec-label">STATUS</span>
                <span className="spec-value status-active">
                  <span className="status-pulse-dot" />
                  AVAILABLE FOR WORK 2026
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
