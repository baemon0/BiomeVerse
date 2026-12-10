import React, { useState } from 'react';
import { Scale, ArrowLeftRight, Sun, Snowflake, CloudRain } from 'lucide-react';
import { BIOMES, BIOME_LIST, BiomeId } from '../data/biomes';
import {
  BiomeIslandStage,
  PixelContinentMap,
  PixelFaunaSprite,
  PixelFloraSprite,
  PixelGlobeIcon
} from './PixelIcons';
import { soundFX } from '../utils/sound';

interface BiomeComparisonProps {
  craftedBiomes: Record<BiomeId, boolean>;
  onComparisonAction: (pairKey: string) => void;
}

const RAIN_SEASON_SUMMARY: Record<BiomeId, { seasonTag: string; detail: string; annualRainPercent: number }> = {
  mediterranean: {
    seasonTag: 'فصل الشتاء',
    detail: 'أمطار شتوية، بينما يسود الجفاف والحرارة في فصل الصيف.',
    annualRainPercent: 58
  },
  chinese: {
    seasonTag: 'فصل الصيف (غزير)',
    detail: 'أمطار غزيرة في الصيف الحار، وقليلة في الشتاء البارد.',
    annualRainPercent: 78
  },
  west_europe: {
    seasonTag: 'طوال العام',
    detail: 'ممطر طوال العام بفضل هبوب الرياح الغربية العكسية.',
    annualRainPercent: 88
  },
  east_europe: {
    seasonTag: 'فصل الصيف',
    detail: 'معتدل ممطر صيفاً، وشديد البرودة قليل المطر شتاءً.',
    annualRainPercent: 52
  }
};

const ComparisonDualBar: React.FC<{
  label: string;
  icon: React.ReactNode;
  leftName: string;
  leftPercent: number;
  leftText: string;
  rightName: string;
  rightPercent: number;
  rightText: string;
  barColorLeft: string;
  barColorRight: string;
}> = ({
  label,
  icon,
  leftName,
  leftPercent,
  leftText,
  rightName,
  rightPercent,
  rightText,
  barColorLeft,
  barColorRight
}) => {
  return (
    <div className="glass-inset p-4 space-y-3">
      <div className="text-xs sm:text-sm font-extrabold text-[#3B0764] flex items-center gap-2">
        {icon}
        <span>{label}</span>
      </div>

      {/* Biome A Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-[#3B0764]">{leftName}</span>
          <span className="text-[#6B21A8]">
            {leftText} · <span className="font-metric text-[11px] font-extrabold text-[#3B0764]">{leftPercent}%</span>
          </span>
        </div>
        <div className="w-full h-2.5 bg-[#EDE9FE] rounded-full border border-[#D8B4FE] p-0.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barColorLeft}`}
            style={{ width: `${leftPercent}%` }}
          />
        </div>
      </div>

      {/* Biome B Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-[#3B0764]">{rightName}</span>
          <span className="text-[#6B21A8]">
            {rightText} · <span className="font-metric text-[11px] font-extrabold text-[#3B0764]">{rightPercent}%</span>
          </span>
        </div>
        <div className="w-full h-2.5 bg-[#EDE9FE] rounded-full border border-[#D8B4FE] p-0.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barColorRight}`}
            style={{ width: `${rightPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export const BiomeComparison: React.FC<BiomeComparisonProps> = ({
  craftedBiomes,
  onComparisonAction
}) => {
  const [biomeAId, setBiomeAId] = useState<BiomeId>('mediterranean');
  const [biomeBId, setBiomeBId] = useState<BiomeId>('chinese');

  const biomeA = BIOMES[biomeAId];
  const biomeB = BIOMES[biomeBId];
  const rainA = RAIN_SEASON_SUMMARY[biomeAId];
  const rainB = RAIN_SEASON_SUMMARY[biomeBId];
  const unlockedA = !!craftedBiomes[biomeA.id];
  const unlockedB = !!craftedBiomes[biomeB.id];

  const handleSelectPair = (a: BiomeId, b: BiomeId) => {
    soundFX.playClick();
    setBiomeAId(a);
    setBiomeBId(b);
    onComparisonAction(`cmp_${a}_${b}`);
  };

  const handleSwap = () => {
    handleSelectPair(biomeBId, biomeAId);
  };

  return (
    <div className="space-y-5">
      {/* Header & Quick Preset Pairs */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 glass-inset flex items-center justify-center text-[#9333EA] shrink-0">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#3B0764]">
                مصفوفة المقارنة بين الأقاليم المعتدلة
              </h2>
              <p className="text-xs sm:text-sm text-[#6B21A8] font-medium">
                قارن بين أي إقليمين جنباً إلى جنب (الأقاليم غير المكتشفة تظل مشفّرة حتى يتم تركيبها في مختبر الدمج).
              </p>
            </div>
          </div>

          {/* Quick Comparison Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSelectPair('mediterranean', 'chinese')}
              className="bv-chip px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              البحر المتوسط × الصيني
            </button>
            <button
              type="button"
              onClick={() => handleSelectPair('west_europe', 'east_europe')}
              className="bv-chip px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              غرب أوروبا × شرق أوروبا
            </button>
          </div>
        </div>

        {/* Two Dropdown Selectors + Swap Button */}
        <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center pt-3 border-t border-[#E9D5FF]">
          {/* Selector 1 */}
          <div className="md:col-span-5 bg-[#F5D0FE]/60 rounded-xl p-3.5 border-[1.5px] border-[#D946EF]">
            <label
              htmlFor="select-biome-a"
              className="block text-xs font-extrabold text-[#3B0764] mb-1.5"
            >
              الإقليم الأول (اليمين):
            </label>
            <select
              id="select-biome-a"
              value={biomeAId}
              onChange={(e) => handleSelectPair(e.target.value as BiomeId, biomeBId)}
              className="w-full bg-white rounded-lg border-[1.5px] border-[#D8B4FE] px-3 py-2 text-sm font-extrabold text-[#3B0764] focus:outline-none focus:border-[#9333EA] cursor-pointer"
            >
              {BIOME_LIST.map((b) => (
                <option key={b.id} value={b.id}>
                  {craftedBiomes[b.id]
                    ? `${b.name} (${b.latRange} · ${b.continentalSide})`
                    : `${b.name} (مغلق — ؟؟؟)`}
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              title="تبديل الإقليمين"
              className="bv-chip p-2.5 cursor-pointer"
            >
              <ArrowLeftRight className="w-5 h-5 text-[#7E22CE]" />
            </button>
          </div>

          {/* Selector 2 */}
          <div className="md:col-span-5 bg-white/55 border-t border-white/85 rounded-2xl p-4">
            <label
              htmlFor="select-biome-b"
              className="block text-xs font-semibold text-[#3B0764] mb-1.5"
            >
              الإقليم الثاني (اليسار):
            </label>
            <select
              id="select-biome-b"
              value={biomeBId}
              onChange={(e) => handleSelectPair(biomeAId, e.target.value as BiomeId)}
              className="w-full bg-white/85 rounded-xl border-t border-white px-3 py-2 text-sm font-semibold text-[#3B0764] focus:outline-none cursor-pointer shadow-2xs"
            >
              {BIOME_LIST.map((b) => (
                <option key={b.id} value={b.id}>
                  {craftedBiomes[b.id]
                    ? `${b.name} (${b.latRange} · ${b.continentalSide})`
                    : `${b.name} (مغلق — ؟؟؟)`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Side-by-Side Comparison Matrix */}
      <section className="glass-card overflow-hidden">
        {/* Matrix Header Row */}
        <div className="grid grid-cols-12 bg-white/50 text-xs sm:text-sm font-bold">
          <div className="col-span-4 sm:col-span-3 p-4 text-[#7E22CE]">
            وجه المقارنة
          </div>
          <div className="col-span-4 sm:col-span-4 p-4 text-[#3B0764] bg-white/30">
            {biomeA.name}
          </div>
          <div className="col-span-4 sm:col-span-5 p-4 text-[#3B0764]">
            {biomeB.name}
          </div>
        </div>

        {/* Row 0: المشهد الجغرافي للجزيرة */}
        <div className="grid grid-cols-12 text-xs sm:text-sm">
          <div className="col-span-4 sm:col-span-3 p-4 font-semibold text-[#581C87] flex items-center">
            مشهد الإقليم
          </div>
          <div className="col-span-4 sm:col-span-4 p-3">
            <div className="rounded-2xl overflow-hidden h-32 sm:h-40 w-full">
              <BiomeIslandStage
                biomeId={biomeA.id}
                showParticles={false}
                isUnlocked={unlockedA}
                compactLockOverlay={false}
                fixedHeightClass="h-32 sm:h-40 w-full"
              />
            </div>
          </div>
          <div className="col-span-4 sm:col-span-5 p-3">
            <div className="rounded-2xl overflow-hidden h-32 sm:h-40 w-full">
              <BiomeIslandStage
                biomeId={biomeB.id}
                showParticles={false}
                isUnlocked={unlockedB}
                compactLockOverlay={false}
                fixedHeightClass="h-32 sm:h-40 w-full"
              />
            </div>
          </div>
        </div>

        {/* Row 1: التصنيف (دفيء/بارد) */}
        <div className="grid grid-cols-12 text-xs sm:text-sm">
          <div className="col-span-4 sm:col-span-3 p-4 font-semibold text-[#581C87] flex items-center">
            التصنيف المناخي
          </div>
          <div className="col-span-4 sm:col-span-4 p-4 flex items-center gap-3">
            {unlockedA ? (
              <>
                <PixelGlobeIcon category={biomeA.category} className="w-9 h-9 hidden sm:block" />
                <div>
                  <div className="font-semibold text-[#3B0764]">{biomeA.categoryTitle}</div>
                  <div className="text-xs text-[#7E22CE] font-normal">
                    {biomeA.category === 'warm' ? 'معتدل دفيء' : 'معتدل بارد'}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-xs font-medium text-[#7E22CE] flex items-center gap-1.5">
                <i className="ph-light ph-lock-simple text-sm shrink-0" />
                <span>بيانات مشفرة — ادمج العناصر لكشف الإقليم</span>
              </div>
            )}
          </div>
          <div className="col-span-4 sm:col-span-5 p-4 flex items-center gap-3">
            {unlockedB ? (
              <>
                <PixelGlobeIcon category={biomeB.category} className="w-9 h-9 hidden sm:block" />
                <div>
                  <div className="font-semibold text-[#3B0764]">{biomeB.categoryTitle}</div>
                  <div className="text-xs text-[#7E22CE] font-normal">
                    {biomeB.category === 'warm' ? 'معتدل دفيء' : 'معتدل بارد'}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-xs font-medium text-[#7E22CE] flex items-center gap-1.5">
                <i className="ph-light ph-lock-simple text-sm shrink-0" />
                <span>بيانات مشفرة — ادمج العناصر لكشف الإقليم</span>
              </div>
            )}
          </div>
        </div>

        {/* Row 2: الموقع الفلكي والجغرافي */}
        <div className="grid grid-cols-12 text-xs sm:text-sm">
          <div className="col-span-4 sm:col-span-3 p-4 font-semibold text-[#581C87] flex items-center">
            الموقع الفلكي والجغرافي
          </div>
          <div className="col-span-4 sm:col-span-4 p-4 space-y-1.5">
            {unlockedA ? (
              <>
                <div className="font-semibold text-[#7E22CE] font-metric" dir="ltr">
                  {biomeA.latRange}
                </div>
                <div className="text-xs text-[#6B21A8] font-medium">
                  {biomeA.astronomicalLocation}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <PixelContinentMap side={biomeA.continentalSideKey} className="w-11 h-8" />
                  <span className="font-semibold text-[#3B0764]">{biomeA.continentalSide}</span>
                </div>
              </>
            ) : (
              <div className="text-xs font-semibold text-[#7E22CE]">؟؟؟</div>
            )}
          </div>
          <div className="col-span-4 sm:col-span-5 p-4 space-y-1.5">
            {unlockedB ? (
              <>
                <div className="font-semibold text-[#7E22CE] font-metric" dir="ltr">
                  {biomeB.latRange}
                </div>
                <div className="text-xs text-[#6B21A8] font-medium">
                  {biomeB.astronomicalLocation}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <PixelContinentMap side={biomeB.continentalSideKey} className="w-11 h-8" />
                  <span className="font-semibold text-[#3B0764]">{biomeB.continentalSide}</span>
                </div>
              </>
            ) : (
              <div className="text-xs font-semibold text-[#7E22CE]">؟؟؟</div>
            )}
          </div>
        </div>

        {/* Row 3: موسم سقوط الأمطار والمناخ */}
        <div className="grid grid-cols-12 text-xs sm:text-sm">
          <div className="col-span-4 sm:col-span-3 p-4 font-semibold text-[#581C87] flex items-center">
            موسم سقوط الأمطار والمناخ
          </div>
          <div className="col-span-4 sm:col-span-4 p-4 space-y-1">
            {unlockedA ? (
              <>
                <div className="text-xs font-semibold text-[#7E22CE]">
                  موسم المطر: {rainA.seasonTag}
                </div>
                <div className="font-semibold text-[#3B0764]">{biomeA.climateFull}</div>
                <p className="text-xs text-[#6B21A8] font-normal">{rainA.detail}</p>
              </>
            ) : (
              <div className="text-xs font-medium text-[#7E22CE] flex items-center gap-1.5">
                <i className="ph-light ph-lock-simple text-sm shrink-0" />
                <span>بيانات مشفرة — ادمج العناصر لكشف الإقليم</span>
              </div>
            )}
          </div>
          <div className="col-span-4 sm:col-span-5 p-4 space-y-1">
            {unlockedB ? (
              <>
                <div className="text-xs font-semibold text-[#7E22CE]">
                  موسم المطر: {rainB.seasonTag}
                </div>
                <div className="font-semibold text-[#3B0764]">{biomeB.climateFull}</div>
                <p className="text-xs text-[#6B21A8] font-normal">{rainB.detail}</p>
              </>
            ) : (
              <div className="text-xs font-medium text-[#7E22CE] flex items-center gap-1.5">
                <i className="ph-light ph-lock-simple text-sm shrink-0" />
                <span>بيانات مشفرة — ادمج العناصر لكشف الإقليم</span>
              </div>
            )}
          </div>
        </div>

        {/* Row 4: الغطاء النباتي */}
        <div className="grid grid-cols-12 border-b border-[#E9D5FF] text-xs sm:text-sm">
          <div className="col-span-4 sm:col-span-3 p-4 bg-[#F8F5FF] font-extrabold text-[#581C87] border-l border-[#E9D5FF] flex items-center">
            الغطاء النباتي
          </div>
          <div className="col-span-4 sm:col-span-4 p-4 border-l border-[#E9D5FF] flex items-start gap-3">
            <PixelFloraSprite
              biomeId={biomeA.id}
              isUnlocked={unlockedA}
              className="w-10 h-10 hidden sm:block"
            />
            {unlockedA ? (
              <div className="space-y-1">
                <div className="font-extrabold text-[#3B0764]">{biomeA.floraType}</div>
                <div className="text-xs text-[#6B21A8] font-medium">{biomeA.floraTitle}</div>
              </div>
            ) : (
              <div className="text-xs font-extrabold text-[#7E22CE]">؟؟؟</div>
            )}
          </div>
          <div className="col-span-4 sm:col-span-5 p-4 flex items-start gap-3">
            <PixelFloraSprite
              biomeId={biomeB.id}
              isUnlocked={unlockedB}
              className="w-10 h-10 hidden sm:block"
            />
            {unlockedB ? (
              <div className="space-y-1">
                <div className="font-extrabold text-[#3B0764]">{biomeB.floraType}</div>
                <div className="text-xs text-[#6B21A8] font-medium">{biomeB.floraTitle}</div>
              </div>
            ) : (
              <div className="text-xs font-extrabold text-[#7E22CE]">؟؟؟</div>
            )}
          </div>
        </div>

        {/* Row 5: أبرز الحيوانات */}
        <div className="grid grid-cols-12 text-xs sm:text-sm">
          <div className="col-span-4 sm:col-span-3 p-4 bg-[#F8F5FF] font-extrabold text-[#581C87] border-l border-[#E9D5FF] flex items-center">
            أبرز الحيوانات
          </div>
          <div className="col-span-4 sm:col-span-4 p-4 border-l border-[#E9D5FF] flex items-start gap-3">
            <PixelFaunaSprite
              biomeId={biomeA.id}
              isUnlocked={unlockedA}
              className="w-10 h-10 hidden sm:block"
            />
            {unlockedA ? (
              <div>
                <div className="font-extrabold text-[#3B0764]">{biomeA.faunaTitle}</div>
                <div className="text-xs text-[#6B21A8] font-medium mt-0.5">{biomeA.faunaDescription}</div>
              </div>
            ) : (
              <div className="text-xs font-extrabold text-[#7E22CE]">؟؟؟</div>
            )}
          </div>
          <div className="col-span-4 sm:col-span-5 p-4 flex items-start gap-3">
            <PixelFaunaSprite
              biomeId={biomeB.id}
              isUnlocked={unlockedB}
              className="w-10 h-10 hidden sm:block"
            />
            {unlockedB ? (
              <div>
                <div className="font-extrabold text-[#3B0764]">{biomeB.faunaTitle}</div>
                <div className="text-xs text-[#6B21A8] font-medium mt-0.5">{biomeB.faunaDescription}</div>
              </div>
            ) : (
              <div className="text-xs font-extrabold text-[#7E22CE]">؟؟؟</div>
            )}
          </div>
        </div>
      </section>

      {/* Visual Comparison Bars: Summer Temp, Winter Temp, Annual Rainfall */}
      <section className="glass-card p-5 space-y-3.5">
        <h3 className="text-sm sm:text-base font-extrabold text-[#3B0764]">
          المؤشرات الرقمية المقارنة (الحرارة والأمطار)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ComparisonDualBar
            label="حرارة فصل الصيف"
            icon={<Sun className="w-4 h-4 text-[#D946EF]" />}
            leftName={biomeA.shortName}
            leftPercent={unlockedA ? biomeA.seasons.summer.tempPercent : 0}
            leftText={unlockedA ? biomeA.seasons.summer.tempTag : '؟؟؟'}
            rightName={biomeB.shortName}
            rightPercent={unlockedB ? biomeB.seasons.summer.tempPercent : 0}
            rightText={unlockedB ? biomeB.seasons.summer.tempTag : '؟؟؟'}
            barColorLeft="bg-gradient-to-l from-[#D946EF] to-[#C084FC]"
            barColorRight="bg-gradient-to-l from-[#818CF8] to-[#A855F7]"
          />

          <ComparisonDualBar
            label="حرارة فصل الشتاء"
            icon={<Snowflake className="w-4 h-4 text-[#818CF8]" />}
            leftName={biomeA.shortName}
            leftPercent={unlockedA ? biomeA.seasons.winter.tempPercent : 0}
            leftText={unlockedA ? biomeA.seasons.winter.tempTag : '؟؟؟'}
            rightName={biomeB.shortName}
            rightPercent={unlockedB ? biomeB.seasons.winter.tempPercent : 0}
            rightText={unlockedB ? biomeB.seasons.winter.tempTag : '؟؟؟'}
            barColorLeft="bg-gradient-to-l from-[#D946EF] to-[#C084FC]"
            barColorRight="bg-gradient-to-l from-[#818CF8] to-[#A855F7]"
          />

          <ComparisonDualBar
            label="معدل الأمطار السنوي"
            icon={<CloudRain className="w-4 h-4 text-[#9333EA]" />}
            leftName={biomeA.shortName}
            leftPercent={unlockedA ? rainA.annualRainPercent : 0}
            leftText={unlockedA ? `موسمه: ${rainA.seasonTag}` : '؟؟؟'}
            rightName={biomeB.shortName}
            rightPercent={unlockedB ? rainB.annualRainPercent : 0}
            rightText={unlockedB ? `موسمه: ${rainB.seasonTag}` : '؟؟؟'}
            barColorLeft="bg-gradient-to-l from-[#D946EF] to-[#C084FC]"
            barColorRight="bg-gradient-to-l from-[#818CF8] to-[#A855F7]"
          />
        </div>
      </section>
    </div>
  );
};
