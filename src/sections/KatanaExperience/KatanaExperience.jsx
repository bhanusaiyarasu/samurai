import { useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import KatanaRainCanvas from './components/KatanaRainCanvas';
import KatanaBackgroundText from './components/KatanaBackgroundText';
import KatanaCenterText from './components/KatanaCenterText';
import { useSequenceFrames } from '../../hooks/useSequenceFrames';
import './KatanaExperience.css';

gsap.registerPlugin(ScrollTrigger);

// 119 frames from frame_0056.webp to frame_0174.webp
const START_FRAME = 56;
const END_FRAME = 174;
const TOTAL_FRAMES = END_FRAME - START_FRAME + 1; // 119

const getFramePath = (index) => {
  const frameNum = START_FRAME + index;
  const pad = String(frameNum).padStart(4, '0');
  return `/frames/frame_${pad}.webp`;
};

export default function KatanaExperience() {
  const containerRef = useRef(null);
  const pinTargetRef = useRef(null);
  const canvasRef = useRef(null);
  const lineRef = useRef(null);
  const stageRef = useRef(null);
  const textContainerRef = useRef(null);
  const centerTextRef = useRef(null);

  const canvasDimsRef = useRef({ w: 0, h: 0, dpr: 1 });
  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const rafIdRef = useRef(null);
  const isVisibleRef = useRef(false);
  const lastRenderedFrameRef = useRef(-1);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const wakeLoopRef = useRef(null);

  const { getFrameImage } = useSequenceFrames({
    containerRef,
    totalFrames: TOTAL_FRAMES,
    getFramePath,
    preloadMargin: '1500px 0px',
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

      const imgW = img.naturalWidth || 1280;
      const imgH = img.naturalHeight || 720;
      const imgRatio = imgW / imgH;
      const canvasRatio = w / h;

      let drawW, drawH;
      if (canvasRatio > imgRatio) {
        drawH = h * 0.95;
        drawW = drawH * imgRatio;
      } else {
        drawW = w * 0.95;
        drawH = drawW / imgRatio;
      }

      const drawX = (w - drawW) / 2;
      const drawY = (h - drawH) / 2;
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    }

    ctx.restore();
  }, [getFrameImage]);

  // Demand-driven + visibility-gated RAF loop (zero idle CPU burn when paused or off-screen)
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const isCompactDevice =
      window.innerWidth <= 900 ||
      (window.matchMedia && window.matchMedia('(hover: none)').matches);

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
      const frameActive = Math.abs(diff) > 0.01;
      currentFrameRef.current = frameActive
        ? currentFrameRef.current + diff * 0.35
        : targetFrameRef.current;

      const roundedFrame = Math.round(currentFrameRef.current);
      if (roundedFrame !== lastRenderedFrameRef.current) {
        lastRenderedFrameRef.current = roundedFrame;
        drawFrame(roundedFrame);
      }

      const progressDiff = targetProgressRef.current - currentProgressRef.current;
      const progressActive = Math.abs(progressDiff) > 0.0005;
      currentProgressRef.current = progressActive
        ? currentProgressRef.current + progressDiff * 0.35
        : targetProgressRef.current;
      const p = currentProgressRef.current;

      const m = mouseRef.current;
      const mouseActive =
        Math.abs(m.targetX - m.x) > 0.002 || Math.abs(m.targetY - m.y) > 0.002;
      if (mouseActive) {
        m.x += (m.targetX - m.x) * 0.1;
        m.y += (m.targetY - m.y) * 0.1;
      } else {
        m.x = m.targetX;
        m.y = m.targetY;
      }

      if (textContainerRef.current) {
        const trackTop = textContainerRef.current.querySelector('.track-top');
        const trackMiddle = textContainerRef.current.querySelector('.track-middle');
        const trackBottom = textContainerRef.current.querySelector('.track-bottom');

        const waveY = Math.sin(p * Math.PI * 5) * 12;
        const tiltZ = Math.sin(p * Math.PI * 4) * 1.5;

        if (trackTop) {
          trackTop.style.transform = `translate3d(${-p * 35}%, ${waveY}px, 0) rotate(${tiltZ}deg)`;
        }
        if (trackMiddle) {
          trackMiddle.style.transform = `translate3d(${4 - p * 28}%, ${-waveY * 0.8}px, 0) rotate(${-tiltZ * 0.8}deg)`;
        }
        if (trackBottom) {
          trackBottom.style.transform = `translate3d(${-p * 22}%, ${waveY * 0.5}px, 0)`;
        }

        if (!isCompactDevice && mouseActive) {
          const textTiltX = -m.y * 2.5;
          const textTiltY = m.x * 3.5;
          textContainerRef.current.style.transform = `perspective(1000px) rotateX(${textTiltX.toFixed(2)}deg) rotateY(${textTiltY.toFixed(2)}deg)`;
        }
      }

      if (centerTextRef.current) {
        const lineEls = centerTextRef.current.children;
        const N = lineEls.length;
        for (let i = 0; i < N; i++) {
          const center = (i + 0.5) / N;
          const delta = (p - center) * N;

          let translateY = 0;
          let opacity = 0;

          if (delta < -1.0) {
            translateY = 110;
          } else if (delta < -0.2) {
            const t = (delta + 1.0) / 0.8;
            translateY = (1 - t) * 110;
            opacity = t;
          } else if (delta <= 0.2) {
            opacity = 1;
          } else if (delta <= 1.0) {
            const t = (delta - 0.2) / 0.8;
            translateY = -t * 110;
            opacity = 1 - t;
          } else {
            translateY = -110;
          }

          const el = lineEls[i];
          if (el) {
            el.style.transform = `translate3d(0, ${translateY.toFixed(1)}%, 0)`;
            el.style.opacity = opacity.toFixed(3);
          }
        }
      }

      if (!isCompactDevice && stageRef.current && mouseActive) {
        const tiltX = -m.y * 3.5;
        const tiltY = m.x * 5;
        const moveX = m.x * 12;
        const moveY = m.y * 8;
        stageRef.current.style.transform = `perspective(1200px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translate3d(${moveX.toFixed(1)}px, ${moveY.toFixed(1)}px, 0)`;
      }

      if (frameActive || progressActive || mouseActive) {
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

    const handleMouseMove = (e) => {
      if (isCompactDevice || !isVisibleRef.current) return;
      const { innerWidth, innerHeight } = window;
      mouseRef.current.targetX = (e.clientX / innerWidth - 0.5) * 2;
      mouseRef.current.targetY = (e.clientY / innerHeight - 0.5) * 2;
      wakeLoop();
    };
    if (!isCompactDevice) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
    }

    return () => {
      wakeLoopRef.current = null;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [drawFrame]);

  // GSAP ScrollTrigger Integration
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(lineRef.current, {
        height: '280px',
        scaleX: 0.25,
        rotation: 0,
        opacity: 1,
      });

      const transitionTl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top bottom',
          end: 'top top',
          scrub: 0.8,
        },
      });

      transitionTl
        .to(lineRef.current, {
          rotation: 45,
          scaleX: 1.5,
          height: '420px',
          duration: 1.5,
          ease: 'power2.inOut',
        })
        .to(lineRef.current, {
          scaleX: 0,
          scaleY: 0,
          opacity: 0,
          duration: 1.0,
          ease: 'power3.in',
        });

      ScrollTrigger.create({
        trigger: pinTargetRef.current,
        start: 'top top',
        end: '+=220%',
        pin: true,
        scrub: 0.35,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          targetFrameRef.current = self.progress * (TOTAL_FRAMES - 1);
          targetProgressRef.current = self.progress;
          if (wakeLoopRef.current) wakeLoopRef.current();
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="katana-experience-section" id="katana-experience">
      <div ref={lineRef} className="katana-transition-line" />

      <div ref={pinTargetRef} className="katana-pin-stage">
        <KatanaBackgroundText ref={textContainerRef} />
        <KatanaRainCanvas />
        <div ref={stageRef} className="katana-3d-stage">
          <canvas ref={canvasRef} className="katana-frame-canvas" />
        </div>
        <KatanaCenterText ref={centerTextRef} />
        <div className="katana-vignette-linear-top" />
        <div className="katana-vignette-linear-bottom" />
      </div>
    </section>
  );
}
