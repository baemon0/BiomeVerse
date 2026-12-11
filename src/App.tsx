import React, { useEffect, useState } from 'react';
import {
  BIOMES,
  BIOME_LIST,
  BiomeCategoryKey,
  BiomeId,
  Season
} from './data/biomes';
import { FloatingIslandExplorer } from './components/FloatingIslandExplorer';
import { BiomeCanvas } from './components/BiomeCanvas';
import { BiomeStatCards } from './components/BiomeStatCards';
import { BiomeCraftingLab } from './components/BiomeCraftingLab';
import { BiomeComparison } from './components/BiomeComparison';
import { PackingChallenge } from './components/PackingChallenge';
import { ExplorerProfile, getExplorerRank } from './components/ExplorerProfile';
import { MauveWaveBackground } from './components/MauveWaveBackground';
import { WelcomeIntroScreen } from './components/WelcomeIntroScreen';
import { LatitudeTerrainScanner } from './components/LatitudeTerrainScanner';
import { soundFX } from './utils/sound';

type NavTab = 'explorer' | 'scanner' | 'weather' | 'compare' | 'backpack' | 'profile';

const STORAGE_KEY = 'biomeVerseData_v3';

interface SavedProgress {
  explorerName: string;
  xp: number;
  level: number;
  totalXpEarned: number;
  discoveredKeys: Record<string, boolean>;
  unlockedBiomes: BiomeId[];
  comparisonsCount: number;
  completedMissions: Record<string, boolean>;
}

const DEFAULT_PROGRESS: SavedProgress = {
  explorerName: '',
  xp: 1450,
  level: 2,
  totalXpEarned: 1450,
  discoveredKeys: {},
  unlockedBiomes: [],
  comparisonsCount: 0,
  completedMissions: {}
};

const VALID_BIOME_IDS: BiomeId[] = ['mediterranean', 'chinese', 'west_europe', 'east_europe'];

function loadSavedProgress(): SavedProgress {
  try {
    // Wipe legacy storage keys so old saved progress cannot auto-unlock any biome
    localStorage.removeItem('biomeVerseData');
    localStorage.removeItem('biomeVerseData_v2');
    localStorage.removeItem('biomeverse_progress_v1');
    localStorage.removeItem('biomeverse_progress_v2');

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    const unlockedBiomes: BiomeId[] = Array.isArray(parsed.unlockedBiomes)
      ? parsed.unlockedBiomes.filter((id: unknown): id is BiomeId =>
          typeof id === 'string' && VALID_BIOME_IDS.includes(id as BiomeId)
        )
      : [];

    return {
      explorerName: typeof parsed.explorerName === 'string' ? parsed.explorerName : '',
      xp: typeof parsed.xp === 'number' ? parsed.xp : 1450,
      level: typeof parsed.level === 'number' ? parsed.level : 2,
      totalXpEarned: typeof parsed.totalXpEarned === 'number' ? parsed.totalXpEarned : 1450,
      discoveredKeys:
        parsed.discoveredKeys && typeof parsed.discoveredKeys === 'object'
          ? parsed.discoveredKeys
          : {},
      unlockedBiomes,
      comparisonsCount: typeof parsed.comparisonsCount === 'number' ? parsed.comparisonsCount : 0,
      completedMissions:
        parsed.completedMissions && typeof parsed.completedMissions === 'object'
          ? parsed.completedMissions
          : {}
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('explorer');
  const [selectedCategory, setSelectedCategory] = useState<BiomeCategoryKey>('warm');
  const [selectedBiomeId, setSelectedBiomeId] = useState<BiomeId>('mediterranean');
  const [season, setSeason] = useState<Season>('summer');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showBadgesModal, setShowBadgesModal] = useState<boolean>(false);
  const [showIntro, setShowIntro] = useState<boolean>(true);

  // Load Persistent Explorer Progress (unlockedBiomes starts strictly as [])
  const [initialState] = useState<SavedProgress>(() => loadSavedProgress());
  const [explorerName, setExplorerName] = useState<string>(initialState.explorerName);
  const [xp, setXp] = useState<number>(initialState.xp);
  const [level, setLevel] = useState<number>(initialState.level);
  const [totalXpEarned, setTotalXpEarned] = useState<number>(initialState.totalXpEarned);
  const [discoveredKeys, setDiscoveredKeys] = useState<Record<string, boolean>>(
    initialState.discoveredKeys
  );
  const [unlockedBiomes, setUnlockedBiomes] = useState<BiomeId[]>(
    initialState.unlockedBiomes
  );
  const [comparisonsCount, setComparisonsCount] = useState<number>(
    initialState.comparisonsCount
  );
  const [completedMissions, setCompletedMissions] = useState<Record<string, boolean>>(
    initialState.completedMissions
  );
  const [levelUpBanner, setLevelUpBanner] = useState<boolean>(false);

  // Lookup map derived directly from unlockedBiomes array (all false when unlockedBiomes = [])
  const craftedBiomes: Record<BiomeId, boolean> = {
    mediterranean: unlockedBiomes.includes('mediterranean'),
    chinese: unlockedBiomes.includes('chinese'),
    west_europe: unlockedBiomes.includes('west_europe'),
    east_europe: unlockedBiomes.includes('east_europe')
  };

  const XP_PER_LEVEL = 2000;
  const currentBiome = BIOMES[selectedBiomeId];
  const rankTitle = getExplorerRank(level);
  const xpProgressPercent = Math.min(100, (xp / XP_PER_LEVEL) * 100);

  useEffect(() => {
    soundFX.enabled = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    try {
      const payload: SavedProgress = {
        explorerName,
        xp,
        level,
        totalXpEarned,
        discoveredKeys,
        unlockedBiomes,
        comparisonsCount,
        completedMissions
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [
    explorerName,
    xp,
    level,
    totalXpEarned,
    discoveredKeys,
    unlockedBiomes,
    comparisonsCount,
    completedMissions
  ]);

  const grantXpAmount = (amount: number) => {
    setTotalXpEarned((prev) => prev + amount);
    setXp((prevXp) => {
      const accumulated = prevXp + amount;
      const levelsGained = Math.floor(accumulated / XP_PER_LEVEL);
      if (levelsGained > 0) {
        setLevel((lvl) => lvl + levelsGained);
        setLevelUpBanner(true);
        soundFX.playLevelUp();
        setTimeout(() => setLevelUpBanner(false), 3200);
      }
      return accumulated % XP_PER_LEVEL;
    });
  };

  const awardDiscoveryXp = (key: string, amount: number = 50) => {
    if (discoveredKeys[key]) return;
    setDiscoveredKeys((prev) => ({ ...prev, [key]: true }));
    grantXpAmount(amount);
  };

  const handleUnlockBiomeCard = (biomeId: BiomeId) => {
    setSelectedBiomeId(biomeId);
    setSelectedCategory(BIOMES[biomeId].category);
    if (!unlockedBiomes.includes(biomeId)) {
      setUnlockedBiomes((prev) => (prev.includes(biomeId) ? prev : [...prev, biomeId]));
      grantXpAmount(150);
    }
  };

  const handleComparisonAction = (pairKey: string) => {
    setComparisonsCount((c) => c + 1);
    awardDiscoveryXp(pairKey, 50);
  };

  const handleMissionSuccess = (missionId: string) => {
    if (!completedMissions[missionId]) {
      setCompletedMissions((prev) => ({ ...prev, [missionId]: true }));
      grantXpAmount(200);
    }
  };

  const handleResetProgress = () => {
    setExplorerName('');
    setXp(DEFAULT_PROGRESS.xp);
    setLevel(DEFAULT_PROGRESS.level);
    setTotalXpEarned(DEFAULT_PROGRESS.totalXpEarned);
    setDiscoveredKeys({});
    setUnlockedBiomes([]);
    setComparisonsCount(0);
    setCompletedMissions({});
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('biomeVerseData');
      localStorage.removeItem('biomeVerseData_v2');
      localStorage.removeItem('biomeverse_progress_v1');
      localStorage.removeItem('biomeverse_progress_v2');
      localStorage.removeItem('bv_explorer_name');
    } catch {
      // ignore
    }
  };

  const handleCategorySelect = (cat: BiomeCategoryKey) => {
    soundFX.playClick();
    setSelectedCategory(cat);
    if (BIOMES[selectedBiomeId].category !== cat) {
      const firstInCat = cat === 'warm' ? 'mediterranean' : 'west_europe';
      setSelectedBiomeId(firstInCat);
      awardDiscoveryXp(`biome_${firstInCat}`, 50);
    }
  };

  const handleBiomeSelect = (id: BiomeId) => {
    const target = BIOMES[id];
    soundFX.playBiomeSelect(target.category);
    setSelectedBiomeId(id);
    setSelectedCategory(target.category);
    awardDiscoveryXp(`biome_${id}`, 50);
  };

  const handleSeasonChange = (newSeason: Season) => {
    if (newSeason === season) return;
    soundFX.playSeasonToggle(newSeason);
    setSeason(newSeason);
    awardDiscoveryXp(`season_${selectedBiomeId}_${newSeason}`, 30);
  };

  const handleToggleSound = () => {
    const nextState = !soundEnabled;
    soundFX.enabled = nextState;
    setSoundEnabled(nextState);
    if (nextState) {
      soundFX.playClick();
    }
  };

  const handleTabChange = (tab: NavTab) => {
    soundFX.playClick();
    setActiveTab(tab);
    if (tab === 'compare' && comparisonsCount === 0) {
      handleComparisonAction('cmp_mediterranean_chinese');
    }
  };

  // Compute unlocked badges for the "الأوسمة" modal
  const craftedCount = Object.values(craftedBiomes).filter(Boolean).length;
  const missionsSolvedCount = Object.values(completedMissions).filter(Boolean).length;
  const warmExplored =
    !!discoveredKeys['biome_mediterranean'] && !!discoveredKeys['biome_chinese'];
  const coldExplored =
    !!discoveredKeys['biome_west_europe'] && !!discoveredKeys['biome_east_europe'];

  const modalBadges = [
    {
      title: 'مكتشف الأقاليم الدفيئة',
      desc: 'استكشاف إقليم البحر المتوسط والإقليم الصيني (30° - 45°).',
      unlocked: warmExplored
    },
    {
      title: 'خبير الأقاليم الباردة',
      desc: 'استكشاف إقليم غرب أوروبا وإقليم شرق أوروبا (45° - 60°).',
      unlocked: coldExplored
    },
    {
      title: 'صانع المناخ',
      desc: 'تركيب أول إقليم بنجاح في مختبر دمج العناصر.',
      unlocked: craftedCount >= 1
    },
    {
      title: 'سيد المختبر',
      desc: 'تركيب جميع الأقاليم المعتدلة الأربعة في مختبر الدمج.',
      unlocked: craftedCount === 4
    },
    {
      title: 'بطل المقارنات',
      desc: 'إجراء مقارنة جغرافية بين الأقاليم في مصفوفة المقارنة.',
      unlocked: comparisonsCount >= 1
    },
    {
      title: 'خبير البقاء المناخي',
      desc: 'تجهيز حقيبة سفر مثالية (3/3) في تحدي الحقيبة.',
      unlocked: missionsSolvedCount >= 1
    }
  ];

  // SVG circular XP ring math
  const ringRadius = 17;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (xpProgressPercent / 100) * ringCircumference;

  return (
    <div className="relative min-h-screen flex flex-col justify-between pb-32 text-[#3B0764] selection:bg-[#D8B4E2] selection:text-[#3B0764] app-shell-transparent">
      {/* 1. Live Animated Mauve Wave HTML5 Canvas (id="bg-canvas", z-index: -1) */}
      <MauveWaveBackground />

      {/* Foreground App Content Layer */}
      <div className="relative z-10 flex flex-col flex-1 justify-between app-shell-transparent">
        {/* 2. Centered Symmetrical Floating Header */}
        <header className="pt-6 pb-4 px-4 sm:px-8 max-w-4xl w-full mx-auto text-center app-shell-transparent">
          <div className="flex flex-col items-center justify-center text-center mx-auto gap-3">
            {/* Exact Top Center: App Title, Subtitle & Emerald Group Credit Badge */}
            <div className="flex flex-col items-center justify-center text-center mx-auto gap-1.5">
              <h1 className="brand-title text-4xl sm:text-5xl text-center mx-auto px-2">
                مُخْتَبَرُ الأَقَالِيم
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-[#6B21A8] leading-[1.65] text-center mx-auto">
                BiomeVerse · الأقاليم المعتدلة (ثاني متوسط)
              </p>
              <div className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-white/55 backdrop-blur-md border-t border-white/85 text-xs font-medium text-[#3B0764] shadow-[0_10px_24px_rgba(124,58,237,0.07)] mx-auto">
                <i className="ph-duotone ph-sparkle text-[#9333EA] text-sm" />
                <span>عمل مجموعة الزمرد</span>
              </div>
            </div>

            {/* Cleanly Centered Directly Underneath: Explorer Level & XP Pill + Badges & Sound Actions */}
            <div className="flex flex-wrap items-center justify-center gap-3 mx-auto">
              {/* Sleek Circular XP Ring & Explorer Level Pill */}
              <div className="inline-flex items-center gap-2.5 pl-4 pr-2.5 py-1.5 rounded-full bg-white/55 backdrop-blur-md border-t border-white/85 shadow-[0_12px_28px_rgba(124,58,237,0.07)]">
                <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
                  <svg className="w-10 h-10 -rotate-90" viewBox="0 0 42 42">
                    <circle
                      cx="21"
                      cy="21"
                      r={ringRadius}
                      fill="none"
                      stroke="#EDE9FE"
                      strokeWidth="3.5"
                    />
                    <circle
                      cx="21"
                      cy="21"
                      r={ringRadius}
                      fill="none"
                      stroke="#9333EA"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <span className="absolute font-metric text-xs font-bold text-[#3B0764]">
                    {level}
                  </span>
                </div>

                <div className="text-right leading-tight">
                  <div className="text-xs font-semibold text-[#3B0764]">
                    مستوى المستكشف · {rankTitle}
                  </div>
                  <div className="font-metric text-[11px] font-medium text-[#7E22CE]" dir="ltr">
                    {xp} / {XP_PER_LEVEL} XP
                  </div>
                </div>
              </div>

              {/* Badges Modal Trigger */}
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setShowBadgesModal(true);
                }}
                className="modern-btn px-4 py-2 rounded-full bg-gradient-to-r from-[#C084FC] to-[#9333EA] text-white text-xs sm:text-sm font-semibold shadow-[0_12px_26px_rgba(147,51,234,0.28)] flex items-center gap-2 cursor-pointer"
              >
                <i className="ph-duotone ph-medal text-base text-[#F5D0FE]" />
                <span>الأوسمة</span>
              </button>

              {/* Replay Lesson Intro Button */}
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setShowIntro(true);
                }}
                className="bv-chip px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-[#581C87] flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <i className="ph-duotone ph-robot text-base text-[#9333EA]" />
                <span>شرح الدرس</span>
              </button>

              {/* Quick Mode Toggle: Latitude & Terrain Scanner */}
              <button
                type="button"
                onClick={() => handleTabChange('scanner')}
                className={`modern-btn px-4 py-2 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === 'scanner'
                    ? 'bg-gradient-to-r from-[#10B981] to-[#059669] text-white shadow-[0_12px_26px_rgba(16,185,129,0.32)]'
                    : 'bg-white/65 backdrop-blur-md text-[#065F46] hover:bg-white/85 shadow-[0_10px_24px_rgba(16,185,129,0.12)]'
                }`}
              >
                <i
                  className={`ph-duotone ph-globe-stand text-base ${
                    activeTab === 'scanner' ? 'text-white' : 'text-[#10B981]'
                  }`}
                />
                <span>ماسح دوائر العرض</span>
              </button>

              {/* Sound Toggle */}
              <button
                type="button"
                onClick={handleToggleSound}
                aria-label={soundEnabled ? 'كتم الصوت' : 'تشغيل الصوت'}
                className="modern-btn p-2.5 rounded-full bg-white/55 backdrop-blur-md text-[#6B21A8] hover:text-[#3B0764] cursor-pointer shadow-[0_10px_24px_rgba(124,58,237,0.07)] flex items-center justify-center"
                title={soundEnabled ? 'الصوت: مفعل' : 'الصوت: صامت'}
              >
                {soundEnabled ? (
                  <i className="ph-duotone ph-speaker-high text-base text-[#7E22CE]" />
                ) : (
                  <i className="ph-duotone ph-speaker-slash text-base text-[#7E22CE]" />
                )}
              </button>
            </div>
          </div>

          {/* Level Up Celebration Banner */}
          {levelUpBanner && (
            <div className="mt-4 bv-warm-pill text-center py-3 px-6 text-xs sm:text-sm font-semibold text-[#3B0764] flex items-center justify-center gap-2 animate-bento-enter mx-auto max-w-xl">
              <i className="ph-duotone ph-sparkle text-base text-[#9333EA]" />
              <span>
                ارتفع مستواك إلى المستوى {level} ({rankTitle})
              </span>
            </div>
          )}
        </header>

      {/* 3. Main Spatial Bento Workspace */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-8 pb-[120px] flex-1 space-y-8 app-shell-transparent">
        {activeTab === 'explorer' && (
          <div key="explorer" className="animate-bento-enter">
            <FloatingIslandExplorer
              selectedCategory={selectedCategory}
              selectedBiomeId={selectedBiomeId}
              onSelectCategory={handleCategorySelect}
              onSelectBiome={handleBiomeSelect}
              craftedBiomes={craftedBiomes}
              onUnlockBiomeCard={handleUnlockBiomeCard}
            />
          </div>
        )}

        {activeTab === 'scanner' && (
          <div key="scanner" className="animate-bento-enter">
            <LatitudeTerrainScanner
              onExploreBiome={(key) => awardDiscoveryXp(key, 30)}
            />
          </div>
        )}

        {activeTab === 'weather' && (
          <div key="weather" className="space-y-8 animate-bento-enter">
            {/* Biome Selector Pills for Weather Simulator */}
            <div className="bv-panel p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs sm:text-sm font-semibold text-[#6B21A8]">
                اختر الإقليم لمحاكاة الصيف والشتاء
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {BIOME_LIST.map((b) => {
                  const active = b.id === selectedBiomeId;
                  const unlocked = !!craftedBiomes[b.id];
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => handleBiomeSelect(b.id)}
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer flex items-center gap-1.5 ${
                        active ? 'pixel-btn-active-warm' : 'bv-chip'
                      }`}
                    >
                      {unlocked ? (
                        <i className="ph-duotone ph-check-circle text-sm shrink-0" />
                      ) : (
                        <i className="ph-light ph-lock-simple text-xs shrink-0 opacity-80" />
                      )}
                      <span>{b.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Asymmetric 2-Column Bento Split for Weather Stage + Stat Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              <div className="lg:col-span-7">
                <BiomeCanvas
                  biome={currentBiome}
                  season={season}
                  onSeasonChange={handleSeasonChange}
                  onInspectGainXp={(key) => awardDiscoveryXp(key, 30)}
                  isUnlocked={!!craftedBiomes[currentBiome.id]}
                />
              </div>
              <div className="lg:col-span-5">
                <BiomeStatCards
                  biome={currentBiome}
                  season={season}
                  isUnlocked={!!craftedBiomes[currentBiome.id]}
                />
              </div>
            </div>

            <BiomeCraftingLab
              craftedBiomes={craftedBiomes}
              onUnlockBiomeCard={handleUnlockBiomeCard}
              onJumpToExplorer={(id) => {
                handleBiomeSelect(id);
                setActiveTab('explorer');
              }}
            />
          </div>
        )}

        {activeTab === 'compare' && (
          <div key="compare" className="animate-bento-enter">
            <BiomeComparison
              onComparisonAction={handleComparisonAction}
              craftedBiomes={craftedBiomes}
            />
          </div>
        )}

        {activeTab === 'backpack' && (
          <div key="backpack" className="animate-bento-enter">
            <PackingChallenge
              completedMissions={completedMissions}
              onMissionSuccess={handleMissionSuccess}
              onJumpToProfile={() => handleTabChange('profile')}
            />
          </div>
        )}

        {activeTab === 'profile' && (
          <div key="profile" className="animate-bento-enter">
            <ExplorerProfile
              explorerName={explorerName}
              onNameChange={setExplorerName}
              level={level}
              xp={xp}
              xpPerLevel={XP_PER_LEVEL}
              totalXpEarned={totalXpEarned}
              discoveredKeys={discoveredKeys}
              craftedBiomes={craftedBiomes}
              comparisonsCount={comparisonsCount}
              completedMissions={completedMissions}
              onResetProgress={handleResetProgress}
            />
          </div>
        )}
      </main>

        {/* Main App Credit Footer */}
        <footer className="max-w-7xl w-full mx-auto px-4 pb-3 text-center">
          <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-white/55 backdrop-blur-md border-t border-white/85 text-xs font-medium text-[#3B0764] shadow-[0_10px_24px_rgba(124,58,237,0.06)]">
            <i className="ph-duotone ph-sparkle text-[#9333EA] text-sm" />
            <span>عمل مجموعة الزمرد</span>
          </div>
        </footer>
      </div>

      {/* Badges Modal */}
      {showBadgesModal && (
        <div className="fixed inset-0 z-50 bg-[#3B0764]/20 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bv-panel max-w-lg w-full p-7 sm:p-8 space-y-5 animate-bento-enter">
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2.5">
                <i className="ph-duotone ph-medal text-xl text-[#9333EA]" />
                <h3 className="text-base sm:text-lg font-bold text-[#3B0764]">
                  أوسمة المستكشف ({modalBadges.filter((b) => b.unlocked).length}/6)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBadgesModal(false)}
                className="modern-btn p-2 rounded-full bg-white/60 text-[#6B21A8] hover:text-[#3B0764] cursor-pointer flex items-center justify-center"
              >
                <i className="ph-light ph-x text-base" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {modalBadges.map((b) => (
                <div
                  key={b.title}
                  className={`p-4 rounded-2xl flex items-start gap-2.5 transition-all ${
                    b.unlocked
                      ? 'bg-white/65 border-t border-white/85 shadow-[0_10px_25px_rgba(124,58,237,0.08)]'
                      : 'bg-white/35 opacity-75'
                  }`}
                >
                  {b.unlocked ? (
                    <i className="ph-duotone ph-check-circle text-base text-[#9333EA] shrink-0 mt-0.5" />
                  ) : (
                    <i className="ph-light ph-lock-simple text-base text-[#7E22CE] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-xs font-semibold text-[#3B0764]">{b.title}</div>
                    <div className="text-[11px] text-[#6B21A8] font-normal leading-relaxed mt-0.5">
                      {b.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowBadgesModal(false);
                  handleTabChange('profile');
                }}
                className="modern-btn pixel-btn-active-warm px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                إصدار الشهادة
              </button>
              <button
                type="button"
                onClick={() => setShowBadgesModal(false)}
                className="bv-chip px-4 py-2 text-xs font-medium cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Floating Dynamic Island Navigation Dock (Hovering 20px above bottom edge) */}
      <nav
        aria-label="التنقل الرئيسي"
        dir="ltr"
        className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-[95vw] overflow-x-auto rounded-full bg-white/70 backdrop-blur-2xl border-t border-white/90 p-1.5 shadow-[0_20px_45px_rgba(124,58,237,0.14)]"
      >
        <div className="flex items-center gap-1 sm:gap-1.5">
          {/* Tab 1: المستكشف */}
          <button
            type="button"
            onClick={() => handleTabChange('explorer')}
            className={`dynamic-island-tab px-3 sm:px-4 py-2 rounded-full flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'explorer'
                ? 'bg-gradient-to-r from-[#C084FC] to-[#9333EA] text-white shadow-[0_10px_24px_rgba(147,51,234,0.32)]'
                : 'text-[#6B21A8] hover:text-[#3B0764] hover:bg-white/60'
            }`}
          >
            <i className="ph-duotone ph-compass text-base shrink-0" />
            <span className="text-xs sm:text-sm font-semibold">المستكشف</span>
          </button>

          {/* Tab 2: ماسح التضاريس */}
          <button
            type="button"
            onClick={() => handleTabChange('scanner')}
            className={`dynamic-island-tab px-3 sm:px-4 py-2 rounded-full flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'scanner'
                ? 'bg-gradient-to-r from-[#10B981] to-[#059669] text-white shadow-[0_10px_24px_rgba(16,185,129,0.34)]'
                : 'text-[#065F46] hover:text-[#047857] hover:bg-white/60'
            }`}
          >
            <i className="ph-duotone ph-globe-stand text-base shrink-0" />
            <span className="text-xs sm:text-sm font-semibold">ماسح التضاريس</span>
          </button>

          {/* Tab 3: محاكي الطقس */}
          <button
            type="button"
            onClick={() => handleTabChange('weather')}
            className={`dynamic-island-tab px-3 sm:px-4 py-2 rounded-full flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'weather'
                ? 'bg-gradient-to-r from-[#C084FC] to-[#9333EA] text-white shadow-[0_10px_24px_rgba(147,51,234,0.32)]'
                : 'text-[#6B21A8] hover:text-[#3B0764] hover:bg-white/60'
            }`}
          >
            <i className="ph-duotone ph-cloud-sun text-base shrink-0" />
            <span className="text-xs sm:text-sm font-semibold">محاكي الطقس</span>
          </button>

          {/* Tab 4: المقارنة */}
          <button
            type="button"
            onClick={() => handleTabChange('compare')}
            className={`dynamic-island-tab px-3 sm:px-4 py-2 rounded-full flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'compare'
                ? 'bg-gradient-to-r from-[#C084FC] to-[#9333EA] text-white shadow-[0_10px_24px_rgba(147,51,234,0.32)]'
                : 'text-[#6B21A8] hover:text-[#3B0764] hover:bg-white/60'
            }`}
          >
            <i className="ph-duotone ph-arrows-left-right text-base shrink-0" />
            <span className="text-xs sm:text-sm font-semibold">المقارنة</span>
          </button>

          {/* Tab 5: تحدي الحقيبة */}
          <button
            type="button"
            onClick={() => handleTabChange('backpack')}
            className={`dynamic-island-tab px-3 sm:px-4 py-2 rounded-full flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'backpack'
                ? 'bg-gradient-to-r from-[#C084FC] to-[#9333EA] text-white shadow-[0_10px_24px_rgba(147,51,234,0.32)]'
                : 'text-[#6B21A8] hover:text-[#3B0764] hover:bg-white/60'
            }`}
          >
            <i className="ph-duotone ph-backpack text-base shrink-0" />
            <span className="text-xs sm:text-sm font-semibold">تحدي الحقيبة</span>
          </button>

          {/* Tab 6: الملف الشخصي */}
          <button
            type="button"
            onClick={() => handleTabChange('profile')}
            className={`dynamic-island-tab px-3 sm:px-4 py-2 rounded-full flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'profile'
                ? 'bg-gradient-to-r from-[#C084FC] to-[#9333EA] text-white shadow-[0_10px_24px_rgba(147,51,234,0.32)]'
                : 'text-[#6B21A8] hover:text-[#3B0764] hover:bg-white/60'
            }`}
          >
            <i className="ph-duotone ph-user text-base shrink-0" />
            <span className="text-xs sm:text-sm font-semibold">الملف الشخصي</span>
          </button>
        </div>
      </nav>

      {/* Isolated Full-Screen Welcome Intro Overlay (position: fixed; inset: 0; z-index: 9999) */}
      {showIntro && (
        <WelcomeIntroScreen
          onComplete={() => {
            setShowIntro(false);
            setActiveTab('explorer');
          }}
        />
      )}
    </div>
  );
}
