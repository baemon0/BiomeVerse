import React, { useState } from 'react';
import {
  Backpack,
  Compass,
  CheckCircle2,
  XCircle,
  Sparkles,
  Shuffle,
  RotateCcw,
  ArrowLeft,
  Glasses,
  Sun,
  Shirt,
  Umbrella,
  CloudRain,
  Shield,
  Footprints,
  Snowflake,
  Wind,
  Waves
} from 'lucide-react';
import { BIOMES, BiomeId } from '../data/biomes';
import { soundFX } from '../utils/sound';

export type GearId =
  | 'sunglasses'
  | 'sun_hat'
  | 'cotton_clothes'
  | 'umbrella'
  | 'raincoat'
  | 'summer_clothes'
  | 'waterproof_jacket'
  | 'forest_boots'
  | 'fur_coat'
  | 'wool_gloves'
  | 'snow_boots'
  | 'hand_fan'
  | 'swimwear'
  | 'snow_suit';

export interface GearItem {
  id: GearId;
  name: string;
  categoryHint: string;
}

export const GEAR_CATALOG: Record<GearId, GearItem> = {
  sunglasses: {
    id: 'sunglasses',
    name: 'نظارة شمسية',
    categoryHint: 'وقاية من أشعة الشمس الساطعة'
  },
  sun_hat: {
    id: 'sun_hat',
    name: 'قبعة',
    categoryHint: 'حماية الرأس من الشمس الحارة'
  },
  cotton_clothes: {
    id: 'cotton_clothes',
    name: 'ملابس قطنية خفيفة',
    categoryHint: 'مناسبة للصيف الحار والجاف'
  },
  umbrella: {
    id: 'umbrella',
    name: 'مظلة مطر',
    categoryHint: 'حماية من هطول الأمطار'
  },
  raincoat: {
    id: 'raincoat',
    name: 'معطف مطر خفيف',
    categoryHint: 'مناسب للأمطار الصيفية الدافئة'
  },
  summer_clothes: {
    id: 'summer_clothes',
    name: 'ملابس صيفية',
    categoryHint: 'مناسبة لارتفاع الحرارة صيفاً'
  },
  waterproof_jacket: {
    id: 'waterproof_jacket',
    name: 'سترة مقاومة للماء',
    categoryHint: 'تحمي من المطر والرياح الباردة نسبياً'
  },
  forest_boots: {
    id: 'forest_boots',
    name: 'حذاء للمشي في الغابات النفضية',
    categoryHint: 'مناسب لأرضية الغابات الرطبة والأوراق المتساقطة'
  },
  fur_coat: {
    id: 'fur_coat',
    name: 'معطف فرو ثقيل',
    categoryHint: 'عزل حراري للشتاء شديد البرودة'
  },
  wool_gloves: {
    id: 'wool_gloves',
    name: 'قفازات صوفية',
    categoryHint: 'حماية اليدين من التجمد والصقيع'
  },
  snow_boots: {
    id: 'snow_boots',
    name: 'حذاء ثلوج',
    categoryHint: 'للسير فوق الثلوج المتراكمة في التايغا'
  },
  hand_fan: {
    id: 'hand_fan',
    name: 'مروحة يدوية',
    categoryHint: 'تستخدم في الأجواء شديدة الحرارة فقط'
  },
  swimwear: {
    id: 'swimwear',
    name: 'ملابس سباحة صيفية',
    categoryHint: 'للشواطئ الصيفية الحارة'
  },
  snow_suit: {
    id: 'snow_suit',
    name: 'ملابس ثلجية',
    categoryHint: 'مخصصة للعواصف الثلجية القارسة'
  }
};

export interface MissionScenario {
  id: string;
  biomeId: BiomeId;
  title: string;
  seasonBadge: string;
  climateBrief: string;
  missionPrompt: string;
  inventoryPool: GearId[];
  requiredIds: GearId[];
  explanations: Record<GearId, string>;
}

export const PACKING_MISSIONS: MissionScenario[] = [
  {
    id: 'mission_med_summer',
    biomeId: 'mediterranean',
    title: 'رحلة صيفية إلى إقليم البحر المتوسط',
    seasonBadge: 'فصل الصيف',
    climateBrief: 'المناخ: حار جاف صيفاً، دافئ ممطر شتاءً (غرب القارات 30° - 45°)',
    missionPrompt:
      'أنت متجه في رحلة استكشافية خلال فصل الصيف إلى سواحل وغابات إقليم البحر المتوسط. اختر 3 معدات تناسب مناخ هذا الفصل!',
    inventoryPool: [
      'sunglasses',
      'sun_hat',
      'cotton_clothes',
      'fur_coat',
      'umbrella',
      'snow_boots',
      'wool_gloves',
      'waterproof_jacket',
      'snow_suit',
      'forest_boots'
    ],
    requiredIds: ['sunglasses', 'sun_hat', 'cotton_clothes'],
    explanations: {
      sunglasses:
        'اختيار صحيح! صيف إقليم البحر المتوسط حار وجاف وتسطع فيه الشمس بقوة، لذا تحتاج لنظارة شمسية.',
      sun_hat:
        'اختيار صحيح! القبعة ضرورية للوقاية من أشعة الشمس المباشرة أثناء الجفاف الصيفي.',
      cotton_clothes:
        'اختيار صحيح! الملابس القطنية الخفيفة تناسب ارتفاع درجات الحرارة في صيف البحر المتوسط.',
      fur_coat:
        'غير مناسب! معطف الفرو الثقيل مخصص للأقاليم شديدة البرودة شتاءً، بينما صيف البحر المتوسط حار.',
      umbrella:
        'غير مناسب! تذكر أن إقليم البحر المتوسط جاف صيفاً وأمطاره تسقط في فصل الشتاء فقط.',
      snow_boots:
        'غير مناسب! لا تسقط ثلوج في صيف إقليم البحر المتوسط الحار والجاف.',
      wool_gloves:
        'غير مناسب! القفازات الصوفية للطقس المتجمد، وصيف البحر المتوسط حار.',
      waterproof_jacket:
        'غير مناسب! لا حاجة لسترة مطرية ثقيلة لأن فصل الصيف في البحر المتوسط جاف بلا أمطار.',
      snow_suit:
        'غير مناسب! الملابس الثلجية لا تناسب الأقاليم المعتدلة الدفيئة في فصل الصيف الحار.',
      forest_boots:
        'غير أساسي هنا! هذا الحذاء مخصص لأرضية الغابات النفضية الممطرة في غرب أوروبا.'
    } as Record<GearId, string>
  },
  {
    id: 'mission_chinese_summer',
    biomeId: 'chinese',
    title: 'رحلة صيفية إلى الإقليم الصيني',
    seasonBadge: 'فصل الصيف الممطر',
    climateBrief: 'المناخ: حار غزير المطر صيفاً، بارد قليل المطر شتاءً (شرق القارات 30° - 45°)',
    missionPrompt:
      'أنت في مهمة لرصد غابات الخيزران والكافور في الإقليم الصيني خلال فصل الصيف. جهز حقيبتك بـ 3 عناصر تناسب حرارة الصيف وأمطاره الغزيرة!',
    inventoryPool: [
      'umbrella',
      'raincoat',
      'summer_clothes',
      'snow_suit',
      'fur_coat',
      'snow_boots',
      'wool_gloves',
      'sunglasses',
      'sun_hat',
      'hand_fan'
    ],
    requiredIds: ['umbrella', 'raincoat', 'summer_clothes'],
    explanations: {
      umbrella:
        'اختيار صحيح! الإقليم الصيني يتميز بأنه غزير المطر في فصل الصيف (عكس إقليم البحر المتوسط).',
      raincoat:
        'اختيار صحيح! معطف المطر الخفيف يحميك من الأمطار الصيفية الغزيرة دون أن يسبب حرارة زائدة.',
      summer_clothes:
        'اختيار صحيح! الملابس الصيفية ضرورية لأن مناخ الإقليم الصيني حار صيفاً إلى جانب غزارة أمطاره.',
      snow_suit:
        'غير مناسب! الملابس الثلجية للشتاء القارس، بينما الصيف في الإقليم الصيني حار وممطر.',
      fur_coat:
        'غير مناسب! معطف الفرو الثقيل لا يناسب حرارة الصيف في الإقليم الصيني.',
      snow_boots:
        'غير مناسب! في الصيف تهطل أمطار غزيرة في الإقليم الصيني وليست ثلوجاً.',
      wool_gloves:
        'غير مناسب! القفازات الصوفية لا تناسب فصل الصيف الحار.',
      sunglasses:
        'غير كافٍ! رغم حرارة الصيف، فإن السحب والأمطار الصيفية الغزيرة تجعل مظلة المطر ومعطف المطر أولى.',
      sun_hat:
        'غير كافٍ! القبعة الشمسية لا تحميك من الأمطار الصيفية الغزيرة التي تميز الإقليم الصيني.',
      hand_fan:
        'غير كافٍ! المروحة اليدوية لا تحميك من الأمطار الصيفية الغزيرة في الإقليم الصيني.'
    } as Record<GearId, string>
  },
  {
    id: 'mission_west_europe_autumn',
    biomeId: 'west_europe',
    title: 'رحلة خريفية إلى إقليم غرب أوروبا',
    seasonBadge: 'فصل الخريف',
    climateBrief:
      'المناخ: معتدل صيفاً، بارد شتاءً، ممطر طوال العام بسبب الرياح الغربية العكسية (غرب القارات 45° - 60°)',
    missionPrompt:
      'تستعد للتجول في الغابات النفضية (الزان والبلوط) في إقليم غرب أوروبا خلال فصل الخريف حيث تتساقط الأوراق وتهطل الأمطار. اختر 3 معدات مناسبة!',
    inventoryPool: [
      'umbrella',
      'waterproof_jacket',
      'forest_boots',
      'swimwear',
      'hand_fan',
      'cotton_clothes',
      'summer_clothes',
      'sunglasses',
      'sun_hat',
      'snow_suit'
    ],
    requiredIds: ['umbrella', 'waterproof_jacket', 'forest_boots'],
    explanations: {
      umbrella:
        'اختيار صحيح! إقليم غرب أوروبا ممطر طوال العام بسبب هبوب الرياح الغربية العكسية.',
      waterproof_jacket:
        'اختيار صحيح! السترة المقاومة للماء تحميك من الأمطار المستمرة والبرودة النسبية في الخريف.',
      forest_boots:
        'اختيار صحيح! حذاء المشي ضروري للسير فوق أوراق أشجار الزان والبلوط المتساقطة في الغابات النفضية الرطبة.',
      swimwear:
        'غير مناسب! ملابس السباحة الصيفية لا تناسب مناخ غرب أوروبا البارد نسبياً والممطر في الخريف.',
      hand_fan:
        'غير مناسب! الجو في غرب أوروبا معتدل يميل للبرودة وليس حاراً.',
      cotton_clothes:
        'غير مناسب! الملابس القطنية الخفيفة لا تقي من برودة الخريف والأمطار المستمرة طوال العام.',
      summer_clothes:
        'غير مناسب! إقليم غرب أوروبا من الأقاليم المعتدلة الباردة (45°-60°) ويحتاج لسترة مقاومة للماء.',
      sunglasses:
        'غير مناسب! الأجواء غائمة وممطرة طوال العام بفعل الرياح الغربية العكسية.',
      sun_hat:
        'غير مناسب! تحتاج إلى مظلة وسترة مقاومة للمطر بدلاً من قبعة الشمس الصيفية.',
      snow_suit:
        'غير دقيق! الخريف في غرب أوروبا ممطر وبارد نسبياً تتساقط فيه أوراق الغابات النفضية، وليس عاصفة ثلجية قارسة كشتاء شرق أوروبا.'
    } as Record<GearId, string>
  },
  {
    id: 'mission_east_europe_winter',
    biomeId: 'east_europe',
    title: 'رحلة شتوية إلى إقليم شرق أوروبا',
    seasonBadge: 'فصل الشتاء القارس',
    climateBrief:
      'المناخ: معتدل ممطر صيفاً، شديد البرودة قليل المطر شتاءً (شرق القارات 45° - 60° - غابات التايغا)',
    missionPrompt:
      'أنت في بعثة شتوية لاستكشاف الغابات المخروطية (التايغا) والحيوانات ذات الفراء كالدببة والذئاب في إقليم شرق أوروبا. اختر 3 معدات تحميك من البرد القارس!',
    inventoryPool: [
      'fur_coat',
      'wool_gloves',
      'snow_boots',
      'hand_fan',
      'cotton_clothes',
      'swimwear',
      'summer_clothes',
      'sunglasses',
      'sun_hat',
      'raincoat'
    ],
    requiredIds: ['fur_coat', 'wool_gloves', 'snow_boots'],
    explanations: {
      fur_coat:
        'اختيار صحيح! شتاء إقليم شرق أوروبا شديد البرودة، تماماً كما تمتلك حيواناته (الدببة والذئاب) فراءً كثيفاً يحميها من الصقيع.',
      wool_gloves:
        'اختيار صحيح! القفازات الصوفية تحمي أطرافك من درجات الحرارة المتجمدة شتاءً.',
      snow_boots:
        'اختيار صحيح! حذاء الثلوج ضروري للسير في الغابات المخروطية/الصنوبرية (التايغا) المغطاة بالثلوج.',
      hand_fan:
        'غير مناسب إطلاقاً! الشتاء في إقليم شرق أوروبا شديد البرودة قارس الصقيع.',
      cotton_clothes:
        'غير مناسب! الملابس القطنية الخفيفة لا تحميك من البرودة الشديدة في شتاء شرق أوروبا.',
      swimwear:
        'غير مناسب! ملابس السباحة الصيفية لا تصلح في الشتاء المتجمد.',
      summer_clothes:
        'غير مناسب! الملابس الصيفية خفيفة جداً ولا تناسب الأقاليم المعتدلة الباردة شتاءً.',
      sunglasses:
        'غير كافٍ! الأولوية القصوى في شتاء شرق أوروبا هي التدفئة بمعطف ثقيل وقفازات وحذاء ثلوج.',
      sun_hat:
        'غير مناسب! قبعة الشمس الصيفية لا تقي من صقيع الشتاء في غابات التايغا.',
      raincoat:
        'غير مناسب! شتاء شرق أوروبا شديد البرودة قليل المطر (وأمطاره تتركز في الصيف)، لذا تحتاج لمعطف فرو ثقيل وليس معطف مطر خفيف.'
    } as Record<GearId, string>
  }
];

const ModernGearIcon: React.FC<{ gearId: GearId; className?: string }> = ({
  gearId,
  className = 'w-11 h-11'
}) => {
  const getStyleAndIcon = () => {
    switch (gearId) {
      case 'sunglasses':
        return {
          bg: 'bg-[#F5D0FE] border-[#D946EF] text-[#7E22CE]',
          icon: <Glasses className="w-5 h-5" />
        };
      case 'sun_hat':
        return {
          bg: 'bg-[#F5D0FE] border-[#D946EF] text-[#7E22CE]',
          icon: <Sun className="w-5 h-5" />
        };
      case 'cotton_clothes':
        return {
          bg: 'bg-[#F3E8FF] border-[#D8B4FE] text-[#6B21A8]',
          icon: <Shirt className="w-5 h-5" />
        };
      case 'umbrella':
        return {
          bg: 'bg-[#E0E7FF] border-[#818CF8] text-[#4338CA]',
          icon: <Umbrella className="w-5 h-5" />
        };
      case 'raincoat':
        return {
          bg: 'bg-[#E0E7FF] border-[#818CF8] text-[#4338CA]',
          icon: <CloudRain className="w-5 h-5" />
        };
      case 'summer_clothes':
        return {
          bg: 'bg-[#F5D0FE] border-[#D946EF] text-[#7E22CE]',
          icon: <Shirt className="w-5 h-5" />
        };
      case 'waterproof_jacket':
        return {
          bg: 'bg-[#E0E7FF] border-[#818CF8] text-[#4338CA]',
          icon: <Shield className="w-5 h-5" />
        };
      case 'forest_boots':
        return {
          bg: 'bg-[#F3E8FF] border-[#D8B4FE] text-[#6B21A8]',
          icon: <Footprints className="w-5 h-5" />
        };
      case 'fur_coat':
        return {
          bg: 'bg-[#E0E7FF] border-[#818CF8] text-[#4338CA]',
          icon: <Shield className="w-5 h-5" />
        };
      case 'wool_gloves':
        return {
          bg: 'bg-[#F5D0FE] border-[#D946EF] text-[#7E22CE]',
          icon: <Snowflake className="w-5 h-5" />
        };
      case 'snow_boots':
        return {
          bg: 'bg-[#E0E7FF] border-[#818CF8] text-[#4338CA]',
          icon: <Footprints className="w-5 h-5" />
        };
      case 'hand_fan':
        return {
          bg: 'bg-[#F5D0FE] border-[#D946EF] text-[#7E22CE]',
          icon: <Wind className="w-5 h-5" />
        };
      case 'swimwear':
        return {
          bg: 'bg-[#E0E7FF] border-[#818CF8] text-[#4338CA]',
          icon: <Waves className="w-5 h-5" />
        };
      case 'snow_suit':
        return {
          bg: 'bg-[#E0E7FF] border-[#818CF8] text-[#4338CA]',
          icon: <Snowflake className="w-5 h-5" />
        };
    }
  };

  const { bg, icon } = getStyleAndIcon();
  return (
    <div
      className={`rounded-xl border-[1.5px] flex items-center justify-center shrink-0 ${bg} ${className}`}
    >
      {icon}
    </div>
  );
};

interface PackingChallengeProps {
  completedMissions: Record<string, boolean>;
  onMissionSuccess: (missionId: string) => void;
  onJumpToProfile: () => void;
}

export const PackingChallenge: React.FC<PackingChallengeProps> = ({
  completedMissions,
  onMissionSuccess,
  onJumpToProfile
}) => {
  const [missionIdx, setMissionIdx] = useState<number>(0);
  const [packedIds, setPackedIds] = useState<GearId[]>([]);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);

  const mission = PACKING_MISSIONS[missionIdx];
  const biome = BIOMES[mission.biomeId];
  const totalSolved = PACKING_MISSIONS.filter((m) => completedMissions[m.id]).length;

  const handleSelectMission = (idx: number) => {
    soundFX.playClick();
    setMissionIdx(idx);
    setPackedIds([]);
    setSubmitted(false);
    setWarningMsg(null);
  };

  const handleRandomMission = () => {
    const otherIndices = PACKING_MISSIONS.map((_, i) => i).filter((i) => i !== missionIdx);
    const nextIdx = otherIndices[Math.floor(Math.random() * otherIndices.length)];
    handleSelectMission(nextIdx);
  };

  const handleToggleGear = (gearId: GearId) => {
    setWarningMsg(null);
    if (submitted) {
      setSubmitted(false);
    }

    if (packedIds.includes(gearId)) {
      soundFX.playUnpackItem();
      setPackedIds((prev) => prev.filter((id) => id !== gearId));
    } else {
      if (packedIds.length >= 3) {
        soundFX.playCraftError();
        setWarningMsg(
          'الحقيبة تتسع لـ 3 عناصر كحد أقصى! اضغط على أي عنصر داخل الحقيبة لإخراجه أولاً.'
        );
        return;
      }
      soundFX.playPackItem();
      setPackedIds((prev) => [...prev, gearId]);
    }
  };

  const handleClearBag = () => {
    soundFX.playUnpackItem();
    setPackedIds([]);
    setSubmitted(false);
    setWarningMsg(null);
  };

  const handleStartJourney = () => {
    if (packedIds.length < 3) {
      soundFX.playCraftError();
      setWarningMsg(
        `الرجاء اختيار 3 معدات في الحقيبة قبل الانطلاق (اخترت ${packedIds.length} من 3).`
      );
      return;
    }

    setWarningMsg(null);
    setSubmitted(true);

    const correctCount = packedIds.filter((id) => mission.requiredIds.includes(id)).length;
    if (correctCount === 3) {
      soundFX.playCraftSuccess();
      onMissionSuccess(mission.id);
    } else {
      soundFX.playCraftError();
    }
  };

  const correctCount = packedIds.filter((id) => mission.requiredIds.includes(id)).length;
  const isPerfectBag = submitted && correctCount === 3;
  const missingRequiredIds = mission.requiredIds.filter((id) => !packedIds.includes(id));

  return (
    <div className="space-y-5">
      {/* 1. Top Header & Mission Selector Tabs */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 glass-inset flex items-center justify-center text-[#9333EA] shrink-0">
              <Backpack className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#3B0764]">
                تحدي الحقيبة الاستكشافية (مهمات البقاء المناخي)
              </h2>
              <p className="text-xs sm:text-sm text-[#6B21A8] font-medium">
                اختر <strong className="text-[#3B0764]">3 معدات مناسبة</strong> لمناخ الرحلة وفصلها لكسب{' '}
                <span className="font-metric font-extrabold text-[#7E22CE]">+200 XP</span> وفتح وسام{' '}
                <strong className="text-[#3B0764]">&quot;خبير البقاء المناخي&quot;</strong>!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRandomMission}
              className="bv-chip px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#7E22CE]" />
              <span>رحلة عشوائية</span>
            </button>
            <div className="glass-inset px-3.5 py-2 text-xs font-bold">
              <span className="text-[#6B21A8]">المهمات المنجزة: </span>
              <span className="font-metric font-extrabold text-[#3B0764]">{totalSolved}/4</span>
            </div>
          </div>
        </div>

        {/* 4 Mission Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-3 border-t border-[#E9D5FF]">
          {PACKING_MISSIONS.map((m, idx) => {
            const active = idx === missionIdx;
            const done = !!completedMissions[m.id];
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectMission(idx)}
                className={`modern-btn p-3 text-right flex flex-col justify-between gap-1.5 cursor-pointer ${
                  active
                    ? 'pixel-btn-active-warm'
                    : 'bv-chip'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                  <span>المهمة {idx + 1}</span>
                  {done && (
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                        active
                          ? 'bg-white text-[#3B0764]'
                          : 'bg-[#F5D0FE] border border-[#D946EF] text-[#3B0764]'
                      }`}
                    >
                      منجزة
                    </span>
                  )}
                </div>
                <div className="text-xs sm:text-sm font-extrabold leading-snug">{m.title}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Active Mission Briefing Card */}
      <section className="glass-card-cold p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="bg-white/85 border-[1.5px] border-[#818CF8] text-[#3B0764] px-3 py-1 rounded-lg text-xs font-extrabold">
              {mission.seasonBadge}
            </span>
            <span className="text-xs font-extrabold text-[#6B21A8]">
              {biome.categoryTitle} ({biome.latRange}) · {biome.continentalSide}
            </span>
          </div>
          <span className="text-xs font-bold text-[#7E22CE]">{mission.climateBrief}</span>
        </div>

        <h3 className="text-base sm:text-lg font-extrabold text-[#3B0764] pt-1">{mission.title}</h3>
        <p className="text-xs sm:text-sm text-[#6B21A8] font-medium leading-relaxed">{mission.missionPrompt}</p>
      </section>

      {/* 3. Interactive Gear Inventory Grid (10 Items) + Suitcase (3 Slots) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Gear Inventory Grid (7 Cols) */}
        <div className="lg:col-span-7 glass-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E9D5FF] pb-3">
            <h4 className="text-sm sm:text-base font-extrabold text-[#3B0764]">
              خزانة المعدات والملابس (اختر 3 عناصر)
            </h4>
            <span className="text-xs text-[#7E22CE] font-semibold">
              اضغط على العنصر لإضافته أو إزالته
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {mission.inventoryPool.map((gearId) => {
              const item = GEAR_CATALOG[gearId];
              const isPacked = packedIds.includes(gearId);
              return (
                <button
                  key={gearId}
                  type="button"
                  onClick={() => handleToggleGear(gearId)}
                  className={`modern-btn p-3.5 rounded-2xl flex flex-col items-center text-center justify-between gap-2.5 cursor-pointer relative ${
                    isPacked
                      ? 'bg-white/80 border-t border-white text-[#3B0764] shadow-[0_12px_26px_rgba(147,51,234,0.22)]'
                      : 'bg-white/45 border-t border-white/85 text-[#581C87] hover:bg-white/65 shadow-[0_8px_18px_rgba(124,58,237,0.05)]'
                  }`}
                >
                  {isPacked && (
                    <span className="absolute top-2 left-2 bg-[#9333EA] text-white rounded-full w-5 h-5 flex items-center justify-center">
                      <i className="ph-duotone ph-check-circle text-xs" />
                    </span>
                  )}
                  <ModernGearIcon gearId={gearId} className="w-11 h-11 mt-1" />
                  <div className="text-xs font-semibold leading-tight">{item.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modern Travel Suitcase (5 Cols) */}
        <div className="lg:col-span-5 glass-card-warm p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#D8B4FE] pb-3">
              <h4 className="text-sm sm:text-base font-extrabold text-[#3B0764] flex items-center gap-2">
                <Backpack className="w-4 h-4 text-[#9333EA]" />
                <span>حقيبة السفر ({packedIds.length}/3)</span>
              </h4>
              {packedIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearBag}
                  className="text-xs font-bold text-[#7E22CE] hover:text-[#3B0764] flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إفراغ الحقيبة</span>
                </button>
              )}
            </div>

            {/* 3 Suitcase Slots */}
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((slotIdx) => {
                const gearId = packedIds[slotIdx];
                const gear = gearId ? GEAR_CATALOG[gearId] : null;
                return (
                  <div
                    key={slotIdx}
                    onClick={() => gearId && handleToggleGear(gearId)}
                    className={`p-3 rounded-xl border-[1.5px] min-h-[124px] flex flex-col items-center justify-center text-center gap-2 transition-all ${
                      gear
                        ? 'bg-white/90 border-[#D946EF] cursor-pointer hover:bg-white shadow-sm'
                        : 'bg-[#F8F5FF]/70 border-dashed border-[#D8B4FE]'
                    }`}
                  >
                    {gear ? (
                      <>
                        <ModernGearIcon gearId={gear.id} className="w-10 h-10" />
                        <span className="text-xs font-extrabold text-[#3B0764] leading-tight">
                          {gear.name}
                        </span>
                        <span className="text-[10px] text-[#7E22CE] font-bold">
                          اضغط للإزالة
                        </span>
                      </>
                    ) : (
                      <span className="text-xs font-bold text-[#7E22CE]">
                        خانة فارغة {slotIdx + 1}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {warningMsg && (
              <div className="bg-white/90 border-[1.5px] border-[#D946EF] rounded-xl p-3 text-xs font-bold text-[#3B0764]">
                {warningMsg}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleStartJourney}
            className="modern-btn pixel-btn-active-warm w-full py-3 px-4 text-sm sm:text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Compass className="w-5 h-5" />
            <span>انطلق في الرحلة!</span>
          </button>
        </div>
      </div>

      {/* 4. Instant Educational Feedback & Curriculum Evaluation */}
      {submitted && (
        <section
          className={`p-5 rounded-2xl border-[1.5px] space-y-4 ${
            isPerfectBag
              ? 'glass-card-warm'
              : 'glass-card-cold'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D8B4FE] pb-3.5">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 shadow-md ${
                  isPerfectBag
                    ? 'bg-gradient-to-br from-[#C084FC] to-[#9333EA] border-white text-white'
                    : 'bg-[#E0E7FF] border-[#818CF8] text-[#3B0764]'
                }`}
              >
                {isPerfectBag ? (
                  <Sparkles className="w-6 h-6" />
                ) : (
                  <XCircle className="w-6 h-6 text-[#7E22CE]" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-extrabold text-[#7E22CE]">
                    نتيجة فحص الحقيبة الجغرافية: {correctCount} من 3 عناصر صحيحة
                  </span>
                  {isPerfectBag && (
                    <span className="font-metric text-xs bg-white border border-[#D8B4FE] text-[#3B0764] px-2.5 py-0.5 rounded-lg font-extrabold">
                      +200 XP · حقيبة مثالية!
                    </span>
                  )}
                </div>
                <h4 className="text-lg sm:text-xl font-extrabold text-[#3B0764] mt-0.5">
                  {isPerfectBag
                    ? 'أحسنت أيها المستكشف! حقيبتك متوافقة تماماً مع مناخ الإقليم!'
                    : 'بعض العناصر في حقيبتك لا تناسب مناخ هذه الرحلة، راجع التفسير العلمي أدناه:'}
                </h4>
              </div>
            </div>

            {isPerfectBag && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleSelectMission((missionIdx + 1) % PACKING_MISSIONS.length)
                  }
                  className="modern-btn pixel-btn-active-cold px-4 py-2 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>المهمة التالية</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onJumpToProfile}
                  className="bv-chip px-3.5 py-2 text-xs font-extrabold cursor-pointer"
                >
                  عرض وسام البقاء
                </button>
              </div>
            )}
          </div>

          {/* Item-by-item Curriculum Feedback */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {packedIds.map((gearId) => {
              const gear = GEAR_CATALOG[gearId];
              const isCorrect = mission.requiredIds.includes(gearId);
              const reason =
                mission.explanations[gearId] ||
                (isCorrect
                  ? 'هذا العنصر مناسب تماماً لمناخ الإقليم في هذا الفصل.'
                  : 'هذا العنصر لا يتناسب مع درجة الحرارة أو موسم سقوط الأمطار في هذا الإقليم.');

              return (
                <div
                  key={gearId}
                  className={`p-4 rounded-xl border-[1.5px] space-y-2.5 ${
                    isCorrect
                      ? 'bg-white/85 border-[#D946EF]'
                      : 'bg-white/80 border-[#818CF8]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ModernGearIcon gearId={gearId} className="w-10 h-10" />
                    <div>
                      <div className="text-xs sm:text-sm font-extrabold text-[#3B0764]">
                        {gear.name}
                      </div>
                      <div
                        className={`text-[11px] font-bold flex items-center gap-1 mt-0.5 ${
                          isCorrect ? 'text-[#9333EA]' : 'text-[#6B21A8]'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>اختيار مناسب للمناخ</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            <span>غير مناسب للمناخ</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-[#6B21A8] font-medium leading-relaxed">{reason}</p>
                </div>
              );
            })}
          </div>

          {/* Hint for missing required items if bag wasn't 3/3 */}
          {!isPerfectBag && missingRequiredIds.length > 0 && (
            <div className="bg-white/85 rounded-xl p-4 border-[1.5px] border-[#D8B4FE] text-xs sm:text-sm text-[#6B21A8]">
              <strong className="text-[#3B0764]">نصيحة جغرافية لتعديل حقيبتك: </strong>
              <span>
                بما أن مناخ هذه الرحلة ({mission.climateBrief})، فإنك تحتاج إلى:{' '}
              </span>
              <strong className="text-[#9333EA]">
                {missingRequiredIds.map((id) => GEAR_CATALOG[id].name).join(' ، ')}
              </strong>
              . استبدل العناصر غير المناسبة وأعد المحاولة!
            </div>
          )}
        </section>
      )}
    </div>
  );
};
