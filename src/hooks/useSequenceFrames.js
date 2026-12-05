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

    // Build prioritized load order: frame 0 -> keyframes (every 6th + last) -> remaining frames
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
    for (let i = 0; i < totalFrames; i++) pushIdx(i);

    const startLoading = () => {
      if (startedRef.current || cancelled) return;
      startedRef.current = true;

      let cursor = 0;
      let firstDrawn = false;

      const loadNext = () => {
        if (cancelled || cursor >= order.length) return;
        const idx = order[cursor++];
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

      const workers = Math.min(concurrency, order.length);
      for (let w = 0; w < workers; w++) {
        loadNext();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          startLoading();
          observer.disconnect();
        }
      },
      { rootMargin: preloadMargin }
    );

    observer.observe(el);

    return () => {
      cancelled = true;
      startedRef.current = false;
      observer.disconnect();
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
