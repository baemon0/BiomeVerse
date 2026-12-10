export type BiomeCategoryKey = 'warm' | 'cold';
export type BiomeId = 'mediterranean' | 'chinese' | 'west_europe' | 'east_europe';
export type Season = 'summer' | 'winter';

export interface SeasonData {
  labelAr: string;
  climateSummary: string;
  tempPercent: number; // 0 - 100 visual bar
  tempTag: string;
  rainPercent: number; // 0 - 100 visual bar
  rainTag: string;
  weatherType: 'sunbeams' | 'heavy_rain' | 'steady_rain' | 'autumn_leaves_snow' | 'light_frost' | 'blizzard';
  weatherBadge: string;
  skyTop: string;
  skyBottom: string;
  groundMain: string;
  groundAccent: string;
  mountainColor: string;
}

export interface BiomeDefinition {
  id: BiomeId;
  name: string;
  shortName: string;
  category: BiomeCategoryKey;
  categoryTitle: string;
  latRange: string;
  latDirection: string;
  astronomicalLocation: string;
  continentalSide: 'غرب القارات' | 'شرق القارات';
  continentalSideKey: 'west' | 'east';
  climateFull: string;
  climateNote?: string;
  floraTitle: string;
  floraType: string;
  floraExamples: string[];
  floraDescription: string;
  faunaTitle: string;
  faunaExamples: string[];
  faunaDescription: string;
  treeStyle: 'mediterranean' | 'chinese' | 'deciduous' | 'coniferous';
  seasons: {
    summer: SeasonData;
    winter: SeasonData;
  };
  canvasHotspots: {
    skyFact: string;
    floraFact: string;
    faunaFact: string;
  };
}

export const BIOME_CATEGORIES: {
  key: BiomeCategoryKey;
  title: string;
  latBadge: string;
  description: string;
}[] = [
  {
    key: 'warm',
    title: 'الأقاليم المعتدلة الدفيئة',
    latBadge: '30° - 45°',
    description: 'تمتد بين دائرتي عرض 30° و 45° شمالاً وجنوباً'
  },
  {
    key: 'cold',
    title: 'الأقاليم المعتدلة الباردة',
    latBadge: '45° - 60°',
    description: 'تمتد بين دائرتي عرض 45° و 60° شمالاً وجنوباً'
  }
];

export const BIOMES: Record<BiomeId, BiomeDefinition> = {
  mediterranean: {
    id: 'mediterranean',
    name: 'إقليم البحر المتوسط',
    shortName: 'البحر المتوسط',
    category: 'warm',
    categoryTitle: 'الأقاليم المعتدلة الدفيئة',
    latRange: '30° - 45°',
    latDirection: 'شمالاً وجنوباً',
    astronomicalLocation: '30° - 45° شمالاً وجنوباً',
    continentalSide: 'غرب القارات',
    continentalSideKey: 'west',
    climateFull: 'حار جاف صيفاً، دافئ ممطر شتاءً',
    climateNote: 'تتميز أمطاره بأنها شتوية بينما يسود الجفاف في فصل الصيف.',
    floraTitle: 'أشجار دائمة الخضرة (الزيتون، البلوط الفليني، الأرز)',
    floraType: 'أشجار دائمة الخضرة',
    floraExamples: ['الزيتون', 'البلوط الفليني', 'الأرز'],
    floraDescription: 'أشجار دائمة الخضرة تتحمل جفاف الصيف بفضل أوراقها وقشورها السميكة.',
    faunaTitle: 'الأغنام، الماعز، الأبقار',
    faunaExamples: ['الأغنام', 'الماعز', 'الأبقار'],
    faunaDescription: 'تنتشر فيه حيوانات الرعي المستأنسة مثل الأغنام والماعز والأبقار.',
    treeStyle: 'mediterranean',
    seasons: {
      summer: {
        labelAr: 'الصيف',
        climateSummary: 'حار جاف صيفاً',
        tempPercent: 88,
        tempTag: 'حار مرتفع',
        rainPercent: 10,
        rainTag: 'جاف (نادر المطر)',
        weatherType: 'sunbeams',
        weatherBadge: 'أشعة شمس ساطعة وجفاف صيفي',
        skyTop: '#0284c7',
        skyBottom: '#fde047',
        groundMain: '#ca8a04',
        groundAccent: '#a16207',
        mountainColor: '#78716c'
      },
      winter: {
        labelAr: 'الشتاء',
        climateSummary: 'دافئ ممطر شتاءً',
        tempPercent: 55,
        tempTag: 'دافئ معتدل',
        rainPercent: 82,
        rainTag: 'ممطر شتاءً',
        weatherType: 'steady_rain',
        weatherBadge: 'أمطار شتوية دافئة ومنعشة',
        skyTop: '#1e3a8a',
        skyBottom: '#64748b',
        groundMain: '#15803d',
        groundAccent: '#166534',
        mountainColor: '#475569'
      }
    },
    canvasHotspots: {
      skyFact: 'مناخ البحر المتوسط: حار جاف صيفاً، ودافئ ممطر شتاءً في غرب القارات (30°-45°).',
      floraFact: 'نباتات البحر المتوسط: أشجار دائمة الخضرة مثل الزيتون، البلوط الفليني، وشجر الأرز.',
      faunaFact: 'حيوانات البحر المتوسط: تشتهر مراعيه بتربية الأغنام والماعز والأبقار.'
    }
  },
  chinese: {
    id: 'chinese',
    name: 'الإقليم الصيني',
    shortName: 'الإقليم الصيني',
    category: 'warm',
    categoryTitle: 'الأقاليم المعتدلة الدفيئة',
    latRange: '30° - 45°',
    latDirection: 'شمالاً وجنوباً',
    astronomicalLocation: '30° - 45° شمالاً وجنوباً',
    continentalSide: 'شرق القارات',
    continentalSideKey: 'east',
    climateFull: 'حار غزير المطر صيفاً، بارد قليل المطر شتاءً',
    climateNote: 'عكس إقليم البحر المتوسط في موسم المطر؛ فأمطاره غزيرة في فصل الصيف.',
    floraTitle: 'غابات دائمة الخضرة (الكافور، البلوط، الخيزران)',
    floraType: 'غابات دائمة الخضرة',
    floraExamples: ['الكافور', 'البلوط', 'الخيزران'],
    floraDescription: 'غابات كثيفة دائمة الخضرة تزدهر بفضل الأمطار الصيفية الغزيرة.',
    faunaTitle: 'طيور وحيوانات برية متنوعة',
    faunaExamples: ['طيور متنوعة', 'حيوانات برية متنوعة'],
    faunaDescription: 'بيئة غنية تأوي أنواعاً عديدة من الطيور والحيوانات البرية المتنوعة.',
    treeStyle: 'chinese',
    seasons: {
      summer: {
        labelAr: 'الصيف',
        climateSummary: 'حار غزير المطر صيفاً',
        tempPercent: 85,
        tempTag: 'حار صيفاً',
        rainPercent: 95,
        rainTag: 'غزير المطر صيفاً',
        weatherType: 'heavy_rain',
        weatherBadge: 'أمطار صيفية غزيرة وحرارة مرتفعة',
        skyTop: '#0f766e',
        skyBottom: '#5eead4',
        groundMain: '#16a34a',
        groundAccent: '#14532d',
        mountainColor: '#134e4a'
      },
      winter: {
        labelAr: 'الشتاء',
        climateSummary: 'بارد قليل المطر شتاءً',
        tempPercent: 30,
        tempTag: 'بارد شتاءً',
        rainPercent: 25,
        rainTag: 'قليل المطر',
        weatherType: 'light_frost',
        weatherBadge: 'برودة شتوية وأمطار قليلة',
        skyTop: '#1e293b',
        skyBottom: '#94a3b8',
        groundMain: '#4d7c0f',
        groundAccent: '#365314',
        mountainColor: '#334155'
      }
    },
    canvasHotspots: {
      skyFact: 'مناخ الإقليم الصيني: يقع شرق القارات (30°-45°)، حار غزير المطر صيفاً وبارد قليل المطر شتاءً.',
      floraFact: 'نباتات الإقليم الصيني: غابات دائمة الخضرة تضم الكافور والبلوط والخيزران.',
      faunaFact: 'حيوانات الإقليم الصيني: تعيش في غاباته الكثيفة طيور وحيوانات برية متنوعة.'
    }
  },
  west_europe: {
    id: 'west_europe',
    name: 'إقليم غرب أوروبا',
    shortName: 'غرب أوروبا',
    category: 'cold',
    categoryTitle: 'الأقاليم المعتدلة الباردة',
    latRange: '45° - 60°',
    latDirection: 'شمالاً وجنوباً',
    astronomicalLocation: '45° - 60° شمالاً وجنوباً',
    continentalSide: 'غرب القارات',
    continentalSideKey: 'west',
    climateFull: 'معتدل صيفاً، بارد شتاءً، ممطر طوال العام (بسبب الرياح الغربية العكسية)',
    climateNote: 'تهطل الأمطار طوال العام بسبب هبوب الرياح الغربية العكسية.',
    floraTitle: 'الغابات النفضية (تتساقط أوراقها في الخريف مثل الزان والبلوط)',
    floraType: 'الغابات النفضية',
    floraExamples: ['الزان', 'البلوط'],
    floraDescription: 'سميت نفضية لأنها تنفض (تُسقط) أوراقها في فصل الخريف والشتاء بسبب البرودة.',
    faunaTitle: 'الغزلان، الثعالب، السناجب',
    faunaExamples: ['الغزلان', 'الثعالب', 'السناجب'],
    faunaDescription: 'تعيش في الغابات النفضية حيوانات مثل الغزلان والثعالب والسناجب.',
    treeStyle: 'deciduous',
    seasons: {
      summer: {
        labelAr: 'الصيف',
        climateSummary: 'معتدل صيفاً، ممطر طوال العام',
        tempPercent: 60,
        tempTag: 'معتدل لطيف',
        rainPercent: 80,
        rainTag: 'ممطر (الرياح الغربية العكسية)',
        weatherType: 'steady_rain',
        weatherBadge: 'معتدل الحرارة وممطر بسبب الرياح الغربية العكسية',
        skyTop: '#1d4ed8',
        skyBottom: '#93c5fd',
        groundMain: '#15803d',
        groundAccent: '#14532d',
        mountainColor: '#475569'
      },
      winter: {
        labelAr: 'الشتاء',
        climateSummary: 'بارد شتاءً، ممطر طوال العام وتتساقط الأوراق',
        tempPercent: 24,
        tempTag: 'بارد شتاءً',
        rainPercent: 85,
        rainTag: 'ممطر طوال العام',
        weatherType: 'autumn_leaves_snow',
        weatherBadge: 'بارد وممطر مع تساقط أوراق الغابات النفضية',
        skyTop: '#0f172a',
        skyBottom: '#475569',
        groundMain: '#9a3412',
        groundAccent: '#7c2d12',
        mountainColor: '#334155'
      }
    },
    canvasHotspots: {
      skyFact: 'مناخ غرب أوروبا: معتدل صيفاً، بارد شتاءً، وممطر طوال العام بسبب الرياح الغربية العكسية.',
      floraFact: 'الغابات النفضية: أشجار مثل الزان والبلوط تتساقط أوراقها في الخريف لمقاومة البرد.',
      faunaFact: 'حيوانات غرب أوروبا: تضم الغابات النفضية الغزلان، الثعالب، والسناجب.'
    }
  },
  east_europe: {
    id: 'east_europe',
    name: 'إقليم شرق أوروبا',
    shortName: 'شرق أوروبا',
    category: 'cold',
    categoryTitle: 'الأقاليم المعتدلة الباردة',
    latRange: '45° - 60°',
    latDirection: 'شمالاً وجنوباً',
    astronomicalLocation: '45° - 60° شمالاً وجنوباً',
    continentalSide: 'شرق القارات',
    continentalSideKey: 'east',
    climateFull: 'معتدل ممطر صيفاً، شديد البرودة قليل المطر شتاءً',
    climateNote: 'يتسم بشتاء قارس البرودة تتراكم فيه الثلوج بينما تسقط أمطاره صيفاً.',
    floraTitle: 'الغابات المخروطية/الصنوبرية (التايغا)',
    floraType: 'الغابات المخروطية / الصنوبرية (التايغا)',
    floraExamples: ['الصنوبر', 'التايغا (المخروطيات)'],
    floraDescription: 'أشجارها مخروطية الشكل وأوراقها إبرية فلا تتراكم فوقها الثلوج في الشتاء القارس.',
    faunaTitle: 'الدببة، الذئاب، الحيوانات ذات الفراء',
    faunaExamples: ['الدببة', 'الذئاب', 'الحيوانات ذات الفراء'],
    faunaDescription: 'تمتلك حيواناته فراءً كثيفاً يحميها من شدة البرودة في فصل الشتاء.',
    treeStyle: 'coniferous',
    seasons: {
      summer: {
        labelAr: 'الصيف',
        climateSummary: 'معتدل ممطر صيفاً',
        tempPercent: 58,
        tempTag: 'معتدل صيفاً',
        rainPercent: 76,
        rainTag: 'ممطر صيفاً',
        weatherType: 'steady_rain',
        weatherBadge: 'صيف معتدل الحرارة وممطر ينعش غابات التايغا',
        skyTop: '#0369a1',
        skyBottom: '#7dd3fc',
        groundMain: '#047857',
        groundAccent: '#064e3b',
        mountainColor: '#334155'
      },
      winter: {
        labelAr: 'الشتاء',
        climateSummary: 'شديد البرودة قليل المطر شتاءً',
        tempPercent: 10,
        tempTag: 'شديد البرودة',
        rainPercent: 20,
        rainTag: 'قليل المطر (ثلوج)',
        weatherType: 'blizzard',
        weatherBadge: 'شتاء شديد البرودة قليل المطر يكسو غابات التايغا بالثلج',
        skyTop: '#090d16',
        skyBottom: '#334155',
        groundMain: '#e2e8f0',
        groundAccent: '#94a3b8',
        mountainColor: '#64748b'
      }
    },
    canvasHotspots: {
      skyFact: 'مناخ شرق أوروبا: معتدل ممطر صيفاً، وشديد البرودة قليل المطر شتاءً في شرق القارات (45°-60°).',
      floraFact: 'غابات التايغا: غابات مخروطية/صنوبرية تتحمل البرودة الشديدة بفضل شكلها المخروطي.',
      faunaFact: 'حيوانات شرق أوروبا: تعيش فيه الدببة والذئاب والحيوانات ذات الفراء الكثيف.'
    }
  }
};

export const BIOME_LIST: BiomeDefinition[] = [
  BIOMES.mediterranean,
  BIOMES.chinese,
  BIOMES.west_europe,
  BIOMES.east_europe
];
