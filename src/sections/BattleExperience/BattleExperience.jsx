import { useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSequenceFrames } from '../../hooks/useSequenceFrames';
import './BattleExperience.css';

gsap.registerPlugin(ScrollTrigger);

// 150 frames from frame_0001.webp to frame_0150.webp
const START_FRAME = 1;
const END_FRAME = 150;
const TOTAL_FRAMES = END_FRAME - START_FRAME + 1; // 150

const getFramePath = (index) => {
  const frameNum = START_FRAME + index;
  const pad = String(frameNum).padStart(4, '0');
  return `/kitsune_frames/frame_${pad}.webp`;
};

const KITSUNE_MOVEMENTS = [
  {
    id: 1,
    layout: 'headline-left',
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
    layout: 'headline-left',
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
    layout: 'headline-right',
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
    layout: 'headline-right',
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
        // Draw synchronously after buffer resize so mobile URL-bar changes never flash blank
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

  // GSAP Timeline: Pinning + Frame Scrubbing + 4 Alternating Movements (compositor-only transforms)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinTargetRef.current,
          start: 'top top',
          end: '+=340%',
          pin: true,
          scrub: 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            targetFrameRef.current = self.progress * (TOTAL_FRAMES - 1);
            if (wakeLoopRef.current) wakeLoopRef.current();
          },
        },
      });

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
        { opacity: 0, y: 40 }
      );

      const movements = [
        [m1LeftRef.current, m1RightRef.current, 0.02, 0.18],
        [m2LeftRef.current, m2RightRef.current, 0.26, 0.42],
        [m3LeftRef.current, m3RightRef.current, 0.50, 0.66],
        [m4LeftRef.current, m4RightRef.current, 0.74, 0.92],
      ];

      movements.forEach(([left, right, enterAt, exitAt]) => {
        tl.to([left, right], {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 0.06,
          ease: 'power2.out',
        }, enterAt);

        tl.to(left, {
          opacity: 0,
          x: -90,
          y: -70,
          duration: 0.06,
          ease: 'power3.in',
        }, exitAt);
        tl.to(right, {
          opacity: 0,
          x: 90,
          y: -70,
          duration: 0.06,
          ease: 'power3.in',
        }, exitAt);
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="battle-experience-section" id="battle-experience">
      <div ref={pinTargetRef} className="battle-pin-stage">
        <div className="battle-ambient-glow" />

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

          <div className="battle-header-divider" />
        </div>

        <div className="battle-bg-circle" />

        <div className="battle-canvas-wrapper">
          <canvas ref={canvasRef} className="battle-frame-canvas" />
        </div>

        <div className="battle-text-column battle-text-left">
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

          <div ref={m3LeftRef} className="battle-card battle-card-left">
            <p className="battle-movement-body">
              {KITSUNE_MOVEMENTS[2].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>

          <div ref={m4LeftRef} className="battle-card battle-card-left">
            <p className="battle-movement-body">
              {KITSUNE_MOVEMENTS[3].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>
        </div>

        <div className="battle-text-column battle-text-right">
          <div ref={m1RightRef} className="battle-card battle-card-right">
            <p className="battle-movement-body">
              {KITSUNE_MOVEMENTS[0].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>

          <div ref={m2RightRef} className="battle-card battle-card-right">
            <p className="battle-movement-body">
              {KITSUNE_MOVEMENTS[1].body.map((line, i) => (
                <span key={i} className="body-line">{line}<br /></span>
              ))}
            </p>
          </div>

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

        <div className="battle-vignette-top" />
        <div className="battle-vignette-bottom" />
      </div>
    </section>
  );
}
