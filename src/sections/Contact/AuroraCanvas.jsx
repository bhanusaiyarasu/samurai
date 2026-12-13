import { useEffect, useRef } from 'react';

export default function AuroraCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = null;
    let time = 0;
    let isVisible = false;
    let w = 0;
    let h = 0;
    let lastFrameTs = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = window.innerWidth <= 768 ? 0.65 : 1;
      w = Math.max(1, Math.round(rect.width * scale));
      h = Math.max(1, Math.round(rect.height * scale));
      // Smooth atmospheric gradients don't need full DPR; downscales cleanly on mobile GPUs
      canvas.width = w;
      canvas.height = h;
    };

    resize();
    window.addEventListener('resize', resize);

    const waves = [
      { speed: 0.008, freq: 0.002, amp: 140, hue: 354, sat: 92, light: 42, alpha: 0.32, yOffset: 0.65 },
      { speed: 0.012, freq: 0.003, amp: 110, hue: 350, sat: 96, light: 36, alpha: 0.28, yOffset: 0.58 },
      { speed: 0.006, freq: 0.0018, amp: 160, hue: 358, sat: 90, light: 48, alpha: 0.24, yOffset: 0.72 },
      { speed: 0.015, freq: 0.0025, amp: 90, hue: 345, sat: 85, light: 30, alpha: 0.20, yOffset: 0.52 },
    ];

    const render = (now) => {
      if (!isVisible || document.hidden) {
        animId = null;
        return;
      }

      const isMobile = window.innerWidth <= 768;
      if (isMobile && now - lastFrameTs < 32) {
        animId = requestAnimationFrame(render);
        return;
      }
      lastFrameTs = now;

      time += isMobile ? 1.8 : 1;

      ctx.fillStyle = '#060607';
      ctx.fillRect(0, 0, w, h);

      const centerGlow = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.05, w * 0.5, h * 0.45, w * 0.6);
      centerGlow.addColorStop(0, 'rgba(209, 26, 42, 0.18)');
      centerGlow.addColorStop(0.5, 'rgba(128, 18, 30, 0.08)');
      centerGlow.addColorStop(1, 'rgba(6, 6, 7, 0)');
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, w, h);

      const step = w <= 600 ? 22 : 12;
      for (let i = 0; i < waves.length; i++) {
        const wave = waves[i];
        ctx.beginPath();
        ctx.moveTo(0, h);

        const baseY = h * wave.yOffset;
        for (let x = 0; x <= w + step; x += step) {
          const y1 = Math.sin(x * wave.freq + time * wave.speed) * wave.amp;
          const y2 = Math.cos(x * wave.freq * 1.5 - time * wave.speed * 0.8) * (wave.amp * 0.45);
          const y3 = Math.sin(x * 0.0008 + time * 0.005) * (wave.amp * 0.25);
          ctx.lineTo(x, baseY + y1 + y2 + y3);
        }

        ctx.lineTo(w, h);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, baseY - wave.amp, 0, h);
        grad.addColorStop(0, `hsla(${wave.hue}, ${wave.sat}%, ${wave.light}%, ${wave.alpha})`);
        grad.addColorStop(0.35, `hsla(${wave.hue}, ${wave.sat}%, ${wave.light * 0.7}%, ${wave.alpha * 0.6})`);
        grad.addColorStop(0.7, `hsla(${wave.hue}, ${wave.sat}%, 15%, ${wave.alpha * 0.2})`);
        grad.addColorStop(1, 'rgba(6, 6, 7, 0)');

        ctx.fillStyle = grad;
        ctx.fill();
      }

      const vignette = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.2, w * 0.5, h * 0.5, w * 0.7);
      vignette.addColorStop(0, 'rgba(6, 6, 7, 0)');
      vignette.addColorStop(0.7, 'rgba(6, 6, 7, 0.35)');
      vignette.addColorStop(1, 'rgba(6, 6, 7, 0.9)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

      animId = requestAnimationFrame(render);
    };

    const start = () => {
      if (!animId && isVisible && !document.hidden) {
        animId = requestAnimationFrame(render);
      }
    };

    const stop = () => {
      if (animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) start();
        else stop();
      },
      { rootMargin: '250px 0px', threshold: 0.01 }
    );
    observer.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="aurora-canvas" aria-hidden="true" />;
}
