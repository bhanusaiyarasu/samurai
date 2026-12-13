import { useEffect, useRef } from 'react';

/**
 * Progressive, viewport-aware image sequence preloader with bounded concurrency.
 * - Defers network requests until the host section approaches the viewport.
 * - Loads keyframes first (stride 6 + endpoints), then fills intermediate frames 4 at a time.
 * - Provides nearest-loaded-frame fallback so fast scrubbing never renders a blank canvas.
 */
export function useSequenceFrames({
  containerRef,
  totalFrames,
  getFramePath,
  onFirstFrameLoad,
  preloadMargin = '1400px 0px',
  concurrency = 4,
}) {
  const imagesRef = useRef(new Array(totalFrames).fill(null));
  const onFirstLoadRef = useRef(onFirstFrameLoad);
  const startedRef = useRef(false);

  useEffect(() => {
    onFirstLoadRef.current = onFirstFrameLoad;
  }, [onFirstFrameLoad]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || totalFrames <= 0) return;

    let cancelled = false;
    const images = new Array(totalFrames).fill(null);
    imagesRef.current = images;

    const isCompactViewport = window.innerWidth <= 900;
    // On mobile/tablet viewports, decode every 2nd frame (~50% less bitmap RAM & network) + keyframes
    const stride = isCompactViewport ? 2 : 1;
    const effectiveConcurrency = isCompactViewport ? Math.min(concurrency, 2) : concurrency;

    // Build prioritized load order: frame 0 -> keyframes (every 6th + last) -> remaining strided frames
    const order = [];
    const seen = new Set();
    const pushIdx = (idx) => {
      if (idx >= 0 && idx < totalFrames && !seen.has(idx)) {
        seen.add(idx);
        order.push(idx);
      }
    };

    pushIdx(0);
    pushIdx(totalFrames - 1);
    for (let i = 6; i < totalFrames; i += 6) pushIdx(i);
    for (let i = 0; i < totalFrames; i += stride) pushIdx(i);

    const startLoading = () => {
      if (startedRef.current || cancelled) return;
      startedRef.current = true;

      let cursor = 0;
      let firstDrawn = false;

      const loadNext = () => {
        if (cancelled || cursor >= order.length) return;
        const idx = order[cursor++];
        if (images[idx] && images[idx].complete) {
          loadNext();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (cancelled) return;
          images[idx] = img;
          if (!firstDrawn && (idx === 0 || !images[0])) {
            firstDrawn = true;
            if (onFirstLoadRef.current) onFirstLoadRef.current(idx);
          }
          loadNext();
        };
        img.onerror = () => {
          if (cancelled) return;
          loadNext();
        };
        img.src = getFramePath(idx);
      };

      const workers = Math.min(effectiveConcurrency, order.length);
      for (let w = 0; w < workers; w++) {
        loadNext();
      }
    };

    const evictNonKeyframes = () => {
      if (!isCompactViewport || !startedRef.current) return;
      // Preserve keyframes (every 6th + endpoints) for instant re-entry; free dense frames offscreen on mobile
      for (let i = 1; i < totalFrames - 1; i++) {
        if (i % 6 !== 0 && images[i]) {
          images[i].onload = null;
          images[i].onerror = null;
          images[i] = null;
        }
      }
      startedRef.current = false;
    };

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          startLoading();
          if (!isCompactViewport) {
            loadObserver.disconnect();
          }
        }
      },
      { rootMargin: preloadMargin }
    );
    loadObserver.observe(el);

    let evictionObserver = null;
    if (isCompactViewport) {
      evictionObserver = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting && startedRef.current) {
            evictNonKeyframes();
          }
        },
        { rootMargin: '2200px 0px', threshold: 0 }
      );
      evictionObserver.observe(el);
    }

    return () => {
      cancelled = true;
      startedRef.current = false;
      loadObserver.disconnect();
      if (evictionObserver) evictionObserver.disconnect();
      images.forEach((img) => {
        if (img) {
          img.onload = null;
          img.onerror = null;
        }
      });
      imagesRef.current = [];
    };
  }, [containerRef, totalFrames, getFramePath, preloadMargin, concurrency]);

  const getFrameImage = (frameIndex) => {
    const images = imagesRef.current;
    if (!images || images.length === 0) return null;

    const target = Math.max(0, Math.min(totalFrames - 1, Math.round(frameIndex)));
    const direct = images[target];
    if (direct && direct.complete && direct.naturalWidth !== 0) {
      return direct;
    }

    // Nearest loaded fallback so fast scroll never flashes empty canvas
    for (let offset = 1; offset <= 16; offset++) {
      const prev = images[target - offset];
      if (prev && prev.complete && prev.naturalWidth !== 0) return prev;
      const next = images[target + offset];
      if (next && next.complete && next.naturalWidth !== 0) return next;
    }
    return null;
  };

  return { getFrameImage };
}
