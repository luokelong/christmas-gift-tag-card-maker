import React from 'react';
import type { MotifId } from '../types/print';
import type { TagVectorPalette } from './giftTagThemes';

interface MotifRenderProps {
  motif: MotifId;
  palette: TagVectorPalette;
  centerX: number;
  topY: number;
  scale: number;
  extendTopStringsToY?: number;
}

/**
 * Pure-SVG botanical holiday illustrations inspired by hand-painted flat gift tags.
 * Uses strictly flat fills, clean strokes, and PDF-safe SVG primitives (<path>, <circle>,
 * <ellipse>, <rect>, <line>, <polygon>) with zero filters, masks, or Tailwind classes.
 */
export function HolidayMotif({
  motif,
  palette,
  centerX,
  topY,
  scale,
  extendTopStringsToY,
}: MotifRenderProps) {
  const originX = centerX - 60 * scale;
  const ink = palette.inkStroke;
  const lineW = palette.isInkSaver ? 0.95 : 0.72;
  const fineW = palette.isInkSaver ? 0.7 : 0.55;

  // Convert outer card Y coordinate into local 0..120 motif coordinates for hanging strings
  const localTopStringY =
    typeof extendTopStringsToY === 'number'
      ? Math.max(-28, (extendTopStringsToY - topY) / scale)
      : -10;

  return (
    <g transform={`translate(${originX.toFixed(2)}, ${topY.toFixed(2)}) scale(${scale.toFixed(4)})`}>
      {motif === 'tree' && (
        <g>
          {/* Soft ground brush stroke */}
          <ellipse
            cx={60}
            cy={111}
            rx={38}
            ry={3.2}
            fill={palette.isInkSaver ? '#F3F4F6' : palette.accentCream}
          />
          <line
            x1={24}
            y1={112}
            x2={96}
            y2={112}
            stroke={ink}
            strokeWidth={fineW}
            strokeLinecap="round"
          />

          {/* Subtle pine trunk */}
          <rect
            x={57.5}
            y={94}
            width={5}
            height={16}
            fill={palette.isInkSaver ? '#FFFFFF' : '#7C6658'}
            stroke={ink}
            strokeWidth={lineW}
          />

          {/* Tier 5 (bottom wide foliage cluster) */}
          <path
            d="M 60 66 C 46 74, 30 82, 18 93 C 28 95, 42 92, 52 96 C 62 98, 76 94, 88 96 C 95 95, 100 92, 102 90 C 90 80, 74 73, 60 66 Z"
            fill={palette.foliageLight}
            stroke={palette.isInkSaver ? ink : 'none'}
            strokeWidth={palette.isInkSaver ? fineW : 0}
          />
          <path
            d="M 60 70 C 48 79, 34 86, 22 95 C 34 95, 46 90, 60 93 C 73 90, 86 96, 98 93 C 86 84, 72 78, 60 70 Z"
            fill={palette.foliageMid}
          />
          <path
            d="M 60 74 C 50 83, 38 89, 27 97 C 39 95, 50 92, 60 95 C 70 92, 81 95, 92 96 C 82 88, 70 82, 60 74 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.foliageDark}
            stroke={ink}
            strokeWidth={fineW}
          />

          {/* Tier 4 */}
          <path
            d="M 60 51 C 48 59, 34 67, 24 77 C 35 78, 47 75, 60 78 C 72 75, 85 78, 96 76 C 85 66, 72 58, 60 51 Z"
            fill={palette.foliageLight}
          />
          <path
            d="M 60 55 C 50 63, 38 71, 29 79 C 40 78, 50 75, 60 79 C 70 75, 80 78, 91 78 C 82 70, 70 62, 60 55 Z"
            fill={palette.foliageMid}
            stroke={ink}
            strokeWidth={fineW}
          />

          {/* Tier 3 */}
          <path
            d="M 60 36 C 50 44, 39 52, 31 61 C 41 62, 50 59, 60 63 C 70 59, 79 62, 89 60 C 81 51, 70 43, 60 36 Z"
            fill={palette.foliageLight}
          />
          <path
            d="M 60 40 C 52 47, 42 54, 35 62 C 44 61, 52 59, 60 62 C 68 59, 76 61, 85 61 C 78 53, 68 46, 60 40 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.foliageDark}
            stroke={ink}
            strokeWidth={fineW}
          />

          {/* Tier 2 */}
          <path
            d="M 60 22 C 52 30, 44 37, 38 46 C 46 46, 53 44, 60 47 C 67 44, 74 46, 82 45 C 76 36, 68 29, 60 22 Z"
            fill={palette.foliageMid}
            stroke={ink}
            strokeWidth={fineW}
          />

          {/* Tier 1 (Apex) */}
          <path
            d="M 60 11 C 55 18, 49 25, 45 33 C 51 32, 55 31, 60 34 C 65 31, 69 32, 75 32 C 71 24, 65 17, 60 11 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.foliageDark}
            stroke={ink}
            strokeWidth={fineW}
          />

          {/* Delicate ink pine twig strokes for botanical texture */}
          <path
            d="M 60 14 L 60 95 M 60 28 L 49 34 M 60 30 L 71 35 M 60 43 L 41 51 M 60 45 L 78 52 M 60 59 L 33 69 M 60 61 L 86 70 M 60 76 L 28 87 M 60 78 L 91 88"
            fill="none"
            stroke={ink}
            strokeWidth={0.5}
            strokeLinecap="round"
          />

          {/* Delicate 4-point star at top */}
          <polygon
            points="60,3 61.6,7.4 66,9 61.6,10.6 60,15 58.4,10.6 54,9 58.4,7.4"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.goldAccent}
            stroke={ink}
            strokeWidth={0.6}
          />

          {/* Festive holly berries & soft blush ornaments */}
          <circle cx={55} cy={27} r={1.8} fill={palette.berryFill} />
          <circle cx={66} cy={35} r={2} fill={palette.accentSoft} stroke={ink} strokeWidth={0.45} />
          <circle cx={49} cy={43} r={1.9} fill={palette.berryFill} />
          <circle cx={63} cy={46} r={1.7} fill={palette.berryFill} />
          <circle cx={74} cy={53} r={2.2} fill={palette.accentSoft} stroke={ink} strokeWidth={0.45} />
          <circle cx={42} cy={58} r={2.1} fill={palette.berryFill} />
          <circle cx={57} cy={61} r={2.2} fill={palette.accentSoft} stroke={ink} strokeWidth={0.45} />
          <circle cx={69} cy={66} r={1.9} fill={palette.berryFill} />
          <circle cx={35} cy={74} r={2} fill={palette.accentSoft} stroke={ink} strokeWidth={0.45} />
          <circle cx={48} cy={75} r={2.1} fill={palette.berryFill} />
          <circle cx={78} cy={76} r={2} fill={palette.berryFill} />
          <circle cx={62} cy={83} r={2.2} fill={palette.berryFill} />
          <circle cx={32} cy={90} r={2} fill={palette.berryFill} />
          <circle cx={85} cy={89} r={2.3} fill={palette.accentSoft} stroke={ink} strokeWidth={0.45} />
          <circle cx={45} cy={91} r={1.8} fill={palette.goldAccent} />
          <circle cx={73} cy={90} r={1.8} fill={palette.berryFill} />

          {/* Tiny wrapped gift parcels nestled at tree base */}
          {/* Left blush gift */}
          <rect
            x={34}
            y={99}
            width={15}
            height={12}
            rx={1}
            fill={palette.accentSoft}
            stroke={ink}
            strokeWidth={lineW}
          />
          <line x1={41.5} y1={99} x2={41.5} y2={111} stroke={palette.accentPrimary} strokeWidth={1.6} />
          <line x1={34} y1={105} x2={49} y2={105} stroke={palette.accentPrimary} strokeWidth={1.4} />
          <path
            d="M 41.5 99 C 38.5 95.5, 36.5 97.5, 41.5 99 C 46.5 97.5, 44.5 95.5, 41.5 99"
            fill="none"
            stroke={palette.accentPrimary}
            strokeWidth={0.95}
          />

          {/* Center-right cream gift */}
          <rect
            x={64}
            y={101}
            width={14}
            height={10}
            rx={1}
            fill={palette.accentCream}
            stroke={ink}
            strokeWidth={lineW}
          />
          <line x1={71} y1={101} x2={71} y2={111} stroke={palette.accentPrimary} strokeWidth={1.5} />
          <path
            d="M 71 101 C 68.5 98, 67 99.5, 71 101 C 75 99.5, 73.5 98, 71 101"
            fill="none"
            stroke={palette.accentPrimary}
            strokeWidth={0.9}
          />

          {/* Far-right small sage gift */}
          <rect
            x={79}
            y={103}
            width={11}
            height={8}
            rx={1}
            fill={palette.foliageMid}
            stroke={ink}
            strokeWidth={lineW}
          />
          <line x1={84.5} y1={103} x2={84.5} y2={111} stroke={palette.isInkSaver ? ink : palette.accentCream} strokeWidth={1.3} />
        </g>
      )}

      {motif === 'ornaments' && (
        <g>
          {/* Hanging cords extending gracefully upward */}
          <line
            x1={38}
            y1={localTopStringY}
            x2={38}
            y2={56}
            stroke={palette.isInkSaver ? ink : palette.foliageDark}
            strokeWidth={0.85}
          />
          <line
            x1={81}
            y1={localTopStringY}
            x2={81}
            y2={39}
            stroke={palette.accentPrimary}
            strokeWidth={1.15}
          />

          {/* Left botanical greenery sprig rising from left ornament cap */}
          <path
            d="M 38 56 C 32 45, 21 37, 13 33 M 38 56 C 38 40, 35 23, 33 10 M 38 56 C 45 43, 49 30, 52 19"
            fill="none"
            stroke={palette.isInkSaver ? ink : palette.foliageDark}
            strokeWidth={0.75}
            strokeLinecap="round"
          />
          <path
            d="M 32 45 C 24 41, 18 39, 13 33 C 20 33, 27 36, 32 45 Z"
            fill={palette.foliageMid}
            stroke={palette.isInkSaver ? ink : 'none'}
            strokeWidth={fineW}
          />
          <path
            d="M 37 38 C 32 29, 31 20, 33 10 C 37 19, 40 28, 37 38 Z"
            fill={palette.foliageLight}
            stroke={palette.isInkSaver ? ink : 'none'}
            strokeWidth={fineW}
          />
          <path
            d="M 41 44 C 45 35, 48 26, 52 19 C 52 29, 48 37, 41 44 Z"
            fill={palette.foliageMid}
            stroke={palette.isInkSaver ? ink : 'none'}
            strokeWidth={fineW}
          />
          <path
            d="M 34 49 C 26 48, 19 47, 15 44 C 22 44, 29 45, 34 49 Z"
            fill={palette.foliageDark}
          />

          {/* Right botanical pine sprig arching behind right ornament */}
          <path
            d="M 81 39 C 86 27, 94 16, 104 8 M 81 39 C 89 31, 98 25, 108 22 M 81 39 C 81 26, 84 15, 89 7"
            fill="none"
            stroke={palette.isInkSaver ? ink : palette.foliageDark}
            strokeWidth={0.75}
            strokeLinecap="round"
          />
          <path
            d="M 85 30 C 89 21, 96 13, 104 8 C 100 17, 94 25, 85 30 Z"
            fill={palette.foliageLight}
            stroke={palette.isInkSaver ? ink : 'none'}
            strokeWidth={fineW}
          />
          <path
            d="M 88 34 C 95 28, 101 24, 108 22 C 102 29, 96 33, 88 34 Z"
            fill={palette.foliageMid}
            stroke={palette.isInkSaver ? ink : 'none'}
            strokeWidth={fineW}
          />
          <path
            d="M 82 27 C 83 18, 86 11, 89 7 C 89 15, 86 22, 82 27 Z"
            fill={palette.foliageDark}
          />

          {/* Right ornament blush ribbon bow */}
          <path
            d="M 81 37 C 71 31, 61 32, 62 37 C 63 40, 73 39, 81 37 Z"
            fill={palette.accentSoft}
            stroke={ink}
            strokeWidth={fineW}
          />
          <path
            d="M 81 37 C 91 31, 101 32, 100 37 C 99 40, 89 39, 81 37 Z"
            fill={palette.accentSoft}
            stroke={ink}
            strokeWidth={fineW}
          />
          <path
            d="M 79 38 C 72 42, 67 45, 62 49 M 83 38 C 90 42, 95 45, 100 47"
            fill="none"
            stroke={palette.accentPrimary}
            strokeWidth={1.3}
            strokeLinecap="round"
          />

          {/* Left Ornament Bauble (blush/crimson watercolor-style crescent + white side) */}
          <rect
            x={34.5}
            y={56}
            width={7}
            height={5}
            rx={1}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.goldAccent}
            stroke={ink}
            strokeWidth={lineW}
          />
          <circle cx={38} cy={83} r={22} fill={palette.cardFill} />
          {/* Sculpted crimson & blush crescent wash on left side of bauble */}
          {!palette.isInkSaver ? (
            <>
              <path
                d="M 37 61 C 24 62, 16 71, 16 83 C 16 95, 25 104, 38 105 C 31 99, 29 91, 31 82 C 33 73, 35 67, 37 61 Z"
                fill={palette.accentPrimary}
              />
              <path
                d="M 39 62 C 33 68, 30 76, 30 84 C 30 93, 34 100, 42 104 C 46 103, 49 101, 51 98 C 44 96, 40 90, 41 81 C 42 73, 42 66, 39 62 Z"
                fill={palette.accentSoft}
              />
              <path
                d="M 24 72 C 21 76, 20 82, 22 87"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={1.6}
                strokeLinecap="round"
              />
            </>
          ) : (
            <path
              d="M 27 68 C 21 75, 20 86, 26 95 M 31 66 C 26 73, 25 84, 30 93"
              fill="none"
              stroke={ink}
              strokeWidth={0.65}
              strokeLinecap="round"
            />
          )}
          <circle
            cx={38}
            cy={83}
            r={22}
            fill="none"
            stroke={ink}
            strokeWidth={lineW}
          />

          {/* Right Ornament Bauble (frosted sage/cream with red holly berry clusters) */}
          <rect
            x={77.5}
            y={39}
            width={7}
            height={5}
            rx={1}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.goldAccent}
            stroke={ink}
            strokeWidth={lineW}
          />
          <circle
            cx={81}
            cy={64}
            r={20}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.snowFill}
          />
          {!palette.isInkSaver ? (
            <path
              d="M 85 45 C 94 48, 100 56, 100 65 C 100 75, 92 83, 81 84 C 73 84, 67 80, 64 74 C 72 78, 82 77, 88 70 C 93 64, 92 53, 85 45 Z"
              fill={palette.cardFill}
            />
          ) : null}
          {/* Painted botanical berry sprigs inside right bauble */}
          <circle cx={72} cy={58} r={1.6} fill={palette.berryFill} />
          <circle cx={75} cy={61} r={1.3} fill={palette.berryFill} />
          <circle cx={71} cy={63} r={1.2} fill={palette.foliageDark} />

          <circle cx={91} cy={61} r={1.5} fill={palette.berryFill} />
          <circle cx={94} cy={64} r={1.3} fill={palette.berryFill} />
          <circle cx={89} cy={65} r={1.2} fill={palette.foliageDark} />

          <circle cx={78} cy={75} r={1.6} fill={palette.berryFill} />
          <circle cx={82} cy={77} r={1.4} fill={palette.berryFill} />
          <circle cx={85} cy={74} r={1.3} fill={palette.foliageDark} />

          <circle
            cx={81}
            cy={64}
            r={20}
            fill="none"
            stroke={ink}
            strokeWidth={lineW}
          />
        </g>
      )}

      {motif === 'ribbon-bow' && (
        <g>
          {/* Wide Blush Background Bow Loops */}
          <path
            d="M 58 46 C 40 31, 12 24, 2 32 C -2 38, 6 52, 22 52 C 36 52, 48 49, 58 46 Z"
            fill={palette.accentSoft}
            stroke={ink}
            strokeWidth={fineW}
          />
          <path
            d="M 62 46 C 80 31, 106 24, 118 31 C 122 38, 113 52, 97 52 C 84 52, 72 49, 62 46 Z"
            fill={palette.accentSoft}
            stroke={ink}
            strokeWidth={fineW}
          />

          {/* Top-right warm linen/cream trailing ribbon arch */}
          <path
            d="M 60 44 C 66 26, 77 12, 92 4 L 103 9 C 89 19, 76 31, 63 46 Z"
            fill={palette.accentCream}
            stroke={ink}
            strokeWidth={fineW}
          />

          {/* Down-left cream striped ribbon tail */}
          <path
            d="M 56 49 C 44 68, 33 88, 22 110 L 33 113 C 43 92, 52 72, 60 51 Z"
            fill={palette.accentCream}
            stroke={ink}
            strokeWidth={lineW}
          />
          <path
            d="M 57 52 C 47 71, 37 90, 27 111"
            fill="none"
            stroke={ink}
            strokeWidth={0.5}
          />

          {/* Down-right dotted sage ribbon tail */}
          <path
            d="M 62 49 C 72 68, 82 88, 96 108 L 107 101 C 94 82, 81 65, 65 48 Z"
            fill={palette.foliageMid}
            stroke={ink}
            strokeWidth={lineW}
          />
          {/* Crisp polka dots along sage ribbon */}
          <circle cx={72} cy={62} r={1.6} fill={palette.cardFill} />
          <circle cx={79} cy={71} r={1.5} fill={palette.cardFill} />
          <circle cx={77} cy={79} r={1.5} fill={palette.cardFill} />
          <circle cx={87} cy={83} r={1.6} fill={palette.cardFill} />
          <circle cx={88} cy={92} r={1.5} fill={palette.cardFill} />
          <circle cx={97} cy={97} r={1.6} fill={palette.cardFill} />

          {/* Bold Crimson Velvet Foreground Ribbon Loops & Sweeping Tails */}
          <path
            d="M 58 47 C 39 42, 16 48, 3 64 L 10 74 C 24 60, 42 53, 58 50 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentPrimary}
            stroke={ink}
            strokeWidth={lineW}
          />
          <path
            d="M 62 47 C 81 44, 102 52, 117 69 L 110 78 C 96 63, 78 54, 62 50 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentPrimary}
            stroke={ink}
            strokeWidth={lineW}
          />

          {/* Upper slender crimson inner loops */}
          <path
            d="M 58 45 C 43 37, 25 36, 15 41 C 19 45, 39 47, 58 46 Z"
            fill={palette.isInkSaver ? '#F3F4F6' : palette.accentPrimary}
            stroke={ink}
            strokeWidth={fineW}
          />
          <path
            d="M 62 45 C 77 37, 95 36, 105 41 C 101 45, 81 47, 62 46 Z"
            fill={palette.isInkSaver ? '#F3F4F6' : palette.accentPrimary}
            stroke={ink}
            strokeWidth={fineW}
          />

          {/* Central gathered ribbon knot */}
          <rect
            x={55.5}
            y={42.5}
            width={9}
            height={9}
            rx={3}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentPrimary}
            stroke={ink}
            strokeWidth={lineW}
          />
          <path
            d="M 57 45 L 63 45 M 57 49 L 63 49"
            stroke={palette.isInkSaver ? ink : palette.accentSoft}
            strokeWidth={0.65}
            strokeLinecap="round"
          />
        </g>
      )}

      {motif === 'greenery-bow' && (
        <g>
          {/* Asymmetrical Botanical Foliage Sprigs Behind Bow */}
          {/* Left leafy branch */}
          <path
            d="M 58 52 C 42 54, 24 63, 12 77 M 45 55 C 35 49, 25 46, 16 46 M 36 62 C 29 70, 25 79, 23 88"
            fill="none"
            stroke={palette.isInkSaver ? ink : palette.foliageDark}
            strokeWidth={0.8}
            strokeLinecap="round"
          />
          <ellipse
            cx={25}
            cy={47}
            rx={8}
            ry={3.2}
            transform="rotate(14 25 47)"
            fill={palette.foliageLight}
            stroke={palette.isInkSaver ? ink : 'none'}
            strokeWidth={fineW}
          />
          <ellipse
            cx={22}
            cy={61}
            rx={8.5}
            ry={3.4}
            transform="rotate(-24 22 61)"
            fill={palette.foliageMid}
            stroke={palette.isInkSaver ? ink : 'none'}
            strokeWidth={fineW}
          />
          <ellipse
            cx={16}
            cy={73}
            rx={7.5}
            ry={3}
            transform="rotate(-44 16 73)"
            fill={palette.foliageLight}
            stroke={palette.isInkSaver ? ink : 'none'}
            strokeWidth={fineW}
          />
          <ellipse
            cx={27}
            cy={80}
            rx={7.5}
            ry={3}
            transform="rotate(-68 27 80)"
            fill={palette.foliageDark}
          />

          {/* Right leafy branch */}
          <path
            d="M 62 52 C 79 49, 96 42, 108 32 M 74 51 C 86 54, 98 60, 107 69 M 84 46 C 92 40, 99 35, 105 26"
            fill="none"
            stroke={palette.isInkSaver ? ink : palette.foliageDark}
            strokeWidth={0.8}
            strokeLinecap="round"
          />
          <ellipse
            cx={95}
            cy={37}
            rx={8.5}
            ry={3.2}
            transform="rotate(-32 95 37)"
            fill={palette.foliageMid}
            stroke={palette.isInkSaver ? ink : 'none'}
            strokeWidth={fineW}
          />
          <ellipse
            cx={102}
            cy={49}
            rx={7.5}
            ry={3}
            transform="rotate(-8 102 49)"
            fill={palette.foliageLight}
            stroke={palette.isInkSaver ? ink : 'none'}
            strokeWidth={fineW}
          />
          <ellipse
            cx={95}
            cy={61}
            rx={8}
            ry={3.2}
            transform="rotate(28 95 61)"
            fill={palette.foliageDark}
          />
          <ellipse
            cx={86}
            cy={67}
            rx={7}
            ry={2.8}
            transform="rotate(48 86 67)"
            fill={palette.foliageLight}
            stroke={palette.isInkSaver ? ink : 'none'}
            strokeWidth={fineW}
          />

          {/* Left Bow Loop (airy blush ribbon with crimson inner edge) */}
          <path
            d="M 59 50 C 44 26, 22 21, 18 34 C 15 44, 30 56, 58 52 Z"
            fill={palette.accentSoft}
            stroke={ink}
            strokeWidth={lineW}
          />
          <path
            d="M 56 50 C 44 35, 31 32, 27 38 C 25 43, 35 49, 55 51 Z"
            fill={palette.cardFill}
            stroke={ink}
            strokeWidth={fineW}
          />

          {/* Right Bow Loop */}
          <path
            d="M 61 50 C 76 22, 95 16, 101 29 C 105 40, 89 55, 62 52 Z"
            fill={palette.accentSoft}
            stroke={ink}
            strokeWidth={lineW}
          />
          <path
            d="M 64 50 C 75 33, 86 28, 91 34 C 93 40, 82 48, 65 51 Z"
            fill={palette.cardFill}
            stroke={ink}
            strokeWidth={fineW}
          />

          {/* Flowing Ribbon Tails */}
          <path
            d="M 57 53 C 49 71, 43 90, 38 110 L 50 112 C 54 92, 57 73, 61 54 Z"
            fill={palette.accentSoft}
            stroke={ink}
            strokeWidth={lineW}
          />
          <path
            d="M 61 53 C 73 71, 86 89, 102 106 L 111 97 C 94 81, 79 65, 64 52 Z"
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentPrimary}
            stroke={ink}
            strokeWidth={lineW}
          />

          {/* Delicate crimson ribbon highlight along left tail */}
          <path
            d="M 58 55 C 51 73, 46 92, 43 110"
            fill="none"
            stroke={palette.accentPrimary}
            strokeWidth={1.35}
            strokeLinecap="round"
          />

          {/* Central bow knot */}
          <ellipse
            cx={60}
            cy={51.5}
            rx={5.2}
            ry={4.6}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentPrimary}
            stroke={ink}
            strokeWidth={lineW}
          />

          {/* Holly berry accents tucked into foliage */}
          <circle cx={34} cy={56} r={2} fill={palette.berryFill} />
          <circle cx={38} cy={59} r={1.6} fill={palette.berryFill} />
          <circle cx={90} cy={47} r={2} fill={palette.berryFill} />
          <circle cx={94} cy={51} r={1.6} fill={palette.berryFill} />
          <circle cx={81} cy={60} r={1.7} fill={palette.berryFill} />
          <circle cx={46} cy={66} r={1.7} fill={palette.berryFill} />
        </g>
      )}

      {motif === 'cottage' && (
        <g>
          {/* Soft winter snowdrift mound */}
          <path
            d="M 8 106 C 26 98, 45 97, 60 99 C 76 97, 96 99, 112 106 C 95 112, 28 112, 8 106 Z"
            fill={palette.snowFill}
          />
          <path
            d="M 10 106 C 28 101, 48 101, 60 102 C 74 101, 93 102, 110 106"
            fill="none"
            stroke={ink}
            strokeWidth={0.5}
            strokeLinecap="round"
          />

          {/* Chimney */}
          <rect
            x={75}
            y={20}
            width={7}
            height={16}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentPrimary}
            stroke={ink}
            strokeWidth={lineW}
          />

          {/* Side wall (subtle depth plane on right) */}
          <polygon
            points="78,43 93,48 93,101 78,101"
            fill={palette.isInkSaver ? '#F9FAFB' : palette.accentCream}
            stroke={ink}
            strokeWidth={lineW}
          />

          {/* Main front gable facade */}
          <polygon
            points="35,43 56.5,19 78,43 78,101 35,101"
            fill={palette.cardFill}
            stroke={ink}
            strokeWidth={lineW}
          />

          {/* Snowy roof planes */}
          <polygon
            points="56.5,16 79,43 95,48 72,22"
            fill={palette.snowFill}
            stroke={ink}
            strokeWidth={lineW}
          />
          <path
            d="M 32 45 L 56.5 16 L 81 45"
            fill="none"
            stroke={ink}
            strokeWidth={1.3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 34 45 C 40 39, 49 28, 56.5 20 C 64 28, 72 38, 79 45"
            fill="none"
            stroke={palette.snowFill}
            strokeWidth={2.2}
          />

          {/* Attic Gable Window */}
          <rect
            x={52.5}
            y={33}
            width={8}
            height={10}
            fill={palette.snowFill}
            stroke={ink}
            strokeWidth={fineW}
          />
          <line x1={56.5} y1={33} x2={56.5} y2={43} stroke={ink} strokeWidth={0.5} />
          <line x1={52.5} y1={38} x2={60.5} y2={38} stroke={ink} strokeWidth={0.5} />

          {/* Second Floor Shuttered Windows */}
          {/* Left upper window */}
          <rect x={39} y={53} width={4} height={13} fill={palette.accentSoft} stroke={ink} strokeWidth={0.5} />
          <rect x={43} y={53} width={8} height={13} fill={palette.snowFill} stroke={ink} strokeWidth={fineW} />
          <rect x={51} y={53} width={4} height={13} fill={palette.accentSoft} stroke={ink} strokeWidth={0.5} />
          <line x1={47} y1={53} x2={47} y2={66} stroke={ink} strokeWidth={0.45} />
          <line x1={43} y1={59.5} x2={51} y2={59.5} stroke={ink} strokeWidth={0.45} />

          {/* Right upper window */}
          <rect x={59} y={53} width={4} height={13} fill={palette.accentSoft} stroke={ink} strokeWidth={0.5} />
          <rect x={63} y={53} width={8} height={13} fill={palette.snowFill} stroke={ink} strokeWidth={fineW} />
          <rect x={71} y={53} width={4} height={13} fill={palette.accentSoft} stroke={ink} strokeWidth={0.5} />
          <line x1={67} y1={53} x2={67} y2={66} stroke={ink} strokeWidth={0.45} />
          <line x1={63} y1={59.5} x2={71} y2={59.5} stroke={ink} strokeWidth={0.45} />

          {/* Ground Floor Right Shuttered Window */}
          <rect x={60} y={77} width={3.8} height={13} fill={palette.accentSoft} stroke={ink} strokeWidth={0.5} />
          <rect x={63.8} y={77} width={7.5} height={13} fill={palette.snowFill} stroke={ink} strokeWidth={fineW} />
          <rect x={71.3} y={77} width={3.8} height={13} fill={palette.accentSoft} stroke={ink} strokeWidth={0.5} />
          <line x1={67.5} y1={77} x2={67.5} y2={90} stroke={ink} strokeWidth={0.45} />
          <line x1={63.8} y1={83.5} x2={71.3} y2={83.5} stroke={ink} strokeWidth={0.45} />

          {/* Front Door with Festive Garland Arch & Wreath */}
          <rect
            x={42}
            y={76}
            width={11.5}
            height={25}
            fill={palette.isInkSaver ? '#FFFFFF' : palette.accentPrimary}
            stroke={ink}
            strokeWidth={lineW}
          />
          {/* Door panels */}
          <rect
            x={44}
            y={79}
            width={7.5}
            height={9}
            fill="none"
            stroke={palette.isInkSaver ? ink : palette.cardFill}
            strokeWidth={0.45}
          />
          <rect
            x={44}
            y={90}
            width={7.5}
            height={8.5}
            fill="none"
            stroke={palette.isInkSaver ? ink : palette.cardFill}
            strokeWidth={0.45}
          />
          {/* Festive Evergreen Arch Garland above door */}
          <path
            d="M 39 78 C 42 71, 53 71, 56 78"
            fill="none"
            stroke={palette.foliageDark}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
          <circle cx={42} cy={74} r={1.2} fill={palette.berryFill} />
          <circle cx={47.7} cy={72.5} r={1.3} fill={palette.berryFill} />
          <circle cx={53.5} cy={74} r={1.2} fill={palette.berryFill} />
          {/* Wreath on door */}
          <circle
            cx={47.7}
            cy={83.5}
            r={3.2}
            fill="none"
            stroke={palette.foliageDark}
            strokeWidth={1.8}
          />
          <circle cx={47.7} cy={80.3} r={1.1} fill={palette.berryFill} />

          {/* Side wall small window */}
          <rect x={83.5} y={60} width={5.5} height={11} fill={palette.snowFill} stroke={ink} strokeWidth={0.55} />
          <rect x={83.5} y={80} width={5.5} height={11} fill={palette.snowFill} stroke={ink} strokeWidth={0.55} />

          {/* Left Mini Pine Tree */}
          <path
            d="M 24 73 L 14 91 L 19 91 L 12 103 L 35 103 L 28 91 L 33 91 Z"
            fill={palette.foliageMid}
            stroke={ink}
            strokeWidth={fineW}
          />
          <path d="M 24 75 L 24 104" stroke={ink} strokeWidth={0.6} />
          <circle cx={21} cy={87} r={1.3} fill={palette.berryFill} />
          <circle cx={27} cy={95} r={1.3} fill={palette.berryFill} />
          <circle cx={19} cy={98} r={1.2} fill={palette.accentSoft} />

          {/* Right Mini Pine Tree */}
          <path
            d="M 99 76 L 90 92 L 95 92 L 88 103 L 109 103 L 103 92 L 107 92 Z"
            fill={palette.foliageLight}
            stroke={ink}
            strokeWidth={fineW}
          />
          <path d="M 99 78 L 99 104" stroke={ink} strokeWidth={0.6} />
          <circle cx={96} cy={89} r={1.3} fill={palette.berryFill} />
          <circle cx={102} cy={96} r={1.3} fill={palette.berryFill} />
        </g>
      )}

      {motif === 'minimal' && (
        <g>
          {/* Refined horizontal botanical sprig divider */}
          <path
            d="M 24 60 C 38 59, 49 60, 60 60 C 71 60, 82 59, 96 60"
            fill="none"
            stroke={palette.isInkSaver ? ink : palette.foliageDark}
            strokeWidth={0.85}
            strokeLinecap="round"
          />
          {/* Left leaves */}
          <ellipse cx={36} cy={55.5} rx={6} ry={2.2} transform="rotate(24 36 55.5)" fill={palette.foliageLight} stroke={palette.isInkSaver ? ink : 'none'} strokeWidth={fineW} />
          <ellipse cx={38} cy={64.5} rx={6} ry={2.2} transform="rotate(-24 38 64.5)" fill={palette.foliageMid} stroke={palette.isInkSaver ? ink : 'none'} strokeWidth={fineW} />
          <ellipse cx={48} cy={56.5} rx={5.5} ry={2} transform="rotate(20 48 56.5)" fill={palette.foliageMid} stroke={palette.isInkSaver ? ink : 'none'} strokeWidth={fineW} />
          <ellipse cx={49} cy={63.5} rx={5.5} ry={2} transform="rotate(-20 49 63.5)" fill={palette.foliageLight} stroke={palette.isInkSaver ? ink : 'none'} strokeWidth={fineW} />

          {/* Right leaves */}
          <ellipse cx={84} cy={55.5} rx={6} ry={2.2} transform="rotate(-24 84 55.5)" fill={palette.foliageLight} stroke={palette.isInkSaver ? ink : 'none'} strokeWidth={fineW} />
          <ellipse cx={82} cy={64.5} rx={6} ry={2.2} transform="rotate(24 82 64.5)" fill={palette.foliageMid} stroke={palette.isInkSaver ? ink : 'none'} strokeWidth={fineW} />
          <ellipse cx={72} cy={56.5} rx={5.5} ry={2} transform="rotate(-20 72 56.5)" fill={palette.foliageMid} stroke={palette.isInkSaver ? ink : 'none'} strokeWidth={fineW} />
          <ellipse cx={71} cy={63.5} rx={5.5} ry={2} transform="rotate(20 71 63.5)" fill={palette.foliageLight} stroke={palette.isInkSaver ? ink : 'none'} strokeWidth={fineW} />

          {/* Center holly berry trio */}
          <circle cx={60} cy={58.2} r={2.2} fill={palette.berryFill} />
          <circle cx={57.2} cy={61.8} r={2} fill={palette.berryFill} />
          <circle cx={62.8} cy={61.8} r={2} fill={palette.berryFill} />
        </g>
      )}
    </g>
  );
}

/**
 * Tiny subtle sprig emblem for Page 2 To/From writing backs.
 */
export function MiniBackSprig({
  palette,
  centerX,
  centerY,
  scale = 1,
}: {
  palette: TagVectorPalette;
  centerX: number;
  centerY: number;
  scale?: number;
}) {
  const ink = palette.inkStroke;
  return (
    <g transform={`translate(${centerX.toFixed(2)}, ${centerY.toFixed(2)}) scale(${scale.toFixed(3)})`}>
      <path
        d="M -20 0 C -10 -1, 10 -1, 20 0"
        fill="none"
        stroke={palette.isInkSaver ? ink : palette.foliageDark}
        strokeWidth={0.7}
        strokeLinecap="round"
      />
      <ellipse cx={-11} cy={-3.2} rx={4.2} ry={1.5} transform="rotate(22 -11 -3.2)" fill={palette.foliageLight} />
      <ellipse cx={-10} cy={3.2} rx={4.2} ry={1.5} transform="rotate(-22 -10 3.2)" fill={palette.foliageMid} />
      <ellipse cx={11} cy={-3.2} rx={4.2} ry={1.5} transform="rotate(-22 11 -3.2)" fill={palette.foliageLight} />
      <ellipse cx={10} cy={3.2} rx={4.2} ry={1.5} transform="rotate(22 10 3.2)" fill={palette.foliageMid} />
      <circle cx={0} cy={-1.1} r={1.6} fill={palette.berryFill} />
      <circle cx={-2.2} cy={1.4} r={1.4} fill={palette.berryFill} />
      <circle cx={2.2} cy={1.4} r={1.4} fill={palette.berryFill} />
    </g>
  );
}
