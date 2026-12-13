import { useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSequenceFrames } from '../../hooks/useSequenceFrames';
import './HitomiExperience.css';

gsap.registerPlugin(ScrollTrigger);

const START_FRAME = 1;
const END_FRAME = 150;
const TOTAL_FRAMES = END_FRAME - START_FRAME + 1; // 150

const getFramePath = (index) => {
  const frameNum = START_FRAME + index;
  const pad = String(frameNum).padStart(4, '0');
  return `/hitomi_frames/frame_${pad}.webp`;
};

const HITOMI_MOVEMENTS = [
  {
    id: 1,
    layout: 'headline-left',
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
    layout: 'headline-right',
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
    layout: 'headline-left',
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
    layout: 'headline-right',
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
  const canvasDimsRef = useRef({ w: 0, h: 0, dpr: 1 });

  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);
  const rafIdRef = useRef(null);
  const isVisibleRef = useRef(false);
  const lastRenderedFrameRef = useRef(-1);
  const wakeLoopRef = useRef(null);

  const m1LeftRef = useRef(null);
  const m1RightRef = useRef(null);
  const m2LeftRef = useRef(null);
  const m2RightRef = useRef(null);
  const m3LeftRef = useRef(null);
  const m3RightRef = useRef(null);
  const m4LeftRef = useRef(null);
  const m4RightRef = useRef(null);

  const { getFrameImage } = useSequenceFrames({
    containerRef,
    totalFrames: TOTAL_FRAMES,
    getFramePath,
    preloadMargin: '1400px 0px',
    concurrency: 4,
    onFirstFrameLoad: () => {
      lastRenderedFrameRef.current = -1;
      if (wakeLoopRef.current) wakeLoopRef.current();
    },
  });

  const drawFrame = useCallback((frameIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h, dpr } = canvasDimsRef.current;
    if (w <= 0 || h <= 0) return;

    const img = getFrameImage(frameIndex);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (img) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = w <= 900 ? 'low' : 'medium';

      const imgW = img.naturalWidth || 1920;
      const imgH = img.naturalHeight || 1080;
      const imgRatio = imgW / imgH;
      const canvasRatio = w / h;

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
  }, [getFrameImage]);

  // Demand-driven & visibility-gated RAF loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const maxDpr = window.innerWidth <= 900 ? 1 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const w = rect.width;
      const h = rect.height;
      if (w <= 0 || h <= 0) return;
      canvasDimsRef.current = { w, h, dpr };
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        if (isVisibleRef.current) {
          drawFrame(Math.round(currentFrameRef.current));
        } else {
          lastRenderedFrameRef.current = -1;
        }
      }
    };

    const tick = () => {
      rafIdRef.current = null;
      if (!isVisibleRef.current) return;

      const diff = targetFrameRef.current - currentFrameRef.current;
      const active = Math.abs(diff) > 0.01;
      currentFrameRef.current = active
        ? currentFrameRef.current + diff * 0.28
        : targetFrameRef.current;

      const rounded = Math.round(currentFrameRef.current);
      if (rounded !== lastRenderedFrameRef.current) {
        lastRenderedFrameRef.current = rounded;
        drawFrame(rounded);
      }

      if (active) {
        rafIdRef.current = requestAnimationFrame(tick);
      }
    };

    const wakeLoop = () => {
      if (!rafIdRef.current && isVisibleRef.current) {
        rafIdRef.current = requestAnimationFrame(tick);
      }
    };
    wakeLoopRef.current = wakeLoop;

    syncCanvasSize();
    const ro = new ResizeObserver(() => {
      syncCanvasSize();
      wakeLoop();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          lastRenderedFrameRef.current = -1;
          wakeLoop();
        } else if (rafIdRef.current) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
      },
      { rootMargin: '250px 0px', threshold: 0.01 }
    );
    io.observe(container);

    return () => {
      wakeLoopRef.current = null;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      ro.disconnect();
      io.disconnect();
    };
  }, [drawFrame]);

  // GSAP ScrollTrigger Scrubbing (compositor-only transforms without expensive CSS blur)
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

      gsap.set(allCards, { opacity: 0, y: 75 });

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
            if (wakeLoopRef.current) wakeLoopRef.current();
          },
        },
      });

      const movements = [
        [m1LeftRef.current, m1RightRef.current, 0.00, 0.18],
        [m2LeftRef.current, m2RightRef.current, 0.26, 0.42],
        [m3LeftRef.current, m3RightRef.current, 0.50, 0.66],
        [m4LeftRef.current, m4RightRef.current, 0.74, 0.92],
      ];

      movements.forEach(([left, right, enterAt, exitAt]) => {
        tl.to([left, right], {
          opacity: 1,
          y: 0,
          duration: 0.05,
          ease: 'power2.out',
        }, enterAt);

        tl.to(left, {
          opacity: 0,
          x: -20,
          y: -60,
          duration: 0.06,
          ease: 'power3.in',
        }, exitAt);
        tl.to(right, {
          opacity: 0,
          x: 20,
          y: -60,
          duration: 0.06,
          ease: 'power3.in',
        }, exitAt);
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="hitomi-experience-section" id="hitomi-experience">
      <div ref={pinTargetRef} className="hitomi-pin-stage">
        <div className="hitomi-ambient-glow" />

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

          <div className="hitomi-header-divider" />
        </div>

        <div className="hitomi-canvas-wrapper">
          <canvas ref={canvasRef} className="hitomi-frame-canvas" />
        </div>

        <div className="hitomi-text-column hitomi-text-left">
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

          <div ref={m2LeftRef} className="hitomi-card hitomi-card-left">
            <p className="hitomi-movement-body">
              {HITOMI_MOVEMENTS[1].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>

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

          <div ref={m4LeftRef} className="hitomi-card hitomi-card-left">
            <p className="hitomi-movement-body">
              {HITOMI_MOVEMENTS[3].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>
        </div>

        <div className="hitomi-text-column hitomi-text-right">
          <div ref={m1RightRef} className="hitomi-card hitomi-card-right">
            <p className="hitomi-movement-body">
              {HITOMI_MOVEMENTS[0].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>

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

          <div ref={m3RightRef} className="hitomi-card hitomi-card-right">
            <p className="hitomi-movement-body">
              {HITOMI_MOVEMENTS[2].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>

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

        <div className="hitomi-bottom-cue" aria-hidden="true">
          <span className="hitomi-cue-dash" />
          <span className="hitomi-cue-label">NEXT &nbsp; THE TIME</span>
          <span className="hitomi-cue-dash" />
        </div>
      </div>
    </section>
  );
}
