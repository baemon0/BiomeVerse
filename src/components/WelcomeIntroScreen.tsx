import React, { useEffect, useState } from 'react';
import { soundFX } from '../utils/sound';

interface IntroStep {
  id: number;
  title: string;
  text: string;
  enrichment: string;
  bgPosition: string;
  altLabel: string;
}

const SPRITE_IMAGE_PATH = '/assets/aistudio/image_a2e1bce9__1__28ee08b2.jpg';

const INTRO_STEPS: IntroStep[] = [
  {
    id: 1,
    title: 'ما هو الإقليم المعتدل؟ وأقسامه',
    text: 'ينقسم الإقليم المعتدل إلى قسمين رئيسيين، هما: الإقليم المعتدل الدافئ، والإقليم المعتدل البارد، ويقعان في المناطق المتوازنة بين خط الاستواء الحار والقطبين المتجمدين.',
    enrichment:
      'لماذا سُمّيت بالمعتدلة؟ لأن أشعة الشمس تسقط عليها بشكل مائل؛ فلا هي عمودية حارقة كالاستواء ولا شديدة الميلان كالقطبين، مما جعلها أكثر مناطق العالم جذباً للسكان وقيام الحضارات!',
    bgPosition: '0% 0%',
    altLabel: 'مجسم الكرة الأرضية يوضح نطاقي الأقاليم المعتدلة بين 30° و 60°'
  },
  {
    id: 2,
    title: '1. المعتدل الدافئ: إقليم البحر المتوسط',
    text: 'يمتد إلى غرب القارات بين درجتي العرض 30° و 40° شمال خط الاستواء وجنوبه. يمتاز مناخه باعتدال درجة الحرارة وسقوط الأمطار في الشتاء، ومن نباتاته: أشجار الزيتون، والأرز، وبلوط الفلين.',
    enrichment:
      'تتميز أشجار الزيتون وبلوط الفلين بأوراق صغيرة مغطاة بطبقة شمعية ولحاء سميك؛ وهي حيلة تكيف ذكية من النبات للاحتفاظ بالماء ومقاومة جفاف الصيف الطويل!',
    bgPosition: '100% 0%',
    altLabel: 'مقطع توضيحي لإقليم البحر المتوسط مع أشجار الزيتون والساحل وأمطار الشتاء'
  },
  {
    id: 3,
    title: '2. المعتدل الدافئ: الإقليم الصيني',
    text: 'يمتد هذا الإقليم في شرق القارات بين درجتي العرض 30° و 40° شمالاً وجنوباً، ويتسم مناخه بالاعتدال، ويكثر فيه سقوط الأمطار في فصل الصيف.',
    enrichment:
      'على عكس إقليم البحر المتوسط، تهب على الإقليم الصيني رياح موسمية رطبة قادمة من المحيط صيفاً؛ فتجعل صيفه أخضر غزير المطر، مما يجعله بيئة مثالية لزراعة الأرز والشاي!',
    bgPosition: '0% 100%',
    altLabel: 'مقطع توضيحي للإقليم الصيني مع مدرجات الأرز والخيزران والأمطار الصيفية'
  },
  {
    id: 4,
    title: '3. الإقليم المعتدل البارد',
    text: 'يمتد في الجهات الغربية من القارات بين درجتي العرض 40° و 60° شمالاً وجنوباً نحو القطبين (ويشمل: غرب أوروبا ووسطها وشرقها، ونيوزلندا، وتشيلي، وأمريكا الشمالية، وجنوبي سيبيريا). يتسم باعتدال مناخه وسقوط الأمطار بكثرة، وتنتشر فيه أشجار البلوط، والزان، والصنوبر، والحشائش القصيرة.',
    enrichment:
      'تتنوع الأشجار هنا بذكاء حسب درجة البرودة؛ فأشجار البلوط والزان "تنفض" أوراقها في الخريف لتوفير الطاقة، بينما أشجار الصنوبر تمتلك أوراقاً إبرية شمعية تتحمل الصقيع طوال العام!',
    bgPosition: '100% 100%',
    altLabel: 'مقطع توضيحي للإقليم المعتدل البارد مع غابات البلوط والصنوبر والأمطار الغزيرة'
  }
];

interface ArticulatedExplorerRobotProps {
  isWalking: boolean;
  isCelebrating: boolean;
  isPrinted: boolean;
  celebrationKey: number;
}

function ArticulatedExplorerRobot({
  isWalking,
  isCelebrating,
  isPrinted,
  celebrationKey
}: ArticulatedExplorerRobotProps) {
  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Main Articulated SVG Character Rig */}
      <div
        key={isCelebrating ? `jump-${celebrationKey}` : isWalking ? 'walk' : 'stand'}
        className={
          isWalking
            ? 'robot-walk-turn-lean'
            : isCelebrating
            ? 'robot-spring-jump'
            : 'robot-idle-stand'
        }
        style={!isWalking ? { transform: 'scaleX(1)' } : undefined}
      >
        <svg
          width="156"
          height="170"
          viewBox="0 0 210 226"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="روبوت مختبر الأقاليم ثلاثي الأبعاد"
          className="drop-shadow-[0_10px_18px_rgba(126,34,206,0.16)]"
        >
          <defs>
            {/* Pearl-White 3D Specular Body Shading */}
            <radialGradient id="rigPearlShell" cx="38%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="52%" stopColor="#FAF5FF" />
              <stop offset="82%" stopColor="#E9D5FF" />
              <stop offset="100%" stopColor="#C084FC" />
            </radialGradient>

            {/* Mauve Armor Plates */}
            <linearGradient id="rigMauveArmor" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F3E8FF" />
              <stop offset="55%" stopColor="#D8B4FE" />
              <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>

            {/* Articulated Limb Shading */}
            <linearGradient id="rigLimbPearl" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#EDE9FE" />
              <stop offset="100%" stopColor="#C084FC" />
            </linearGradient>

            {/* Dark Glossy Visor Glass */}
            <radialGradient id="rigVisorGlass" cx="42%" cy="32%" r="70%">
              <stop offset="0%" stopColor="#4C1D95" />
              <stop offset="55%" stopColor="#2E1065" />
              <stop offset="100%" stopColor="#170B3B" />
            </radialGradient>

            {/* Expressive Cyan/Violet Eyes */}
            <linearGradient id="rigEyeCyanViolet" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A5F3FC" />
              <stop offset="55%" stopColor="#67E8F9" />
              <stop offset="100%" stopColor="#C4B5FD" />
            </linearGradient>

            {/* Glowing Emerald Chest Gem */}
            <linearGradient id="rigEmeraldGem" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="45%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>

            <radialGradient id="rigEmeraldAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#10B981" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Stride Vertical Hip/Torso Bounce Group */}
          <g className={isWalking ? 'rig-hip-bounce' : ''}>
            {/* 1. LEFT LEG (Back Depth Layer, Hip Pivot at 88, 154) */}
            <g id="robot-left-leg" transform="translate(88, 154)">
              <g className={isWalking ? 'rig-leg-left' : ''}>
                <circle cx="0" cy="0" r="8.5" fill="#9333EA" />
                <rect
                  x="-10"
                  y="0"
                  width="20"
                  height="26"
                  rx="10"
                  fill="url(#rigLimbPearl)"
                  stroke="#D8B4FE"
                  strokeWidth="1.5"
                />
                {/* Knee Joint */}
                <rect x="-8" y="19" width="16" height="7" rx="3.5" fill="#A855F7" />
                {/* Explorer Boot */}
                <path
                  d="M-11 24 H11 C15 24 19 29 18 35 C17 39 -10 39 -12 34 Z"
                  fill="#9333EA"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <path d="M-8 35 H14" stroke="#E9D5FF" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            </g>

            {/* 2. LEFT ARM (Back Depth Layer, Shoulder Pivot at 63, 114) */}
            <g id="robot-left-arm" transform="translate(63, 114)">
              <g className={isWalking ? 'rig-arm-left' : ''}>
                <circle cx="0" cy="0" r="8" fill="#A855F7" />
                <rect
                  x="-8"
                  y="-1"
                  width="16"
                  height="27"
                  rx="8"
                  fill="url(#rigLimbPearl)"
                  stroke="#D8B4FE"
                  strokeWidth="1.5"
                />
                <rect x="-7.5" y="15" width="15" height="6" rx="3" fill="#C084FC" />
                <circle cx="0" cy="29" r="8" fill="#A855F7" stroke="#FFFFFF" strokeWidth="1.4" />
              </g>
            </g>

            {/* 3. TORSO GROUP */}
            <g id="robot-torso">
              {/* Neck Collar */}
              <rect x="88" y="96" width="34" height="14" rx="7" fill="#7E22CE" />

              {/* Main 3D Pearl-White Torso */}
              <rect
                x="63"
                y="102"
                width="84"
                height="58"
                rx="28"
                fill="url(#rigPearlShell)"
                stroke="#FFFFFF"
                strokeWidth="2.2"
              />

              {/* Mauve Chest Collar Armor */}
              <path
                d="M75 103 H135 C140 116 133 128 105 130 C77 128 70 116 75 103 Z"
                fill="url(#rigMauveArmor)"
              />

              {/* Waist Trim Band */}
              <path
                d="M65 137 Q105 147 145 137 L143 147 Q105 156 67 147 Z"
                fill="#A855F7"
                opacity="0.88"
              />

              {/* Specular Torso Highlight */}
              <path
                d="M75 112 Q82 107 92 108"
                stroke="#FFFFFF"
                strokeOpacity="0.65"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Glowing Emerald Gem on Chest */}
              <g transform="translate(105, 118)">
                {/* Bright Emerald Glow Aura when Printed / Celebrating */}
                <circle
                  cx="0"
                  cy="0"
                  r={isPrinted ? 21 : 13}
                  fill="url(#rigEmeraldAura)"
                  className={isPrinted ? 'rig-emerald-glow' : ''}
                />
                {/* Bezel Setting */}
                <circle cx="0" cy="0" r="10.5" fill="#F5F3FF" stroke="#C084FC" strokeWidth="1.4" />
                {/* Faceted Hexagonal Emerald Gem */}
                <polygon
                  points="0,-8.5 7.2,-4.2 7.2,4.2 0,8.5 -7.2,4.2 -7.2,-4.2"
                  fill="url(#rigEmeraldGem)"
                  stroke="#ECFDF5"
                  strokeWidth="0.9"
                />
                {/* Inner Crystal Facet */}
                <polygon
                  points="0,-4.5 3.8,-2.2 3.8,2.2 0,4.5 -3.8,2.2 -3.8,-2.2"
                  fill="#A7F3D0"
                  opacity="0.85"
                />
                <circle cx="-2.2" cy="-2.8" r="1.5" fill="#FFFFFF" opacity="0.95" />
              </g>
            </g>

            {/* 4. HEAD GROUP (Neck Pivot at 105, 98) */}
            <g id="robot-head" transform="translate(105, 98)">
              <g className={isWalking ? 'rig-head-nod' : ''}>
                {/* Left Cat-Ear Antenna */}
                <g transform="translate(-31, -59) rotate(-14)">
                  <path
                    d="M-13 8 C-12 -14 -4 -22 0 -22 C4 -22 12 -14 13 8 Z"
                    fill="url(#rigPearlShell)"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <path
                    d="M-6 2 C-5 -9 -2 -14 0 -14 C2 -14 5 -9 6 2 Z"
                    fill="url(#rigEyeCyanViolet)"
                  />
                </g>

                {/* Right Cat-Ear Antenna */}
                <g transform="translate(31, -59) rotate(14)">
                  <path
                    d="M-13 8 C-12 -14 -4 -22 0 -22 C4 -22 12 -14 13 8 Z"
                    fill="url(#rigPearlShell)"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <path
                    d="M-6 2 C-5 -9 -2 -14 0 -14 C2 -14 5 -9 6 2 Z"
                    fill="url(#rigEyeCyanViolet)"
                  />
                </g>

                {/* Side Glowing Ear Pods */}
                <rect x="-56" y="-44" width="12" height="28" rx="6" fill="#A855F7" stroke="#FFFFFF" strokeWidth="1.5" />
                <ellipse cx="-52" cy="-30" rx="2" ry="7" fill="#67E8F9" />

                <rect x="44" y="-44" width="12" height="28" rx="6" fill="#A855F7" stroke="#FFFFFF" strokeWidth="1.5" />
                <ellipse cx="52" cy="-30" rx="2" ry="7" fill="#67E8F9" />

                {/* Main 3D Rounded Pearl-White Head Shell */}
                <rect
                  x="-49"
                  y="-67"
                  width="98"
                  height="70"
                  rx="33"
                  fill="url(#rigPearlShell)"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />

                {/* Mauve Forehead Crest */}
                <path
                  d="M-21 -66 Q0 -63 21 -66 Q24 -54 0 -52 Q-24 -54 -21 -66 Z"
                  fill="url(#rigMauveArmor)"
                />

                {/* Glossy Dark Visor Screen */}
                <rect
                  x="-37"
                  y="-52"
                  width="74"
                  height="46"
                  rx="21"
                  fill="url(#rigVisorGlass)"
                />
                {/* Glass Reflection Highlight */}
                <path
                  d="M-27 -46 Q0 -50 27 -46"
                  stroke="#FFFFFF"
                  strokeOpacity="0.25"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Rosy Mauve Cheeks */}
                <ellipse cx="-24" cy="-21" rx="6" ry="3.2" fill="#F0ABFC" opacity="0.55" />
                <ellipse cx="24" cy="-21" rx="6" ry="3.2" fill="#F0ABFC" opacity="0.55" />

                {/* Expressive Blinking Cyan/Violet Eyes */}
                <g className="rig-eye-blink">
                  {isPrinted ? (
                    <>
                      {/* Cheerful Happy Crescent Eyes when Printing */}
                      <path
                        d="M-24 -30 C-21 -38 -11 -38 -8 -30"
                        stroke="url(#rigEyeCyanViolet)"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M10 -30 C13 -38 23 -38 26 -30"
                        stroke="url(#rigEyeCyanViolet)"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                      />
                    </>
                  ) : (
                    <>
                      {/* Bright Explorer Eyes (Slightly shifted right for forward walk direction) */}
                      <rect x="-22" y="-39" width="13" height="16" rx="6.5" fill="url(#rigEyeCyanViolet)" />
                      <circle cx="-13.5" cy="-34" r="2.6" fill="#FFFFFF" />

                      <rect x="12" y="-39" width="13" height="16" rx="6.5" fill="url(#rigEyeCyanViolet)" />
                      <circle cx="20.5" cy="-34" r="2.6" fill="#FFFFFF" />
                    </>
                  )}
                </g>

                {/* Cute Subtle Smile */}
                <path
                  d="M-5 -19 Q1 -14 7 -19"
                  stroke="#A5F3FC"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* 5. RIGHT LEG (Front Depth Layer, Hip Pivot at 122, 154) */}
            <g id="robot-right-leg" transform="translate(122, 154)">
              <g className={isWalking ? 'rig-leg-right' : ''}>
                <circle cx="0" cy="0" r="8.5" fill="#A855F7" />
                <rect
                  x="-10"
                  y="0"
                  width="20"
                  height="26"
                  rx="10"
                  fill="url(#rigLimbPearl)"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                />
                {/* Knee Joint */}
                <rect x="-8" y="19" width="16" height="7" rx="3.5" fill="#C084FC" />
                {/* Explorer Boot */}
                <path
                  d="M-11 24 H11 C15 24 19 29 18 35 C17 39 -10 39 -12 34 Z"
                  fill="#A855F7"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                />
                <path d="M-8 35 H14" stroke="#F5F3FF" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            </g>

            {/* 6. RIGHT ARM (Front Depth Layer, Shoulder Pivot at 147, 114) */}
            <g id="robot-right-arm" transform="translate(147, 114)">
              <g className={isWalking ? 'rig-arm-right' : 'rig-arm-cheer-wave'}>
                <circle cx="0" cy="0" r="8.5" fill="#A855F7" stroke="#FFFFFF" strokeWidth="1.2" />
                <rect
                  x="-8"
                  y="-1"
                  width="16"
                  height="27"
                  rx="8"
                  fill="url(#rigLimbPearl)"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                />
                <rect x="-7.5" y="15" width="15" height="6" rx="3" fill="#C084FC" />
                <circle cx="0" cy="29" r="8" fill="#A855F7" stroke="#FFFFFF" strokeWidth="1.5" />
              </g>
            </g>
          </g>
        </svg>
      </div>

      {/* Synced Oval Ground Shadow directly beneath boots */}
      <div
        aria-hidden="true"
        className={`w-28 h-4 -mt-2 rounded-full pointer-events-none ${
          isWalking
            ? 'robot-walk-shadow'
            : isCelebrating
            ? 'robot-shadow-hop'
            : ''
        }`}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(107, 33, 168, 0.36) 0%, rgba(147, 51, 234, 0.16) 52%, transparent 74%)'
        }}
      />
    </div>
  );
}

interface WelcomeIntroScreenProps {
  onComplete: () => void;
}

export function WelcomeIntroScreen({ onComplete }: WelcomeIntroScreenProps) {
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPrinted, setIsPrinted] = useState<boolean>(false);
  const [isCelebrating, setIsCelebrating] = useState<boolean>(false);
  const [printTriggerCount, setPrintTriggerCount] = useState<number>(0);
  const [imageError, setImageError] = useState<boolean>(false);

  const currentStep = INTRO_STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === INTRO_STEPS.length - 1;

  // Clear celebration hop state after 820ms so robot glides smoothly back into figure-8 hover
  useEffect(() => {
    if (!isCelebrating) return;
    const timer = window.setTimeout(() => {
      setIsCelebrating(false);
    }, 820);
    return () => window.clearTimeout(timer);
  }, [isCelebrating, printTriggerCount]);

  const handlePrintPhoto = () => {
    soundFX.playPrinterPop();
    setIsPrinted(true);
    setIsCelebrating(true);
    setPrintTriggerCount((c) => c + 1);
  };

  const handleNext = () => {
    if (isLast) {
      soundFX.playCraftSuccess();
      onComplete();
      return;
    }
    soundFX.playClick();
    setIsPrinted(false);
    setIsCelebrating(false);
    setPrintTriggerCount(0);
    setStepIndex((prev) => Math.min(INTRO_STEPS.length - 1, prev + 1));
  };

  const handlePrev = () => {
    if (isFirst) return;
    soundFX.playClick();
    setIsPrinted(false);
    setIsCelebrating(false);
    setPrintTriggerCount(0);
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleSelectStep = (idx: number) => {
    if (idx === stepIndex) return;
    soundFX.playClick();
    setIsPrinted(false);
    setIsCelebrating(false);
    setPrintTriggerCount(0);
    setStepIndex(idx);
  };

  // Prevent background scrolling while intro overlay is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const handleSkip = () => {
    soundFX.playClick();
    onComplete();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="شاشة البداية التعريفية للأقاليم المعتدلة"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-5 bg-[#3B0764]/20 backdrop-blur-md animate-bento-enter"
    >
      {/* Isolated Pure-White Frosted Modal Card (Never bleeds into main app) */}
      <div className="w-full max-w-[780px] max-h-[90vh] overflow-y-auto rounded-[32px] p-6 sm:p-8 bg-white/[0.97] shadow-[0_28px_70px_rgba(59,7,100,0.22)] border border-white space-y-5">
        {/* Top Row: Brand Title + Skip Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F3E8FF]">
          <div className="flex items-center gap-2.5">
            <span className="brand-title text-2xl sm:text-[1.7rem] whitespace-nowrap shrink-0">
              مُخْتَبَرُ الأَقَالِيم
            </span>
            <span className="text-xs sm:text-sm text-[#6B21A8] font-medium whitespace-nowrap">
              · شرح الدرس التمهيدي
            </span>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="bv-chip px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#581C87] flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>تخطي المقدمة</span>
            <i className="ph-light ph-fast-forward text-sm" />
          </button>
        </div>

        {/* Hidden preload img with error fallback */}
        <img
          src={SPRITE_IMAGE_PATH}
          alt={currentStep.altLabel}
          referrerPolicy="no-referrer"
          className="hidden"
          onError={() => setImageError(true)}
        />

          {/* TOP SECTION: Step Progress + Bold Title + Large Smartboard-Friendly Arabic Text */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#7E22CE] tabular-nums">
                <i className="ph-duotone ph-sparkle text-base text-[#9333EA]" />
                <span>
                  الخطوة {stepIndex + 1} من {INTRO_STEPS.length}
                </span>
              </div>

              <div className="flex items-center gap-2" role="tablist" aria-label="خطوات الشرح">
                {INTRO_STEPS.map((step, idx) => {
                  const active = idx === stepIndex;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`الخطوة ${idx + 1}: ${step.title}`}
                      onClick={() => handleSelectStep(idx)}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        active
                          ? 'w-9 bg-gradient-to-r from-[#C084FC] to-[#9333EA] shadow-[0_4px_12px_rgba(147,51,234,0.35)]'
                          : 'w-2.5 bg-[#E9D5FF] hover:bg-[#C084FC]'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div key={currentStep.id} className="space-y-4 animate-bento-enter">
              <h2 className="text-2xl sm:text-[1.85rem] font-bold text-[#3B0764] leading-[1.45] [text-wrap:balance]">
                {currentStep.title}
              </h2>

              <p className="text-[1.18rem] sm:text-[1.3rem] text-[#4C1D95] font-medium leading-[1.8]">
                {currentStep.text}
              </p>

              {/* Highlighted Enrichment Fun Fact Box */}
              <div
                className="rounded-2xl px-4 sm:px-5 py-3.5 space-y-1.5 shadow-[0_6px_18px_rgba(139,92,246,0.08)]"
                style={{
                  background: '#F5F3FF',
                  borderRight: '4px solid #8B5CF6'
                }}
              >
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#6D28D9]">
                  <i className="ph-duotone ph-lightbulb text-base text-[#7C3AED]" />
                  <span>معلومة إثرائية (خارج الكتاب)</span>
                </div>
                <p className="text-sm sm:text-base text-[#4C1D95] font-medium leading-[1.75]">
                  {currentStep.enrichment}
                </p>
              </div>
            </div>
          </div>

          {/* BOTTOM SECTION (Inside Same White Card): Pure-White Interactive Walking Robot Stage */}
          <div className="robot-walk-stage relative w-full min-h-[245px] sm:h-[245px] rounded-[24px] bg-white border border-[#F3E8FF] overflow-hidden flex flex-col items-center justify-between py-3 px-4">
            {!isPrinted ? (
              <>
                {/* Friendly Pulsing Prompt Pill */}
                <button
                  type="button"
                  onClick={handlePrintPhoto}
                  className="relative z-20 animate-pulse px-5 py-1.5 rounded-full bg-white/95 border border-[#D8B4FE] text-[#6B21A8] hover:text-[#3B0764] hover:border-[#A855F7] text-xs sm:text-sm font-semibold shadow-[0_8px_20px_rgba(147,51,234,0.12)] cursor-pointer transition-transform hover:scale-[1.03] active:scale-[0.97]"
                >
                  ✨ اضغط على الروبوت لطباعة الصورة التوضيحية! ✨
                </button>

                {/* Walking Robot Patrolling Back and Forth Across Entire Stage */}
                <div className="flex-1 w-full flex items-end justify-center pb-1" dir="ltr">
                  <div className="robot-walk-patrol">
                    <button
                      type="button"
                      onClick={handlePrintPhoto}
                      aria-label="اضغط على الروبوت لطباعة الصورة التوضيحية"
                      className="cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#C084FC]/50 rounded-full transition-transform hover:scale-105 active:scale-95 bg-transparent border-0 p-0"
                    >
                      <ArticulatedExplorerRobot
                        isWalking={true}
                        isCelebrating={false}
                        isPrinted={false}
                        celebrationKey={0}
                      />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* Printed State: Robot Stops, Faces Forward, Waves & Glows Emerald Gem Beside Printed Polaroid */
              <div className="w-full h-full flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-10 py-1">
                <div className="flex flex-col items-center shrink-0">
                  <button
                    type="button"
                    onClick={handlePrintPhoto}
                    aria-label="إعادة طباعة الصورة التوضيحية"
                    title="اضغط لإعادة التأثير"
                    className="cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#C084FC]/50 rounded-full transition-transform hover:scale-105 active:scale-95 bg-transparent border-0 p-0"
                  >
                    <ArticulatedExplorerRobot
                      isWalking={false}
                      isCelebrating={isCelebrating}
                      isPrinted={true}
                      celebrationKey={printTriggerCount}
                    />
                  </button>
                </div>

                {/* Printed Polaroid Frame Sliding & Unfolding Beside the Robot */}
                <div
                  key={`polaroid-${currentStep.id}-${printTriggerCount}`}
                  className="animate-print-slide-out shrink-0 w-[176px] sm:w-[192px] rounded-[18px] bg-white p-2 pb-2.5 shadow-[0_18px_38px_rgba(124,58,237,0.18)] border border-[#E9D5FF]"
                >
                  {!imageError ? (
                    <div
                      role="img"
                      aria-label={currentStep.altLabel}
                      className="w-full aspect-square rounded-[12px] overflow-hidden bg-white border border-[#F3E8FF]"
                      style={{
                        backgroundImage: `url('${SPRITE_IMAGE_PATH}')`,
                        backgroundSize: '204% 204%',
                        backgroundPosition: currentStep.bgPosition,
                        backgroundRepeat: 'no-repeat'
                      }}
                    />
                  ) : (
                    <div className="w-full aspect-square rounded-[12px] bg-gradient-to-br from-[#F3E8FF] to-[#E9D5FF] flex flex-col items-center justify-center gap-2 p-3 text-center">
                      <i className="ph-duotone ph-globe-hemisphere-east text-4xl text-[#9333EA]" />
                      <span className="text-[11px] font-semibold text-[#581C87]">
                        {currentStep.title}
                      </span>
                    </div>
                  )}

                  <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] font-semibold text-[#6B21A8]">
                    <span>بطاقة الدرس #{currentStep.id}</span>
                    <i className="ph-duotone ph-check-circle text-sm text-[#9333EA]" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Controls Footer Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handlePrev}
              disabled={isFirst}
              className={`modern-btn px-5 py-2.5 text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 ${
                isFirst
                  ? 'bg-[#F3E8FF]/60 text-[#7E22CE]/45 cursor-not-allowed pointer-events-none'
                  : 'bv-chip text-[#581C87] cursor-pointer'
              }`}
            >
              <i className="ph-duotone ph-arrow-right text-base" />
              <span>السابق</span>
            </button>

            {isLast ? (
              <button
                type="button"
                onClick={handleNext}
                className="modern-btn px-7 py-3 text-sm sm:text-base font-bold text-white bg-gradient-to-r from-[#C084FC] via-[#A855F7] to-[#7E22CE] shadow-[0_14px_34px_rgba(147,51,234,0.42)] ring-4 ring-[#C084FC]/30 flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <i className="ph-duotone ph-compass text-lg text-[#FDF4FF]" />
                <span>ابدأ الاستكشاف في المختبر!</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="modern-btn pixel-btn-active-warm px-6 py-2.5 text-sm sm:text-base font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>التالي</span>
                <i className="ph-duotone ph-arrow-left text-base" />
              </button>
            )}
          </div>
          {/* Quiet Credit Line */}
          <div className="text-center pt-1">
            <span className="text-[11px] font-medium text-[#7E22CE]">
              عمل مجموعة الزمرد · الأقاليم المعتدلة (ثاني متوسط)
            </span>
          </div>
      </div>
    </div>
  );
}
