import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './HitomiExperience.css';

gsap.registerPlugin(ScrollTrigger);

// 150 frames extracted from 4K eye video at 1080p
const START_FRAME = 1;
const END_FRAME = 150;
const TOTAL_FRAMES = END_FRAME - START_FRAME + 1; // 150

const getFramePath = (index) => {
  const frameNum = START_FRAME + index;
  const pad = String(frameNum).padStart(4, '0');
  return `/hitomi_frames/frame_${pad}.webp`;
};

// 4 Movements: Reflections & Inspirations behind the craft
const HITOMI_MOVEMENTS = [
  {
    id: 1,
    layout: 'headline-left', // Left: Stamp & Headline, Right: Body
    stamp: '映',
    subtitle: 'UTSU · REFLECTION',
    headline: ['EVERY PIXEL', 'ETCHED.'],
    body: [
      'Every site I’ve inspected,',
      'every motion curve I’ve paused —',
      'the eye captures what the soul seeks.',
    ],
  },
  {
    id: 2,
    layout: 'headline-right', // Left: Body, Right: Stamp & Headline
    stamp: '観',
    subtitle: 'KAN · DECONSTRUCTION',
    headline: ['STUDY THE', 'MASTERS.'],
    body: [
      'Awwwards · GitHub · Modern Web.',
      'Linear · Emil Kowalski · Paco Coursey.',
      'Studying how true velocity moves at 60fps.',
    ],
  },
  {
    id: 3,
    layout: 'headline-left', // Left: Stamp & Headline, Right: Body
    stamp: '蔵',
    subtitle: 'KURA · MENTAL VAULT',
    headline: ['AN ARCHIVE', 'OF INTENT.'],
    body: [
      'Micro-interactions carefully dissected.',
      'Spring physics and easing curves stolen with the eyes.',
      'Quiet details, archived for battle.',
    ],
  },
  {
    id: 4,
    layout: 'headline-right', // Left: Stack/Body, Right: Stamp & Headline
    stamp: '創',
    subtitle: 'SOU · LIVING SYNTHESIS',
    headline: ['NOW I', 'FORGE MINE.'],
    body: [
      'Everything absorbed returns as code —',
      'forged in React, verified in Playwright,',
      'shipped with velocity and soul.',
    ],
  },
];

export default function HitomiExperience() {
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
        // Render first frame immediately once loaded
        if (loadedCount === 1 && currentFrameRef.current === 0) {
          drawFrame(0);
        }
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

  // 2. High-DPI Canvas Draw with Aspect Ratio Preservation (Full bleed cover)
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

      // Full bleed 100vw x 100vh COVER math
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
        currentFrameRef.current += diff * 0.28;
      } else {
        currentFrameRef.current = targetFrameRef.current;
      }

      const rounded = Math.round(currentFrameRef.current);
      if (rounded !== lastRenderedFrame) {
        lastRenderedFrame = rounded;
        drawFrame(rounded);
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);

    const handleResize = () => {
      drawFrame(currentFrameRef.current);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // 4. GSAP ScrollTrigger Scrubbing with Bottom-to-Up Reveal & Float-Up Disappear
  useEffect(() => {
    const ctx = gsap.context(() => {
      const allCards = [
        m1LeftRef.current,
        m1RightRef.current,
        m2LeftRef.current,
        m2RightRef.current,
        m3LeftRef.current,
        m3RightRef.current,
        m4LeftRef.current,
        m4RightRef.current,
      ];

      // Initial state: hidden below with blur
      gsap.set(allCards, {
        opacity: 0,
        y: 75,
        filter: 'blur(10px)',
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=400%',
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          onUpdate: (self) => {
            targetFrameRef.current = self.progress * (TOTAL_FRAMES - 1);
          },
        },
      });

      // --- MOVEMENT 1 (0.00 - 0.22: UTSU / EVERY PIXEL ETCHED) ---
      // Reveal: enters from bottom (y: 60 -> 0)
      tl.fromTo([m1LeftRef.current, m1RightRef.current], {
        opacity: 0,
        y: 60,
        filter: 'blur(8px)',
      }, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.05,
        ease: 'power2.out',
      }, 0.00);

      // Disappear: floats up and fades (y: 0 -> -60)
      tl.to(m1LeftRef.current, {
        opacity: 0,
        x: -20,
        y: -60,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.18);
      tl.to(m1RightRef.current, {
        opacity: 0,
        x: 20,
        y: -60,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.18);

      // --- MOVEMENT 2 (0.26 - 0.46: KAN / STUDY THE MASTERS) ---
      // Reveal from bottom
      tl.to([m2LeftRef.current, m2RightRef.current], {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.05,
        ease: 'power2.out',
      }, 0.26);

      // Disappear to top
      tl.to(m2LeftRef.current, {
        opacity: 0,
        x: -20,
        y: -60,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.42);
      tl.to(m2RightRef.current, {
        opacity: 0,
        x: 20,
        y: -60,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.42);

      // --- MOVEMENT 3 (0.50 - 0.70: KURA / AN ARCHIVE OF INTENT) ---
      // Reveal from bottom
      tl.to([m3LeftRef.current, m3RightRef.current], {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.05,
        ease: 'power2.out',
      }, 0.50);

      // Disappear to top
      tl.to(m3LeftRef.current, {
        opacity: 0,
        x: -20,
        y: -60,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.66);
      tl.to(m3RightRef.current, {
        opacity: 0,
        x: 20,
        y: -60,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.66);

      // --- MOVEMENT 4 (0.74 - 0.96: SOU / NOW I FORGE MINE) ---
      // Reveal from bottom
      tl.to([m4LeftRef.current, m4RightRef.current], {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.05,
        ease: 'power2.out',
      }, 0.74);

      // Disappear to top
      tl.to(m4LeftRef.current, {
        opacity: 0,
        x: -20,
        y: -60,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.92);
      tl.to(m4RightRef.current, {
        opacity: 0,
        x: 20,
        y: -60,
        filter: 'blur(8px)',
        duration: 0.06,
        ease: 'power3.in',
      }, 0.92);

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="hitomi-experience-section" id="hitomi-experience">
      {/* Pinned Cinematic Stage */}
      <div ref={pinTargetRef} className="hitomi-pin-stage">
        {/* Background Atmospheric Red Glow */}
        <div className="hitomi-ambient-glow" />

        {/* Section Header (Exact Reference Match) */}
        <div className="hitomi-header-wrapper">
          <div className="hitomi-header-row">
            <div className="hitomi-header-left">
              <span className="hitomi-kanji-stamp">四</span>
              <span className="hitomi-title-en">HITOMI</span>
              <span className="hitomi-title-jp">瞳に映る</span>
            </div>

            <div className="hitomi-header-right">
              <span className="hitomi-header-tag">INSPIRATIONS</span>
              <span className="hitomi-header-tag">FOUR REFLECTIONS</span>
            </div>
          </div>

          {/* Clean delicate red dashed line */}
          <div className="hitomi-header-divider" />
        </div>

        {/* Center Canvas Stage (The Eye video frames) */}
        <div className="hitomi-canvas-wrapper">
          <canvas ref={canvasRef} className="hitomi-frame-canvas" />
        </div>

        {/* Left Side Text Cards (Revealed bottom-to-up, Disappearing up) */}
        <div className="hitomi-text-column hitomi-text-left">
          {/* Movement 1 Left (Stamp & Headline) */}
          <div ref={m1LeftRef} className="hitomi-card hitomi-card-left">
            <div className="hitomi-stamp-wrap">
              <span className="hitomi-stamp-box">{HITOMI_MOVEMENTS[0].stamp}</span>
              <span className="hitomi-stamp-sub">{HITOMI_MOVEMENTS[0].subtitle}</span>
            </div>
            <h3 className="hitomi-movement-headline">
              {HITOMI_MOVEMENTS[0].headline.map((line, i) => (
                <span key={i} className="headline-line">{line}<br /></span>
              ))}
            </h3>
          </div>

          {/* Movement 2 Left (Body Prose) */}
          <div ref={m2LeftRef} className="hitomi-card hitomi-card-left">
            <p className="hitomi-movement-body">
              {HITOMI_MOVEMENTS[1].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>

          {/* Movement 3 Left (Stamp & Headline) */}
          <div ref={m3LeftRef} className="hitomi-card hitomi-card-left">
            <div className="hitomi-stamp-wrap">
              <span className="hitomi-stamp-box">{HITOMI_MOVEMENTS[2].stamp}</span>
              <span className="hitomi-stamp-sub">{HITOMI_MOVEMENTS[2].subtitle}</span>
            </div>
            <h3 className="hitomi-movement-headline">
              {HITOMI_MOVEMENTS[2].headline.map((line, i) => (
                <span key={i} className="headline-line">{line}<br /></span>
              ))}
            </h3>
          </div>

          {/* Movement 4 Left (Body Prose) */}
          <div ref={m4LeftRef} className="hitomi-card hitomi-card-left">
            <p className="hitomi-movement-body">
              {HITOMI_MOVEMENTS[3].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>
        </div>

        {/* Right Side Text Cards (Revealed bottom-to-up, Disappearing up) */}
        <div className="hitomi-text-column hitomi-text-right">
          {/* Movement 1 Right (Body Prose) */}
          <div ref={m1RightRef} className="hitomi-card hitomi-card-right">
            <p className="hitomi-movement-body">
              {HITOMI_MOVEMENTS[0].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>

          {/* Movement 2 Right (Stamp & Headline) */}
          <div ref={m2RightRef} className="hitomi-card hitomi-card-right">
            <div className="hitomi-stamp-wrap hitomi-stamp-right">
              <span className="hitomi-stamp-box">{HITOMI_MOVEMENTS[1].stamp}</span>
              <span className="hitomi-stamp-sub">{HITOMI_MOVEMENTS[1].subtitle}</span>
            </div>
            <h3 className="hitomi-movement-headline hitomi-headline-right">
              {HITOMI_MOVEMENTS[1].headline.map((line, i) => (
                <span key={i} className="headline-line">{line}<br /></span>
              ))}
            </h3>
          </div>

          {/* Movement 3 Right (Body Prose) */}
          <div ref={m3RightRef} className="hitomi-card hitomi-card-right">
            <p className="hitomi-movement-body">
              {HITOMI_MOVEMENTS[2].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>

          {/* Movement 4 Right (Stamp & Headline) */}
          <div ref={m4RightRef} className="hitomi-card hitomi-card-right">
            <div className="hitomi-stamp-wrap hitomi-stamp-right">
              <span className="hitomi-stamp-box">{HITOMI_MOVEMENTS[3].stamp}</span>
              <span className="hitomi-stamp-sub">{HITOMI_MOVEMENTS[3].subtitle}</span>
            </div>
            <h3 className="hitomi-movement-headline hitomi-headline-right">
              {HITOMI_MOVEMENTS[3].headline.map((line, i) => (
                <span key={i} className="headline-line">{line}<br /></span>
              ))}
            </h3>
          </div>
        </div>

        {/* Bottom Cue Indicator (Matching Reference Image) */}
        <div className="hitomi-bottom-cue" aria-hidden="true">
          <span className="hitomi-cue-dash" />
          <span className="hitomi-cue-label">NEXT &nbsp; THE TIME</span>
          <span className="hitomi-cue-dash" />
        </div>
      </div>
    </section>
  );
}
