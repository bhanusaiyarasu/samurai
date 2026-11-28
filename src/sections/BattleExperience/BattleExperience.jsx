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

// 3 Narrative Acts split into Left and Right columns celebrating the Kitsune Theme
const KITSUNE_ACTS = [
  {
    id: 1,
    left: {
      kanji: '壱・目覚め',
      subtitle: 'CHAPTER III / KITSUNE',
      title: 'BEHIND THE PORCELAIN MASK',
      body: 'In the silence before the spark, ancient fire stirs. The mask does not conceal power — it seals it until the exact moment demands release.',
    },
    right: {
      kanji: '狐火・KITSUNEBI',
      subtitle: 'BURNING EYES',
      title: 'GOLDEN EMBERS IGNITE',
      body: 'Cracked porcelain gives way to molten light. A creator’s focus: unwavering, hypnotic, and piercing through every layer of the digital canvas.',
    },
  },
  {
    id: 2,
    left: {
      kanji: '弐・九尾',
      subtitle: 'MYTHIC UNFOLDING',
      title: 'THE NINE TAILS UNLEASHED',
      body: 'From a singular spark emerge nine paths of mastery. Architecture, cinematic motion, relentless performance — blazing in absolute synchronization.',
    },
    right: {
      kanji: '鳥居・SANCTUARY',
      subtitle: 'SACRED PRECISION',
      title: 'GUARDIAN OF THE CRAFT',
      body: 'Standing sentinel before the torii gate. We do not build fragile prototypes; we forge digital shrines engineered to outlive the storm.',
    },
  },
  {
    id: 3,
    left: {
      kanji: '参・不滅',
      subtitle: 'ETERNAL STANDARD',
      title: 'FIRE THROUGH BAMBOO',
      body: 'Smoke clears across the sacred grove. Autumn leaves descend, but the flame endures. True artistry remains permanently etched in memory.',
    },
    right: {
      kanji: '残心・ZANSHIN',
      subtitle: 'THE UNBROKEN SPIRIT',
      title: 'BEYOND MORTAL LIMITS',
      body: 'The spirit of the Kitsune breathes life into every interface. Boundless creative instinct guided by unyielding technical discipline.',
    },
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

  // Cards refs for scroll scrub animation
  const act1LeftRef = useRef(null);
  const act1RightRef = useRef(null);
  const act2LeftRef = useRef(null);
  const act2RightRef = useRef(null);
  const act3LeftRef = useRef(null);
  const act3RightRef = useRef(null);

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

  // 4. GSAP Timeline: Pinning + Frame Scrubbing + Dual Left/Right Disappearing Animations
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinTargetRef.current,
          start: 'top top',
          end: '+=260%', // Generous distance for all 3 Kitsune acts
          pin: true,
          scrub: 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            targetFrameRef.current = self.progress * (TOTAL_FRAMES - 1);
          },
        },
      });

      // Initially hide all cards
      gsap.set([act1LeftRef.current, act2LeftRef.current, act3LeftRef.current], {
        opacity: 0,
        x: -40,
        y: 40,
      });
      gsap.set([act1RightRef.current, act2RightRef.current, act3RightRef.current], {
        opacity: 0,
        x: 40,
        y: 40,
      });

      // --- ACT 1 (0.04 to 0.32: The Mask & Blazing Eyes) ---
      // Enter from bottom-left / bottom-right
      tl.to([act1LeftRef.current, act1RightRef.current], {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.08,
        ease: 'power2.out',
      }, 0.04);

      // Hold, then disappear to UP-LEFT and UP-RIGHT!
      tl.to(act1LeftRef.current, {
        opacity: 0,
        x: -90,
        y: -80,
        filter: 'blur(10px)',
        duration: 0.08,
        ease: 'power3.in',
      }, 0.26);

      tl.to(act1RightRef.current, {
        opacity: 0,
        x: 90,
        y: -80,
        filter: 'blur(10px)',
        duration: 0.08,
        ease: 'power3.in',
      }, 0.26);

      // --- ACT 2 (0.36 to 0.64: The Nine Tails Erupt) ---
      // Enter from bottom-left / bottom-right
      tl.to([act2LeftRef.current, act2RightRef.current], {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.08,
        ease: 'power2.out',
      }, 0.38);

      // Hold, then disappear to UP-LEFT and UP-RIGHT!
      tl.to(act2LeftRef.current, {
        opacity: 0,
        x: -90,
        y: -80,
        filter: 'blur(10px)',
        duration: 0.08,
        ease: 'power3.in',
      }, 0.58);

      tl.to(act2RightRef.current, {
        opacity: 0,
        x: 90,
        y: -80,
        filter: 'blur(10px)',
        duration: 0.08,
        ease: 'power3.in',
      }, 0.58);

      // --- ACT 3 (0.68 to 0.96: Sacred Sanctuary Finale) ---
      // Enter from bottom-left / bottom-right
      tl.to([act3LeftRef.current, act3RightRef.current], {
        opacity: 1,
        x: 0,
        y: 0,
        duration: 0.08,
        ease: 'power2.out',
      }, 0.70);

      // Hold, then disappear to UP-LEFT and UP-RIGHT into the finale!
      tl.to(act3LeftRef.current, {
        opacity: 0,
        x: -90,
        y: -80,
        filter: 'blur(10px)',
        duration: 0.08,
        ease: 'power3.in',
      }, 0.90);

      tl.to(act3RightRef.current, {
        opacity: 0,
        x: 90,
        y: -80,
        filter: 'blur(10px)',
        duration: 0.08,
        ease: 'power3.in',
      }, 0.90);

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="battle-experience-section" id="battle-experience">
      {/* Pinned Cinematic Stage */}
      <div ref={pinTargetRef} className="battle-pin-stage">
        {/* Background Atmospheric Red Glow */}
        <div className="battle-ambient-glow" />

        {/* Center Canvas Stage (The Kitsune video in the middle) */}
        <div className="battle-canvas-wrapper">
          <canvas ref={canvasRef} className="battle-frame-canvas" />
        </div>

        {/* Left Side Text Cards (Disappearing Up-Left) */}
        <div className="battle-text-column battle-text-left">
          {/* Act 1 Left */}
          <div ref={act1LeftRef} className="battle-card battle-card-left">
            <div className="battle-card-kanji-wrap">
              <span className="battle-kanji">{KITSUNE_ACTS[0].left.kanji}</span>
              <span className="battle-badge">{KITSUNE_ACTS[0].left.subtitle}</span>
            </div>
            <h3 className="battle-card-title">{KITSUNE_ACTS[0].left.title}</h3>
            <p className="battle-card-body">{KITSUNE_ACTS[0].left.body}</p>
          </div>

          {/* Act 2 Left */}
          <div ref={act2LeftRef} className="battle-card battle-card-left">
            <div className="battle-card-kanji-wrap">
              <span className="battle-kanji">{KITSUNE_ACTS[1].left.kanji}</span>
              <span className="battle-badge">{KITSUNE_ACTS[1].left.subtitle}</span>
            </div>
            <h3 className="battle-card-title">{KITSUNE_ACTS[1].left.title}</h3>
            <p className="battle-card-body">{KITSUNE_ACTS[1].left.body}</p>
          </div>

          {/* Act 3 Left */}
          <div ref={act3LeftRef} className="battle-card battle-card-left">
            <div className="battle-card-kanji-wrap">
              <span className="battle-kanji">{KITSUNE_ACTS[2].left.kanji}</span>
              <span className="battle-badge">{KITSUNE_ACTS[2].left.subtitle}</span>
            </div>
            <h3 className="battle-card-title">{KITSUNE_ACTS[2].left.title}</h3>
            <p className="battle-card-body">{KITSUNE_ACTS[2].left.body}</p>
          </div>
        </div>

        {/* Right Side Text Cards (Disappearing Up-Right) */}
        <div className="battle-text-column battle-text-right">
          {/* Act 1 Right */}
          <div ref={act1RightRef} className="battle-card battle-card-right">
            <div className="battle-card-kanji-wrap">
              <span className="battle-badge">{KITSUNE_ACTS[0].right.subtitle}</span>
              <span className="battle-kanji">{KITSUNE_ACTS[0].right.kanji}</span>
            </div>
            <h3 className="battle-card-title">{KITSUNE_ACTS[0].right.title}</h3>
            <p className="battle-card-body">{KITSUNE_ACTS[0].right.body}</p>
          </div>

          {/* Act 2 Right */}
          <div ref={act2RightRef} className="battle-card battle-card-right">
            <div className="battle-card-kanji-wrap">
              <span className="battle-badge">{KITSUNE_ACTS[1].right.subtitle}</span>
              <span className="battle-kanji">{KITSUNE_ACTS[1].right.kanji}</span>
            </div>
            <h3 className="battle-card-title">{KITSUNE_ACTS[1].right.title}</h3>
            <p className="battle-card-body">{KITSUNE_ACTS[1].right.body}</p>
          </div>

          {/* Act 3 Right */}
          <div ref={act3RightRef} className="battle-card battle-card-right">
            <div className="battle-card-kanji-wrap">
              <span className="battle-badge">{KITSUNE_ACTS[2].right.subtitle}</span>
              <span className="battle-kanji">{KITSUNE_ACTS[2].right.kanji}</span>
            </div>
            <h3 className="battle-card-title">{KITSUNE_ACTS[2].right.title}</h3>
            <p className="battle-card-body">{KITSUNE_ACTS[2].right.body}</p>
          </div>
        </div>

        {/* Edge Vignettes for Seamless Transitions */}
        <div className="battle-vignette-top" />
        <div className="battle-vignette-bottom" />
      </div>
    </section>
  );
}
