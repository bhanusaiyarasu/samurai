import { useEffect, useRef, useCallback, useState } from 'react';

/**
 * useCanvas - Visibility-aware, High-DPI React hook for HTML5 Canvas engines.
 * Automatically pauses requestAnimationFrame when off-screen, hidden tab, or explicitly paused.
 */
export function useCanvas(draw, options = {}) {
  const { autoStart = true, paused = false, pauseOffscreen = true, maxDpr = 1.5, mobileMaxFps = 0, onResize } = options;

  const getEffectiveMaxDpr = useCallback(
    () => (window.innerWidth <= 900 ? Math.min(maxDpr, 1) : maxDpr),
    [maxDpr]
  );

  const canvasRef = useRef(null);
  const drawRef = useRef(draw);
  const onResizeRef = useRef(onResize);
  const animationIdRef = useRef(null);
  const frameCountRef = useRef(0);
  const lastDrawTsRef = useRef(0);
  const dprRef = useRef(Math.min(window.devicePixelRatio || 1, getEffectiveMaxDpr()));
  const isVisibleRef = useRef(true);
  const pausedRef = useRef(paused);
  const isRunningRef = useRef(false);

  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    drawRef.current = draw;
  }, [draw]);

  useEffect(() => {
    onResizeRef.current = onResize;
  }, [onResize]);

  const handleResize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, getEffectiveMaxDpr());
    dprRef.current = dpr;
    const rect = canvas.getBoundingClientRect();
    const width = Math.floor(rect.width);
    const height = Math.floor(rect.height);

    if (width > 0 && height > 0 && (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr))) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);

      if (onResizeRef.current) {
        onResizeRef.current(canvas, ctx, dpr);
      }
    }
  }, [getEffectiveMaxDpr]);

  const render = useCallback(function loop(timestamp) {
    if (!isRunningRef.current || pausedRef.current || !isVisibleRef.current || document.hidden) {
      isRunningRef.current = false;
      animationIdRef.current = null;
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isCompact = window.innerWidth <= 900;
    const minIntervalMs = isCompact && mobileMaxFps > 0 ? 1000 / mobileMaxFps : 0;
    if (minIntervalMs === 0 || timestamp - lastDrawTsRef.current >= minIntervalMs) {
      lastDrawTsRef.current = timestamp;
      frameCountRef.current += 1;
      if (drawRef.current) {
        drawRef.current(ctx, frameCountRef.current, timestamp, dprRef.current);
      }
    }

    animationIdRef.current = requestAnimationFrame(loop);
  }, [mobileMaxFps]);

  const start = useCallback(() => {
    if (isRunningRef.current || pausedRef.current || !isVisibleRef.current || document.hidden) return;
    isRunningRef.current = true;
    setIsRunning(true);
    animationIdRef.current = requestAnimationFrame(render);
  }, [render]);

  const stop = useCallback(() => {
    isRunningRef.current = false;
    setIsRunning(false);
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current);
      animationIdRef.current = null;
    }
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
    if (paused) {
      stop();
    } else if (autoStart) {
      start();
    }
  }, [paused, autoStart, start, stop]);

  useEffect(() => {
    const canvas = canvasRef.current;
    handleResize();
    window.addEventListener('resize', handleResize);

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else if (autoStart) {
        start();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    let observer = null;
    if (pauseOffscreen && canvas && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          isVisibleRef.current = entry.isIntersecting;
          if (entry.isIntersecting && autoStart) {
            start();
          } else {
            stop();
          }
        },
        { rootMargin: '150px 0px', threshold: 0.01 }
      );
      observer.observe(canvas);
    }

    if (autoStart && !pausedRef.current) {
      start();
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (observer) observer.disconnect();
      stop();
    };
  }, [autoStart, pauseOffscreen, handleResize, start, stop]);

  return {
    canvasRef,
    start,
    stop,
    isRunning,
  };
}
