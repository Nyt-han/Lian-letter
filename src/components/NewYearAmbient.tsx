import { useEffect, useRef } from 'react';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
}

const PALETTES = [
  ['#F6E2A8', '#DFC079', '#FFF8E1'],
  ['#F5C6CE', '#F8E3E7', '#DFC079'],
  ['#C8DAFF', '#EEF4FF', '#DFC079'],
  ['#FDE68A', '#F5D0A9', '#FFFFFF'],
];

const MOTES = [
  { top: '12%', left: '8%', size: 2.5, dur: '5.5s', delay: '0s', color: '#E8CD8A' },
  { top: '24%', left: '22%', size: 2, dur: '7s', delay: '1.2s', color: '#FFF4D6' },
  { top: '15%', left: '48%', size: 2.5, dur: '6.2s', delay: '0.6s', color: '#E8CD8A' },
  { top: '34%', left: '74%', size: 2, dur: '8s', delay: '2.1s', color: '#FFF4D6' },
  { top: '18%', left: '89%', size: 3, dur: '6.6s', delay: '0.9s', color: '#D4AF5F' },
  { top: '58%', left: '14%', size: 2, dur: '7.4s', delay: '1.7s', color: '#FFF4D6' },
  { top: '76%', left: '34%', size: 2.5, dur: '6.8s', delay: '0.4s', color: '#E8CD8A' },
  { top: '68%', left: '66%', size: 2, dur: '5.8s', delay: '2.6s', color: '#FFF4D6' },
  { top: '84%', left: '85%', size: 2.5, dur: '7.8s', delay: '1.4s', color: '#D4AF5F' },
];

export function NewYearAmbient() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let nextLaunch = performance.now() + 700;
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const launchFirework = () => {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const x = width * (0.1 + Math.random() * 0.8);
      const targetY = height * (0.12 + Math.random() * 0.34);
      rockets.push({
        x,
        y: height + 10,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -(4.4 + Math.random() * 1.9),
        targetY,
        color: palette[0],
        trail: [],
      });
    };

    const explode = (rocket: Rocket) => {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const count = 38 + Math.floor(Math.random() * 20);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = 0.95 + Math.random() * 2.5;
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.95,
          decay: 0.01 + Math.random() * 0.008,
          size: 1.2 + Math.random() * 1.5,
          color: palette[i % palette.length],
        });
      }
      // Bright inner ring
      for (let i = 0; i < 15; i++) {
        const angle = (Math.PI * 2 * i) / 15;
        const speed = 0.5 + Math.random() * 0.55;
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.9,
          decay: 0.016 + Math.random() * 0.008,
          size: 1.2,
          color: '#FFFFFF',
        });
      }
    };

    const tick = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (now >= nextLaunch && rockets.length < 5) {
        launchFirework();
        nextLaunch = now + 950 + Math.random() * 1200;
      }

      // Update & draw rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.985;

        // Draw delicate tail
        for (let t = 0; t < r.trail.length; t++) {
          const p = r.trail[t];
          const frac = (t + 1) / r.trail.length;
          ctx.beginPath();
          ctx.arc(p.x, p.y, frac * 1.4, 0, Math.PI * 2);
          ctx.fillStyle = r.color;
          ctx.globalAlpha = frac * 0.38;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF8E1';
        ctx.globalAlpha = 0.78;
        ctx.fill();

        if (r.y <= r.targetY || r.vy > -1.0) {
          explode(r);
          rockets.splice(i, 1);
        }
      }

      // Update & draw small starburst sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.968;
        s.vy = s.vy * 0.968 + 0.028; // subtle gravity drift
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = Math.max(0, s.alpha * 0.84);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    // Seed three staggered opening bursts shortly after load
    launchFirework();
    const timerA = window.setTimeout(launchFirework, 450);
    const timerB = window.setTimeout(launchFirework, 950);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerA);
      window.clearTimeout(timerB);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden ny-stars"
      aria-hidden="true"
    >
      {MOTES.map((m, i) => (
        <span
          key={i}
          className="ny-mote absolute rounded-full opacity-35"
          style={{
            top: m.top,
            left: m.left,
            width: `${m.size}px`,
            height: `${m.size}px`,
            backgroundColor: m.color,
            boxShadow: `0 0 8px 1px ${m.color}`,
            ['--dur' as string]: m.dur,
            ['--delay' as string]: m.delay,
          }}
        />
      ))}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
