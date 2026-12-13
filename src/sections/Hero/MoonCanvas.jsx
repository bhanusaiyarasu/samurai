import { useMemo, useRef, useState, useEffect } from 'react';
import { useCanvas } from '../../hooks/useCanvas';
import { useDeviceFallback } from '../../hooks/useDeviceFallback';

export default function MoonCanvas({ paused = false }) {
  const isTouchOrReducedMotion = useDeviceFallback();
  const [moonImage, setMoonImage] = useState(null);

  // Preload optimized WebP moon texture
  useEffect(() => {
    const img = new Image();
    img.decoding = 'async';
    img.src = '/moon_texture.webp';
    img.onload = () => {
      setMoonImage(img);
    };
  }, []);

  // Generate floating energy shards
  const shards = useMemo(() => {
    return [
      { xPct: 0.22, yPct: 0.28, z: 1.8, size: 10, speed: 0.5, phase: 0 },
      { xPct: 0.78, yPct: 0.22, z: 2.5, size: 8, speed: -0.7, phase: Math.PI / 3 },
      { xPct: 0.15, yPct: 0.72, z: 0.7, size: 15, speed: 0.3, phase: Math.PI / 1.5 },
      { xPct: 0.85, yPct: 0.68, z: 1.4, size: 12, speed: 0.6, phase: Math.PI },
      { xPct: 0.48, yPct: 0.82, z: 1.1, size: 13, speed: -0.4, phase: Math.PI / 2 },
    ];
  }, []);

  const thetaRef = useRef(0);
  const rotationSpeedRef = useRef(0.04); // Fast spin on initial entrance

  const draw = (ctx, frameCount, timestamp, dpr) => {
    const canvas = ctx.canvas;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    ctx.clearRect(0, 0, width, height);

    // Responsive scaling and positioning (diameter occupies 15% of viewport width)
    // Responsive scaling and positioning (diameter occupies 15% of viewport width)
    const isMobile = width < 768;
    
    // Desktop diameter 15vw (radius 7.5vw), clamped between 180px and 280px diameter (90px and 140px radius)
    const tempRadius = width * 0.075;
    const moonRadius = isMobile ? width * 0.16 : Math.max(90, Math.min(140, tempRadius));
    
    // Desktop Center Coordinates: shifted down so it clears top header and sits in open sky
    const cx = isMobile ? width * 0.50 : width * 0.16;
    const cy = isMobile ? height * 0.26 : height * 0.22;

    // 1. Draw Background Shards (z > 1.5)
    shards.forEach((shard) => {
      if (shard.z > 1.5) {
        drawShard(ctx, shard, frameCount, width, height, cx, cy);
      }
    });

    // 2. Draw Solar/Celestial Corona Glow (Full 360-degree radiant crimson aura)
    const pulse = Math.sin(frameCount * 0.01) * 0.02 + 0.18;
    const glowGrad = ctx.createRadialGradient(
      cx,
      cy,
      moonRadius * 0.7,
      cx,
      cy,
      moonRadius * 2.5
    );
    glowGrad.addColorStop(0, `hsla(355, 95%, 52%, ${pulse * 0.85})`);
    glowGrad.addColorStop(0.25, `hsla(355, 90%, 45%, ${pulse * 0.5})`);
    glowGrad.addColorStop(0.55, `hsla(355, 80%, 25%, ${pulse * 0.2})`);
    glowGrad.addColorStop(1, 'rgba(7, 7, 8, 0)');

    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, moonRadius * 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 3. Draw Moon Body Sphere (Clipped to boundary)
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, moonRadius, 0, Math.PI * 2);
    ctx.clip();

    // Moon body base shading: Deep obsidian backdrop
    ctx.fillStyle = '#0a0a0d';
    ctx.fill();

    // 4. Draw Photographic Rotating Moon Texture (Full 100% spherical visibility)
    // Faster, dynamic rotation speed (approx 10-12s full revolution)
    if (isTouchOrReducedMotion) {
      rotationSpeedRef.current = 0.0035; // Responsive fallback
    } else {
      rotationSpeedRef.current += (0.009 - rotationSpeedRef.current) * 0.025;
    }
    thetaRef.current += rotationSpeedRef.current;
    const thetaVal = thetaRef.current;

    if (moonImage) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(thetaVal);
      // Draw fully radiant photographic texture
      ctx.drawImage(moonImage, -moonRadius, -moonRadius, moonRadius * 2, moonRadius * 2);
      ctx.restore();
    }

    // 5. Subtle 3D Spherical Edge Falloff (Enhances spherical curvature without covering craters)
    const sphereCurvature = ctx.createRadialGradient(
      cx,
      cy,
      moonRadius * 0.65,
      cx,
      cy,
      moonRadius
    );
    sphereCurvature.addColorStop(0, 'rgba(0, 0, 0, 0)');
    sphereCurvature.addColorStop(0.75, 'rgba(7, 7, 10, 0.12)');
    sphereCurvature.addColorStop(0.95, 'rgba(7, 7, 10, 0.38)');
    sphereCurvature.addColorStop(1, 'rgba(7, 7, 10, 0.65)');
    ctx.fillStyle = sphereCurvature;
    ctx.beginPath();
    ctx.arc(cx, cy, moonRadius, 0, Math.PI * 2);
    ctx.fill();

    // Subtle atmospheric red ambient tint across the sphere
    const atmosRedTint = ctx.createRadialGradient(
      cx + moonRadius * 0.2,
      cy - moonRadius * 0.2,
      moonRadius * 0.1,
      cx,
      cy,
      moonRadius
    );
    atmosRedTint.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
    atmosRedTint.addColorStop(0.6, 'rgba(209, 26, 42, 0.08)');
    atmosRedTint.addColorStop(1, 'rgba(209, 26, 42, 0.22)');
    ctx.fillStyle = atmosRedTint;
    ctx.beginPath();
    ctx.arc(cx, cy, moonRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); // Restore clipping boundary

    // 6. Draw Full 360-Degree Radiant Rim Glow (layered strokes, avoiding heavy mobile shadowBlur)
    ctx.save();
    ctx.translate(cx, cy);

    // Wide soft crimson light bleed
    ctx.strokeStyle = 'rgba(243, 22, 41, 0.22)';
    ctx.lineWidth = isMobile ? 6 : 10;
    ctx.beginPath();
    ctx.arc(0, 0, moonRadius + 0.5, 0, Math.PI * 2);
    ctx.stroke();

    // Crimson rim envelope
    ctx.strokeStyle = 'rgba(243, 22, 41, 0.65)';
    ctx.lineWidth = isMobile ? 2.2 : 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, moonRadius + 0.5, 0, Math.PI * 2);
    ctx.stroke();

    // Sharp celestial white-hot inner rim
    ctx.strokeStyle = 'rgba(255, 240, 242, 0.85)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, moonRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();

    // 7. Draw Foreground Shards (z <= 1.5)
    shards.forEach((shard) => {
      if (shard.z <= 1.5) {
        drawShard(ctx, shard, frameCount, width, height, cx, cy);
      }
    });
  };

  const drawShard = (ctx, shard, frameCount, width, height, cx, cy) => {
    const hoverTime = frameCount * 0.005 + shard.phase;
    const hoverY = Math.sin(hoverTime) * 12;

    const isMobile = width < 768;
    const defaultCxPct = isMobile ? 0.50 : 0.11;
    const defaultCyPct = isMobile ? 0.22 : 0.09;

    const bx = cx + (shard.xPct - defaultCxPct) * width;
    const by = cy + (shard.yPct - defaultCyPct) * height + hoverY;

    const scale = 1.3 / shard.z;
    const w = shard.size * scale;
    const h = shard.size * 2 * scale;

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(hoverTime * 0.12 * (shard.speed > 0 ? 1 : -1));

    const shardGrad = ctx.createLinearGradient(0, -h, 0, h);
    shardGrad.addColorStop(0, '#ffffff');
    shardGrad.addColorStop(0.35, 'hsl(355, 92%, 55%)');
    shardGrad.addColorStop(1, 'hsl(355, 92%, 25%)');

    ctx.fillStyle = shardGrad;
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.lineTo(w, 0);
    ctx.lineTo(0, h);
    ctx.lineTo(-w, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.restore();
  };

  const { canvasRef } = useCanvas(draw, { paused, maxDpr: 1.5, mobileMaxFps: 36 });

  return (
    <canvas
      ref={canvasRef}
      className="moon-canvas"
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}
