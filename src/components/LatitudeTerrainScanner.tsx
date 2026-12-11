import React, { useEffect, useMemo, useRef, useState } from 'react';
import { soundFX } from '../utils/sound';

export type ContinentSide = 'west' | 'east';

type ScannerZoneId =
  | 'tropical'
  | 'mediterranean'
  | 'chinese'
  | 'cold_west'
  | 'cold_east';

interface ScannerZoneConfig {
  id: ScannerZoneId;
  biomeName: string;
  zoneLabel: string;
  rangeCard: string;
  vegetationCard: string;
  rainCard: string;
  temperatureCard: string;
  weatherMode: 'tropical_sun' | 'winter_rain' | 'monsoon_rain' | 'cold_rain';
  spriteBgPosition: string | null;
  callouts: Array<{
    text: string;
    icon: string;
    positionClass: string;
    accent?: 'emerald' | 'amber' | 'violet';
  }>;
  atmosphereGradient: string;
  scanColor: string;
  scanGlow: string;
}

const DIORAMA_SPRITE_URL = '/assets/aistudio/image_a2e1bce9__1__28ee08b2.jpg';

const ZONE_CONFIGS: Record<ScannerZoneId, ScannerZoneConfig> = {
  tropical: {
    id: 'tropical',
    biomeName: 'المنطقة الحارة الاستوائية',
    zoneLabel: 'المنطقة الحارة',
    rangeCard: '0° - 29° (المنطقة المدارية الحارة)',
    vegetationCard: 'غابات استوائية كثيفة ونخيل',
    rainCard: 'طوال العام (أمطار تصاعدية)',
    temperatureCard: 'حار جداً طوال العام (أشعة عمودية)',
    weatherMode: 'tropical_sun',
    spriteBgPosition: null,
    atmosphereGradient:
      'radial-gradient(circle at 50% 35%, rgba(251, 191, 36, 0.28) 0%, rgba(245, 158, 11, 0.14) 48%, rgba(254, 243, 199, 0.08) 100%)',
    scanColor: '#F59E0B',
    scanGlow: 'rgba(245, 158, 11, 0.55)',
    callouts: [
      {
        text: 'منطقة حارة استوائية — حرّك الشريط أعلى من 30° للوصول للأقاليم المعتدلة',
        icon: 'ph-sun-horizon',
        positionClass: 'top-4 left-1/2 -translate-x-1/2 max-w-[92%] sm:max-w-[82%]',
        accent: 'amber'
      },
      {
        text: 'أشعة شمس عمودية وحرارة مرتفعة',
        icon: 'ph-thermometer-hot',
        positionClass: 'bottom-4 right-4 sm:right-6',
        accent: 'amber'
      }
    ]
  },
  mediterranean: {
    id: 'mediterranean',
    biomeName: 'إقليم البحر المتوسط',
    zoneLabel: 'المعتدل الدافئ',
    rangeCard: '30° - 40° غرب القارات',
    vegetationCard: 'الزيتون، الأرز، بلوط الفلين',
    rainCard: 'شتوية (أمطار متوسطة)',
    temperatureCard: 'معتدل دافئ (صيف جاف / شتاء دافئ)',
    weatherMode: 'winter_rain',
    spriteBgPosition: '100% 0%',
    atmosphereGradient:
      'radial-gradient(circle at 52% 42%, rgba(16, 185, 129, 0.14) 0%, rgba(192, 132, 252, 0.14) 54%, rgba(243, 232, 255, 0.08) 100%)',
    scanColor: '#10B981',
    scanGlow: 'rgba(16, 185, 129, 0.55)',
    callouts: [
      {
        text: 'أشجار الزيتون والأرز',
        icon: 'ph-tree',
        positionClass: 'top-4 right-4 sm:right-8',
        accent: 'emerald'
      },
      {
        text: 'تضاريس ساحلية',
        icon: 'ph-waves',
        positionClass: 'top-16 left-4 sm:left-8',
        accent: 'violet'
      },
      {
        text: 'مطر شتوي دافئ',
        icon: 'ph-cloud-rain',
        positionClass: 'bottom-4 left-4 sm:left-8',
        accent: 'emerald'
      }
    ]
  },
  chinese: {
    id: 'chinese',
    biomeName: 'الإقليم الصيني',
    zoneLabel: 'المعتدل الدافئ',
    rangeCard: '30° - 40° شرق القارات',
    vegetationCard: 'الخيزران، الكافور، السنديان',
    rainCard: 'صيفية (أمطار موسمية غزيرة)',
    temperatureCard: 'معتدل دافئ (صيف حار رطب / شتاء معتدل)',
    weatherMode: 'monsoon_rain',
    spriteBgPosition: '0% 100%',
    atmosphereGradient:
      'radial-gradient(circle at 50% 42%, rgba(20, 184, 166, 0.18) 0%, rgba(168, 85, 247, 0.14) 56%, rgba(243, 232, 255, 0.08) 100%)',
    scanColor: '#0D9488',
    scanGlow: 'rgba(13, 148, 136, 0.55)',
    callouts: [
      {
        text: 'غابات الخيزران والكافور',
        icon: 'ph-plant',
        positionClass: 'top-4 right-4 sm:right-8',
        accent: 'emerald'
      },
      {
        text: 'سهول وأودية شرقية',
        icon: 'ph-mountains',
        positionClass: 'top-16 left-4 sm:left-8',
        accent: 'violet'
      },
      {
        text: 'أمطار صيفية غزيرة',
        icon: 'ph-cloud-rain',
        positionClass: 'bottom-4 left-4 sm:left-8',
        accent: 'emerald'
      }
    ]
  },
  cold_west: {
    id: 'cold_west',
    biomeName: 'الإقليم المعتدل البارد (غرب القارات)',
    zoneLabel: 'المعتدل البارد',
    rangeCard: '40° - 60° غرب القارات (نحو القطبين)',
    vegetationCard: 'البلوط، الزان، الصنوبر، الحشائش القصيرة',
    rainCard: 'طوال العام (أمطار كثيرة)',
    temperatureCard: 'معتدل بارد (صيف معتدل / شتاء بارد)',
    weatherMode: 'cold_rain',
    spriteBgPosition: '100% 100%',
    atmosphereGradient:
      'radial-gradient(circle at 50% 42%, rgba(99, 102, 241, 0.16) 0%, rgba(168, 85, 247, 0.16) 56%, rgba(224, 231, 255, 0.1) 100%)',
    scanColor: '#06B6D4',
    scanGlow: 'rgba(6, 182, 212, 0.55)',
    callouts: [
      {
        text: 'يمتد نحو القطبين (40° - 60°)',
        icon: 'ph-compass',
        positionClass: 'top-4 right-4 sm:right-6',
        accent: 'violet'
      },
      {
        text: 'أشجار البلوط والزان (تُسقط أوراقها خريفاً) والصنوبر',
        icon: 'ph-tree-evergreen',
        positionClass: 'bottom-4 right-4 sm:right-6 max-w-[88%] sm:max-w-[58%]',
        accent: 'emerald'
      },
      {
        text: 'أمطار كثيرة وحشائش قصيرة',
        icon: 'ph-cloud-rain',
        positionClass: 'top-16 left-4 sm:left-6',
        accent: 'violet'
      }
    ]
  },
  cold_east: {
    id: 'cold_east',
    biomeName: 'الإقليم المعتدل البارد (شرق القارات)',
    zoneLabel: 'المعتدل البارد',
    rangeCard: '40° - 60° شرق القارات (نحو القطبين)',
    vegetationCard: 'البلوط، الزان، الصنوبر، الحشائش القصيرة',
    rainCard: 'أمطار كثيرة (تزداد صيفاً)',
    temperatureCard: 'معتدل بارد (صيف معتدل / شتاء قارس)',
    weatherMode: 'cold_rain',
    spriteBgPosition: '100% 100%',
    atmosphereGradient:
      'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.16) 0%, rgba(147, 51, 234, 0.16) 56%, rgba(224, 231, 255, 0.1) 100%)',
    scanColor: '#06B6D4',
    scanGlow: 'rgba(6, 182, 212, 0.55)',
    callouts: [
      {
        text: 'يمتد نحو القطبين (40° - 60°)',
        icon: 'ph-compass',
        positionClass: 'top-4 right-4 sm:right-6',
        accent: 'violet'
      },
      {
        text: 'أشجار البلوط والزان (تُسقط أوراقها خريفاً) والصنوبر',
        icon: 'ph-tree-evergreen',
        positionClass: 'bottom-4 right-4 sm:right-6 max-w-[88%] sm:max-w-[58%]',
        accent: 'emerald'
      },
      {
        text: 'أمطار كثيرة وحشائش قصيرة',
        icon: 'ph-cloud-snow',
        positionClass: 'top-16 left-4 sm:left-6',
        accent: 'violet'
      }
    ]
  }
};

const QUICK_JUMP_PRESETS: Array<{ lat: number; side: ContinentSide; label: string }> = [
  { lat: 35, side: 'west', label: 'إقليم البحر المتوسط' },
  { lat: 35, side: 'east', label: 'الإقليم الصيني' },
  { lat: 50, side: 'west', label: 'المعتدل البارد (غرب)' },
  { lat: 52, side: 'east', label: 'المعتدل البارد (شرق)' }
];

const LATITUDE_TICKS = [60, 50, 40, 30, 20, 10, 0];

function detectZone(latitude: number, side: ContinentSide): ScannerZoneId {
  if (latitude < 30) return 'tropical';
  if (latitude <= 40) return side === 'west' ? 'mediterranean' : 'chinese';
  return side === 'west' ? 'cold_west' : 'cold_east';
}

function MiniMascotHelperRobot() {
  return (
    <svg
      width="74"
      height="80"
      viewBox="0 0 120 130"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="مساعد روبوت مختبر الأقاليم"
      className="shrink-0 drop-shadow-[0_8px_16px_rgba(126,34,206,0.18)] select-none"
    >
      <defs>
        <radialGradient id="miniPearl" cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#FAF5FF" />
          <stop offset="100%" stopColor="#D8B4FE" />
        </radialGradient>
        <linearGradient id="miniMauve" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E9D5FF" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
        <linearGradient id="miniEmerald" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A7F3D0" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>

      {/* Antenna */}
      <line x1="60" y1="18" x2="60" y2="8" stroke="#9333EA" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="60" cy="6" r="5" fill="#34D399" stroke="#FFFFFF" strokeWidth="1.5" />

      {/* Cat Ears */}
      <path d="M29 29 L38 15 L47 26 Z" fill="url(#miniPearl)" stroke="#C084FC" strokeWidth="1.8" />
      <path d="M91 29 L82 15 L73 26 Z" fill="url(#miniPearl)" stroke="#C084FC" strokeWidth="1.8" />

      {/* Head */}
      <rect x="22" y="21" width="76" height="52" rx="25" fill="url(#miniPearl)" stroke="#FFFFFF" strokeWidth="2.2" />
      <rect x="31" y="30" width="58" height="34" rx="16" fill="#2E1065" />

      {/* Happy Eyes & Smile */}
      <circle cx="46" cy="46" r="5.5" fill="#67E8F9" />
      <circle cx="47.5" cy="44" r="1.8" fill="#FFFFFF" />
      <circle cx="74" cy="46" r="5.5" fill="#67E8F9" />
      <circle cx="75.5" cy="44" r="1.8" fill="#FFFFFF" />
      <path d="M54 55 Q60 59 66 55" stroke="#A5F3FC" strokeWidth="2.2" strokeLinecap="round" />

      {/* Pointing Arm */}
      <g transform="translate(96, 86) rotate(-32)">
        <rect x="-5" y="-2" width="12" height="22" rx="6" fill="url(#miniPearl)" stroke="#C084FC" strokeWidth="1.5" />
        <circle cx="1" cy="21" r="6" fill="#A855F7" stroke="#FFFFFF" strokeWidth="1.4" />
      </g>
      <g transform="translate(22, 86) rotate(14)">
        <rect x="-6" y="-2" width="12" height="21" rx="6" fill="url(#miniPearl)" stroke="#C084FC" strokeWidth="1.5" />
        <circle cx="0" cy="20" r="6" fill="#A855F7" stroke="#FFFFFF" strokeWidth="1.4" />
      </g>

      {/* Torso + Emerald Gem */}
      <rect x="30" y="75" width="60" height="39" rx="19" fill="url(#miniPearl)" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M38 76 H82 C85 85 78 93 60 94 C42 93 35 85 38 76 Z" fill="url(#miniMauve)" />
      <polygon
        points="60,80 66,83.5 66,90.5 60,94 54,90.5 54,83.5"
        fill="url(#miniEmerald)"
        stroke="#ECFDF5"
        strokeWidth="1"
      />

      {/* Feet */}
      <rect x="40" y="112" width="14" height="12" rx="6" fill="#9333EA" stroke="#FFFFFF" strokeWidth="1.5" />
      <rect x="66" y="112" width="14" height="12" rx="6" fill="#9333EA" stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>
  );
}

function TropicalIsometricSvgDiorama() {
  return (
    <svg
      viewBox="0 0 540 380"
      className="w-full h-full max-w-[440px] max-h-[320px] select-none drop-shadow-[0_18px_28px_rgba(180,83,9,0.18)]"
      role="img"
      aria-label="تضاريس المنطقة الحارة الاستوائية"
    >
      <defs>
        <linearGradient id="tropSun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id="tropGrass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A3E635" />
          <stop offset="55%" stopColor="#65A30D" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="tropSoilLeft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id="tropSoilRight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#92400E" />
          <stop offset="100%" stopColor="#5C280B" />
        </linearGradient>
        <linearGradient id="tropWater" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>

      {/* Warm Glowing Sun */}
      <circle cx="420" cy="70" r="36" fill="url(#tropSun)" opacity="0.92" />
      <circle cx="420" cy="70" r="54" fill="#FDE68A" opacity="0.28" />

      {/* Isometric Soil Cross-Section Block */}
      <polygon points="270,342 86,250 86,216 270,308" fill="url(#tropSoilLeft)" />
      <polygon points="270,342 454,250 454,216 270,308" fill="url(#tropSoilRight)" />

      {/* Sub-Strata Lines */}
      <polyline points="86,232 270,324 454,232" fill="none" stroke="#F59E0B" strokeOpacity="0.35" strokeWidth="2.5" />

      {/* Top Surface Diamond */}
      <polygon points="270,124 454,216 270,308 86,216" fill="url(#tropGrass)" />

      {/* Golden Savanna Sand Dunes */}
      <path d="M168 185 Q245 148 332 178 Q390 198 370 228 Q270 250 168 185 Z" fill="#FDE68A" opacity="0.35" />

      {/* Winding Tropical Oasis River */}
      <path
        d="M320 150 C285 182, 295 215, 240 236 C205 248, 198 265, 222 284 L268 307 L305 288 C275 266, 282 246, 318 228 C365 204, 355 174, 376 164 Z"
        fill="url(#tropWater)"
      />

      {/* Tropical Canopy Trees & Palms */}
      <g transform="translate(175, 192)">
        <rect x="-4" y="-34" width="8" height="36" rx="4" fill="#78350F" />
        <ellipse cx="0" cy="-38" rx="28" ry="15" fill="#15803D" />
        <ellipse cx="-14" cy="-32" rx="18" ry="11" fill="#16A34A" />
        <ellipse cx="14" cy="-32" rx="18" ry="11" fill="#22C55E" />
      </g>

      <g transform="translate(222, 162)">
        <path d="M0 0 Q-6 -26 -14 -48" stroke="#92400E" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M-14 -48 Q-36 -56 -42 -42 Q-26 -46 -14 -48 Z" fill="#16A34A" />
        <path d="M-14 -48 Q8 -64 18 -46 Q2 -46 -14 -48 Z" fill="#22C55E" />
        <path d="M-14 -48 Q-20 -70 0 -68 Q-8 -56 -14 -48 Z" fill="#4ADE80" />
      </g>

      <g transform="translate(362, 206)">
        <path d="M0 0 Q6 -24 12 -44" stroke="#92400E" strokeWidth="5.5" strokeLinecap="round" fill="none" />
        <path d="M12 -44 Q-10 -56 -16 -40 Q0 -44 12 -44 Z" fill="#16A34A" />
        <path d="M12 -44 Q32 -54 38 -38 Q22 -42 12 -44 Z" fill="#22C55E" />
        <path d="M12 -44 Q16 -66 0 -64 Q8 -54 12 -44 Z" fill="#4ADE80" />
      </g>

      <g transform="translate(310, 250)">
        <rect x="-3.5" y="-26" width="7" height="28" rx="3.5" fill="#78350F" />
        <ellipse cx="0" cy="-30" rx="22" ry="12" fill="#15803D" />
        <ellipse cx="8" cy="-26" rx="14" ry="9" fill="#22C55E" />
      </g>
    </svg>
  );
}

interface LatitudeTerrainScannerProps {
  onExploreBiome?: (key: string) => void;
}

export const LatitudeTerrainScanner: React.FC<LatitudeTerrainScannerProps> = ({
  onExploreBiome
}) => {
  const [latitude, setLatitude] = useState<number>(35);
  const [continentSide, setContinentSide] = useState<ContinentSide>('west');
  const [presetIndex, setPresetIndex] = useState<number>(0);
  const [isDraggingSlider, setIsDraggingSlider] = useState<boolean>(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastZoneRef = useRef<ScannerZoneId>('mediterranean');

  const zoneId = useMemo(
    () => detectZone(latitude, continentSide),
    [latitude, continentSide]
  );
  const config = ZONE_CONFIGS[zoneId];

  // Award XP and play gentle sound when transitioning into a new zone
  useEffect(() => {
    if (lastZoneRef.current !== zoneId) {
      lastZoneRef.current = zoneId;
      soundFX.playBiomeSelect(latitude <= 40 ? 'warm' : 'cold');
    }
    onExploreBiome?.(`scanner_${zoneId}`);
  }, [zoneId, latitude, onExploreBiome]);

  // Live weather particle simulation Canvas matching active climate zone
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 420;
    const mode = config.weatherMode;
    const particleCount =
      mode === 'monsoon_rain' ? 95 : mode === 'cold_rain' ? 76 : mode === 'winter_rain' ? 54 : 38;

    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx:
        mode === 'monsoon_rain'
          ? -2.2
          : mode === 'cold_rain'
          ? -1.4
          : mode === 'winter_rain'
          ? -1.1
          : (Math.random() - 0.5) * 0.4,
      vy:
        mode === 'monsoon_rain'
          ? 7.2 + Math.random() * 2.5
          : mode === 'cold_rain'
          ? 5.4 + Math.random() * 2
          : mode === 'winter_rain'
          ? 4.6 + Math.random() * 1.8
          : -0.35 - Math.random() * 0.35,
      size:
        mode === 'tropical_sun'
          ? 2.2 + Math.random() * 2.8
          : mode === 'monsoon_rain'
          ? 16 + Math.random() * 8
          : 11 + Math.random() * 6,
      alpha: 0.25 + Math.random() * 0.5,
      isSnowFlake: mode === 'cold_rain' && latitude >= 52 && Math.random() > 0.65
    }));

    let animId = 0;
    let tick = 0;

    const render = () => {
      tick++;
      ctx.clearRect(0, 0, W, H);

      if (mode === 'tropical_sun') {
        // Diagonal golden sunbeam shafts
        const beamGrad = ctx.createLinearGradient(W * 0.85, 0, W * 0.3, H);
        beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.22)');
        beamGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(W * 0.62, 0);
        ctx.lineTo(W * 0.92, 0);
        ctx.lineTo(W * 0.48, H);
        ctx.lineTo(W * 0.18, H);
        ctx.closePath();
        ctx.fill();
      }

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.y > H + 20) {
          p.y = -15;
          p.x = Math.random() * W;
        }
        if (p.y < -20) {
          p.y = H + 15;
          p.x = Math.random() * W;
        }
        if (p.x < -20) p.x = W + 15;
        if (p.x > W + 20) p.x = -15;

        ctx.save();
        ctx.globalAlpha = p.alpha;

        if (mode === 'tropical_sun') {
          ctx.fillStyle = '#FDE047';
          ctx.beginPath();
          ctx.arc(p.x + Math.sin(tick * 0.03 + p.y * 0.02) * 3, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.isSnowFlake) {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle =
            mode === 'monsoon_rain'
              ? '#67E8F9'
              : mode === 'cold_rain'
              ? '#C7D2FE'
              : '#BAE6FD';
          ctx.lineWidth = mode === 'monsoon_rain' ? 1.8 : 1.35;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.9, p.y + p.size);
          ctx.stroke();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [config.weatherMode, latitude]);

  // Smooth vertical slider drag calculation (0° bottom to 60° top)
  const updateLatitudeFromClientY = (clientY: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.height <= 0) return;
    const ratioFromBottom = (rect.bottom - clientY) / rect.height;
    const clamped = Math.max(0, Math.min(1, ratioFromBottom));
    setLatitude(Math.round(clamped * 60));
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingSlider(true);
    updateLatitudeFromClientY(e.clientY);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingSlider) return;
    updateLatitudeFromClientY(e.clientY);
  };

  const handleTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDraggingSlider) {
      setIsDraggingSlider(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      soundFX.playClick();
    }
  };

  const handleSideToggle = (side: ContinentSide) => {
    if (side === continentSide) return;
    soundFX.playClick();
    setContinentSide(side);
  };

  const handleJumpNextBiome = () => {
    soundFX.playSeasonToggle(presetIndex % 2 === 0 ? 'summer' : 'winter');
    const nextIdx = (presetIndex + 1) % QUICK_JUMP_PRESETS.length;
    setPresetIndex(nextIdx);
    const nextPreset = QUICK_JUMP_PRESETS[nextIdx];
    setLatitude(nextPreset.lat);
    setContinentSide(nextPreset.side);
  };

  const thumbPercent = (latitude / 60) * 100;
  // Position of glowing isometric scanline band across the terrain stage (higher lat -> slightly higher scan band)
  const scanTopPercent = 58 - (latitude / 60) * 20;

  return (
    <section className="space-y-6">
      {/* Top Mode Title Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white/75 backdrop-blur-xl border-t border-white shadow-[0_14px_34px_rgba(124,58,237,0.12)]">
          <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#34D399] to-[#059669] text-white flex items-center justify-center shadow-[0_6px_14px_rgba(16,185,129,0.35)]">
            <i className="ph-duotone ph-compass text-lg" />
          </span>
          <h2 className="text-base sm:text-xl font-bold text-[#3B0764] whitespace-nowrap">
            ماسح دوائر العرض والتضاريس
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {QUICK_JUMP_PRESETS.map((preset, idx) => {
            const isSelected =
              latitude === preset.lat && continentSide === preset.side;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setPresetIndex(idx);
                  setLatitude(preset.lat);
                  setContinentSide(preset.side);
                }}
                className={`px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold cursor-pointer transition-all whitespace-nowrap ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#10B981] to-[#059669] text-white shadow-[0_8px_18px_rgba(16,185,129,0.28)]'
                    : 'bv-chip text-[#581C87]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Frosted Glass Scanner Workspace */}
      <div className="bv-panel p-5 sm:p-7 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 1. RIGHT CONTROL PANEL (First in RTL grid): محدد خط العرض والجهة */}
          <div className="lg:col-span-4 bg-white/70 backdrop-blur-xl rounded-[26px] border-t border-white p-5 sm:p-6 shadow-[0_16px_38px_rgba(124,58,237,0.09)] flex flex-col justify-between gap-5">
            <div className="text-center space-y-1">
              <h3 className="text-base sm:text-lg font-bold text-[#3B0764]">
                محدد خط العرض والجهة
              </h3>
              <p className="text-[11px] sm:text-xs text-[#6B21A8] font-medium">
                اسحب المؤشر عمودياً من خط الاستواء (0°) حتى 60°
              </p>
            </div>

            {/* Vertical Interactive Latitude Slider (0° Bottom -> 60° Top) */}
            <div className="relative flex items-center justify-end sm:justify-center py-2 pl-28 sm:pl-32 pr-2 min-h-[275px]">
              {/* Hidden Accessible Range Input for Keyboard Users */}
              <input
                type="range"
                min={0}
                max={60}
                step={1}
                value={latitude}
                aria-label="خط العرض من 0 إلى 60 درجة"
                onChange={(e) => setLatitude(Number(e.target.value))}
                className="sr-only"
              />

              <div className="relative flex items-stretch justify-center gap-5 h-[250px] select-none">
                {/* Left/Start Side (in RTL: Right/Start): Degree Tick Marks */}
                <div className="flex flex-col justify-between items-start py-0.5 text-[11px] font-bold text-[#581C87] font-metric">
                  {LATITUDE_TICKS.map((deg) => {
                    const isNear = Math.abs(latitude - deg) <= 3;
                    return (
                      <button
                        key={deg}
                        type="button"
                        onClick={() => {
                          soundFX.playClick();
                          setLatitude(deg);
                        }}
                        className={`flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                          isNear ? 'text-[#059669] scale-105' : 'text-[#6B21A8] hover:text-[#3B0764]'
                        }`}
                      >
                        <span className="w-2.5 h-[1.5px] bg-[#C084FC]" />
                        <span dir="ltr">{deg}°</span>
                        {deg === 0 && (
                          <span className="text-[10px] font-semibold text-[#9333EA] mr-1">
                            خط الاستواء
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Vertical Track + Draggable Thumb */}
                <div
                  ref={trackRef}
                  onPointerDown={handleTrackPointerDown}
                  onPointerMove={handleTrackPointerMove}
                  onPointerUp={handleTrackPointerUp}
                  onPointerCancel={handleTrackPointerUp}
                  role="slider"
                  aria-valuemin={0}
                  aria-valuemax={60}
                  aria-valuenow={latitude}
                  aria-label="مؤشر خط العرض العمودي"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
                      e.preventDefault();
                      setLatitude((v) => Math.min(60, v + 1));
                    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
                      e.preventDefault();
                      setLatitude((v) => Math.max(0, v - 1));
                    }
                  }}
                  className="relative w-10 flex justify-center cursor-ns-resize touch-none focus:outline-none"
                >
                  {/* Full Gradient Track Bar */}
                  <div
                    className="w-3.5 h-full rounded-full shadow-inner relative overflow-hidden border border-white/80"
                    style={{
                      background:
                        'linear-gradient(to top, #F59E0B 0%, #D8B4FE 46%, #9333EA 74%, #4F46E5 100%)'
                    }}
                  >
                    {/* Temperate Belt Highlight Band (30°-60°) */}
                    <div
                      className="absolute inset-x-0 bg-emerald-400/35 pointer-events-none"
                      style={{ bottom: '50%', top: '0%' }}
                    />
                    {/* Active Glow Fill from 0° up to Thumb */}
                    <div
                      className="absolute bottom-0 inset-x-0 bg-white/30 transition-[height] duration-75 pointer-events-none"
                      style={{ height: `${thumbPercent}%` }}
                    />
                  </div>

                  {/* Draggable Thumb Circle */}
                  <div
                    className={`absolute left-1/2 -translate-x-1/2 translate-y-1/2 w-7 h-7 rounded-full border-[3px] border-white shadow-[0_6px_18px_rgba(16,185,129,0.45)] flex items-center justify-center transition-transform ${
                      isDraggingSlider ? 'scale-115' : 'hover:scale-110'
                    }`}
                    style={{
                      bottom: `${thumbPercent}%`,
                      background:
                        latitude < 30
                          ? 'linear-gradient(135deg, #FBBF24, #D97706)'
                          : 'linear-gradient(135deg, #34D399, #059669)'
                    }}
                  >
                    <span className="w-2 h-2 rounded-full bg-white" />
                  </div>

                  {/* Live Glowing Badge Floating Next to Thumb */}
                  <div
                    className="absolute right-full mr-2 translate-y-1/2 pointer-events-none transition-[bottom] duration-75 z-20"
                    style={{ bottom: `${thumbPercent}%` }}
                  >
                    <div
                      className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shadow-[0_8px_20px_rgba(124,58,237,0.18)] border border-white flex items-center gap-1.5 ${
                        latitude < 30
                          ? 'bg-[#FEF3C7] text-[#92400E]'
                          : 'bg-white/95 text-[#3B0764]'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          latitude < 30 ? 'bg-[#F59E0B]' : 'bg-[#10B981]'
                        }`}
                      />
                      <span dir="ltr" className="font-metric">
                        {latitude}°
                      </span>
                      <span>- {config.zoneLabel}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Continent Side Toggle Switch */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#F3E8FF]/90 border border-white">
                <button
                  type="button"
                  onClick={() => handleSideToggle('west')}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                    continentSide === 'west'
                      ? 'bg-gradient-to-r from-[#10B981] to-[#059669] text-white shadow-[0_8px_20px_rgba(16,185,129,0.35)]'
                      : 'text-[#6B21A8] hover:bg-white/60'
                  }`}
                >
                  <i className="ph-duotone ph-globe-hemisphere-west text-base shrink-0" />
                  <span>غرب القارات</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSideToggle('east')}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                    continentSide === 'east'
                      ? 'bg-gradient-to-r from-[#10B981] to-[#059669] text-white shadow-[0_8px_20px_rgba(16,185,129,0.35)]'
                      : 'text-[#6B21A8] hover:bg-white/60'
                  }`}
                >
                  <i className="ph-duotone ph-globe-hemisphere-east text-base shrink-0" />
                  <span>شرق القارات</span>
                </button>
              </div>

              {/* Live Detected Biome Pill */}
              <div className="px-4 py-2.5 rounded-2xl bg-white/85 border border-[#E9D5FF] text-center shadow-[0_6px_16px_rgba(124,58,237,0.08)]">
                <span className="text-[11px] sm:text-xs font-semibold text-[#7E22CE]">
                  الإقليم الحالي:{' '}
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#3B0764]">
                  {config.biomeName}
                </span>
              </div>
            </div>
          </div>

          {/* 2. CENTER INTERACTIVE TERRAIN & CLIMATE STAGE */}
          <div className="lg:col-span-8 relative min-h-[380px] sm:min-h-[430px] rounded-[28px] overflow-hidden border border-white/85 shadow-[inset_0_2px_20px_rgba(124,58,237,0.08)] flex items-center justify-center p-4 sm:p-6 bg-gradient-to-br from-[#FBF7FF]/80 via-[#F3E8FF]/70 to-[#EDE9FE]/80">
            {/* Subtle Isometric Grid Floor Backdrop */}
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-35 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(30deg, rgba(168, 85, 247, 0.14) 1px, transparent 1px), linear-gradient(150deg, rgba(168, 85, 247, 0.14) 1px, transparent 1px)',
                backgroundSize: '42px 24px'
              }}
            />

            {/* Dynamic Climate Atmosphere Overlay */}
            <div
              aria-hidden="true"
              className="absolute inset-0 transition-all duration-500 pointer-events-none"
              style={{ background: config.atmosphereGradient }}
            />

            {/* Live Weather Particle Canvas */}
            <canvas
              ref={canvasRef}
              width={720}
              height={420}
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
            />

            {/* Isometric Terrain Cross-Section Visual */}
            <div
              key={config.id}
              className="relative z-10 w-full max-w-[440px] flex items-center justify-center animate-biome-reveal"
            >
              {config.spriteBgPosition ? (
                <div className="relative w-full aspect-square max-w-[360px] sm:max-w-[390px] flex items-center justify-center">
                  <div
                    role="img"
                    aria-label={config.biomeName}
                    className="w-full h-full pointer-events-none select-none mix-blend-multiply transition-all duration-500"
                    style={{
                      backgroundImage: `url('${DIORAMA_SPRITE_URL}')`,
                      backgroundSize: '204% 204%',
                      backgroundPosition: config.spriteBgPosition,
                      backgroundRepeat: 'no-repeat'
                    }}
                  />
                </div>
              ) : (
                <TropicalIsometricSvgDiorama />
              )}
            </div>

            {/* Glowing Animated Latitude Scanline Plane Across Isometric Terrain */}
            <div
              aria-hidden="true"
              className="absolute inset-x-6 sm:inset-x-14 z-20 pointer-events-none transition-all duration-200"
              style={{ top: `${scanTopPercent}%` }}
            >
              <div className="relative flex items-center justify-between">
                <span
                  className="px-2.5 py-0.5 rounded-full text-xs sm:text-sm font-bold text-white shadow-md font-metric"
                  style={{
                    backgroundColor: config.scanColor,
                    boxShadow: `0 0 14px ${config.scanGlow}`
                  }}
                  dir="ltr"
                >
                  {latitude}°
                </span>

                <div
                  className="flex-1 h-[3px] mx-2 rounded-full relative"
                  style={{
                    background: `linear-gradient(90deg, ${config.scanColor} 0%, #A5F3FC 50%, ${config.scanColor} 100%)`,
                    boxShadow: `0 0 18px 3px ${config.scanGlow}`
                  }}
                >
                  <div
                    className="absolute -inset-y-2 inset-x-0 opacity-35 blur-[3px]"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${config.scanColor}, transparent)`
                    }}
                  />
                </div>

                <span
                  className="px-2.5 py-0.5 rounded-full text-xs sm:text-sm font-bold text-white shadow-md font-metric"
                  style={{
                    backgroundColor: config.scanColor,
                    boxShadow: `0 0 14px ${config.scanGlow}`
                  }}
                  dir="ltr"
                >
                  {latitude}°
                </span>
              </div>
            </div>

            {/* Dynamic Floating Callout Badges */}
            {config.callouts.map((callout) => {
              const badgeColor =
                callout.accent === 'amber'
                  ? 'border-[#FCD34D] text-[#78350F] bg-white/92'
                  : callout.accent === 'emerald'
                  ? 'border-[#A7F3D0] text-[#065F46] bg-white/92'
                  : 'border-[#E9D5FF] text-[#3B0764] bg-white/92';
              const iconColor =
                callout.accent === 'amber'
                  ? 'text-[#D97706]'
                  : callout.accent === 'emerald'
                  ? 'text-[#059669]'
                  : 'text-[#7E22CE]';

              return (
                <div
                  key={`${config.id}-${callout.text}`}
                  className={`absolute z-30 ${callout.positionClass} ${badgeColor} px-3.5 py-2 rounded-2xl border backdrop-blur-md shadow-[0_10px_24px_rgba(59,7,100,0.12)] flex items-center gap-2 animate-bento-enter`}
                >
                  <i className={`ph-duotone ${callout.icon} text-base shrink-0 ${iconColor}`} />
                  <span className="text-[11px] sm:text-xs font-bold leading-snug">
                    {callout.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. BOTTOM LIVE TELEMETRY CARDS (4 Frosted Glass Pills) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Card 1: النطاق */}
          <div className="glass-inset p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#EDE9FE] to-[#D8B4FE] text-[#6B21A8] flex items-center justify-center shrink-0">
              <i className="ph-duotone ph-corners-out text-xl" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#7E22CE]">النطاق:</div>
              <div className="text-xs sm:text-sm font-bold text-[#3B0764] leading-snug mt-0.5">
                {config.rangeCard}
              </div>
            </div>
          </div>

          {/* Card 2: الغطاء النباتي */}
          <div className="glass-inset p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#D1FAE5] to-[#A7F3D0] text-[#047857] flex items-center justify-center shrink-0">
              <i className="ph-duotone ph-tree text-xl" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#059669]">الغطاء النباتي:</div>
              <div className="text-xs sm:text-sm font-bold text-[#3B0764] leading-snug mt-0.5">
                {config.vegetationCard}
              </div>
            </div>
          </div>

          {/* Card 3: موسم الأمطار */}
          <div className="glass-inset p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#E0F2FE] to-[#BAE6FD] text-[#0369A1] flex items-center justify-center shrink-0">
              <i className="ph-duotone ph-cloud-rain text-xl" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#0284C7]">موسم الأمطار:</div>
              <div className="text-xs sm:text-sm font-bold text-[#3B0764] leading-snug mt-0.5">
                {config.rainCard}
              </div>
            </div>
          </div>

          {/* Card 4: الحرارة */}
          <div className="glass-inset p-4 flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F3E8FF] to-[#E9D5FF] text-[#7E22CE] flex items-center justify-center shrink-0">
              <i className="ph-duotone ph-thermometer text-xl" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[#7E22CE]">الحرارة:</div>
              <div className="text-xs sm:text-sm font-bold text-[#3B0764] leading-snug mt-0.5">
                {config.temperatureCard}
              </div>
            </div>
          </div>
        </div>

        {/* 4. BOTTOM HELPER ROW: Quick-Jump Button (Start/Right) + Mini Mascot Helper (End/Left) */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-1">
          <button
            type="button"
            onClick={handleJumpNextBiome}
            className="modern-btn px-6 py-3 rounded-full bg-gradient-to-r from-[#C084FC] to-[#9333EA] text-white text-xs sm:text-sm font-bold shadow-[0_12px_26px_rgba(147,51,234,0.28)] flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
          >
            <span>استكشف الإقليم التالي</span>
            <i className="ph-duotone ph-arrow-left text-base" />
          </button>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl rounded-bl-sm bg-white/85 border border-[#E9D5FF] shadow-[0_8px_22px_rgba(124,58,237,0.1)] text-xs sm:text-sm font-bold text-[#3B0764]">
              حرّك الشريط لترى كيف تتغير الطبيعة!
            </div>
            <MiniMascotHelperRobot />
          </div>
        </div>
      </div>
    </section>
  );
};
