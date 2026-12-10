import React, { useEffect, useRef, useState } from 'react';
import { Globe, Compass, Sun, CloudRain, Trees, Snowflake, Lock } from 'lucide-react';
import { BiomeId, Season } from '../data/biomes';

export const BIOME_ISLAND_ASSETS: Record<
  BiomeId,
  {
    localUrl: string;
    unsplashFallbackUrl: string;
    labelAr: string;
  }
> = {
  mediterranean: {
    localUrl: '/assets/aistudio/image_f87eb804_7d67d6cd.jpg',
    unsplashFallbackUrl:
      'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1000&q=80',
    labelAr: 'إقليم البحر المتوسط'
  },
  chinese: {
    localUrl: '/assets/aistudio/image_17b90ccf_5af41b72.jpg',
    unsplashFallbackUrl:
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
    labelAr: 'الإقليم الصيني'
  },
  west_europe: {
    localUrl: '/assets/aistudio/image_159d2273_dc5702bc.jpg',
    unsplashFallbackUrl:
      'https://images.unsplash.com/photo-1476820865390-c52aeebb9891?auto=format&fit=crop&w=1000&q=80',
    labelAr: 'إقليم غرب أوروبا'
  },
  east_europe: {
    localUrl: '/assets/aistudio/image_82f91a1b_bfc334b8.jpg',
    unsplashFallbackUrl:
      'https://images.unsplash.com/photo-1483921020237-2ff51e8e4b22?auto=format&fit=crop&w=1000&q=80',
    labelAr: 'إقليم شرق أوروبا'
  }
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  angle: number;
  spin: number;
}

/**
 * Displays the exact attached isometric floating island for the given biome
 * with the top Arabic reference banner cropped out (y: 18.5%..99.5%).
 * When `isUnlocked` is false, applies `filter: blur(28px) brightness(0.75)`
 * and renders a sleek frosted lock overlay prompting the user to craft the biome.
 */
export const BiomeIslandStage: React.FC<{
  biomeId: BiomeId;
  season?: Season;
  showParticles?: boolean;
  isUnlocked?: boolean;
  compactLockOverlay?: boolean;
  className?: string;
  fixedHeightClass?: string;
}> = ({
  biomeId,
  season,
  showParticles = true,
  isUnlocked = false,
  compactLockOverlay = false,
  className = '',
  fixedHeightClass
}) => {
  const asset = BIOME_ISLAND_ASSETS[biomeId];
  const [imgStage, setImgStage] = useState<'local' | 'unsplash' | 'gradient'>('local');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setImgStage('local');
  }, [biomeId]);

  useEffect(() => {
    if (!showParticles || !isUnlocked) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 640;
    const H = 360;
    const particles: Particle[] = [];

    const mode: 'sunbeams' | 'rain' | 'autumn_leaves' | 'snow' =
      season === 'winter' && biomeId === 'mediterranean'
        ? 'rain'
        : season === 'winter' && (biomeId === 'west_europe' || biomeId === 'east_europe')
        ? 'snow'
        : biomeId === 'mediterranean'
        ? 'sunbeams'
        : biomeId === 'chinese'
        ? 'rain'
        : biomeId === 'west_europe'
        ? 'autumn_leaves'
        : 'snow';

    const count = mode === 'rain' ? 55 : mode === 'snow' ? 48 : 34;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx:
          mode === 'rain'
            ? -1.1
            : mode === 'autumn_leaves'
            ? 0.8 + Math.random() * 0.5
            : mode === 'snow'
            ? -0.4 + Math.random() * 0.8
            : (Math.random() - 0.5) * 0.35,
        vy:
          mode === 'rain'
            ? 4.6 + Math.random() * 1.8
            : mode === 'autumn_leaves'
            ? 1.1 + Math.random() * 0.7
            : mode === 'snow'
            ? 1.2 + Math.random() * 0.8
            : -0.25 - Math.random() * 0.25,
        size: mode === 'rain' ? 12 + Math.random() * 5 : 2.5 + Math.random() * 2.2,
        alpha: 0.35 + Math.random() * 0.5,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.04
      });
    }

    let animId: number;
    let tick = 0;

    const render = () => {
      tick++;
      ctx.clearRect(0, 0, W, H);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;

        if (mode === 'autumn_leaves' || mode === 'snow') {
          p.x += Math.sin(tick * 0.04 + p.angle) * 0.45;
        }

        if (p.y > H + 12) {
          p.y = -10;
          p.x = Math.random() * W;
        }
        if (p.y < -12) {
          p.y = H + 10;
          p.x = Math.random() * W;
        }
        if (p.x > W + 12) p.x = -10;
        if (p.x < -12) p.x = W + 10;

        ctx.save();
        ctx.globalAlpha = p.alpha;

        if (mode === 'sunbeams') {
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (mode === 'rain') {
          ctx.strokeStyle = '#BAE6FD';
          ctx.lineWidth = 1.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.8, p.y + p.size);
          ctx.stroke();
        } else if (mode === 'autumn_leaves') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = '#FB923C';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.7, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [biomeId, season, showParticles, isUnlocked]);

  // Crop region of the 16:9 attached image that excludes the top title banner (top 18.5%)
  const cropX = 3;
  const cropY = 18.5;
  const cropW = 94;
  const cropH = 81;

  return (
    <div
      dir="ltr"
      className={`relative overflow-hidden select-none bg-gradient-to-br from-[#F8F5FF] via-[#EFE7FF] to-[#E5D9FF] ${
        fixedHeightClass ? fixedHeightClass : ''
      } ${className}`}
      style={
        fixedHeightClass
          ? undefined
          : { aspectRatio: `${16 * (cropW / 100)} / ${9 * (cropH / 100)}` }
      }
    >
      {/* Artwork Wrapper with Heavy Blur Lock when Undiscovered */}
      <div
        className="w-full h-full transition-all duration-500"
        style={{
          filter: isUnlocked ? 'blur(0px) brightness(1)' : 'blur(35px) brightness(0.65)',
          transform: isUnlocked ? 'scale(1)' : 'scale(1.1)'
        }}
      >
        {imgStage === 'local' && (
          <div
            className="relative w-full h-full overflow-hidden flex items-center justify-center"
            style={{
              background:
                'linear-gradient(115deg, #FAF2E6 0%, #EEF4FA 55%, #DCEAF5 100%)'
            }}
          >
            <div
              className="relative w-full h-full overflow-hidden"
              style={
                fixedHeightClass
                  ? {
                      maxWidth: '460px',
                      aspectRatio: `${16 * (cropW / 100)} / ${9 * (cropH / 100)}`
                    }
                  : undefined
              }
            >
              <img
                src={asset.localUrl}
                alt={asset.labelAr}
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => setImgStage('unsplash')}
                className="absolute max-w-none pointer-events-none select-none"
                style={{
                  width: `${(100 / cropW) * 100}%`,
                  height: `${(100 / cropH) * 100}%`,
                  left: `${(-cropX / cropW) * 100}%`,
                  top: `${(-cropY / cropH) * 100}%`
                }}
              />
            </div>
          </div>
        )}

        {imgStage === 'unsplash' && (
          <img
            src={asset.unsplashFallbackUrl}
            alt={asset.labelAr}
            referrerPolicy="no-referrer"
            draggable={false}
            onError={() => setImgStage('gradient')}
            className="w-full h-full object-cover object-center pointer-events-none select-none"
          />
        )}

        {imgStage === 'gradient' && (
          <div className="w-full h-full bg-gradient-to-br from-[#F5D0FE] via-[#EFE7FF] to-[#E0E7FF] flex flex-col items-center justify-center gap-2 p-4 text-[#3B0764]">
            {biomeId === 'mediterranean' && <Sun className="w-10 h-10 text-[#9333EA]" />}
            {biomeId === 'chinese' && <CloudRain className="w-10 h-10 text-[#9333EA]" />}
            {biomeId === 'west_europe' && <Trees className="w-10 h-10 text-[#9333EA]" />}
            {biomeId === 'east_europe' && <Snowflake className="w-10 h-10 text-[#9333EA]" />}
            <span className="text-sm font-extrabold">{asset.labelAr}</span>
          </div>
        )}
      </div>

      {/* Weather Particles Overlay (Only shown when biome is unlocked) */}
      {showParticles && isUnlocked && (
        <canvas
          ref={canvasRef}
          width={640}
          height={360}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      )}

      {/* Prominent Frosted Lock Overlay when Undiscovered */}
      {!isUnlocked && (
        <div
          dir="rtl"
          title="مغلق — اكتشفه في مختبر الدمج"
          className="absolute inset-0 z-10 flex items-center justify-center p-2.5 bg-[#3B0764]/30 backdrop-blur-xs transition-opacity duration-500"
        >
          {compactLockOverlay ? (
            <div className="px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-md border-t border-white/90 text-[#3B0764] text-[10px] font-semibold flex items-center justify-center gap-1 shadow-[0_8px_20px_rgba(124,58,237,0.12)] text-center leading-tight">
              <i className="ph-duotone ph-lock-simple text-xs text-[#7E22CE]" />
              <span>مغلق</span>
            </div>
          ) : (
            <div className="max-w-md bg-white/80 backdrop-blur-md border-t border-white/90 rounded-[24px] px-6 py-4 text-center shadow-[0_20px_45px_rgba(59,7,100,0.22)] space-y-2">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#C084FC] to-[#9333EA] text-white flex items-center justify-center mx-auto shadow-md">
                <i className="ph-duotone ph-lock-simple text-xl" />
              </div>
              <p className="text-sm sm:text-base font-semibold text-[#3B0764] leading-relaxed">
                مغلق — اكتشفه في مختبر الدمج
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const PixelGlobeIcon: React.FC<{ category: 'warm' | 'cold'; className?: string }> = ({
  category,
  className = 'w-11 h-11'
}) => {
  const isWarm = category === 'warm';
  return (
    <div
      className={`rounded-lg border-[1.5px] flex flex-col items-center justify-center shrink-0 ${
        isWarm
          ? 'bg-[#F5D0FE] border-[#D946EF] text-[#6B21A8]'
          : 'bg-[#E0E7FF] border-[#818CF8] text-[#4338CA]'
      } ${className}`}
    >
      <Globe className="w-5 h-5" />
      <span className="text-[9px] font-bold mt-0.5" dir="ltr">
        {isWarm ? '30°-45°' : '45°-60°'}
      </span>
    </div>
  );
};

export const PixelContinentMap: React.FC<{ side: 'west' | 'east'; className?: string }> = ({
  side,
  className = 'w-14 h-10'
}) => {
  const isWest = side === 'west';
  return (
    <div
      className={`rounded-lg border-[1.5px] flex items-center justify-center gap-1 px-2 shrink-0 ${
        isWest
          ? 'bg-[#F5D0FE] border-[#D946EF] text-[#3B0764]'
          : 'bg-[#E0E7FF] border-[#818CF8] text-[#3B0764]'
      } ${className}`}
    >
      <Compass className="w-4 h-4 shrink-0 text-[#7E22CE]" />
      <span className="text-[11px] font-bold">{isWest ? 'غرب' : 'شرق'}</span>
    </div>
  );
};

export const PixelFloraSprite: React.FC<{
  biomeId: BiomeId;
  isUnlocked?: boolean;
  className?: string;
}> = ({ biomeId, isUnlocked = false, className = 'w-12 h-12' }) => {
  const isWarm = biomeId === 'mediterranean' || biomeId === 'chinese';
  return (
    <div
      className={`rounded-lg overflow-hidden border-[1.5px] shrink-0 ${
        isWarm ? 'border-[#D946EF]' : 'border-[#818CF8]'
      } ${className}`}
    >
      <BiomeIslandStage
        biomeId={biomeId}
        showParticles={false}
        isUnlocked={isUnlocked}
        compactLockOverlay={true}
        className="w-full h-full"
      />
    </div>
  );
};

export const PixelFaunaSprite: React.FC<{
  biomeId: BiomeId;
  isUnlocked?: boolean;
  className?: string;
}> = ({ biomeId, isUnlocked = false, className = 'w-12 h-12' }) => {
  const isWarm = biomeId === 'mediterranean' || biomeId === 'chinese';
  return (
    <div
      className={`rounded-lg overflow-hidden border-[1.5px] shrink-0 ${
        isWarm ? 'border-[#D946EF]' : 'border-[#818CF8]'
      } ${className}`}
    >
      <BiomeIslandStage
        biomeId={biomeId}
        showParticles={false}
        isUnlocked={isUnlocked}
        compactLockOverlay={true}
        className="w-full h-full"
      />
    </div>
  );
};
