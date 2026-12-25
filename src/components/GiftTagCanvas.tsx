import React from 'react';
import type {
  CardSlotConfig,
  CutGuideStyle,
  HostTier,
  LayoutDensity,
  PaperConfig,
  ThemeId,
} from '../types/print';
import {
  MOTIF_OPTIONS,
  TAG_THEME_PALETTES,
  THEME_OPTIONS,
  type TagVectorPalette,
} from './giftTagThemes';
import { HolidayMotif, MiniBackSprig } from './HolidayMotifs';

export interface GiftTagCanvasProps {
  paper: PaperConfig;
  layoutDensity: LayoutDensity;
  themeId: ThemeId;
  globalTopGreeting: string;
  globalMainGreeting: string;
  globalClosing: string;
  globalSender: string;
  showPunchHole: boolean;
  cutGuideStyle: CutGuideStyle;
  includeBackSheet: boolean;
  cards: CardSlotConfig[];
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onSelectCard?: (cardIndex: number) => void;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

function getMainGreetingFontSize(text: string, isSixUp: boolean): number {
  const base = isSixUp ? 23 : 19;
  const len = text.length;
  if (len <= 10) return base;
  if (len <= 14) return base - 2.5;
  if (len <= 19) return base - 5;
  return base - 7;
}

function renderCutGuides(
  x: number,
  y: number,
  w: number,
  h: number,
  style: CutGuideStyle,
  palette: TagVectorPalette
) {
  if (style === 'none') {
    return null;
  }

  if (style === 'dashed') {
    return (
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="none"
        stroke={palette.cutStroke}
        strokeWidth={0.65}
        strokeDasharray="3.5 3"
      />
    );
  }

  // Corner crop marks (crisp 6pt L-ticks slightly outside card corners)
  const len = 6.5;
  const gap = 2;
  const stroke = palette.cutStroke;
  const sw = 0.7;

  return (
    <g stroke={stroke} strokeWidth={sw} fill="none">
      {/* Top-Left */}
      <line x1={x - gap - len} y1={y} x2={x - gap} y2={y} />
      <line x1={x} y1={y - gap - len} x2={x} y2={y - gap} />
      {/* Top-Right */}
      <line x1={x + w + gap} y1={y} x2={x + w + gap + len} y2={y} />
      <line x1={x + w} y1={y - gap - len} x2={x + w} y2={y - gap} />
      {/* Bottom-Left */}
      <line x1={x - gap - len} y1={y + h} x2={x - gap} y2={y + h} />
      <line x1={x} y1={y + h + gap} x2={x} y2={y + h + gap + len} />
      {/* Bottom-Right */}
      <line x1={x + w + gap} y1={y + h} x2={x + w + gap + len} y2={y + h} />
      <line x1={x + w} y1={y + h + gap} x2={x + w} y2={y + h + gap + len} />
    </g>
  );
}

export function GiftTagCanvas({
  paper,
  layoutDensity,
  themeId,
  globalTopGreeting,
  globalMainGreeting,
  globalClosing,
  globalSender,
  showPunchHole,
  cutGuideStyle,
  includeBackSheet,
  cards,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onSelectCard,
  onRegisterSvg,
}: GiftTagCanvasProps) {
  const palette = TAG_THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;

  const isSixUp = layoutDensity === '6-up';
  const cols = 3;
  const rows = isSixUp ? 2 : 3;
  const totalCards = cols * rows;
  const pageCount = includeBackSheet ? 2 : 1;

  // Footer band reserved cleanly inside the 36pt safe margin
  const footerBaselineY = innerY + innerH - 4;
  const usableGridH = innerH - 22;

  // Compute balanced card dimensions for US Letter & A4
  const gapX = isSixUp ? 18 : 14;
  const gapY = isSixUp ? 20 : 14;
  const rawCardW = (innerW - gapX * (cols - 1)) / cols;
  const rawCardH = (usableGridH - gapY * (rows - 1)) / rows;

  // In 6-Up, preserve the tall ~1:1.75 classic vertical gift tag ratio (like the reference photo)
  const cardW = rawCardW;
  const cardH = isSixUp ? Math.min(rawCardH, cardW * 1.75) : rawCardH;

  const totalGridW = cardW * cols + gapX * (cols - 1);
  const totalGridH = cardH * rows + gapY * (rows - 1);
  const gridStartX = innerX + (innerW - totalGridW) / 2;
  const gridStartY = innerY + (usableGridH - totalGridH) / 2;

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  const renderFooter = (pageNumber: number, sideLabel: string) => (
    <g>
      <text
        x={innerX}
        y={footerBaselineY}
        fill={palette.mutedTextFill}
        fontFamily={palette.metaFont}
        fontSize={7.5}
        dominantBaseline="alphabetic"
      >
        {`${paper.shortLabel} · ${isSixUp ? '6-Up' : '9-Up'} ${sideLabel}`}
      </text>

      {showFreeWatermark ? (
        <text
          x={centerX}
          y={footerBaselineY}
          fill="#94A3B8"
          fontFamily={palette.metaFont}
          fontSize={7.5}
          fontWeight={400}
          letterSpacing={0.4}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          PrintReadyTool.com
        </text>
      ) : null}

      <text
        x={innerX + innerW}
        y={footerBaselineY}
        fill={palette.mutedTextFill}
        fontFamily={palette.metaFont}
        fontSize={7.5}
        fontWeight={600}
        textAnchor="end"
        dominantBaseline="alphabetic"
      >
        {`Page ${pageNumber} of ${pageCount}`}
      </text>
    </g>
  );

  const renderFrontCard = (cardIndex: number, col: number, row: number) => {
    const slot = cards[cardIndex] ?? {
      motif: 'tree',
      recipient: '',
      customGreeting: '',
      customSender: '',
    };
    const motifMeta =
      MOTIF_OPTIONS.find((m) => m.id === slot.motif) ?? MOTIF_OPTIONS[0];
    const isArtTop = motifMeta.composition === 'art-top';

    const x = gridStartX + col * (cardW + gapX);
    const y = gridStartY + row * (cardH + gapY);
    const cx = x + cardW / 2;

    const topGreeting = clampText(globalTopGreeting.toUpperCase(), 24);
    const mainGreeting = clampText(
      slot.customGreeting.trim() || globalMainGreeting,
      28
    );
    const closingLine = clampText(globalClosing.toUpperCase(), 30);
    const senderLine = clampText(
      (slot.customSender.trim() || globalSender).toUpperCase(),
      36
    );
    const recipientLine = clampText(slot.recipient, 28);

    const punchY = y + (isSixUp ? 16 : 12);
    const punchR = isSixUp ? 5 : 4.2;

    const mainFontSize = getMainGreetingFontSize(mainGreeting, isSixUp);
    const topFontSize = isSixUp ? 8.2 : 7.2;
    const closingFontSize = isSixUp ? 6.6 : 5.9;
    const senderFontSize = isSixUp ? 7.2 : 6.4;
    const recipientFontSize = isSixUp ? 8.2 : 7.3;

    // Vertical layout anchors calibrated for both 6-up (tall) and 9-up (compact)
    const closingY = y + cardH - (isSixUp ? 25 : 19);
    const senderY = y + cardH - (isSixUp ? 14 : 10.5);
    const recipientY = y + cardH - (isSixUp ? 43 : 32);

    // Compute motif box & greeting Y positions based on composition style
    let topGreetY: number;
    let mainGreetY: number;
    let artTopY: number;
    let artScale: number;

    if (slot.motif === 'minimal') {
      // Minimal typographic layout centers greeting generously
      topGreetY = y + cardH * 0.31;
      mainGreetY = topGreetY + (isSixUp ? 24 : 20);
      artTopY = mainGreetY + (isSixUp ? 12 : 7) - 60 * (isSixUp ? 1.05 : 0.9);
      artScale = isSixUp ? 1.05 : 0.9;
      // Place sprig neatly below main greeting
      artTopY = mainGreetY + (isSixUp ? 26 : 20) - 60 * artScale;
    } else if (isArtTop) {
      // Ornaments, Ribbon Bow, Greenery Bow: artwork in upper half, greeting below
      const artAreaTop = y + (isSixUp ? 22 : 15);
      const artAreaH = isSixUp ? cardH * 0.49 : cardH * 0.48;
      artScale = Math.min((cardW - 16) / 120, artAreaH / 120);
      artTopY = artAreaTop + (artAreaH - 120 * artScale) / 2;
      topGreetY = y + (isSixUp ? cardH * 0.65 : cardH * 0.65);
      mainGreetY = topGreetY + (isSixUp ? 22 : 18);
    } else {
      // Pine Tree, Winter Cottage: greeting at top, centerpiece artwork below
      topGreetY = y + (isSixUp ? 40 : 28);
      mainGreetY = topGreetY + (isSixUp ? 22 : 18);
      const artAreaTop = mainGreetY + (isSixUp ? 10 : 6);
      const artAreaBottom = recipientLine
        ? recipientY - (isSixUp ? 14 : 11)
        : closingY - (isSixUp ? 14 : 11);
      const artAreaH = Math.max(70, artAreaBottom - artAreaTop);
      artScale = Math.min((cardW - 18) / 120, artAreaH / 120);
      artTopY = artAreaTop + (artAreaH - 120 * artScale) / 2;
    }

    return (
      <g
        key={`front-${cardIndex}`}
        onClick={onSelectCard ? () => onSelectCard(cardIndex) : undefined}
        cursor={onSelectCard ? 'pointer' : undefined}
      >
        {/* Flat card stock face */}
        <rect
          x={x}
          y={y}
          width={cardW}
          height={cardH}
          fill={palette.cardFill}
          stroke={cutGuideStyle === 'none' ? palette.cardBorderSubtle : 'none'}
          strokeWidth={cutGuideStyle === 'none' ? 0.4 : 0}
        />

        {/* Botanical Vector Motif Illustration */}
        <HolidayMotif
          motif={slot.motif}
          palette={palette}
          centerX={cx}
          topY={artTopY}
          scale={artScale}
          extendTopStringsToY={y + 4}
        />

        {/* Top Greeting (tracked uppercase serif/sans) */}
        {topGreeting ? (
          <text
            x={cx}
            y={topGreetY}
            fill={palette.headingFill}
            fontFamily={palette.sansFont}
            fontSize={topFontSize}
            fontWeight={400}
            letterSpacing={2.2}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {topGreeting}
          </text>
        ) : null}

        {/* Display Script-Style Greeting (PDF-safe Italic Serif) */}
        {mainGreeting ? (
          <text
            x={cx}
            y={mainGreetY}
            fill={palette.scriptFill}
            fontFamily={palette.serifFont}
            fontSize={mainFontSize}
            fontStyle="italic"
            fontWeight={400}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {mainGreeting}
          </text>
        ) : null}

        {/* Optional Per-Card Recipient Line */}
        {recipientLine ? (
          <text
            x={cx}
            y={recipientY}
            fill={palette.accentPrimary}
            fontFamily={palette.serifFont}
            fontSize={recipientFontSize}
            fontStyle="italic"
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {`For ${recipientLine}`}
          </text>
        ) : null}

        {/* Bottom Closing & Sender Signature */}
        {closingLine ? (
          <text
            x={cx}
            y={closingY}
            fill={palette.signatureFill}
            fontFamily={palette.sansFont}
            fontSize={closingFontSize}
            letterSpacing={1.1}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {closingLine}
          </text>
        ) : null}

        {senderLine ? (
          <text
            x={cx}
            y={senderY}
            fill={palette.signatureFill}
            fontFamily={palette.sansFont}
            fontSize={senderFontSize}
            letterSpacing={1.0}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {senderLine}
          </text>
        ) : null}

        {/* Optional Top Ribbon Punch Hole Guide */}
        {showPunchHole ? (
          <circle
            cx={cx}
            cy={punchY}
            r={punchR}
            fill={palette.punchFill}
            stroke={palette.punchStroke}
            strokeWidth={0.55}
          />
        ) : null}

        {/* Cut Guide Lines / Corner Crop Marks */}
        {renderCutGuides(x, y, cardW, cardH, cutGuideStyle, palette)}
      </g>
    );
  };

  const renderBackCard = (frontCardIndex: number, visualCol: number, row: number) => {
    const slot = cards[frontCardIndex] ?? {
      motif: 'tree',
      recipient: '',
      customGreeting: '',
      customSender: '',
    };

    const x = gridStartX + visualCol * (cardW + gapX);
    const y = gridStartY + row * (cardH + gapY);
    const cx = x + cardW / 2;
    const padX = isSixUp ? 18 : 15;
    const lineLeft = x + padX;
    const lineRight = x + cardW - padX;
    const punchY = y + (isSixUp ? 16 : 12);
    const punchR = isSixUp ? 5 : 4.2;

    const toValue = clampText(slot.recipient, 26);
    const fromValue = clampText(slot.customSender.trim() || globalSender, 30);

    const sprigY = y + (isSixUp ? 44 : 33);
    const toRowY = y + (isSixUp ? 84 : 64);
    const fromRowY = y + (isSixUp ? 116 : 92);
    const notesTitleY = y + (isSixUp ? 152 : 120);
    const noteGap = isSixUp ? 28 : 22;
    const noteLineCount = isSixUp ? 4 : 3;

    return (
      <g key={`back-${frontCardIndex}`}>
        <rect
          x={x}
          y={y}
          width={cardW}
          height={cardH}
          fill={palette.cardFill}
          stroke={cutGuideStyle === 'none' ? palette.cardBorderSubtle : 'none'}
          strokeWidth={cutGuideStyle === 'none' ? 0.4 : 0}
        />

        {/* Delicate Matching Botanical Sprig Emblem */}
        <MiniBackSprig
          palette={palette}
          centerX={cx}
          centerY={sprigY}
          scale={isSixUp ? 1.05 : 0.9}
        />

        {/* TO: Field */}
        <text
          x={lineLeft}
          y={toRowY - 3}
          fill={palette.signatureFill}
          fontFamily={palette.sansFont}
          fontSize={isSixUp ? 7.5 : 6.8}
          letterSpacing={1.2}
          dominantBaseline="alphabetic"
        >
          TO:
        </text>
        {toValue ? (
          <text
            x={lineLeft + 24}
            y={toRowY - 3}
            fill={palette.headingFill}
            fontFamily={palette.serifFont}
            fontSize={isSixUp ? 10 : 8.8}
            fontStyle="italic"
            dominantBaseline="alphabetic"
          >
            {toValue}
          </text>
        ) : null}
        <line
          x1={lineLeft}
          y1={toRowY + 2}
          x2={lineRight}
          y2={toRowY + 2}
          stroke={palette.ruleStroke}
          strokeWidth={0.7}
          strokeDasharray="1.5 2.5"
        />

        {/* FROM: Field */}
        <text
          x={lineLeft}
          y={fromRowY - 3}
          fill={palette.signatureFill}
          fontFamily={palette.sansFont}
          fontSize={isSixUp ? 7.5 : 6.8}
          letterSpacing={1.2}
          dominantBaseline="alphabetic"
        >
          FROM:
        </text>
        {fromValue ? (
          <text
            x={lineLeft + 36}
            y={fromRowY - 3}
            fill={palette.headingFill}
            fontFamily={palette.serifFont}
            fontSize={isSixUp ? 9 : 8}
            fontStyle="italic"
            dominantBaseline="alphabetic"
          >
            {fromValue}
          </text>
        ) : null}
        <line
          x1={lineLeft}
          y1={fromRowY + 2}
          x2={lineRight}
          y2={fromRowY + 2}
          stroke={palette.ruleStroke}
          strokeWidth={0.7}
          strokeDasharray="1.5 2.5"
        />

        {/* Personal Note Writing Lines */}
        <text
          x={cx}
          y={notesTitleY}
          fill={palette.mutedTextFill}
          fontFamily={palette.serifFont}
          fontSize={isSixUp ? 8 : 7.2}
          fontStyle="italic"
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          Holiday Note
        </text>

        {Array.from({ length: noteLineCount }, (_, lineIdx) => {
          const ly = notesTitleY + 22 + lineIdx * noteGap;
          return (
            <line
              key={lineIdx}
              x1={lineLeft}
              y1={ly}
              x2={lineRight}
              y2={ly}
              stroke={palette.ruleStroke}
              strokeWidth={0.65}
              strokeDasharray="1.5 2.5"
            />
          );
        })}

        {/* Matching Top Punch Hole Guide */}
        {showPunchHole ? (
          <circle
            cx={cx}
            cy={punchY}
            r={punchR}
            fill={palette.punchFill}
            stroke={palette.punchStroke}
            strokeWidth={0.55}
          />
        ) : null}

        {/* Matching Cut Guides */}
        {renderCutGuides(x, y, cardW, cardH, cutGuideStyle, palette)}
      </g>
    );
  };

  return (
    <>
      {/* Page 1: Illustrated Gift Tag Fronts */}
      <div
        key={`${paper.id}-page-1`}
        className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
      >
        <svg
          ref={(el) => onRegisterSvg(0, el)}
          xmlns="http://www.w3.org/2000/svg"
          width={widthPt}
          height={heightPt}
          viewBox={`0 0 ${widthPt} ${heightPt}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-auto block"
          role="img"
          aria-label={`Christmas Gift Tag Sheet - Page 1 of ${pageCount}`}
        >
          <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

          {Array.from({ length: totalCards }, (_, idx) => {
            const col = idx % cols;
            const row = Math.floor(idx / cols);
            return renderFrontCard(idx, col, row);
          })}

          {renderFooter(1, 'Front Sheet')}
        </svg>
      </div>

      {/* Page 2 (Optional): Mirrored To/From Writing Backs for Long-Edge Duplex Printing */}
      {includeBackSheet ? (
        <div
          key={`${paper.id}-page-2`}
          className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
        >
          <svg
            ref={(el) => onRegisterSvg(1, el)}
            xmlns="http://www.w3.org/2000/svg"
            width={widthPt}
            height={heightPt}
            viewBox={`0 0 ${widthPt} ${heightPt}`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto block"
            role="img"
            aria-label={`Christmas Gift Tag To/From Back Sheet - Page 2 of ${pageCount}`}
          >
            <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

            {Array.from({ length: totalCards }, (_, idx) => {
              const frontCol = idx % cols;
              const row = Math.floor(idx / cols);
              // Mirror horizontally (0 <-> 2) so flipping on the long edge aligns each card's back
              const mirroredCol = cols - 1 - frontCol;
              return renderBackCard(idx, mirroredCol, row);
            })}

            {renderFooter(2, 'Back Sheet (Mirrored for Duplex)')}
          </svg>
        </div>
      ) : null}
    </>
  );
}
