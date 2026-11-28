import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './BattleExperience.css';

gsap.registerPlugin(ScrollTrigger);

// 150 frames from frame_0001.webp to frame_0150.webp (Extracted from 4K Kitsune Video at 1080p)
const START_FRAME = 1;
const END_FRAME = 150;
const TOTAL_FRAMES = END_FRAME - START_FRAME + 1; // 150

const getFramePath = (index) => {
  const frameNum = START_FRAME + index;
  const pad = String(frameNum).padStart(4, '0');
  return `/kitsune_frames/frame_${pad}.webp`;
};

// 4 Movements structured around the user's Frontend & Automation mastery
const KITSUNE_MOVEMENTS = [
  {
    id: 1,
    layout: 'headline-left', // Left: Stamp & Headline, Right: Body
    stamp: '智',
    subtitle: 'CHI · INTENT & STRUCTURE',
    headline: ['READ THE', 'UNWRITTEN.'],
    body: [
      'Intent first, markup second.',
      'I translate raw vision into living code —',
      'every pixel intentional, every rhythm unbroken.',
    ],
  },
  {
    id: 2,
    layout: 'headline-left', // Left: Stamp & Headline, Right: Body
    stamp: '霊',
    subtitle: 'REI · THE PLAYWRIGHT FLAME',
    headline: ['LIGHT THE', 'CORRIDOR.'],
    body: [
      'Debugging isn’t guessing.',
      'I walk the DOM with Playwright and TypeScript —',
      'until every edge case and regression has nowhere left to hide.',
    ],
  },
  {
    id: 3,
    layout: 'headline-right', // Left: Body, Right: Stamp & Headline
    stamp: '神',
    subtitle: 'SHIN · BETWEEN WORLDS',
    headline: ['CARRY IT', 'ACROSS.'],
    body: [
      'From Figma specs to verified pull request.',
      'Founder vision brought to rock-solid production —',
      'without dropping a single pixel or 60fps frame.',
    ],
  },
  {
    id: 4,
    layout: 'headline-right', // Left: Stack/Body, Right: Stamp & Headline
    stamp: '九',
    subtitle: 'KYU · HARMONIZED ARSENAL',
    headline: ['NINE TAILS,', 'ONE BLADE.'],
    body: [
      'React · TypeScript · Playwright · CSS Architecture.',
      'Frontend Sorcery · E2E Automation · DX · Speed.',
      '2+ years honed in the fire — every discipline earned.',
    ],
  },
];

export default function BattleExperience() {
  const containerRef = useRef(null);
  const pinTargetRef = useRef(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);

  // Animation interpolation refs
  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);
  const rafIdRef = useRef(null);

  // Cards refs for 4 movements scroll scrub animation
  const m1LeftRef = useRef(null);
  const m1RightRef = useRef(null);
  const m2LeftRef = useRef(null);
  const m2RightRef = useRef(null);
  const m3LeftRef = useRef(null);
  const m3RightRef = useRef(null);
  const m4LeftRef = useRef(null);
  const m4RightRef = useRef(null);

  // 1. High-Performance Frame Preloading into Memory
  useEffect(() => {
    let loadedCount = 0;
    const images = [];

    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFramePath(i);
      img.onload = () => {
        loadedCount++;
      };
      images.push(img);
    }

    imagesRef.current = images;

    return () => {
      images.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
      imagesRef.current = [];
    };
  }, []);

  // 2. High-DPI Canvas Draw with Aspect Ratio Preservation
  const drawFrame = (frameIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const safeIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(frameIndex)));
    const img = imagesRef.current[safeIndex];

    if (img && img.complete && img.naturalWidth !== 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const imgW = img.naturalWidth || 1920;
      const imgH = img.naturalHeight || 1080;
      const imgRatio = imgW / imgH;
      const canvasRatio = w / h;

      // Full bleed 100vw x 100vh COVER math (Zero blank bars or side cutoffs)
      let drawW, drawH;
      if (canvasRatio > imgRatio) {
        drawW = w;
        drawH = w / imgRatio;
      } else {
        drawH = h;
        drawW = h * imgRatio;
      }

      const drawX = (w - drawW) / 2;
      const drawY = (h - drawH) / 2;

      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    }

    ctx.restore();
  };

  // 3. Smooth Lerp Loop (Decoupled RAF for 60-120fps scrubbing)
  useEffect(() => {
    let lastRenderedFrame = -1;

    const tick = () => {
      const diff = targetFrameRef.current - currentFrameRef.current;
      if (Math.abs(diff) > 0.005) {
        currentFrameRef.current += diff * 0.28; // Responsive inertial smoothing
      } else {
        currentFrameRef.current = targetFrameRef.current;
      }

      const rounded = Math.round(currentFrameRef.current);
      if (rounded !== lastRenderedFrame) {
        drawFrame(currentFrameRef.current);
        lastRenderedFrame = rounded;
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  // 4. GSAP Timeline: Pinning + Frame Scrubbing + 4 Alternating Movements
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinTargetRef.current,
          start: 'top top',
          end: '+=340%', // Ample distance for all 4 movements
          pin: true,
          scrub: 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            targetFrameRef.current = self.progress * (TOTAL_FRAMES - 1);
          },
        },
      });

      // Initially hide all 4 movement cards
      gsap.set(
        [
          m1LeftRef.current,
          m1RightRef.current,
          m2LeftRef.current,
          m2RightRef.current,
          m3LeftRef.current,
          m3RightRef.current,
          m4LeftRef.current,
          m4RightRef.current,
        ],
        {
          opacity: 0,
          y: 40,
        }
      );

      // --- MOVEMENT 1 (0.02 - 0.22: SOU / FORGE THE INVISIBLE) ---
      tl.to([m1LeftRef.current, m1RightRef.current], {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.06,
        ease: 'power2.out',
      }, 0.02);

      tl.to(m1LeftRef.current, {
        opacity: 0,
        x: -90,
        y: -70,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.18);
      tl.to(m1RightRef.current, {
        opacity: 0,
        x: 90,
        y: -70,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.18);

      // --- MOVEMENT 2 (0.26 - 0.46: HOMURA / HUNT IN THE SHADOWS) ---
      tl.to([m2LeftRef.current, m2RightRef.current], {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.06,
        ease: 'power2.out',
      }, 0.26);

      tl.to(m2LeftRef.current, {
        opacity: 0,
        x: -90,
        y: -70,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.42);
      tl.to(m2RightRef.current, {
        opacity: 0,
        x: 90,
        y: -70,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.42);

      // --- MOVEMENT 3 (0.50 - 0.70: WATARI / BRIDGE BOTH REALMS) ---
      tl.to([m3LeftRef.current, m3RightRef.current], {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.06,
        ease: 'power2.out',
      }, 0.50);

      tl.to(m3LeftRef.current, {
        opacity: 0,
        x: -90,
        y: -70,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.66);
      tl.to(m3RightRef.current, {
        opacity: 0,
        x: 90,
        y: -70,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.66);

      // --- MOVEMENT 4 (0.74 - 0.96: KYU / NINE WEAPONS, ONE STRIKE) ---
      tl.to([m4LeftRef.current, m4RightRef.current], {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.06,
        ease: 'power2.out',
      }, 0.74);

      tl.to(m4LeftRef.current, {
        opacity: 0,
        x: -90,
        y: -70,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.92);
      tl.to(m4RightRef.current, {
        opacity: 0,
        x: 90,
        y: -70,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.92);

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="battle-experience-section" id="battle-experience">
      {/* Pinned Cinematic Stage */}
      <div ref={pinTargetRef} className="battle-pin-stage">
        {/* Background Atmospheric Red Glow */}
        <div className="battle-ambient-glow" />

        {/* Consistent Section Header (Matching Manifesto & About standard) */}
        <div className="battle-header-wrapper">
          <div className="battle-header-area">
            <div className="battle-meta-label">
              <span className="meta-title">— KITSUNE</span>
            </div>

            <div className="battle-header-right">
              <span className="battle-header-num">04</span>
              <span className="battle-header-subtext">HOW I WORK — IN FOUR MOVEMENTS</span>
            </div>
          </div>

          {/* Dotted header divider */}
          <div className="battle-header-divider" />
        </div>

        {/* Outline circle under 03 */}
        <div className="battle-bg-circle" />

        {/* Center Canvas Stage (The Kitsune video in the middle) */}
        <div className="battle-canvas-wrapper">
          <canvas ref={canvasRef} className="battle-frame-canvas" />
        </div>

        {/* Left Side Text Cards (Disappearing Up-Left) */}
        <div className="battle-text-column battle-text-left">
          {/* Movement 1 Left (Stamp & Headline) */}
          <div ref={m1LeftRef} className="battle-card battle-card-left">
            <div className="battle-stamp-wrap">
              <span className="battle-stamp-box">{KITSUNE_MOVEMENTS[0].stamp}</span>
              <span className="battle-stamp-sub">{KITSUNE_MOVEMENTS[0].subtitle}</span>
            </div>
            <h3 className="battle-movement-headline">
              {KITSUNE_MOVEMENTS[0].headline.map((line, i) => (
                <span key={i} className="headline-line">{line}<br /></span>
              ))}
            </h3>
          </div>

          {/* Movement 2 Left (Stamp & Headline) */}
          <div ref={m2LeftRef} className="battle-card battle-card-left">
            <div className="battle-stamp-wrap">
              <span className="battle-stamp-box">{KITSUNE_MOVEMENTS[1].stamp}</span>
              <span className="battle-stamp-sub">{KITSUNE_MOVEMENTS[1].subtitle}</span>
            </div>
            <h3 className="battle-movement-headline">
              {KITSUNE_MOVEMENTS[1].headline.map((line, i) => (
                <span key={i} className="headline-line">{line}<br /></span>
              ))}
            </h3>
          </div>

          {/* Movement 3 Left (Body Prose) */}
          <div ref={m3LeftRef} className="battle-card battle-card-left">
            <p className="battle-movement-body">
              {KITSUNE_MOVEMENTS[2].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>

          {/* Movement 4 Left (Arsenal Stack Prose) */}
          <div ref={m4LeftRef} className="battle-card battle-card-left">
            <p className="battle-movement-body">
              {KITSUNE_MOVEMENTS[3].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>
        </div>

        {/* Right Side Text Cards (Disappearing Up-Right) */}
        <div className="battle-text-column battle-text-right">
          {/* Movement 1 Right (Body Prose) */}
          <div ref={m1RightRef} className="battle-card battle-card-right">
            <p className="battle-movement-body">
              {KITSUNE_MOVEMENTS[0].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>

          {/* Movement 2 Right (Body Prose) */}
          <div ref={m2RightRef} className="battle-card battle-card-right">
            <p className="battle-movement-body">
              {KITSUNE_MOVEMENTS[1].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>

          {/* Movement 3 Right (Stamp & Headline) */}
          <div ref={m3RightRef} className="battle-card battle-card-right">
            <div className="battle-stamp-wrap battle-stamp-right">
              <span className="battle-stamp-box">{KITSUNE_MOVEMENTS[2].stamp}</span>
              <span className="battle-stamp-sub">{KITSUNE_MOVEMENTS[2].subtitle}</span>
            </div>
            <h3 className="battle-movement-headline battle-headline-right">
              {KITSUNE_MOVEMENTS[2].headline.map((line, i) => (
                <span key={i} className="headline-line">{line}<br /></span>
              ))}
            </h3>
          </div>

          {/* Movement 4 Right (Stamp & Headline) */}
          <div ref={m4RightRef} className="battle-card battle-card-right">
            <div className="battle-stamp-wrap battle-stamp-right">
              <span className="battle-stamp-box">{KITSUNE_MOVEMENTS[3].stamp}</span>
              <span className="battle-stamp-sub">{KITSUNE_MOVEMENTS[3].subtitle}</span>
            </div>
            <h3 className="battle-movement-headline battle-headline-right">
              {KITSUNE_MOVEMENTS[3].headline.map((line, i) => (
                <span key={i} className="headline-line">{line}<br /></span>
              ))}
            </h3>
          </div>
        </div>

        {/* Edge Vignettes for Seamless Transitions */}
        <div className="battle-vignette-top" />
        <div className="battle-vignette-bottom" />
      </div>
    </section>
  );
}
