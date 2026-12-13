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
  const exitTimeoutRef = useRef(null);
  const completedRef = useRef(false);
  const progressRef = useRef(0);
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);

  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    onRevealStartRef.current = onRevealStart;
    onCompleteRef.current = onComplete;
  }, [onRevealStart, onComplete]);

  const triggerExit = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    progressRef.current = 100;
    setProgress(100);
    setIsExiting(true);

    // Pause video cleanly on peak dragon fire so no trailing frames ever show
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }

    if (onRevealStartRef.current) {
      onRevealStartRef.current();
    }

    // Dissolve curtain smoothly into the Hero section
    exitTimeoutRef.current = window.setTimeout(() => {
      if (onCompleteRef.current) {
        onCompleteRef.current();
      }
    }, 900);
  }, []);

  useEffect(() => {
    return () => {
      if (exitTimeoutRef.current) {
        window.clearTimeout(exitTimeoutRef.current);
      }
    };
  }, []);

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

  // Synchronize 0% -> 100% progress bar cleanly with trimmed video playback + stall-proof mobile fallback
  useEffect(() => {
    const video = videoRef.current;
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCompactViewport = window.innerWidth <= 900;

    const mountTime = performance.now();
    const hardCapMs = isCompactViewport ? 8500 : 11000;
    let lastKnownVideoTime = 0;
    let lastAdvanceTs = mountTime;
    let fallbackActive = Boolean(prefersReducedMotion);
    let fallbackStartTs = prefersReducedMotion ? mountTime : 0;
    let fallbackStartPct = 0;

    const activateFallback = (now) => {
      if (fallbackActive || completedRef.current) return;
      fallbackActive = true;
      fallbackStartTs = now;
      fallbackStartPct = progressRef.current;
      setVideoFailed(true);
    };

    if (video && !prefersReducedMotion) {
      video.defaultMuted = true;
      video.muted = true;
      video.playsInline = true;
      video.playbackRate = VIDEO_PLAYBACK_SPEED;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          activateFallback(performance.now());
        });
      }
    }

    const updateProgress = (nextPct) => {
      const clamped = Math.min(100, Math.max(progressRef.current, Math.round(nextPct)));
      if (clamped !== progressRef.current) {
        progressRef.current = clamped;
        setProgress(clamped);
      }
    };

    const tick = (now) => {
      if (completedRef.current) return;

      // Hard deadline prevents mobile browsers from ever hanging on the intro curtain
      if (now - mountTime >= hardCapMs) {
        triggerExit();
        return;
      }

      if (fallbackActive) {
        const remainingRatio = Math.max(0.2, (100 - fallbackStartPct) / 100);
        const durationMs = (prefersReducedMotion ? 1200 : 3000) * remainingRatio;
        const elapsedRatio = Math.min(1, (now - fallbackStartTs) / durationMs);
        const nextPct = fallbackStartPct + (100 - fallbackStartPct) * elapsedRatio;
        updateProgress(nextPct);
        if (elapsedRatio >= 1) {
          triggerExit();
          return;
        }
      } else {
        const currentVideo = videoRef.current;
        if (!currentVideo) {
          activateFallback(now);
        } else {
          const curTime = currentVideo.currentTime || 0;
          if (curTime > lastKnownVideoTime + 0.03) {
            lastKnownVideoTime = curTime;
            lastAdvanceTs = now;
          } else if (now - lastAdvanceTs > 2200) {
            // Video stalled (either failed to start OR froze mid-stream on mobile)
            activateFallback(now);
          }

          if (currentVideo.duration && Number.isFinite(currentVideo.duration)) {
            const effectiveDuration = Math.max(1, currentVideo.duration - 0.15);
            const ratio = Math.min(1, Math.max(0, curTime / effectiveDuration));
            updateProgress(ratio * 100);

            if (ratio >= 1 || currentVideo.ended) {
              triggerExit();
              return;
            }
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [triggerExit]);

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
          <img
            src="/opening-dragon-poster.jpg"
            alt=""
            className="opening-dragon-poster"
            aria-hidden="true"
            decoding="async"
          />
          {!videoFailed && (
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
              }}
              onError={() => {
                setVideoFailed(true);
              }}
            />
          )}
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
            <p className="opening-story-title">Y. BHANU SAI</p>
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
