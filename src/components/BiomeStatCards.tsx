import React from 'react';
import { BiomeDefinition, Season } from '../data/biomes';
import {
  PixelContinentMap,
  PixelFaunaSprite,
  PixelFloraSprite,
  PixelGlobeIcon
} from './PixelIcons';

interface BiomeStatCardsProps {
  biome: BiomeDefinition;
  season: Season;
  isUnlocked?: boolean;
}

const SmoothGaugeBar: React.FC<{
  percent: number;
  type: 'temp' | 'rain';
}> = ({ percent, type }) => {
  const getGradientClass = () => {
    if (type === 'temp') {
      return 'from-[#D946EF] via-[#C084FC] to-[#9333EA]';
    }
    return 'from-[#818CF8] via-[#A855F7] to-[#C084FC]';
  };

  return (
    <div className="w-full h-3 bg-white/60 rounded-full p-0.5 overflow-hidden shadow-inner">
      <div
        className={`h-full rounded-full bg-gradient-to-l ${getGradientClass()} transition-all duration-300`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
};

const EncryptedLine: React.FC = () => (
  <span className="inline-flex items-center gap-1.5 text-[#7E22CE] font-medium">
    <i className="ph-light ph-lock-simple text-xs shrink-0" />
    <span>بيانات مشفرة — ادمج العناصر لكشف الإقليم</span>
  </span>
);

export const BiomeStatCards: React.FC<BiomeStatCardsProps> = ({
  biome,
  season,
  isUnlocked = false
}) => {
  const currentSeasonData = biome.seasons[season];

  return (
    <div className="space-y-5">
      {/* Row 1: Astronomical Location & Continental Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Card 1: Astronomical Location (الموقع الفلكي) */}
        <div className="glass-card p-6 sm:p-7 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[#7E22CE] flex items-center gap-1.5">
              <i className="ph-duotone ph-globe-hemisphere-east text-sm text-[#9333EA]" />
              <span>الموقع الفلكي</span>
            </div>
            <div className="text-lg sm:text-xl font-bold text-[#3B0764] flex items-center gap-2 flex-wrap">
              {isUnlocked ? (
                <>
                  <span className="font-metric text-[#7E22CE] text-base sm:text-lg" dir="ltr">
                    {biome.latRange}
                  </span>
                  <span>{biome.latDirection}</span>
                </>
              ) : (
                <span className="text-[#7E22CE]">؟؟؟</span>
              )}
            </div>
            <p className="text-xs text-[#6B21A8] leading-relaxed font-normal">
              {isUnlocked ? (
                <>
                  ضمن نطاق <strong className="text-[#3B0764] font-semibold">{biome.categoryTitle}</strong>.
                </>
              ) : (
                <EncryptedLine />
              )}
            </p>
          </div>
          <div className="glass-inset p-3 shrink-0">
            {isUnlocked ? (
              <PixelGlobeIcon category={biome.category} className="w-12 h-12" />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-white/50 flex items-center justify-center text-[#7E22CE]">
                <i className="ph-light ph-lock-simple text-lg" />
              </div>
            )}
          </div>
        </div>

        {/* Card 2: Continental Location (الموقع القاري) */}
        <div className="glass-card p-6 sm:p-7 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[#7E22CE] flex items-center gap-1.5">
              <i className="ph-duotone ph-map-pin text-sm text-[#9333EA]" />
              <span>الموقع القاري</span>
            </div>
            <div className="text-lg sm:text-xl font-bold text-[#3B0764]">
              {isUnlocked ? biome.continentalSide : '؟؟؟'}
            </div>
            <p className="text-xs text-[#6B21A8] leading-relaxed font-normal">
              {isUnlocked ? (
                biome.continentalSideKey === 'west'
                  ? 'غرب القارات، يتأثر بالرياح الغربية.'
                  : 'شرق القارات، يمتاز بأمطار صيفية.'
              ) : (
                <EncryptedLine />
              )}
            </p>
          </div>
          <div className="glass-inset p-2.5 shrink-0 flex flex-col items-center">
            {isUnlocked ? (
              <>
                <PixelContinentMap side={biome.continentalSideKey} className="w-16 h-11" />
                <span className="text-[10px] font-semibold text-[#7E22CE] mt-1">
                  {biome.continentalSideKey === 'west' ? 'الجهة الغربية' : 'الجهة الشرقية'}
                </span>
              </>
            ) : (
              <div className="w-16 h-11 rounded-xl bg-white/50 flex items-center justify-center text-[#7E22CE]">
                <i className="ph-light ph-lock-simple text-lg" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Climate & Seasonal Gauges */}
      <div
        className={
          biome.category === 'warm' ? 'glass-card-warm p-7 sm:p-8' : 'glass-card-cold p-7 sm:p-8'
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-4">
          <div>
            <div className="text-xs font-semibold text-[#7E22CE] mb-1">
              الخصائص المناخية
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#3B0764]">
              {isUnlocked ? biome.climateFull : <EncryptedLine />}
            </h3>
            {isUnlocked && biome.climateNote && (
              <p className="text-xs text-[#6B21A8] font-normal mt-1">{biome.climateNote}</p>
            )}
          </div>
          <div className="bg-white/65 border-t border-white/85 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#6B21A8] shrink-0">
            الفصل:{' '}
            <span className="text-[#3B0764] font-semibold">
              {currentSeasonData.labelAr}
            </span>
          </div>
        </div>

        {/* Temperature & Rainfall Visual Progress Bars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Temperature Bar */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
              <span className="text-[#3B0764] flex items-center gap-2">
                <i className="ph-duotone ph-thermometer-simple text-base text-[#D946EF] shrink-0" />
                <span>الحرارة ({currentSeasonData.labelAr})</span>
              </span>
              <span className="text-[#6B21A8]">
                {isUnlocked ? (
                  <>
                    {currentSeasonData.tempTag} ·{' '}
                    <span className="font-metric text-xs font-bold text-[#3B0764]">
                      {currentSeasonData.tempPercent}%
                    </span>
                  </>
                ) : (
                  <span className="text-[#7E22CE] font-semibold">؟؟؟</span>
                )}
              </span>
            </div>
            <SmoothGaugeBar
              percent={isUnlocked ? currentSeasonData.tempPercent : 0}
              type="temp"
            />
          </div>

          {/* Rainfall Bar */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
              <span className="text-[#3B0764] flex items-center gap-2">
                <i className="ph-duotone ph-cloud-rain text-base text-[#818CF8] shrink-0" />
                <span>الأمطار ({currentSeasonData.labelAr})</span>
              </span>
              <span className="text-[#6B21A8]">
                {isUnlocked ? (
                  <>
                    {currentSeasonData.rainTag} ·{' '}
                    <span className="font-metric text-xs font-bold text-[#3B0764]">
                      {currentSeasonData.rainPercent}%
                    </span>
                  </>
                ) : (
                  <span className="text-[#7E22CE] font-semibold">؟؟؟</span>
                )}
              </span>
            </div>
            <SmoothGaugeBar
              percent={isUnlocked ? currentSeasonData.rainPercent : 0}
              type="rain"
            />
          </div>
        </div>
      </div>

      {/* Row 3: Flora (النبات الطبيعي) & Fauna (الحيوانات) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Flora Card */}
        <div className="glass-card p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#7E22CE] flex items-center gap-1.5">
                <i className="ph-duotone ph-tree text-sm text-[#9333EA]" />
                <span>النبات الطبيعي</span>
              </div>
              <h4 className="text-base sm:text-lg font-bold text-[#3B0764]">
                {isUnlocked ? biome.floraTitle : '؟؟؟'}
              </h4>
              <p className="text-xs text-[#6B21A8] font-normal leading-relaxed">
                {isUnlocked ? biome.floraDescription : <EncryptedLine />}
              </p>
            </div>
            <div className="glass-inset p-2.5 shrink-0">
              <PixelFloraSprite biomeId={biome.id} isUnlocked={isUnlocked} className="w-12 h-12" />
            </div>
          </div>

          <div className="pt-2 text-xs text-[#6B21A8]">
            <span className="text-[#7E22CE] font-medium">أبرز النباتات: </span>
            <span className="font-semibold text-[#3B0764]">
              {isUnlocked ? biome.floraExamples.join(' · ') : '؟؟؟'}
            </span>
          </div>
        </div>

        {/* Fauna Card */}
        <div className="glass-card p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#7E22CE] flex items-center gap-1.5">
                <i className="ph-duotone ph-paw-print text-sm text-[#D946EF]" />
                <span>الحياة الحيوانية</span>
              </div>
              <h4 className="text-base sm:text-lg font-bold text-[#3B0764]">
                {isUnlocked ? biome.faunaTitle : '؟؟؟'}
              </h4>
              <p className="text-xs text-[#6B21A8] font-normal leading-relaxed">
                {isUnlocked ? biome.faunaDescription : <EncryptedLine />}
              </p>
            </div>
            <div className="glass-inset p-2.5 shrink-0">
              <PixelFaunaSprite biomeId={biome.id} isUnlocked={isUnlocked} className="w-12 h-12" />
            </div>
          </div>

          <div className="pt-2 text-xs text-[#6B21A8]">
            <span className="text-[#7E22CE] font-medium">أبرز الحيوانات: </span>
            <span className="font-semibold text-[#3B0764]">
              {isUnlocked ? biome.faunaExamples.join(' · ') : '؟؟؟'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
