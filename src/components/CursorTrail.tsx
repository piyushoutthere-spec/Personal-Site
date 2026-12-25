import { useEffect, useRef } from 'react';

interface CursorTrailProps {
  enabled: boolean;
  overdrive: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
}

export function CursorTrail({ enabled, overdrive }: CursorTrailProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overdriveRef = useRef(overdrive);

  useEffect(() => {
    overdriveRef.current = overdrive;
  }, [overdrive]);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia && !window.matchMedia('(pointer: fine)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = [];
    let lastSpawn = 0;

    let rafId = 0;
    let hidden = document.hidden;

    const tick = () => {
      if (hidden) {
        rafId = 0;
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.04;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fillStyle = overdriveRef.current
          ? `rgba(224, 122, 255, ${p.life * 0.55})`
          : `rgba(56, 232, 255, ${p.life * 0.45})`;
        ctx.fill();
      }

      // Stop loop completely when idle so cursor trail uses 0% CPU/GPU
      if (particles.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafId && !hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastSpawn < 28) return;
      lastSpawn = now;
      if (particles.length > 26) particles.shift();
      particles.push({
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        life: 1,
        size: 1.5 + Math.random() * 1.8,
      });
      ensureLoop();
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden && particles.length > 0) ensureLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <canvas ref={canvasRef} className="cursor-trail-canvas" aria-hidden="true" />;
}
