import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Download,
  UserCheck,
  Lock,
  CheckCircle2,
  Sparkles,
  X,
  RotateCcw,
  Sun,
  Snowflake,
  FlaskConical,
  Crown,
  Scale,
  Backpack,
  Maximize2
} from 'lucide-react';
import { BIOME_LIST, BiomeId } from '../data/biomes';
import { BiomeIslandStage } from './PixelIcons';
import { soundFX } from '../utils/sound';

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  color: string;
  iconType: 'sun' | 'snow' | 'flask' | 'crown' | 'scale' | 'backpack';
}

interface ExplorerProfileProps {
  explorerName: string;
  onNameChange: (name: string) => void;
  level: number;
  xp: number;
  xpPerLevel: number;
  totalXpEarned: number;
  discoveredKeys: Record<string, boolean>;
  craftedBiomes: Record<BiomeId, boolean>;
  comparisonsCount: number;
  completedMissions: Record<string, boolean>;
  onResetProgress: () => void;
}

export function getExplorerRank(level: number): string {
  if (level >= 4) return 'عالم جغرافيا';
  if (level === 3) return 'خبير أقاليم';
  if (level === 2) return 'باحث مناخي';
  return 'مستكشف مبتدئ';
}

const ModernBadgeEmblem: React.FC<{
  type: BadgeItem['iconType'];
  unlocked: boolean;
}> = ({ type, unlocked }) => {
  if (!unlocked) {
    return (
      <div className="w-12 h-12 glass-inset flex items-center justify-center text-[#7E22CE] shrink-0">
        <Lock className="w-5 h-5" />
      </div>
    );
  }

  const getBadgeStyle = () => {
    switch (type) {
      case 'sun':
        return {
          cls: 'bg-[#F5D0FE] border-[#D946EF] text-[#7E22CE]',
          icon: <Sun className="w-6 h-6" />
        };
      case 'snow':
        return {
          cls: 'bg-[#E0E7FF] border-[#818CF8] text-[#4338CA]',
          icon: <Snowflake className="w-6 h-6" />
        };
      case 'flask':
        return {
          cls: 'bg-[#F3E8FF] border-[#C084FC] text-[#6B21A8]',
          icon: <FlaskConical className="w-6 h-6" />
        };
      case 'crown':
        return {
          cls: 'bg-gradient-to-br from-[#C084FC] to-[#9333EA] border-white text-white',
          icon: <Crown className="w-6 h-6" />
        };
      case 'scale':
        return {
          cls: 'bg-[#E0E7FF] border-[#818CF8] text-[#4338CA]',
          icon: <Scale className="w-6 h-6" />
        };
      case 'backpack':
        return {
          cls: 'bg-[#F5D0FE] border-[#D946EF] text-[#7E22CE]',
          icon: <Backpack className="w-6 h-6" />
        };
    }
  };

  const { cls, icon } = getBadgeStyle();
  return (
    <div
      className={`w-12 h-12 rounded-xl border-[1.5px] flex items-center justify-center shrink-0 shadow-sm ${cls}`}
    >
      {icon}
    </div>
  );
};

/**
 * Helper to draw a rounded rectangle path on a 2D canvas context
 */
function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

/**
 * Draws clean metallic gold & royal purple geometric corner ornaments at the 4 corners of the inner frame
 */
function drawCornerOrnament(
  ctx: CanvasRenderingContext2D,
  cornerX: number,
  cornerY: number,
  dirX: 1 | -1,
  dirY: 1 | -1
) {
  ctx.save();
  ctx.translate(cornerX, cornerY);
  ctx.scale(dirX, dirY);

  // Outer stepped gold bracket inside the corner
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, 52);
  ctx.lineTo(14, 14);
  ctx.lineTo(52, 14);
  ctx.stroke();

  // Inner royal purple accent bracket
  ctx.strokeStyle = '#7E22CE';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, 40);
  ctx.lineTo(24, 24);
  ctx.lineTo(40, 24);
  ctx.stroke();

  // Corner diamond jewel
  ctx.fillStyle = '#D4AF37';
  ctx.beginPath();
  ctx.moveTo(14, 4);
  ctx.lineTo(24, 14);
  ctx.lineTo(14, 24);
  ctx.lineTo(4, 14);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draws a crisp metallic gold circular seal with purple silk ribbons at (centerX, centerY)
 * Strictly inside the inner gold border (zero overlap).
 */
function drawGoldSealWithRibbons(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number
) {
  ctx.save();

  // 1. Purple Silk Ribbons (hanging below the seal, ending at y = centerY + 122 = 1252, well above 1329 inner frame)
  const drawRibbonTail = (offsetX: number, tilt: number) => {
    ctx.save();
    ctx.translate(centerX + offsetX, centerY + 35);
    ctx.rotate(tilt);

    const ribbonGrad = ctx.createLinearGradient(0, 0, 0, 90);
    ribbonGrad.addColorStop(0, '#9333EA');
    ribbonGrad.addColorStop(0.6, '#6B21A8');
    ribbonGrad.addColorStop(1, '#3B0764');

    ctx.fillStyle = ribbonGrad;
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(22, 0);
    ctx.lineTo(26, 85);
    ctx.lineTo(0, 68);
    ctx.lineTo(-26, 85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  drawRibbonTail(-26, 0.22);
  drawRibbonTail(26, -0.22);

  // 2. 36-Tooth Serrated Metallic Gold Foil Starburst Seal
  const teeth = 36;
  const rOuter = 76;
  const rInner = 68;

  const goldSheen = ctx.createLinearGradient(
    centerX - rOuter,
    centerY - rOuter,
    centerX + rOuter,
    centerY + rOuter
  );
  goldSheen.addColorStop(0, '#B8860B');
  goldSheen.addColorStop(0.25, '#FDE68A');
  goldSheen.addColorStop(0.5, '#D4AF37');
  goldSheen.addColorStop(0.75, '#FEF9C3');
  goldSheen.addColorStop(1, '#9A6F18');

  ctx.save();
  ctx.shadowColor = 'rgba(120, 53, 15, 0.28)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;

  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const angle = (i * Math.PI) / teeth;
    const x = centerX + r * Math.cos(angle);
    const y = centerY + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = goldSheen;
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#8E6514';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 3. Concentric Embossed Medallion Rings
  const innerMedallionGrad = ctx.createRadialGradient(
    centerX - 18,
    centerY - 18,
    8,
    centerX,
    centerY,
    60
  );
  innerMedallionGrad.addColorStop(0, '#FFFBEB');
  innerMedallionGrad.addColorStop(0.55, '#EAB308');
  innerMedallionGrad.addColorStop(1, '#A16207');

  ctx.beginPath();
  ctx.arc(centerX, centerY, 60, 0, Math.PI * 2);
  ctx.fillStyle = innerMedallionGrad;
  ctx.fill();
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Dashed inner gold ring
  ctx.save();
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.arc(centerX, centerY, 52, 0, Math.PI * 2);
  ctx.strokeStyle = '#FFFBEB';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // 4. Center Globe Emblem inside Seal
  const globeY = centerY - 12;
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(centerX, globeY, 20, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(centerX, globeY, 10, 20, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(centerX - 20, globeY);
  ctx.lineTo(centerX + 20, globeY);
  ctx.stroke();

  // 5. Connected Arabic Inscription inside Seal
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#5C3D06';
  ctx.font = '700 17px "Alexandria"';
  ctx.fillText('ختم التميز', centerX, centerY + 26);

  ctx.restore();
}

export const ExplorerProfile: React.FC<ExplorerProfileProps> = ({
  explorerName,
  onNameChange,
  level,
  xp,
  xpPerLevel,
  totalXpEarned,
  discoveredKeys,
  craftedBiomes,
  comparisonsCount,
  completedMissions,
  onResetProgress
}) => {
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [certificateDataUrl, setCertificateDataUrl] = useState<string>('');
  const [isRenderingCanvas, setIsRenderingCanvas] = useState<boolean>(true);

  const rankTitle = getExplorerRank(level);
  const craftedCount = Object.values(craftedBiomes).filter(Boolean).length;
  const missionsSolvedCount = Object.values(completedMissions).filter(Boolean).length;

  const warmExplored =
    !!discoveredKeys['biome_mediterranean'] && !!discoveredKeys['biome_chinese'];
  const coldExplored =
    !!discoveredKeys['biome_west_europe'] && !!discoveredKeys['biome_east_europe'];

  const badges: BadgeItem[] = [
    {
      id: 'warm_explorer',
      title: 'مكتشف الأقاليم الدفيئة',
      description: 'استكشاف إقليم البحر المتوسط والإقليم الصيني (30° - 45°).',
      unlocked: warmExplored,
      color: 'bg-[#F5D0FE]/65 border-[#D946EF]',
      iconType: 'sun'
    },
    {
      id: 'cold_expert',
      title: 'خبير الأقاليم الباردة',
      description: 'استكشاف إقليم غرب أوروبا وإقليم شرق أوروبا (45° - 60°).',
      unlocked: coldExplored,
      color: 'bg-[#E0E7FF]/70 border-[#818CF8]',
      iconType: 'snow'
    },
    {
      id: 'climate_crafter',
      title: 'صانع المناخ',
      description: 'دمج أول إقليم بنجاح في مختبر الدمج المناخي.',
      unlocked: craftedCount >= 1,
      color: 'bg-[#F3E8FF] border-[#C084FC]',
      iconType: 'flask'
    },
    {
      id: 'lab_master',
      title: 'سيد المختبر',
      description: 'اكتشاف ودمج جميع الأقاليم المعتدلة الأربعة في مختبر الدمج.',
      unlocked: craftedCount === 4,
      color: 'bg-[#F5D0FE]/75 border-[#D946EF]',
      iconType: 'crown'
    },
    {
      id: 'comparison_hero',
      title: 'بطل المقارنات',
      description: 'إجراء مقارنة جغرافية بين الأقاليم في مصفوفة المقارنة.',
      unlocked: comparisonsCount >= 1,
      color: 'bg-[#E0E7FF]/70 border-[#818CF8]',
      iconType: 'scale'
    },
    {
      id: 'climate_survival_expert',
      title: 'خبير البقاء المناخي',
      description: 'تجهيز حقيبة سفر مثالية (3/3) تتوافق مع مناخ الرحلة في تحدي الحقيبة.',
      unlocked: missionsSolvedCount >= 1,
      color: 'bg-[#F5D0FE]/65 border-[#D946EF]',
      iconType: 'backpack'
    }
  ];

  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;
  const displayStudentName = explorerName.trim() || 'مستكشف الأقاليم المعتدلة';
  const todayAr = new Date().toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  /**
   * Native HTML5 Canvas Certificate Generator (2000px x 1414px high-resolution landscape)
   */
  const generateNativeCertificate = useCallback(async () => {
    setIsRenderingCanvas(true);

    // Wait for document.fonts.ready so Alexandria renders 100% connected on Canvas
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
        await Promise.allSettled([
          document.fonts.load('700 76px "Alexandria"'),
          document.fonts.load('700 56px "Alexandria"'),
          document.fonts.load('600 30px "Alexandria"'),
          document.fonts.load('500 28px "Alexandria"'),
          document.fonts.load('400 21px "Alexandria"')
        ]);
      }
    } catch {
      // Proceed if font loading API is unavailable
    }

    const canvas = document.createElement('canvas');
    const W = 2000;
    const H = 1414;
    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsRenderingCanvas(false);
      return;
    }

    // =========================================================================
    // 1. Background & Double Frame
    // =========================================================================
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#FFFDF9');
    bgGrad.addColorStop(0.5, '#FBF8FF');
    bgGrad.addColorStop(1, '#F5F0FF');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Faint central compass/globe watermark
    ctx.save();
    ctx.strokeStyle = 'rgba(107, 33, 168, 0.04)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(1000, 707, 310, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1000, 707, 230, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(1000, 707, 120, 230, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(1000, 707, 230, 120, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Outer royal purple border (#6B21A8, lineWidth 12) at 60px margin
    ctx.strokeStyle = '#6B21A8';
    ctx.lineWidth = 12;
    ctx.strokeRect(60, 60, W - 120, H - 120);

    // Inner metallic gold border (#D4AF37, lineWidth 4) at 85px margin
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 4;
    ctx.strokeRect(85, 85, W - 170, H - 170);

    // Clean corner ornaments at the 4 inner gold frame corners
    drawCornerOrnament(ctx, 85, 85, 1, 1);
    drawCornerOrnament(ctx, W - 85, 85, -1, 1);
    drawCornerOrnament(ctx, 85, H - 85, 1, -1);
    drawCornerOrnament(ctx, W - 85, H - 85, -1, -1);

    // =========================================================================
    // 2. Connected Arabic Text (ctx.direction = 'rtl', ctx.textAlign = 'center')
    // =========================================================================
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Top Header (y = 220): Pill badge
    const headerPillW = 860;
    const headerPillH = 64;
    traceRoundedRect(
      ctx,
      1000 - headerPillW / 2,
      220 - headerPillH / 2,
      headerPillW,
      headerPillH,
      32
    );
    ctx.fillStyle = '#F6ECFF';
    ctx.fill();
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#6B21A8';
    ctx.font = '600 26px "Alexandria"';
    ctx.fillText('مختبر الأقاليم • الدراسات الاجتماعية للصف الثاني المتوسط', 1000, 220);

    // Main Title (y = 350): Bold 76px royal purple title
    ctx.fillStyle = '#6B21A8';
    ctx.font = '700 76px "Alexandria"';
    ctx.fillText('شهادة تميز وإنجاز', 1000, 350);

    // Subtle gold divider under main title (y = 396)
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(720, 396);
    ctx.lineTo(1280, 396);
    ctx.stroke();

    // Subtitle (y = 440): 30px text
    ctx.fillStyle = '#4C1D95';
    ctx.font = '500 30px "Alexandria"';
    ctx.fillText(
      'تتشرف إدارة مختبر الأقاليم الجغرافي بمنح هذه الشهادة إلى المستكشف(ة):',
      1000,
      440
    );

    // Student Name Box (y = 540): Centered gold-bordered box displaying name in 56px bold gold-brown (#78350F)
    const nameBoxW = 980;
    const nameBoxH = 112;
    const nameBoxX = 1000 - nameBoxW / 2;
    const nameBoxY = 540 - nameBoxH / 2;

    const nameBoxGrad = ctx.createLinearGradient(nameBoxX, nameBoxY, nameBoxX + nameBoxW, nameBoxY + nameBoxH);
    nameBoxGrad.addColorStop(0, '#FFFDF7');
    nameBoxGrad.addColorStop(0.5, '#FEF9E7');
    nameBoxGrad.addColorStop(1, '#FDF2E9');

    traceRoundedRect(ctx, nameBoxX, nameBoxY, nameBoxW, nameBoxH, 24);
    ctx.fillStyle = nameBoxGrad;
    ctx.fill();
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Inner gold hairline inside student name box
    traceRoundedRect(ctx, nameBoxX + 7, nameBoxY + 7, nameBoxW - 14, nameBoxH - 14, 18);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#78350F';
    ctx.font = '700 56px "Alexandria"';
    ctx.fillText(displayStudentName, 1000, 540);

    // Body Description (y = 660): 28px clean text
    ctx.fillStyle = '#3B0764';
    ctx.font = '500 28px "Alexandria"';
    ctx.fillText(
      'تقديراً لإتمام رحلة استكشاف الأقاليم المعتدلة (الدفيئة والباردة) وإتقان مهارات التحليل الجغرافي',
      1000,
      660
    );

    // =========================================================================
    // 3. 3 Balanced Stat Boxes (y = 770 to 960, centered at x = 380, 1000, 1620)
    // =========================================================================
    const drawStatCard = (
      centerX: number,
      title: string,
      mainValue: string,
      subLabel: string,
      borderColor: string
    ) => {
      const cardW = 540;
      const cardH = 190;
      const cardX = centerX - cardW / 2;
      const cardY = 770;

      traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 22);
      ctx.fillStyle = '#FAF5FF';
      ctx.fill();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Top decorative gold/purple accent bar inside the card
      traceRoundedRect(ctx, centerX - 90, cardY + 12, 180, 5, 2.5);
      ctx.fillStyle = borderColor;
      ctx.fill();

      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Title
      ctx.fillStyle = '#6B21A8';
      ctx.font = '600 25px "Alexandria"';
      ctx.fillText(title, centerX, cardY + 52);

      // Main Value
      ctx.fillStyle = '#3B0764';
      ctx.font = '700 38px "Alexandria"';
      ctx.fillText(mainValue, centerX, cardY + 105);

      // Sub Label
      ctx.fillStyle = '#78350F';
      ctx.font = '500 24px "Alexandria"';
      ctx.fillText(subLabel, centerX, cardY + 155);
    };

    // Right Card (x = 1620): الرتبة العلمية والمستوى
    drawStatCard(
      1620,
      'الرتبة العلمية والمستوى',
      rankTitle,
      `المستوى: ${level}`,
      '#D4AF37'
    );

    // Center Card (x = 1000): إجمالي نقاط الخبرة والأوسمة
    drawStatCard(
      1000,
      'إجمالي نقاط الخبرة والأوسمة',
      `${totalXpEarned} XP`,
      `الأوسمة المكتسبة: ${unlockedBadgesCount} / 6`,
      '#9333EA'
    );

    // Left Card (x = 380): الأقاليم المكتشفة
    drawStatCard(
      380,
      'الأقاليم المكتشفة',
      `${craftedCount} / 4 أقاليم`,
      craftedCount === 4 ? 'تم كشف جميع الأقاليم الأربعة' : 'الأقاليم المعتدلة (30° - 60°)',
      '#D4AF37'
    );

    // =========================================================================
    // 4. Bottom Row — Strictly Inside the Inner Gold Frame (y = 1130)
    // =========================================================================
    // Horizontal divider line separating stats and bottom row
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(140, 1015);
    ctx.lineTo(1860, 1015);
    ctx.stroke();

    // Bottom Left (x = 320, y = 1130): Crisp metallic gold circular seal with purple ribbons
    drawGoldSealWithRibbons(ctx, 320, 1130);

    // Bottom Center (x = 1000, y = 1150): Elegant gold & purple pill badge reading "عمل مجموعة الزمرد" with vector stars
    const creditPillW = 540;
    const creditPillH = 84;
    const creditPillX = 1000 - creditPillW / 2;
    const creditPillY = 1150 - creditPillH / 2;

    const creditGrad = ctx.createLinearGradient(
      creditPillX,
      creditPillY,
      creditPillX + creditPillW,
      creditPillY + creditPillH
    );
    creditGrad.addColorStop(0, '#F6ECFF');
    creditGrad.addColorStop(0.5, '#FFFDF9');
    creditGrad.addColorStop(1, '#F3E8FF');

    traceRoundedRect(ctx, creditPillX, creditPillY, creditPillW, creditPillH, 42);
    ctx.fillStyle = creditGrad;
    ctx.fill();
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    traceRoundedRect(
      ctx,
      creditPillX + 6,
      creditPillY + 6,
      creditPillW - 12,
      creditPillH - 12,
      36
    );
    ctx.strokeStyle = '#9333EA';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw crisp vector 4-point gold stars flanking the group credit
    const drawFourPointStar = (sx: number, sy: number, r: number) => {
      ctx.save();
      ctx.fillStyle = '#D4AF37';
      ctx.beginPath();
      ctx.moveTo(sx, sy - r);
      ctx.quadraticCurveTo(sx, sy, sx + r, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy + r);
      ctx.quadraticCurveTo(sx, sy, sx - r, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy - r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawFourPointStar(795, 1150, 14);
    drawFourPointStar(1205, 1150, 14);

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#3B0764';
    ctx.font = '700 34px "Alexandria"';
    ctx.fillText('عمل مجموعة الزمرد', 1000, 1150);

    // Bottom Right (x = 1650, y = 1130): Official date & signature line
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#6B21A8';
    ctx.font = '600 25px "Alexandria"';
    ctx.fillText(`تاريخ الإصدار: ${todayAr}`, 1650, 1095);

    ctx.fillStyle = '#78350F';
    ctx.font = '700 29px "Alexandria"';
    ctx.fillText('إشراف أ. نهاء الحربي', 1650, 1148);

    // Signature gold-purple line
    const sigGrad = ctx.createLinearGradient(1460, 1185, 1840, 1185);
    sigGrad.addColorStop(0, '#9333EA');
    sigGrad.addColorStop(0.5, '#D4AF37');
    sigGrad.addColorStop(1, '#9333EA');
    ctx.strokeStyle = sigGrad;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(1470, 1185);
    ctx.lineTo(1830, 1185);
    ctx.stroke();

    ctx.fillStyle = '#6B21A8';
    ctx.font = '500 21px "Alexandria"';
    ctx.fillText('اعتماد منصة مختبر الأقاليم الجغرافي', 1650, 1215);

    const pngUrl = canvas.toDataURL('image/png');
    setCertificateDataUrl(pngUrl);
    setIsRenderingCanvas(false);
  }, [
    displayStudentName,
    rankTitle,
    level,
    totalXpEarned,
    unlockedBadgesCount,
    craftedCount,
    todayAr
  ]);

  useEffect(() => {
    generateNativeCertificate();
  }, [generateNativeCertificate]);

  const handleOpenCertificate = () => {
    soundFX.playCraftSuccess();
    setShowCertificateModal(true);
  };

  const handleDownloadCertificate = () => {
    if (!certificateDataUrl) return;
    soundFX.playClick();
    const link = document.createElement('a');
    link.download = `شهادة-تميز-مختبر-الأقاليم-${displayStudentName}.png`;
    link.href = certificateDataUrl;
    link.click();
  };

  const handleConfirmReset = () => {
    soundFX.playUnpackItem();
    setConfirmingReset(false);
    onResetProgress();
  };

  return (
    <div className="space-y-6">
      {/* 1. Explorer Profile Card */}
      <section className="glass-card-warm p-5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Student Avatar & Name Input */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-20 h-20 rounded-2xl border-[1.5px] border-[#D946EF] bg-gradient-to-br from-[#F3E8FF] to-[#E5D9FF] flex flex-col items-center justify-center shrink-0 shadow-md">
              <UserCheck className="w-9 h-9 text-[#9333EA]" />
              <span className="font-metric text-[11px] font-extrabold text-[#3B0764] mt-1">
                LVL {level}
              </span>
            </div>

            <div className="space-y-2.5 w-full">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-[#6B21A8]">
                  الرتبة الحالية:
                </span>
                <span className="bg-white/85 border-[1.5px] border-[#D946EF] text-[#3B0764] px-3 py-0.5 rounded-lg text-xs font-extrabold">
                  {rankTitle}
                </span>
              </div>

              <div>
                <label
                  htmlFor="explorer-name-input"
                  className="block text-xs font-bold text-[#6B21A8] mb-1.5"
                >
                  اسم المستكشف (يُكتب مباشرة داخل الشهادة عالية الدقة أدناه):
                </label>
                <input
                  id="explorer-name-input"
                  type="text"
                  value={explorerName}
                  onChange={(e) => onNameChange(e.target.value)}
                  placeholder="اكتب اسمك الثلاثي هنا..."
                  className="w-full sm:max-w-sm bg-white/95 rounded-xl border-[1.5px] border-[#D8B4FE] focus:border-[#9333EA] px-4 py-2.5 text-sm sm:text-base font-extrabold text-[#3B0764] placeholder:text-[#7E22CE]/60 focus:outline-none transition-colors shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Level Progress & Issue Certificate CTA */}
          <div className="lg:col-span-5 bg-white/80 rounded-xl border-[1.5px] border-[#D8B4FE] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold">
              <span className="text-[#3B0764]">مستوى المستكشف: {level}</span>
              <span className="font-metric text-[#7E22CE]" dir="ltr">
                {xp} / {xpPerLevel} XP
              </span>
            </div>

            <div className="w-full h-3 bg-[#EDE9FE] rounded-full border border-[#D8B4FE] p-0.5 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#A855F7] to-[#C084FC] transition-all duration-300"
                style={{ width: `${Math.min(100, (xp / xpPerLevel) * 100)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-[#6B21A8] font-semibold pt-1">
              <span>
                إجمالي النقاط المكتسبة:{' '}
                <strong className="font-metric font-extrabold text-[#3B0764]">
                  {totalXpEarned} XP
                </strong>
              </span>
              <span>
                الأوسمة:{' '}
                <strong className="font-metric font-extrabold text-[#3B0764]">
                  {unlockedBadgesCount}/6
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleDownloadCertificate}
                disabled={!certificateDataUrl || isRenderingCanvas}
                className="modern-btn pixel-btn-active-warm py-2.5 px-3 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>تحميل الشهادة (PNG)</span>
              </button>
              <button
                type="button"
                onClick={handleOpenCertificate}
                className="bv-chip py-2.5 px-3 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#7E22CE]" />
                <span>معاينة بملء الشاشة</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Native HTML5 Canvas Certificate Preview & Download (2000x1414 PNG) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#9333EA]" />
            <h3 className="text-base sm:text-lg font-extrabold text-[#3B0764]">
              شهادة الإنجاز الرسمية (دقة عالية 2000×1414 PNG)
            </h3>
          </div>

          <button
            type="button"
            onClick={handleDownloadCertificate}
            disabled={!certificateDataUrl || isRenderingCanvas}
            className="modern-btn pixel-btn-active-warm px-4 py-2 text-xs sm:text-sm font-extrabold flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            <span>تحميل الشهادة كصورة عالية الجودة (PNG)</span>
          </button>
        </div>

        {/* Live Crisp PNG Preview Rendered Directly from the 2000x1414 Native Canvas */}
        <div className="bv-panel p-3 sm:p-4 space-y-4">
          {certificateDataUrl ? (
            <img
              src={certificateDataUrl}
              alt={`شهادة تميز وإنجاز - ${displayStudentName}`}
              className="w-full h-auto rounded-xl shadow-[0_16px_40px_rgba(59,7,100,0.18)] border border-[#D4AF37] select-none"
            />
          ) : (
            <div className="w-full aspect-[2000/1414] rounded-xl bg-[#FFFDF9] border border-[#D8B4FE] flex items-center justify-center text-sm font-extrabold text-[#6B21A8]">
              جاري رسم الشهادة عالية الدقة...
            </div>
          )}

          {/* 4 Biome Cards in Certificate Section (All heavily blurred at startup until crafted) */}
          <div className="pt-2 border-t border-[#E9D5FF] space-y-2.5">
            <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold text-[#3B0764]">
              <span>حالة الأقاليم المعتدلة الأربعة في سجل الشهادة ({craftedCount} / 4 أقاليم):</span>
              <span className="text-[#7E22CE] text-xs">
                {craftedCount === 4 ? 'مكتملة بالكامل' : 'اكتشفها في مختبر الدمج لفتح صورها'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {BIOME_LIST.map((biome) => {
                const isUnlocked = !!craftedBiomes[biome.id];
                return (
                  <div
                    key={biome.id}
                    className={`rounded-xl border-[1.5px] p-2.5 space-y-2 ${
                      isUnlocked
                        ? 'bg-white/90 border-[#D4AF37] shadow-xs'
                        : 'bg-[#F8F5FF]/80 border-[#D8B4FE]'
                    }`}
                  >
                    <div className="rounded-lg overflow-hidden border border-[#E9D5FF] h-28 w-full">
                      <BiomeIslandStage
                        biomeId={biome.id}
                        showParticles={false}
                        isUnlocked={isUnlocked}
                        compactLockOverlay={false}
                        fixedHeightClass="h-28 w-full"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1.5 px-1">
                      <span className="text-xs font-extrabold text-[#3B0764]">{biome.name}</span>
                      {isUnlocked ? (
                        <CheckCircle2 className="w-4 h-4 text-[#9333EA] shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-[#7E22CE] shrink-0" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Trophy & Badges Case (6 Unlockable Modern Vector Badges) */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E9D5FF] pb-3.5">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#3B0764] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#9333EA]" />
              <span>خزانة الأوسمة والإنجازات الجغرافية</span>
            </h3>
            <p className="text-xs text-[#6B21A8] font-medium mt-0.5">
              تفاعل مع المستكشف ومختبر الدمج والمقارنات وتحدي الحقيبة لإضاءة جميع الأوسمة الستة!
            </p>
          </div>
          <div className="glass-inset px-3.5 py-1.5 text-xs font-extrabold text-[#3B0764]">
            تم فتح {unlockedBadgesCount} من 6 أوسمة
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`p-4 rounded-xl border-[1.5px] flex items-start gap-3.5 transition-all ${
                badge.unlocked
                  ? `${badge.color} shadow-sm`
                  : 'bg-[#F8F5FF]/75 border-[#E9D5FF] opacity-75'
              }`}
            >
              <ModernBadgeEmblem type={badge.iconType} unlocked={badge.unlocked} />
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-extrabold text-[#3B0764]">{badge.title}</h4>
                  {badge.unlocked && (
                    <CheckCircle2 className="w-4 h-4 text-[#9333EA] shrink-0" />
                  )}
                </div>
                <p className="text-xs text-[#6B21A8] font-medium leading-relaxed">
                  {badge.description}
                </p>
                <div className="text-[11px] font-extrabold pt-1">
                  {badge.unlocked ? (
                    <span className="text-[#9333EA]">وسام مكتسب</span>
                  ) : (
                    <span className="text-[#7E22CE]">قيد الاستكشاف</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Reset Progress Section */}
        <div className="pt-4 border-t border-[#E9D5FF] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#7E22CE] font-medium">
            يتم حفظ تقدمك واسمك وأوسمتك تلقائياً في المتصفح (localStorage).
          </p>

          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setConfirmingReset(true);
              }}
              className="bv-chip px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#7E22CE]" />
              <span>إعادة ضبط التقدم</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-[#F5D0FE] border-[1.5px] border-[#D946EF] rounded-xl px-3.5 py-2">
              <span className="text-xs font-extrabold text-[#3B0764]">
                هل أنت متأكد من مسح النقاط والأوسمة؟
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="modern-btn pixel-btn-active-warm px-3 py-1 text-xs font-extrabold cursor-pointer"
              >
                نعم، إعادة الضبط
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setConfirmingReset(false);
                }}
                className="bv-chip px-3 py-1 text-xs font-bold cursor-pointer bg-white"
              >
                إلغاء
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 4. Full-Screen Printable / Downloadable Certificate Modal */}
      {showCertificateModal && (
        <div className="fixed inset-0 z-50 bg-[#3B0764]/35 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bv-panel max-w-4xl w-full p-4 sm:p-6 space-y-4 my-auto">
            <div className="flex items-center justify-between gap-3 border-b border-[#E9D5FF] pb-3">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#3B0764]">
                  شهادة التميز والإنجاز الجغرافي - مُختبر الأقاليم
                </h3>
                <p className="text-xs text-[#6B21A8] font-medium">
                  شهادة مرسومة برمجياً بدقة 2000×1414 بكسل مع اتصال كامل للحروف العربية.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCertificateModal(false)}
                className="bv-chip p-2 cursor-pointer"
                aria-label="إغلاق النافذة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Rendered High-Res Native Canvas PNG inside Modal */}
            <div className="bg-[#FFFDF9] p-2 rounded-xl border border-[#D4AF37]">
              {certificateDataUrl && (
                <img
                  src={certificateDataUrl}
                  alt={`شهادة تميز وإنجاز - ${displayStudentName}`}
                  className="w-full h-auto rounded-lg shadow-md select-none"
                />
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleDownloadCertificate}
                disabled={!certificateDataUrl || isRenderingCanvas}
                className="modern-btn pixel-btn-active-warm px-5 py-2.5 text-xs sm:text-sm font-extrabold flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                <span>تحميل الشهادة كصورة عالية الجودة (PNG)</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCertificateModal(false)}
                className="bv-chip px-4 py-2.5 text-xs sm:text-sm font-bold cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
