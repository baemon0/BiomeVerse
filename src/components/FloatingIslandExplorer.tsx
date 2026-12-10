import React, { useState } from 'react';
import { BIOMES, BiomeCategoryKey, BiomeId } from '../data/biomes';
import { BiomeIslandStage } from './PixelIcons';
import { soundFX } from '../utils/sound';

interface FloatingIslandExplorerProps {
  selectedCategory: BiomeCategoryKey;
  selectedBiomeId: BiomeId;
  onSelectCategory: (cat: BiomeCategoryKey) => void;
  onSelectBiome: (id: BiomeId) => void;
  craftedBiomes: Record<BiomeId, boolean>;
  onUnlockBiomeCard: (id: BiomeId) => void;
}

export interface TraitExplanationItem {
  icon: string;
  text: string;
}

export const TRAIT_EXPLANATIONS: Record<string, TraitExplanationItem> = {
  'دوائر عرض 30° - 45°': {
    icon: 'ph-map-pin',
    text: 'النطاق الفلكي: تقع ضمن نطاق الأقاليم المعتدلة الدفيئة.'
  },
  'دوائر عرض 30°-45°': {
    icon: 'ph-map-pin',
    text: 'النطاق الفلكي: تقع ضمن نطاق الأقاليم المعتدلة الدفيئة.'
  },
  'دوائر عرض 45° - 60°': {
    icon: 'ph-map-pin',
    text: 'النطاق الفلكي: تقع ضمن نطاق الأقاليم المعتدلة الباردة.'
  },
  'دوائر عرض 45°-60°': {
    icon: 'ph-map-pin',
    text: 'النطاق الفلكي: تقع ضمن نطاق الأقاليم المعتدلة الباردة.'
  },
  'غرب القارات': {
    icon: 'ph-compass',
    text: 'الموقع الجغرافي: تتأثر بالرياح الغربية والتيارات البحرية على السواحل الغربية.'
  },
  'شرق القارات': {
    icon: 'ph-compass',
    text: 'الموقع الجغرافي: تقع على الواجهات الشرقية للقارات وتخضع للكتل الهوائية الموسمية.'
  },
  'ممطر شتاءً': {
    icon: 'ph-cloud-rain',
    text: 'النظام المطري: تتركز الأمطار في فصل الشتاء مع جفاف صيفي.'
  },
  'حار جاف صيفاً وممطر شتاءً': {
    icon: 'ph-cloud-rain',
    text: 'النظام المطري: تتركز الأمطار في فصل الشتاء مع جفاف صيفي.'
  },
  'حار غزير المطر صيفاً': {
    icon: 'ph-cloud-rain',
    text: 'النظام المطري: أمطار صيفية غزيرة وشتاء بارد قليل المطر.'
  },
  'ممطر طوال العام': {
    icon: 'ph-cloud-rain',
    text: 'النظام المطري: هطول مستمر طوال السنة بفعل الرياح الغربية العكسية.'
  },
  'شديد البرودة شتاءً وممطر صيفاً': {
    icon: 'ph-snowflake',
    text: 'النظام المناخي: شتاء قارس البرودة وصيف معتدل ممطر.'
  },
  'غابات نفضية': {
    icon: 'ph-leaf',
    text: 'الغطاء النباتي: أشجار عريضة الأوراق تتساقط في الخريف لمقاومة البرد (مثل الزان).'
  },
  'غابات صنوبرية': {
    icon: 'ph-tree-evergreen',
    text: 'الغطاء النباتي: أشجار مخروطية إبرية (التايغا) تتحمل الصقيع والثلوج.'
  }
};

const CRAFTING_TRAIT_CHIPS = [
  'دوائر عرض 30° - 45°',
  'دوائر عرض 45° - 60°',
  'غرب القارات',
  'شرق القارات',
  'ممطر شتاءً',
  'حار غزير المطر صيفاً',
  'ممطر طوال العام',
  'شديد البرودة شتاءً وممطر صيفاً',
  'غابات نفضية',
  'غابات صنوبرية'
];

function evaluateCraftedTraits(traits: string[]): {
  validBiome: BiomeId | null;
  hint: string;
} {
  const has = (t: string) => traits.includes(t);
  const hasWarmLat = has('دوائر عرض 30° - 45°') || has('دوائر عرض 30°-45°');
  const hasColdLat = has('دوائر عرض 45° - 60°') || has('دوائر عرض 45°-60°');
  const hasWest = has('غرب القارات');
  const hasEast = has('شرق القارات');
  const hasWinterRain = has('ممطر شتاءً') || has('حار جاف صيفاً وممطر شتاءً');
  const hasSummerHeavyRain = has('حار غزير المطر صيفاً');
  const hasAllYearRain = has('ممطر طوال العام');
  const hasFreezingWinter = has('شديد البرودة شتاءً وممطر صيفاً');
  const hasDeciduous = has('غابات نفضية');
  const hasConiferous = has('غابات صنوبرية');

  if (hasWarmLat && hasColdLat) {
    return {
      validBiome: null,
      hint: 'لا يمكن جمع دائرتي عرض مختلفتين في إقليم واحد! اختر إما (30° - 45°) أو (45° - 60°).'
    };
  }
  if (hasWest && hasEast) {
    return {
      validBiome: null,
      hint: 'لا يمكن جمع شرق القارات وغرب القارات معاً! اختر جهة واحدة فقط.'
    };
  }

  // 1. Mediterranean: 30°-45° + غرب القارات + ممطر شتاءً
  if (
    hasWarmLat &&
    hasWest &&
    hasWinterRain &&
    !hasDeciduous &&
    !hasConiferous &&
    !hasAllYearRain &&
    !hasSummerHeavyRain &&
    !hasFreezingWinter
  ) {
    return {
      validBiome: 'mediterranean',
      hint: 'أحسنت! تم تركيب وكشف إقليم البحر المتوسط (30° - 45°، غرب القارات، حار جاف صيفاً ودافئ ممطر شتاءً).'
    };
  }

  // 2. Chinese: 30°-45° + شرق القارات (+ optional حار غزير المطر صيفاً)
  if (
    hasWarmLat &&
    hasEast &&
    (traits.length === 2 || hasSummerHeavyRain) &&
    !hasWinterRain &&
    !hasAllYearRain &&
    !hasFreezingWinter &&
    !hasDeciduous &&
    !hasConiferous
  ) {
    return {
      validBiome: 'chinese',
      hint: 'أحسنت! تم تركيب وكشف الإقليم الصيني (30° - 45°، شرق القارات، حار غزير المطر صيفاً وبارد قليل المطر شتاءً).'
    };
  }

  // 3. West Europe: 45°-60° + غرب القارات + (ممطر طوال العام or غابات نفضية)
  if (
    hasColdLat &&
    hasWest &&
    (hasAllYearRain || hasDeciduous) &&
    !hasConiferous &&
    !hasWinterRain &&
    !hasSummerHeavyRain &&
    !hasFreezingWinter
  ) {
    return {
      validBiome: 'west_europe',
      hint: 'أحسنت! تم تركيب وكشف إقليم غرب أوروبا (45° - 60°، غرب القارات، ممطر طوال العام وتنمو فيه الغابات النفضية).'
    };
  }

  // 4. East Europe: 45°-60° + شرق القارات + (غابات صنوبرية or شديد البرودة شتاءً وممطر صيفاً)
  if (
    hasColdLat &&
    hasEast &&
    (hasConiferous || hasFreezingWinter) &&
    !hasAllYearRain &&
    !hasDeciduous &&
    !hasWinterRain &&
    !hasSummerHeavyRain
  ) {
    return {
      validBiome: 'east_europe',
      hint: 'أحسنت! تم تركيب وكشف إقليم شرق أوروبا (45° - 60°، شرق القارات، شديد البرودة شتاءً وتنمو فيه الغابات المخروطية/الصنوبرية - التايغا).'
    };
  }

  if (hasWinterRain && hasEast) {
    return {
      validBiome: null,
      hint: 'تلميح جغرافي: الإقليم الممطر شتاءً يقع في غرب القارات وليس شرقها!'
    };
  }
  if (hasWinterRain && hasColdLat) {
    return {
      validBiome: null,
      hint: 'تلميح جغرافي: الإقليم الممطر شتاءً يقع بين دوائر عرض 30° - 45° (معتدل دفيء)!'
    };
  }
  if ((hasAllYearRain || hasDeciduous) && hasEast) {
    return {
      validBiome: null,
      hint: 'تلميح جغرافي: الإقليم الممطر طوال العام ذو الغابات النفضية يقع في غرب القارات وليس شرقها!'
    };
  }
  if ((hasConiferous || hasFreezingWinter) && hasWest) {
    return {
      validBiome: null,
      hint: 'تلميح جغرافي: الغابات الصنوبرية (التايغا) والشتاء القارس تميز شرق القارات بين 45° - 60°!'
    };
  }
  if ((hasDeciduous || hasConiferous || hasAllYearRain || hasFreezingWinter) && hasWarmLat) {
    return {
      validBiome: null,
      hint: 'تلميح جغرافي: الغابات النفضية والصنوبرية تنتمي للأقاليم المعتدلة الباردة (دوائر عرض 45° - 60°)!'
    };
  }

  return {
    validBiome: null,
    hint: 'تأكد من اختيار 3 عناصر متوافقة فلكياً وقارياً ومناخياً (دائرة العرض + موقع القارة + المناخ أو النبات).'
  };
}

export const FloatingIslandExplorer: React.FC<FloatingIslandExplorerProps> = ({
  selectedCategory,
  selectedBiomeId,
  onSelectCategory,
  onSelectBiome,
  craftedBiomes,
  onUnlockBiomeCard
}) => {
  const [selectedChips, setSelectedChips] = useState<string[]>([]);
  const [craftFeedback, setCraftFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    biomeId?: BiomeId;
  } | null>(null);

  const currentBiome = BIOMES[selectedBiomeId];
  const isCurrentBiomeUnlocked = !!craftedBiomes[selectedBiomeId];

  const handleToggleChip = (chip: string) => {
    soundFX.playClick();
    setCraftFeedback(null);
    setSelectedChips((prev) => {
      if (prev.includes(chip)) {
        return prev.filter((c) => c !== chip);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), chip];
      }
      return [...prev, chip];
    });
  };

  const handleDragStart = (e: React.DragEvent<HTMLButtonElement>, chip: string) => {
    e.dataTransfer.setData('text/plain', chip);
  };

  const handleDropZone = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const chip = e.dataTransfer.getData('text/plain');
    if (chip && !selectedChips.includes(chip)) {
      soundFX.playPackItem();
      setCraftFeedback(null);
      setSelectedChips((prev) => (prev.length >= 3 ? [...prev.slice(1), chip] : [...prev, chip]));
    }
  };

  const handleCraftSubmit = () => {
    if (selectedChips.length < 2) {
      soundFX.playCraftError();
      setCraftFeedback({
        type: 'error',
        message: 'الرجاء اختيار أو سحب عنصرين إلى 3 عناصر جغرافية أولاً لتركيب الإقليم!'
      });
      return;
    }

    const result = evaluateCraftedTraits(selectedChips);
    if (result.validBiome) {
      soundFX.playCraftSuccess();
      const isNew = !craftedBiomes[result.validBiome];
      onUnlockBiomeCard(result.validBiome);
      onSelectBiome(result.validBiome);
      setCraftFeedback({
        type: 'success',
        message: isNew ? `${result.hint} (+150 XP)` : result.hint,
        biomeId: result.validBiome
      });
    } else {
      soundFX.playCraftError();
      setCraftFeedback({
        type: 'error',
        message: result.hint
      });
    }
  };

  const revealedBiome =
    craftFeedback?.type === 'success' && craftFeedback.biomeId
      ? BIOMES[craftFeedback.biomeId]
      : null;

  return (
    <div className="space-y-8 animate-bento-enter">
      {/* Asymmetric 2-Column Spatial Bento Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* BENTO TILE 1 (Primary 7 Cols): Interactive Floating Island Stage */}
        <section className="lg:col-span-7 bv-panel p-7 sm:p-8 flex flex-col justify-between gap-6">
          {/* Top Segmented Category Filter & 4 Biome Selector Chips */}
          <div className="space-y-4">
            {/* Warm vs Cold Temperate Segmented Control */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center p-1 rounded-full bg-white/50 backdrop-blur-md border-t border-white/85 shadow-[0_8px_20px_rgba(124,58,237,0.06)]">
                <button
                  type="button"
                  onClick={() => onSelectCategory('warm')}
                  className={`modern-btn px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'warm'
                      ? 'bg-gradient-to-r from-[#C084FC] to-[#9333EA] text-white shadow-sm'
                      : 'text-[#581C87] hover:text-[#3B0764]'
                  }`}
                >
                  الأقاليم الدفيئة (30°-45°)
                </button>
                <button
                  type="button"
                  onClick={() => onSelectCategory('cold')}
                  className={`modern-btn px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap ${
                    selectedCategory === 'cold'
                      ? 'bg-gradient-to-r from-[#C084FC] to-[#9333EA] text-white shadow-sm'
                      : 'text-[#581C87] hover:text-[#3B0764]'
                  }`}
                >
                  الأقاليم الباردة (45°-60°)
                </button>
              </div>

              {/* 4 Tactile Biome Selector Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {(['mediterranean', 'chinese', 'west_europe', 'east_europe'] as BiomeId[]).map(
                  (id) => {
                    const b = BIOMES[id];
                    const active = selectedBiomeId === id;
                    const unlocked = !!craftedBiomes[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onSelectBiome(id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer flex items-center gap-1.5 ${
                          active ? 'bv-chip-active-warm' : 'bv-chip'
                        }`}
                      >
                        {unlocked ? (
                          <i className="ph-duotone ph-check-circle text-sm shrink-0" />
                        ) : (
                          <i className="ph-light ph-lock-simple text-xs shrink-0 opacity-75" />
                        )}
                        <span>{b.shortName}</span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* Active Biome Title & Encrypted Metadata Line */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-2xl font-bold text-[#3B0764] flex items-center gap-2">
                  <span>{currentBiome.name}</span>
                  {isCurrentBiomeUnlocked ? (
                    <i className="ph-duotone ph-check-circle text-xl text-[#9333EA]" />
                  ) : (
                    <i className="ph-light ph-lock-simple text-lg text-[#7E22CE]" />
                  )}
                </h2>
              </div>
              <div className="text-xs font-medium text-[#6B21A8] flex items-center gap-1.5">
                {isCurrentBiomeUnlocked ? (
                  <span>
                    {currentBiome.latRange} · {currentBiome.continentalSide}
                  </span>
                ) : (
                  <span className="text-[#7E22CE] inline-flex items-center gap-1">
                    <i className="ph-light ph-lock-simple text-xs" />
                    <span>الموقع والمناخ: مشفّر</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Isometric Floating Island Stage */}
          <div
            key={`${selectedBiomeId}-${isCurrentBiomeUnlocked ? 'open' : 'locked'}`}
            className={`relative w-full overflow-hidden rounded-[24px] shadow-[0_20px_45px_rgba(124,58,237,0.10)] ${
              isCurrentBiomeUnlocked ? 'animate-biome-reveal' : ''
            }`}
          >
            <BiomeIslandStage
              biomeId={selectedBiomeId}
              showParticles={true}
              isUnlocked={isCurrentBiomeUnlocked}
              className="w-full"
            />

            {/* Floating Bottom Status Pill Over the Island Stage */}
            <div className="pointer-events-none absolute bottom-3.5 right-3.5 left-3.5 z-20 flex flex-wrap items-center justify-between gap-2">
              <div className="bg-white/80 backdrop-blur-md border-t border-white/90 rounded-full px-4 py-1.5 text-xs font-semibold text-[#3B0764] flex items-center gap-1.5 shadow-[0_10px_25px_rgba(124,58,237,0.10)]">
                <i className="ph-duotone ph-map-pin text-sm text-[#9333EA] shrink-0" />
                {isCurrentBiomeUnlocked ? (
                  <>
                    <span>{currentBiome.astronomicalLocation}</span>
                    <span>·</span>
                    <span className="text-[#7E22CE]">{currentBiome.continentalSide}</span>
                  </>
                ) : (
                  <span className="text-[#7E22CE]">الموقع: ؟؟؟</span>
                )}
              </div>
              <div className="bg-white/80 backdrop-blur-md border-t border-white/90 rounded-full px-4 py-1.5 text-xs font-medium text-[#6B21A8] flex items-center gap-1.5 shadow-[0_10px_25px_rgba(124,58,237,0.10)]">
                {isCurrentBiomeUnlocked ? (
                  <span>{currentBiome.climateFull}</span>
                ) : (
                  <>
                    <i className="ph-light ph-lock-simple text-xs text-[#7E22CE] shrink-0" />
                    <span>بيانات مشفرة — ادمج العناصر لكشف هذا الإقليم</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* BENTO TILE 2 (Interactive 5 Cols): Biome Crafting Workbench + Live Selected Traits Interpreter */}
        <section className="lg:col-span-5 bv-panel p-7 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            {/* Workbench Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/60 border-t border-white/90 flex items-center justify-center text-[#9333EA] shrink-0 shadow-[0_10px_24px_rgba(124,58,237,0.08)]">
                  <i className="ph-duotone ph-flask text-2xl" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#3B0764]">
                    مختبر دمج العناصر
                  </h3>
                  <p className="text-xs font-normal text-[#6B21A8]">
                    اختر 3 بطاقات لتركيب الإقليم
                  </p>
                </div>
              </div>

              {selectedChips.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setSelectedChips([]);
                    setCraftFeedback(null);
                  }}
                  className="bv-chip px-3.5 py-1.5 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                  title="إفراغ منطقة الدمج"
                >
                  <i className="ph-light ph-arrow-counter-clockwise text-sm" />
                  <span>إفراغ</span>
                </button>
              )}
            </div>

            {/* Tactile Trait Chips Pool */}
            <div className="flex flex-wrap items-center gap-2">
              {CRAFTING_TRAIT_CHIPS.map((chip) => {
                const active = selectedChips.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    draggable
                    onDragStart={(e) => handleDragStart(e, chip)}
                    onClick={() => handleToggleChip(chip)}
                    className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      active ? 'bv-chip bv-chip-active-warm' : 'bv-chip'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            {/* Tactile Drop Zone Box */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDropZone}
              className={`rounded-[22px] p-4 text-center transition-all backdrop-blur-md border-t border-white/85 ${
                selectedChips.length > 0
                  ? 'bg-white/55 shadow-[0_14px_30px_rgba(124,58,237,0.10)]'
                  : 'bg-white/40 hover:bg-white/50 shadow-[0_8px_20px_rgba(124,58,237,0.05)]'
              }`}
            >
              <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-[#3B0764]">
                <i className="ph-duotone ph-lightning text-base text-[#9333EA]" />
                <span>منطقة الدمج ({selectedChips.length} / 3)</span>
              </div>

              {selectedChips.length > 0 ? (
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {selectedChips.map((c) => (
                    <span
                      key={c}
                      onClick={() => handleToggleChip(c)}
                      className="modern-btn text-xs font-semibold bg-white/80 text-[#3B0764] px-3.5 py-1 rounded-full cursor-pointer shadow-[0_6px_16px_rgba(124,58,237,0.08)] inline-flex items-center gap-1.5"
                      title="اضغط لإزالة البطاقة"
                    >
                      <span>{c}</span>
                      <i className="ph-light ph-x text-[11px] text-[#7E22CE]" />
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-[#7E22CE] mt-1 font-normal">
                  اضغط أو اسحب البطاقات إلى هنا
                </p>
              )}
            </div>

            {/* مُحلّل العناصر المُختارة (Live Selected Traits Interpreter) */}
            <div className="glass-inset p-4 sm:p-5 space-y-3 text-right" dir="rtl">
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs sm:text-sm font-semibold text-[#3B0764] flex items-center gap-1.5">
                  <i className="ph-duotone ph-sparkle text-base text-[#9333EA] shrink-0" />
                  <span>مُحلّل العناصر المُختارة</span>
                </span>
                <span className="text-[11px] font-medium text-[#7E22CE]">
                  تحليل فوري
                </span>
              </div>

              {selectedChips.length === 0 ? (
                <p className="text-xs font-normal text-[#6B21A8] py-1 flex items-center gap-2 leading-relaxed">
                  <i className="ph-duotone ph-flask text-base text-[#9333EA] shrink-0" />
                  <span>اختر 3 بطاقات لتحليل خصائصها الجغرافية</span>
                </p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {selectedChips.map((trait) => {
                    const info = TRAIT_EXPLANATIONS[trait] ?? {
                      icon: 'ph-map-pin',
                      text: 'عامل جغرافي مؤثر في تحديد خصائص الإقليم المناخي.'
                    };
                    return (
                      <li
                        key={trait}
                        className="bg-white/55 backdrop-blur-sm border-t border-white/85 rounded-2xl px-3.5 py-2.5 text-[#3B0764] font-medium leading-relaxed shadow-[0_6px_18px_rgba(124,58,237,0.05)] animate-bento-enter flex items-start gap-2"
                      >
                        <i className={`ph-duotone ${info.icon} text-base text-[#7E22CE] shrink-0 mt-0.5`} />
                        <div>
                          <span className="font-semibold text-[#7E22CE] ml-1">[{trait}]</span>{' '}
                          <span>{info.text}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Primary Craft Submit Action + Error Hint */}
          <div className="space-y-3 pt-1">
            {craftFeedback?.type === 'error' && (
              <div className="rounded-2xl bg-white/65 border-t border-white/90 text-[#3B0764] p-3.5 flex items-start justify-between gap-2 shadow-[0_10px_25px_rgba(124,58,237,0.08)] animate-bento-enter">
                <div className="flex items-start gap-2 text-xs font-medium leading-relaxed">
                  <i className="ph-duotone ph-warning text-base text-[#7E22CE] shrink-0 mt-0.5" />
                  <span>{craftFeedback.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCraftFeedback(null)}
                  className="modern-btn text-xs text-[#581C87] hover:text-[#3B0764] p-1 rounded-full bg-white/70 cursor-pointer shrink-0 flex items-center justify-center"
                >
                  <i className="ph-light ph-x text-xs" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleCraftSubmit}
              className="modern-btn w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#C084FC] to-[#9333EA] text-white text-sm font-semibold cursor-pointer shadow-[0_12px_28px_rgba(147,51,234,0.30)] flex items-center justify-center gap-2"
            >
              <i className="ph-duotone ph-sparkle text-base" />
              <span>دمج العناصر وكشف الإقليم (+150 XP)</span>
            </button>
          </div>
        </section>
      </div>

      {/* BENTO TILE 3: Immediate Visual Reveal Card ONLY After Successful Crafting */}
      {revealedBiome && craftFeedback?.type === 'success' && (
        <section className="glass-card-warm overflow-hidden p-0 shadow-[0_20px_45px_rgba(124,58,237,0.12)] animate-biome-reveal">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Unblurred High-Res Isometric Island Photo (5 Cols) */}
            <div className="lg:col-span-5 relative min-h-[240px] w-full overflow-hidden">
              <BiomeIslandStage
                biomeId={revealedBiome.id}
                showParticles={true}
                isUnlocked={true}
                fixedHeightClass="h-full min-h-[240px] w-full"
              />
              <div className="absolute top-3.5 right-3.5">
                <span className="bg-gradient-to-r from-[#C084FC] to-[#9333EA] text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-md inline-flex items-center gap-1.5">
                  <i className="ph-duotone ph-sparkle text-sm" />
                  <span>تم كشف الإقليم (+150 XP)</span>
                </span>
              </div>
            </div>

            {/* Revealed Biome Full Curriculum Telemetry (7 Cols) */}
            <div className="lg:col-span-7 p-7 sm:p-8 space-y-5 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-[#7E22CE]">
                    {revealedBiome.categoryTitle} ({revealedBiome.latRange}) ·{' '}
                    {revealedBiome.continentalSide}
                  </span>
                  <h4 className="text-xl sm:text-2xl font-bold text-[#3B0764] mt-1">
                    {revealedBiome.name}
                  </h4>
                  <p className="text-xs sm:text-sm font-medium text-[#6B21A8] mt-1">
                    المناخ: {revealedBiome.climateFull}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setCraftFeedback(null)}
                  className="modern-btn p-2 rounded-full bg-white/75 text-[#3B0764] cursor-pointer shadow-xs flex items-center justify-center"
                  aria-label="إغلاق بطاقة الاكتشاف"
                >
                  <i className="ph-light ph-x text-base" />
                </button>
              </div>

              <p className="text-xs sm:text-sm font-medium text-[#581C87] bg-white/60 rounded-2xl p-3.5 border-t border-white/85">
                {craftFeedback.message}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="bg-white/60 border-t border-white/85 rounded-2xl p-4 flex items-start gap-2.5 shadow-[0_8px_20px_rgba(124,58,237,0.05)]">
                  <i className="ph-duotone ph-tree text-lg text-[#9333EA] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-[#3B0764]">
                      النبات الطبيعي: {revealedBiome.floraTitle}
                    </div>
                    <div className="text-[11px] text-[#6B21A8] font-normal mt-0.5">
                      {revealedBiome.floraExamples.join(' · ')}
                    </div>
                  </div>
                </div>

                <div className="bg-white/60 border-t border-white/85 rounded-2xl p-4 flex items-start gap-2.5 shadow-[0_8px_20px_rgba(124,58,237,0.05)]">
                  <i className="ph-duotone ph-paw-print text-lg text-[#D946EF] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-[#3B0764]">
                      الحياة الحيوانية: {revealedBiome.faunaTitle}
                    </div>
                    <div className="text-[11px] text-[#6B21A8] font-normal mt-0.5">
                      {revealedBiome.faunaExamples.join(' · ')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
