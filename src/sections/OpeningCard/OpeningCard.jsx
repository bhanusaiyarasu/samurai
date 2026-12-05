import { useEffect, useRef, useState, useCallback } from 'react';
import './OpeningCard.css';

const VIDEO_PLAYBACK_SPEED = 1.65; // Snappier ~6.7s dragon awakening instead of 11.2s

const STORY_PHASES = [
  { max: 28, label: 'SUMMONING THE OBSIDIAN DRAGON', kanji: '龍の覚醒' },
  { max: 64, label: 'IGNITING CRIMSON STEEL', kanji: '紅蓮の炎' },
  { max: 96, label: 'FORGING THE DIGITAL REALM', kanji: '世界構築' },
  { max: 100, label: 'REALM AWAKENED', kanji: '参上' },
];

function getPhase(pct) {
  return STORY_PHASES.find((p) => pct <= p.max) || STORY_PHASES[STORY_PHASES.length - 1];
}

export default function OpeningCard({ onRevealStart, onComplete }) {
  const videoRef = useRef(null);
  const rafRef = useRef(null);
  const completedRef = useRef(false);
  const fallbackStartRef = useRef(null);

  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const triggerExit = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setProgress(100);
    setIsExiting(true);

    // Pause video cleanly on peak dragon fire so no trailing frames ever show
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }

    if (onRevealStart) {
      onRevealStart();
    }

    // Dissolve curtain smoothly into the Hero section
    window.setTimeout(() => {
      if (onComplete) {
        onComplete();
      }
    }, 950);
  }, [onRevealStart, onComplete]);

  // Lock page scroll while Opening Card is active (strictly non-scroll-based)
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;

    window.scrollTo(0, 0);
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, []);

  // Synchronize 0% -> 100% progress bar cleanly with trimmed video playback
  useEffect(() => {
    const video = videoRef.current;
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      fallbackStartRef.current = performance.now();
    }

    let playAttempted = false;
    const ensurePlay = () => {
      if (!video || playAttempted || prefersReducedMotion) return;
      playAttempted = true;
      video.muted = true;
      video.playbackRate = VIDEO_PLAYBACK_SPEED;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay blocked -> switch to graceful fallback timer
          setVideoFailed(true);
          fallbackStartRef.current = performance.now();
        });
      }
    };

    ensurePlay();

    const tick = (now) => {
      if (completedRef.current) return;

      // Fallback timer when reduced motion or autoplay blocked / stalled
      if (videoFailed || prefersReducedMotion || (!videoPlaying && fallbackStartRef.current)) {
        if (!fallbackStartRef.current) fallbackStartRef.current = now;
        const durationMs = prefersReducedMotion ? 1400 : 3800;
        const pct = Math.min(100, ((now - fallbackStartRef.current) / durationMs) * 100);
        setProgress(Math.round(pct));
        if (pct >= 100) {
          triggerExit();
          return;
        }
      } else if (video && video.duration && Number.isFinite(video.duration)) {
        // Clamp end point slightly ahead of final frame so transition fires on peak crimson flame
        const effectiveDuration = Math.max(1, video.duration - 0.15);
        const ratio = Math.min(1, Math.max(0, video.currentTime / effectiveDuration));
        const pct = Math.round(ratio * 100);
        setProgress((prev) => (pct > prev ? pct : prev));

        if (ratio >= 1 || video.ended) {
          triggerExit();
          return;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    // Safety guard: if video buffers slowly for >4s without starting playback, run fallback
    const stallTimer = window.setTimeout(() => {
      if (!completedRef.current && video && video.currentTime < 0.08) {
        setVideoFailed(true);
        fallbackStartRef.current = performance.now();
      }
    }, 4000);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.clearTimeout(stallTimer);
    };
  }, [triggerExit, videoFailed, videoPlaying]);

  const toggleAudio = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    if (!nextMuted && video.paused) {
      video.play().catch(() => {});
    }
    setIsMuted(nextMuted);
  };

  const phase = getPhase(progress);
  const formattedPct = String(progress).padStart(2, '0');

  return (
    <section
      className={`opening-card-overlay ${isExiting ? 'is-exiting' : ''}`}
      aria-label="Cinematic Prologue Opening Card"
      role="dialog"
      aria-modal="true"
    >
      {/* Matte Obsidian Stage Outer Vignette */}
      <div className="opening-card-frame">
        {/* Corner Editorial L-Brackets */}
        <span className="opening-bracket opening-bracket-tl" aria-hidden="true" />
        <span className="opening-bracket opening-bracket-tr" aria-hidden="true" />
        <span className="opening-bracket opening-bracket-bl" aria-hidden="true" />
        <span className="opening-bracket opening-bracket-br" aria-hidden="true" />

        {/* Full-Bleed Dragon Prologue Video (Trimmed to Crimson Flame Climax) */}
        <div className="opening-video-layer">
          <video
            ref={videoRef}
            className="opening-dragon-video"
            src="/opening-dragon.mp4"
            poster="/opening-dragon-poster.jpg"
            autoPlay
            muted={isMuted}
            playsInline
            preload="auto"
            onLoadedMetadata={(e) => {
              e.currentTarget.playbackRate = VIDEO_PLAYBACK_SPEED;
            }}
            onPlaying={(e) => {
              e.currentTarget.playbackRate = VIDEO_PLAYBACK_SPEED;
              setVideoPlaying(true);
            }}
            onError={() => {
              setVideoFailed(true);
              fallbackStartRef.current = performance.now();
            }}
          />
          <div className="opening-video-vignette" aria-hidden="true" />
          <div className="opening-video-scanlines" aria-hidden="true" />
          <div className="opening-crimson-flash" aria-hidden="true" />
        </div>

        {/* Card Top Chrome */}
        <header className="opening-card-top">
          <div className="opening-crest-badge">
            <img
              src="/bs_dragon_duotone.png"
              alt="BS Dragon Crest"
              className="opening-crest-img"
            />
            <div className="opening-chapter-meta">
              <span className="opening-chapter-eyebrow">PROLOGUE // 序章</span>
              <span className="opening-chapter-sub">CHAPTER 00 — THE AWAKENING</span>
            </div>
          </div>

          <div className="opening-controls">
            {!videoFailed && (
              <button
                type="button"
                className="opening-ctrl-btn"
                onClick={toggleAudio}
                aria-label={isMuted ? 'Unmute intro audio' : 'Mute intro audio'}
              >
                <span className={`audio-dot ${!isMuted ? 'active' : ''}`} aria-hidden="true" />
                <span>{isMuted ? 'AUDIO OFF' : 'AUDIO ON'}</span>
              </button>
            )}

            <button
              type="button"
              className="opening-ctrl-btn opening-skip-btn"
              onClick={triggerExit}
            >
              <span>SKIP INTRO</span>
              <span className="skip-arrow" aria-hidden="true">↗</span>
            </button>
          </div>
        </header>

        {/* Lower Storytelling Card Title & Precision 00% -> 100% Loader */}
        <footer className="opening-card-bottom">
          <div className="opening-story-block">
            <p className="opening-lore-eyebrow">
              闇より目覚めし龍 <span className="lore-sep">•</span> AWAKENING OF THE CODE BLADESMITH
            </p>
            <h1 className="opening-story-title">Y. BHANU SAI</h1>
            <p className="opening-story-tagline">
              A chronicle of precision engineering, kinetic craft &amp; relentless mastery.
            </p>
          </div>

          <div className="opening-loader-block">
            <div className="opening-loader-meta">
              <div className="opening-phase-status">
                <span className="phase-kanji">{phase.kanji}</span>
                <span className="phase-divider">//</span>
                <span className="phase-label">{phase.label}</span>
              </div>

              <div className="opening-percent-readout" aria-live="polite">
                <span className="percent-digits">{formattedPct}</span>
                <span className="percent-symbol">%</span>
              </div>
            </div>

            <div
              className="opening-progress-track"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="opening-progress-fill"
                style={{ width: `${progress}%` }}
              >
                <span className="opening-progress-spark" aria-hidden="true" />
              </div>
            </div>
          </div>
        </footer>
      </div>
    </section>
  );
}
