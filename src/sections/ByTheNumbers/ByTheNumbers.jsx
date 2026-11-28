import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ByTheNumbers.css';

gsap.registerPlugin(ScrollTrigger);

export default function ByTheNumbers() {
  const containerRef = useRef(null);
  const topBarRef = useRef(null);

  const num1Ref = useRef(null);
  const num2Ref = useRef(null);
  const num3Ref = useRef(null);
  const infinityRef = useRef(null);

  // Default active highlight on column 3 (index 2) matching reference screenshot
  const [activeCol, setActiveCol] = useState(2);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const container = containerRef.current;
      const countObj = { n1: 0, n2: 0, n3: 0 };

      // Natural scroll-driven timeline without pinning
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top 85%', // Begins theme transition as section enters lower viewport
          end: 'bottom 15%', // Completes dark handoff as section exits upper viewport
          scrub: 1.2, // Smooth scroll-linked scrub
          invalidateOnRefresh: true,
        },
      });

      // 1. Initial State: Dark Obsidian Mode (#060607)
      // 2. Smoothly transition into Warm Japanese Light Mode as user scrolls down (0.0 -> 0.32)
      tl.to(
        container,
        {
          '--btn-bg': '#f7f4ee',
          '--btn-text': '#0c0c10',
          '--btn-sub': '#5e5e68',
          '--btn-border': 'rgba(0, 0, 0, 0.09)',
          '--btn-wave-opacity': 0.12,
          '--btn-wave-color': 'rgba(0, 0, 0, 0.3)',
          '--btn-num-stroke': 'rgba(0, 0, 0, 0.06)',
          '--btn-meta-color': 'rgba(0, 0, 0, 0.55)',
          '--btn-circle-border': 'rgba(243, 22, 41, 0.24)',
          duration: 0.32,
          ease: 'power2.inOut',
        },
        0.0
      );

      // 3. Dynamic Number Count-Up from 0 to targets as user scrolls through (0.10 -> 0.58)
      tl.to(
        countObj,
        {
          n1: 2,
          n2: 100,
          n3: 10,
          duration: 0.48,
          ease: 'power1.out',
          onUpdate: () => {
            if (num1Ref.current) num1Ref.current.textContent = Math.round(countObj.n1);
            if (num2Ref.current) num2Ref.current.textContent = Math.round(countObj.n2);
            if (num3Ref.current) num3Ref.current.textContent = Math.round(countObj.n3);
          },
        },
        0.10
      );

      // Pulse infinity icon
      tl.fromTo(
        infinityRef.current,
        { scale: 0.72, opacity: 0.4 },
        { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.5)' },
        0.18
      );

      // 4. Plateau: Holds in Warm Light Mode with complete figures (0.32 -> 0.72)

      // 5. Smoothly transition from Light Mode back to Dark Obsidian Mode before Kitsune (0.74 -> 1.0)
      tl.to(
        container,
        {
          '--btn-bg': '#060607',
          '--btn-text': '#ededed',
          '--btn-sub': '#8e8e98',
          '--btn-border': 'rgba(255, 255, 255, 0.08)',
          '--btn-wave-opacity': 0.035,
          '--btn-wave-color': 'rgba(255, 255, 255, 0.2)',
          '--btn-num-stroke': 'rgba(255, 255, 255, 0.035)',
          '--btn-meta-color': 'rgba(255, 255, 255, 0.4)',
          '--btn-circle-border': 'rgba(243, 22, 41, 0.16)',
          duration: 0.26,
          ease: 'power2.inOut',
        },
        0.74
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="btn-section" id="numbers">
      {/* Header Block matching Manifesto & About layout */}
      <div className="btn-header-wrapper">
        <div ref={topBarRef} className="btn-header-area">
          <div className="btn-meta-label">
            <span className="btn-kanji-badge">数字</span>
            <span className="btn-meta-title">BY THE NUMBERS</span>
          </div>

          <div className="btn-header-right">
            <span className="btn-header-num">03</span>
            <span className="btn-header-subtext">TALLIED SO FAR</span>
          </div>
        </div>

        {/* Dotted/dashed horizontal red divider line */}
        <div className="btn-header-divider" />
      </div>

      {/* Outline circle under 03 */}
      <div className="btn-bg-circle" />

      {/* Main Content Area */}
      <div className="btn-content-container">
        {/* Traditional Seigaiha Concentric Arc Wave Pattern */}
        <div className="btn-waves-pattern" aria-hidden="true">
          <svg className="btn-waves-svg" width="100%" height="40" preserveAspectRatio="none">
            <defs>
              <pattern id="seigaiha-pattern" width="60" height="30" patternUnits="userSpaceOnUse">
                <path
                  d="M 0 30 A 30 30 0 0 1 60 30 M 5 30 A 25 25 0 0 1 55 30 M 10 30 A 20 20 0 0 1 50 30 M 15 30 A 15 15 0 0 1 45 30 M 20 30 A 10 10 0 0 1 40 30 M 25 30 A 5 5 0 0 1 35 30"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <path
                  d="M 30 15 A 30 30 0 0 1 90 15 M 35 15 A 25 25 0 0 1 85 15 M 40 15 A 20 20 0 0 1 80 15 M 45 15 A 15 15 0 0 1 75 15 M 50 15 A 10 10 0 0 1 70 15 M 55 15 A 5 5 0 0 1 65 15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <path
                  d="M -30 15 A 30 30 0 0 1 30 15 M -25 15 A 25 25 0 0 1 25 15 M -20 15 A 20 20 0 0 1 20 15 M -15 15 A 15 15 0 0 1 15 15 M -10 15 A 10 10 0 0 1 10 15 M -5 15 A 5 5 0 0 1 5 15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#seigaiha-pattern)" />
          </svg>
        </div>

        {/* 4 Metrics Columns Grid */}
        <div className="btn-grid">
          {/* Column 1 */}
          <div
            className={`btn-col ${activeCol === 0 ? 'active' : ''}`}
            onMouseEnter={() => setActiveCol(0)}
          >
            <div className="btn-num-wrap">
              <span ref={num1Ref} className="btn-metric-num">
                0
              </span>
              <span className="btn-metric-plus">+</span>
            </div>
            <h4 className="btn-metric-title">Years of Frontend Sorcery</h4>
            <p className="btn-metric-sub">Transforming pixels into living motion.</p>
            <div className="btn-active-bar" />
          </div>

          {/* Column 2 */}
          <div
            className={`btn-col ${activeCol === 1 ? 'active' : ''}`}
            onMouseEnter={() => setActiveCol(1)}
          >
            <div className="btn-num-wrap">
              <span ref={num2Ref} className="btn-metric-num">
                0
              </span>
              <span className="btn-metric-plus">+</span>
            </div>
            <h4 className="btn-metric-title">Automated Playwright Tests</h4>
            <p className="btn-metric-sub">Hunting regressions with TypeScript rigor.</p>
            <div className="btn-active-bar" />
          </div>

          {/* Column 3 */}
          <div
            className={`btn-col ${activeCol === 2 ? 'active' : ''}`}
            onMouseEnter={() => setActiveCol(2)}
          >
            <div className="btn-num-wrap">
              <span ref={num3Ref} className="btn-metric-num">
                0
              </span>
              <span className="btn-metric-plus">+</span>
            </div>
            <h4 className="btn-metric-title">Production Projects Built</h4>
            <p className="btn-metric-sub">Turning ideas into rock-solid reality.</p>
            <div className="btn-active-bar" />
          </div>

          {/* Column 4 */}
          <div
            className={`btn-col ${activeCol === 3 ? 'active' : ''}`}
            onMouseEnter={() => setActiveCol(3)}
          >
            <div className="btn-num-wrap">
              <span ref={infinityRef} className="btn-metric-infinity">
                ∞
              </span>
            </div>
            <h4 className="btn-metric-title">Cups of Coffee</h4>
            <p className="btn-metric-sub">Fueled by caffeine &amp; creativity.</p>
            <div className="btn-active-bar" />
          </div>
        </div>
      </div>
    </section>
  );
}
