import React, { useEffect, useState } from 'react';
import { BiomeDefinition, Season } from '../data/biomes';
import { BiomeIslandStage } from './PixelIcons';
import { soundFX } from '../utils/sound';

interface BiomeCanvasProps {
  biome: BiomeDefinition;
  season: Season;
  isUnlocked: boolean;
  onSeasonChange: (season: Season) => void;
  onInspectGainXp: (key: string) => void;
}

export const BiomeCanvas: React.FC<BiomeCanvasProps> = ({
  biome,
  season,
  isUnlocked,
  onSeasonChange,
  onInspectGainXp
}) => {
  const [inspectMessage, setInspectMessage] = useState<{ title: string; text: string } | null>(null);

  const seasonData = biome.seasons[season];

  useEffect(() => {
    setInspectMessage(null);
  }, [biome.id]);

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isUnlocked) {
      soundFX.playCraftError();
      setInspectMessage({
        title: 'بيانات مشفرة',
        text: 'ادمج العناصر الصحيحة في مختبر الدمج لكشف خصائص هذا الإقليم'
      });
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const relY = (e.clientY - rect.top) / rect.height;

    soundFX.playXpGain();

    if (relY < 0.45) {
      setInspectMessage({
        title: 'رصد الغلاف الجوي والمناخ (+15 XP)',
        text: biome.canvasHotspots.skyFact
      });
      onInspectGainXp(`${biome.id}_sky_${season}`);
    } else if (relY < 0.75) {
      setInspectMessage({
        title: 'فحص الغطاء النباتي (+15 XP)',
        text: biome.canvasHotspots.floraFact
      });
      onInspectGainXp(`${biome.id}_flora_${season}`);
    } else {
      setInspectMessage({
        title: 'رصد الحياة الحيوانية (+15 XP)',
        text: biome.canvasHotspots.faunaFact
      });
      onInspectGainXp(`${biome.id}_fauna_${season}`);
    }
  };

  return (
    <div className="bv-panel p-7 sm:p-8 relative">
      {/* Top Stage Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <span
            className="font-metric text-xs font-semibold px-3.5 py-1.5 rounded-full bg-white/65 border-t border-white/85 text-[#3B0764] shadow-[0_6px_16px_rgba(124,58,237,0.06)]"
            dir="ltr"
          >
            {isUnlocked ? biome.latRange : '؟؟؟'}
          </span>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#3B0764] leading-tight">
              محاكي الطقس والفصول · {biome.name}
            </h2>
            <p className="text-xs text-[#6B21A8] font-medium mt-0.5 flex items-center gap-1.5">
              {isUnlocked ? (
                `${biome.categoryTitle} · ${biome.continentalSide}`
              ) : (
                <>
                  <i className="ph-light ph-lock-simple text-xs text-[#7E22CE]" />
                  <span>بيانات مشفرة — ادمج العناصر لكشف هذا الإقليم</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Summer / Winter Toggle */}
        <div className="flex items-center gap-1.5 bg-white/50 backdrop-blur-md p-1.5 rounded-full border-t border-white/85 shadow-[0_8px_20px_rgba(124,58,237,0.06)]">
          <button
            type="button"
            onClick={() => onSeasonChange('summer')}
            className={`modern-btn px-4 py-1.5 text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
              season === 'summer'
                ? 'pixel-btn-active-warm'
                : 'bg-transparent text-[#581C87] hover:text-[#3B0764]'
            }`}
          >
            <i
              className={`ph-duotone ph-sun text-base ${
                season === 'summer' ? 'text-white' : 'text-[#D946EF]'
              }`}
            />
            <span>الصيف</span>
          </button>
          <button
            type="button"
            onClick={() => onSeasonChange('winter')}
            className={`modern-btn px-4 py-1.5 text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
              season === 'winter'
                ? 'pixel-btn-active-cold'
                : 'bg-transparent text-[#581C87] hover:text-[#3B0764]'
            }`}
          >
            <i
              className={`ph-duotone ph-snowflake text-base ${
                season === 'winter' ? 'text-white' : 'text-[#818CF8]'
              }`}
            />
            <span>الشتاء</span>
          </button>
        </div>
      </div>

      {/* High-Resolution Isometric Floating Island */}
      <div
        onClick={handleStageClick}
        className="relative rounded-[24px] overflow-hidden shadow-[0_20px_45px_rgba(124,58,237,0.10)] cursor-pointer max-w-3xl mx-auto"
        title="اضغط على المشهد لاستكشاف المعلومات العلمية وكسب نقاط XP"
      >
        <BiomeIslandStage
          biomeId={biome.id}
          season={season}
          showParticles={true}
          isUnlocked={isUnlocked}
          className="w-full"
        />

        {/* Top Overlays in Frosted Lilac Glass */}
        <div className="pointer-events-none absolute top-3.5 right-3.5 left-3.5 z-20 flex flex-wrap items-center justify-between gap-2">
          <div className="bg-white/80 backdrop-blur-md border-t border-white/90 rounded-full px-3.5 py-1.5 text-xs font-medium text-[#3B0764] flex items-center gap-2 shadow-[0_10px_25px_rgba(124,58,237,0.10)]">
            <i className="ph-duotone ph-cloud-sun text-base text-[#9333EA] shrink-0" />
            <span className="text-[#7E22CE] font-semibold">الفصل ({seasonData.labelAr}):</span>
            <span>{isUnlocked ? seasonData.climateSummary : 'بيانات مشفرة'}</span>
          </div>

          <div className="bg-white/80 backdrop-blur-md border-t border-white/90 rounded-full px-3.5 py-1.5 text-xs text-[#6B21A8] flex items-center gap-1.5 shadow-[0_10px_25px_rgba(124,58,237,0.10)]">
            <i className="ph-duotone ph-map-pin text-sm text-[#9333EA] shrink-0" />
            <span>الموقع: </span>
            <strong className="text-[#3B0764] font-semibold">
              {isUnlocked ? biome.continentalSide : '؟؟؟'}
            </strong>
          </div>
        </div>

        {/* Interactive Inspection Dialog */}
        {inspectMessage ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-3.5 right-3.5 left-3.5 z-20 bg-white/88 backdrop-blur-md border-t border-white/95 rounded-[20px] p-4 flex items-start justify-between gap-3 shadow-[0_16px_36px_rgba(59,7,100,0.16)] animate-bento-enter"
          >
            <div className="flex items-start gap-2.5">
              <i className="ph-duotone ph-sparkle text-base text-[#9333EA] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-[#7E22CE] mb-0.5">
                  {inspectMessage.title}
                </div>
                <p className="text-xs sm:text-sm text-[#3B0764] font-medium leading-relaxed">
                  {inspectMessage.text}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setInspectMessage(null)}
              className="modern-btn text-xs text-[#6B21A8] hover:text-[#3B0764] p-1.5 rounded-full bg-white/75 cursor-pointer shrink-0 flex items-center justify-center"
              aria-label="إغلاق"
            >
              <i className="ph-light ph-x text-sm" />
            </button>
          </div>
        ) : (
          <div className="pointer-events-none absolute bottom-3.5 right-3.5 z-20 bg-white/80 backdrop-blur-md border-t border-white/90 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-[#581C87] flex items-center gap-1.5 shadow-sm">
            {isUnlocked ? (
              <>
                <i className="ph-duotone ph-sparkle text-sm text-[#9333EA] shrink-0" />
                <span>اضغط على المشهد لفحص الخصائص (+15 XP)</span>
              </>
            ) : (
              <>
                <i className="ph-light ph-lock-simple text-xs text-[#7E22CE] shrink-0" />
                <span>بيانات مشفرة — ادمج العناصر لكشف هذا الإقليم</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
