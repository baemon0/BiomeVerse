import React, { useState } from 'react';
import {
  FlaskConical,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Compass,
  Lock,
  Trees,
  PawPrint
} from 'lucide-react';
import { BIOMES, BIOME_LIST, BiomeDefinition, BiomeId } from '../data/biomes';
import { BiomeIslandStage, PixelFaunaSprite, PixelFloraSprite, PixelGlobeIcon } from './PixelIcons';
import { TRAIT_EXPLANATIONS } from './FloatingIslandExplorer';
import { soundFX } from '../utils/sound';

interface BiomeCraftingLabProps {
  craftedBiomes: Record<BiomeId, boolean>;
  onUnlockBiomeCard: (biomeId: BiomeId) => void;
  onJumpToExplorer: (biomeId: BiomeId) => void;
}

type LatitudeTrait = 'دوائر عرض 30° - 45°' | 'دوائر عرض 45° - 60°';
type SideTrait = 'غرب القارات' | 'شرق القارات';
type ClimateTrait =
  | 'حار جاف صيفاً وممطر شتاءً'
  | 'حار غزير المطر صيفاً'
  | 'ممطر طوال العام'
  | 'شديد البرودة شتاءً وممطر صيفاً';

const LATITUDE_TRAITS: LatitudeTrait[] = ['دوائر عرض 30° - 45°', 'دوائر عرض 45° - 60°'];
const SIDE_TRAITS: SideTrait[] = ['غرب القارات', 'شرق القارات'];
const CLIMATE_TRAITS: ClimateTrait[] = [
  'حار جاف صيفاً وممطر شتاءً',
  'حار غزير المطر صيفاً',
  'ممطر طوال العام',
  'شديد البرودة شتاءً وممطر صيفاً'
];

interface RecipeRule {
  biomeId: BiomeId;
  lat: LatitudeTrait;
  side: SideTrait;
  climate: ClimateTrait;
}

const VALID_RECIPES: RecipeRule[] = [
  {
    biomeId: 'mediterranean',
    lat: 'دوائر عرض 30° - 45°',
    side: 'غرب القارات',
    climate: 'حار جاف صيفاً وممطر شتاءً'
  },
  {
    biomeId: 'chinese',
    lat: 'دوائر عرض 30° - 45°',
    side: 'شرق القارات',
    climate: 'حار غزير المطر صيفاً'
  },
  {
    biomeId: 'west_europe',
    lat: 'دوائر عرض 45° - 60°',
    side: 'غرب القارات',
    climate: 'ممطر طوال العام'
  },
  {
    biomeId: 'east_europe',
    lat: 'دوائر عرض 45° - 60°',
    side: 'شرق القارات',
    climate: 'شديد البرودة شتاءً وممطر صيفاً'
  }
];

function getGeographicalHint(
  lat: LatitudeTrait,
  side: SideTrait,
  climate: ClimateTrait
): string {
  if (climate === 'حار جاف صيفاً وممطر شتاءً') {
    if (side !== 'غرب القارات' && lat !== 'دوائر عرض 30° - 45°') {
      return 'تلميح جغرافي: المناخ (حار جاف صيفاً وممطر شتاءً) يخص إقليم البحر المتوسط، وهو يقع في غرب القارات وبين دوائر عرض 30° - 45°!';
    }
    if (side !== 'غرب القارات') {
      return 'تذكر أن إقليم البحر المتوسط يقع غرب القارات وليس شرقها!';
    }
    return 'انتبه! إقليم البحر المتوسط من الأقاليم المعتدلة الدفيئة التي تقع بين دوائر عرض 30° - 45° وليس 45° - 60°!';
  }

  if (climate === 'حار غزير المطر صيفاً') {
    if (side !== 'شرق القارات' && lat !== 'دوائر عرض 30° - 45°') {
      return 'تلميح جغرافي: المناخ (حار غزير المطر صيفاً) يخص الإقليم الصيني، وهو يقع في شرق القارات وبين دوائر عرض 30° - 45°!';
    }
    if (side !== 'شرق القارات') {
      return 'تذكر أن الإقليم الصيني (الحار غزير المطر صيفاً) يقع في شرق القارات وليس غربها!';
    }
    return 'انتبه! الإقليم الصيني ينتمي للأقاليم المعتدلة الدفيئة (دوائر عرض 30° - 45°) وليس الباردة!';
  }

  if (climate === 'ممطر طوال العام') {
    if (side !== 'غرب القارات' && lat !== 'دوائر عرض 45° - 60°') {
      return 'تلميح جغرافي: المناخ (ممطر طوال العام بسبب الرياح الغربية العكسية) يخص إقليم غرب أوروبا، ويقع غرب القارات بين دوائر عرض 45° - 60°!';
    }
    if (side !== 'غرب القارات') {
      return 'تذكر أن إقليم غرب أوروبا (الممطر طوال العام) يقع في غرب القارات وليس شرقها!';
    }
    return 'انتبه! إقليم غرب أوروبا ينتمي للأقاليم المعتدلة الباردة (دوائر عرض 45° - 60°) وليس 30° - 45°!';
  }

  if (side !== 'شرق القارات' && lat !== 'دوائر عرض 45° - 60°') {
    return 'تلميح جغرافي: المناخ (شديد البرودة شتاءً وممطر صيفاً) يخص إقليم شرق أوروبا، ويقع شرق القارات بين دوائر عرض 45° - 60°!';
  }
  if (side !== 'شرق القارات') {
    return 'تذكر أن إقليم شرق أوروبا (شديد البرودة شتاءً وممطر صيفاً) يقع في شرق القارات وليس غربها!';
  }
  return 'انتبه! إقليم شرق أوروبا ينتمي للأقاليم المعتدلة الباردة (دوائر عرض 45° - 60°) وليس 30° - 45°!';
}

export const BiomeCraftingLab: React.FC<BiomeCraftingLabProps> = ({
  craftedBiomes,
  onUnlockBiomeCard,
  onJumpToExplorer
}) => {
  const [selectedLat, setSelectedLat] = useState<LatitudeTrait | null>(null);
  const [selectedSide, setSelectedSide] = useState<SideTrait | null>(null);
  const [selectedClimate, setSelectedClimate] = useState<ClimateTrait | null>(null);

  const [errorHint, setErrorHint] = useState<string | null>(null);
  const [craftedResult, setCraftedResult] = useState<{
    biome: BiomeDefinition;
    isFirstTime: boolean;
  } | null>(null);

  const liveMatch = VALID_RECIPES.find(
    (r) =>
      r.lat === selectedLat &&
      r.side === selectedSide &&
      r.climate === selectedClimate
  );

  const handleSelectTrait = (
    category: 'lat' | 'side' | 'climate',
    value: LatitudeTrait | SideTrait | ClimateTrait
  ) => {
    soundFX.playClick();
    setErrorHint(null);
    if (category === 'lat') setSelectedLat(value as LatitudeTrait);
    if (category === 'side') setSelectedSide(value as SideTrait);
    if (category === 'climate') setSelectedClimate(value as ClimateTrait);
  };

  const handleDragStart = (
    e: React.DragEvent<HTMLButtonElement>,
    category: 'lat' | 'side' | 'climate',
    value: string
  ) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ category, value }));
  };

  const handleDropSlot = (
    e: React.DragEvent<HTMLDivElement>,
    expectedCategory: 'lat' | 'side' | 'climate'
  ) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      if (data && data.category === expectedCategory) {
        handleSelectTrait(expectedCategory, data.value);
      } else if (data && data.category && data.value) {
        handleSelectTrait(data.category, data.value);
      }
    } catch {
      // ignore invalid drag payload
    }
  };

  const handleCraft = () => {
    if (!selectedLat || !selectedSide || !selectedClimate) {
      soundFX.playCraftError();
      setErrorHint(
        'الرجاء اختيار بطاقة واحدة من كل فئة (دوائر العرض + موقع القارة + المناخ) قبل الدمج!'
      );
      return;
    }

    const match = VALID_RECIPES.find(
      (r) =>
        r.lat === selectedLat &&
        r.side === selectedSide &&
        r.climate === selectedClimate
    );

    if (match) {
      const isFirstTime = !craftedBiomes[match.biomeId];
      soundFX.playCraftSuccess();
      setErrorHint(null);
      onUnlockBiomeCard(match.biomeId);
      setCraftedResult({
        biome: BIOMES[match.biomeId],
        isFirstTime
      });
    } else {
      soundFX.playCraftError();
      setCraftedResult(null);
      const hint = getGeographicalHint(selectedLat, selectedSide, selectedClimate);
      setErrorHint(hint);
    }
  };

  const handleResetSlots = () => {
    soundFX.playClick();
    setSelectedLat(null);
    setSelectedSide(null);
    setSelectedClimate(null);
    setErrorHint(null);
  };

  const totalCrafted = Object.values(craftedBiomes).filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="glass-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 glass-inset flex items-center justify-center text-[#9333EA] shrink-0">
            <FlaskConical className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#3B0764]">
              مختبر الدمج المناخي (طاولة التركيب)
            </h2>
            <p className="text-xs sm:text-sm text-[#6B21A8]">
              اختر أو اسحب <strong className="text-[#3B0764]">3 خصائص جغرافية</strong> (دوائر العرض + موقع القارة + المناخ) ثم اضغط &quot;دمج العناصر&quot; لإظهار جزيرة الإقليم وكسب{' '}
              <span className="font-metric font-extrabold text-[#7E22CE]">+150 XP</span>!
            </p>
          </div>
        </div>

        <div className="glass-inset px-4 py-2 text-xs font-bold flex items-center gap-2 shrink-0">
          <span className="text-[#6B21A8]">البطاقات المكتشفة:</span>
          <span className="font-metric text-[#3B0764] text-sm font-extrabold">{totalCrafted}/4</span>
        </div>
      </section>

      {/* Main Workbench Area: Trait Pool + 3 Crafting Slots */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 7 Cols: Trait Pool */}
        <div className="lg:col-span-7 glass-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E9D5FF] pb-3">
            <h3 className="text-sm sm:text-base font-extrabold text-[#3B0764]">
              1. مخزن الخصائص الجغرافية (اضغط أو اسحب للتركيب)
            </h3>
            <button
              type="button"
              onClick={handleResetSlots}
              className="text-xs font-bold text-[#7E22CE] hover:text-[#3B0764] flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>تفريغ الخانات</span>
            </button>
          </div>

          {/* Group 1: Latitude */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#6B21A8]">
              أولاً: الموقع الفلكي (دوائر العرض شمالاً وجنوباً)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {LATITUDE_TRAITS.map((trait) => {
                const active = selectedLat === trait;
                return (
                  <button
                    key={trait}
                    type="button"
                    draggable
                    onDragStart={(e) => handleDragStart(e, 'lat', trait)}
                    onClick={() => handleSelectTrait('lat', trait)}
                    className={`modern-btn p-3 text-right text-xs sm:text-sm font-bold flex items-center justify-between gap-2 cursor-pointer ${
                      active ? 'pixel-btn-active-warm' : 'bv-chip'
                    }`}
                  >
                    <span>{trait}</span>
                    <span className="text-[11px] font-semibold opacity-85">
                      {trait.includes('30') ? 'معتدل دفيء' : 'معتدل بارد'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Group 2: Continent Side */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#6B21A8]">
              ثانياً: الموقع الجغرافي بالنسبة للقارات
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {SIDE_TRAITS.map((trait) => {
                const active = selectedSide === trait;
                return (
                  <button
                    key={trait}
                    type="button"
                    draggable
                    onDragStart={(e) => handleDragStart(e, 'side', trait)}
                    onClick={() => handleSelectTrait('side', trait)}
                    className={`modern-btn p-3 text-right text-xs sm:text-sm font-bold flex items-center justify-between gap-2 cursor-pointer ${
                      active ? 'pixel-btn-active-warm' : 'bv-chip'
                    }`}
                  >
                    <span>{trait}</span>
                    <span className="font-metric text-[10px] opacity-85">
                      {trait === 'غرب القارات' ? 'WEST' : 'EAST'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Group 3: Climate & Rainfall */}
          <div className="space-y-2">
            <div className="text-xs font-bold text-[#6B21A8]">
              ثالثاً: المناخ وموسم سقوط الأمطار
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CLIMATE_TRAITS.map((trait) => {
                const active = selectedClimate === trait;
                return (
                  <button
                    key={trait}
                    type="button"
                    draggable
                    onDragStart={(e) => handleDragStart(e, 'climate', trait)}
                    onClick={() => handleSelectTrait('climate', trait)}
                    className={`modern-btn p-3 text-right text-xs sm:text-sm font-bold cursor-pointer ${
                      active ? 'pixel-btn-active-cold' : 'bv-chip'
                    }`}
                  >
                    {trait}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 5 Cols: 3 Crafting Slots + Glowing Live Preview Frame + Craft Button */}
        <div className="lg:col-span-5 glass-card-warm p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h3 className="text-sm sm:text-base font-extrabold text-[#3B0764] border-b border-[#D8B4FE] pb-3">
              2. خانات التفاعل والتركيب
            </h3>

            {/* Slot 1: Latitude */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDropSlot(e, 'lat')}
              className={`p-3 rounded-xl border-[1.5px] transition-all ${
                selectedLat
                  ? 'bg-white/85 border-[#D946EF]'
                  : 'bg-[#F8F5FF]/70 border-dashed border-[#D8B4FE]'
              }`}
            >
              <div className="text-[11px] font-bold text-[#7E22CE] mb-0.5">
                الخانة 1: الموقع الفلكي (دوائر العرض)
              </div>
              <div className="text-sm font-extrabold text-[#3B0764]">
                {selectedLat ?? 'اختر أو اسحب دائرة العرض هنا...'}
              </div>
            </div>

            {/* Slot 2: Continent Side */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDropSlot(e, 'side')}
              className={`p-3 rounded-xl border-[1.5px] transition-all ${
                selectedSide
                  ? 'bg-white/85 border-[#A855F7]'
                  : 'bg-[#F8F5FF]/70 border-dashed border-[#D8B4FE]'
              }`}
            >
              <div className="text-[11px] font-bold text-[#7E22CE] mb-0.5">
                الخانة 2: جهة القارة (شرق / غرب)
              </div>
              <div className="text-sm font-extrabold text-[#3B0764]">
                {selectedSide ?? 'اختر أو اسحب موقع القارة هنا...'}
              </div>
            </div>

            {/* Slot 3: Climate */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDropSlot(e, 'climate')}
              className={`p-3 rounded-xl border-[1.5px] transition-all ${
                selectedClimate
                  ? 'bg-white/85 border-[#818CF8]'
                  : 'bg-[#F8F5FF]/70 border-dashed border-[#D8B4FE]'
              }`}
            >
              <div className="text-[11px] font-bold text-[#7E22CE] mb-0.5">
                الخانة 3: المناخ وموسم الأمطار
              </div>
              <div className="text-sm font-extrabold text-[#3B0764]">
                {selectedClimate ?? 'اختر أو اسحب حالة المناخ هنا...'}
              </div>
            </div>

            {/* مُحلّل العناصر المُختارة (Live Selected Traits Interpreter) */}
            <div className="glass-inset p-4 space-y-2.5 text-right" dir="rtl">
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs font-semibold text-[#3B0764] flex items-center gap-1.5">
                  <i className="ph-duotone ph-sparkle text-sm text-[#9333EA] shrink-0" />
                  <span>مُحلّل العناصر المُختارة</span>
                </span>
                <span className="text-[11px] font-medium text-[#7E22CE]">
                  {
                    [selectedLat, selectedSide, selectedClimate].filter(Boolean)
                      .length
                  }{' '}
                  / 3 عناصر
                </span>
              </div>

              {!selectedLat && !selectedSide && !selectedClimate ? (
                <p className="text-xs font-normal text-[#6B21A8] py-1.5 flex items-center gap-2 leading-relaxed">
                  <i className="ph-duotone ph-flask text-sm text-[#9333EA] shrink-0" />
                  <span>اختر 3 بطاقات لتحليل خصائصها الجغرافية</span>
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {[selectedLat, selectedSide, selectedClimate]
                    .filter((t): t is NonNullable<typeof t> => Boolean(t))
                    .map((trait) => {
                      const info = TRAIT_EXPLANATIONS[trait] ?? {
                        icon: 'ph-map-pin',
                        text: 'عامل جغرافي مؤثر في تحديد خصائص الإقليم المناخي.'
                      };
                      return (
                        <li
                          key={trait}
                          className="bg-white/60 rounded-xl px-3 py-2 border-t border-white/85 text-[#3B0764] font-medium leading-relaxed flex items-start gap-2"
                        >
                          <i className={`ph-duotone ${info.icon} text-sm text-[#7E22CE] shrink-0 mt-0.5`} />
                          <span>{info.text}</span>
                        </li>
                      );
                    })}
                </ul>
              )}
            </div>

            {/* Geographical Hint Banner on Invalid Combination */}
            {errorHint && (
              <div className="bg-white/65 border-t border-white/90 rounded-2xl p-3.5 flex items-start gap-2.5 text-[#3B0764] shadow-[0_8px_20px_rgba(124,58,237,0.08)]">
                <i className="ph-duotone ph-warning text-lg text-[#7E22CE] shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm font-medium leading-relaxed">
                  {errorHint}
                </div>
              </div>
            )}
          </div>

          {/* Primary Craft CTA Button */}
          <button
            type="button"
            onClick={handleCraft}
            className="modern-btn pixel-btn-active-warm w-full py-3.5 px-5 text-sm sm:text-base font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <i className="ph-duotone ph-sparkle text-lg" />
            <span>دمج العناصر</span>
          </button>
        </div>
      </div>

      {/* Frosted Lavender Reveal Card */}
      {craftedResult && (
        <section className="glass-card-warm overflow-hidden p-0 shadow-[0_20px_45px_rgba(124,58,237,0.12)] animate-biome-reveal">
          <div className="relative h-[240px] w-full overflow-hidden">
            <BiomeIslandStage
              biomeId={craftedResult.biome.id}
              showParticles={true}
              isUnlocked={true}
              fixedHeightClass="h-[240px] w-full"
            />
            <div className="absolute top-3.5 right-3.5 left-3.5 flex flex-wrap items-center justify-between gap-2">
              <span className="bg-gradient-to-br from-[#C084FC] to-[#9333EA] text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-md inline-flex items-center gap-1.5">
                <i className="ph-duotone ph-check-circle text-sm" />
                <span>
                  {craftedResult.isFirstTime
                    ? 'تم كشف الإقليم بنجاح (+150 XP)'
                    : 'تم تركيب الإقليم بنجاح (+150 XP)'}
                </span>
              </span>
            </div>
          </div>

          {/* Reveal Card Details Underneath the Photo */}
          <div className="p-7 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-[#7E22CE]">
                  {craftedResult.biome.categoryTitle} ({craftedResult.biome.latRange}) ·{' '}
                  {craftedResult.biome.continentalSide}
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#3B0764] mt-1">
                  {craftedResult.biome.name}
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[#6B21A8] mt-1">
                  المناخ: {craftedResult.biome.climateFull}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onJumpToExplorer(craftedResult.biome.id)}
                  className="modern-btn pixel-btn-active-cold px-4 py-2 text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <i className="ph-duotone ph-compass text-base" />
                  <span>عرض في المستكشف</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCraftedResult(null)}
                  className="bv-chip px-4 py-2 text-xs font-medium cursor-pointer"
                >
                  إغلاق
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs sm:text-sm">
              <div className="bg-white/60 border-t border-white/85 rounded-2xl p-4 flex items-center gap-3 shadow-[0_8px_20px_rgba(124,58,237,0.05)]">
                <PixelGlobeIcon category={craftedResult.biome.category} className="w-10 h-10" />
                <div>
                  <div className="text-[#7E22CE] text-xs font-medium">الموقع والتصنيف</div>
                  <div className="font-semibold text-[#3B0764]">
                    {craftedResult.biome.astronomicalLocation} · {craftedResult.biome.continentalSide}
                  </div>
                </div>
              </div>

              <div className="bg-white/60 border-t border-white/85 rounded-2xl p-4 flex items-center gap-3 shadow-[0_8px_20px_rgba(124,58,237,0.05)]">
                <i className="ph-duotone ph-tree text-2xl text-[#9333EA] shrink-0" />
                <div>
                  <div className="text-[#7E22CE] text-xs font-medium">النبات الطبيعي</div>
                  <div className="font-semibold text-[#3B0764]">
                    {craftedResult.biome.floraTitle}
                  </div>
                </div>
              </div>

              <div className="bg-white/60 border-t border-white/85 rounded-2xl p-4 flex items-center gap-3 shadow-[0_8px_20px_rgba(124,58,237,0.05)]">
                <i className="ph-duotone ph-paw-print text-2xl text-[#D946EF] shrink-0" />
                <div>
                  <div className="text-[#7E22CE] text-xs font-medium">أبرز الحيوانات</div>
                  <div className="font-semibold text-[#3B0764]">
                    {craftedResult.biome.faunaTitle}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Collectible Biome Cards Deck (4 Cards - Blurred and Encrypted until Crafted) */}
      <section className="glass-card p-7 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold text-[#3B0764]">
            سجل بطاقات الأقاليم
          </h3>
          <span className="text-xs text-[#7E22CE] font-medium">
            ادمج العناصر الثلاثة لكشف كل إقليم
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BIOME_LIST.map((biome) => {
            const isUnlocked = !!craftedBiomes[biome.id];
            return (
              <div
                key={biome.id}
                className={`p-4 rounded-[24px] flex flex-col justify-between gap-3 transition-all border-t border-white/85 ${
                  isUnlocked
                    ? 'bg-white/65 shadow-[0_14px_30px_rgba(124,58,237,0.09)]'
                    : 'bg-white/40 shadow-[0_8px_20px_rgba(124,58,237,0.04)]'
                }`}
              >
                <div className="rounded-2xl overflow-hidden h-32 w-full">
                  <BiomeIslandStage
                    biomeId={biome.id}
                    showParticles={false}
                    isUnlocked={isUnlocked}
                    compactLockOverlay={false}
                    fixedHeightClass="h-32 w-full"
                  />
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className="font-metric text-[11px] font-semibold text-[#7E22CE] block"
                      dir="ltr"
                    >
                      {isUnlocked ? biome.latRange : '؟؟؟'}
                    </span>
                    <h4 className="text-sm font-bold text-[#3B0764] mt-0.5">
                      {biome.name}
                    </h4>
                  </div>
                  {isUnlocked ? (
                    <PixelFloraSprite biomeId={biome.id} isUnlocked={true} className="w-9 h-9" />
                  ) : (
                    <div className="w-9 h-9 glass-inset flex items-center justify-center text-[#7E22CE]">
                      <i className="ph-light ph-lock-simple text-base" />
                    </div>
                  )}
                </div>

                {isUnlocked ? (
                  <div className="text-xs text-[#6B21A8] space-y-1 pt-2">
                    <div>
                      <span className="text-[#7E22CE] font-medium">الموقع: </span>
                      <strong className="text-[#3B0764] font-semibold">{biome.continentalSide}</strong>
                    </div>
                    <div>
                      <span className="text-[#7E22CE] font-medium">المناخ: </span>
                      <span>{biome.climateFull}</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs font-medium text-[#7E22CE] pt-2 leading-relaxed flex items-center gap-1.5">
                    <i className="ph-light ph-lock-simple text-sm shrink-0" />
                    <span>بيانات مشفرة — ادمج العناصر لكشف الإقليم</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
