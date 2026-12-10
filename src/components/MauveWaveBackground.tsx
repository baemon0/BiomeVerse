import React, { useEffect, useRef } from 'react';

interface Orb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  phase: number;
  swirlSpeed: number;
  swirlAmp: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  twinklePhase: number;
  twinkleSpeed: number;
  swayPhase: number;
  swaySpeed: number;
}

const PARTICLE_COLORS = [
  'rgba(255, 255, 255, 0.85)', // Luminous pastel white
  'rgba(245, 208, 254, 0.9)',  // Bright lilac-pink
  'rgba(254, 249, 231, 0.88)', // Soft pearl
  'rgba(253, 230, 255, 0.9)',  // Soft lilac-gold highlight
];

export const MauveWaveBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // 5 large, smoothly moving radial-gradient orbs (radius 350px - 500px)
    const orbs: Orb[] = [
      {
        x: width * 0.8,
        y: height * 0.2,
        vx: -1.45,
        vy: 1.05,
        radius: 470,
        color: 'rgba(192, 132, 252, 0.55)', // Rich Mauve
        phase: 0,
        swirlSpeed: 0.016,
        swirlAmp: 0.65
      },
      {
        x: width * 0.2,
        y: height * 0.78,
        vx: 1.35,
        vy: -1.15,
        radius: 440,
        color: 'rgba(217, 70, 239, 0.35)', // Dusty Orchid
        phase: 1.4,
        swirlSpeed: 0.019,
        swirlAmp: 0.75
      },
      {
        x: width * 0.35,
        y: height * 0.35,
        vx: 1.55,
        vy: 0.95,
        radius: 490,
        color: 'rgba(168, 85, 247, 0.45)', // Deep Lilac
        phase: 2.8,
        swirlSpeed: 0.014,
        swirlAmp: 0.6
      },
      {
        x: width * 0.15,
        y: height * 0.18,
        vx: 1.2,
        vy: 1.3,
        radius: 390,
        color: 'rgba(129, 140, 248, 0.40)', // Soft Wisteria
        phase: 4.1,
        swirlSpeed: 0.021,
        swirlAmp: 0.7
      },
      {
        x: width * 0.75,
        y: height * 0.75,
        vx: -1.3,
        vy: -1.25,
        radius: 365,
        color: 'rgba(192, 132, 252, 0.55)', // Rich Mauve
        phase: 5.2,
        swirlSpeed: 0.017,
        swirlAmp: 0.65
      }
    ];

    // 52 floating glowing light particles (Bokeh / Firefly sparkles)
    const PARTICLE_COUNT = 52;
    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -(0.22 + Math.random() * 0.48), // Gently float upward
      radius: 2 + Math.random() * 5,      // 2px to 7px radius
      color: PARTICLE_COLORS[idx % PARTICLE_COLORS.length],
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.02 + Math.random() * 0.035,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.01 + Math.random() * 0.02
    }));

    const render = () => {
      // Base soft mauve fill (#F3E8FF)
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#F3E8FF';
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < orbs.length; i++) {
        const orb = orbs[i];
        orb.phase += orb.swirlSpeed;

        // Smooth glide + organic swirl
        orb.x += orb.vx + Math.cos(orb.phase) * orb.swirlAmp;
        orb.y += orb.vy + Math.sin(orb.phase * 1.15) * orb.swirlAmp;

        // Gentle boundary bounce so orbs visibly glide and rebound across the viewport
        const pad = orb.radius * 0.18;
        if (orb.x < -pad) {
          orb.x = -pad;
          orb.vx = Math.abs(orb.vx);
        } else if (orb.x > width + pad) {
          orb.x = width + pad;
          orb.vx = -Math.abs(orb.vx);
        }

        if (orb.y < -pad) {
          orb.y = -pad;
          orb.vy = Math.abs(orb.vy);
        } else if (orb.y > height + pad) {
          orb.y = height + pad;
          orb.vy = -Math.abs(orb.vy);
        }

        // Draw smooth radial gradient orb
        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius);
        grad.addColorStop(0, orb.color);
        grad.addColorStop(0.55, orb.color.replace(/[\d.]+\)$/, (m) => `${parseFloat(m) * 0.55})`));
        grad.addColorStop(1, 'rgba(243, 232, 255, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render floating glowing light particles (Bokeh / Firefly sparkles) on top of the mauve waves
      ctx.save();
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#E879F9';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.twinklePhase += p.twinkleSpeed;
        p.swayPhase += p.swaySpeed;

        p.x += p.vx + Math.sin(p.swayPhase) * 0.35;
        p.y += p.vy;

        // Wrap smoothly around screen edges
        if (p.y < -p.radius * 3) {
          p.y = height + p.radius * 3;
          p.x = Math.random() * width;
        }
        if (p.x < -p.radius * 3) {
          p.x = width + p.radius * 3;
        } else if (p.x > width + p.radius * 3) {
          p.x = -p.radius * 3;
        }

        // Smooth twinkling/pulsing opacity effect
        const pulse = 0.25 + 0.75 * ((Math.sin(p.twinklePhase) + 1) * 0.5);
        ctx.globalAlpha = pulse;

        const pGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
        pGrad.addColorStop(0, p.color);
        pGrad.addColorStop(0.55, p.color);
        pGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      id="bg-canvas"
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -1,
        pointerEvents: 'none'
      }}
    />
  );
};
