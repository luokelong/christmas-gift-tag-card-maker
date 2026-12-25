import type { MotifId, ThemeId, ThemeOption } from '../types/print';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp charcoal botanical line art on pure white stock',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1F2937]', 'bg-[#9CA3AF]'],
  },
  {
    id: 'blush-pine',
    name: 'Blush & Pine',
    description: 'Soft rose pink, crimson berries & muted sage greenery',
    isPro: true,
    swatchClasses: ['bg-[#EBAAB4]', 'bg-[#C6364D]', 'bg-[#6B8568]'],
  },
  {
    id: 'classic-holly',
    name: 'Classic Holly',
    description: 'Traditional cranberry red, deep evergreen & gold accents',
    isPro: true,
    swatchClasses: ['bg-[#B4232E]', 'bg-[#1F513B]', 'bg-[#C49A45]'],
  },
  {
    id: 'winter-navy',
    name: 'Winter Navy & Gold',
    description: 'Midnight navy, frosted slate blue & warm antique gold',
    isPro: true,
    swatchClasses: ['bg-[#1B3252]', 'bg-[#617E9C]', 'bg-[#B9914C]'],
  },
];

export interface MotifOption {
  id: MotifId;
  label: string;
  shortLabel: string;
  composition: 'text-top' | 'art-top';
}

export const MOTIF_OPTIONS: MotifOption[] = [
  { id: 'tree', label: 'Pine Tree & Gifts', shortLabel: 'Pine Tree', composition: 'text-top' },
  { id: 'ornaments', label: 'Hanging Ornaments', shortLabel: 'Ornaments', composition: 'art-top' },
  { id: 'ribbon-bow', label: 'Festive Ribbon Bow', shortLabel: 'Ribbon Bow', composition: 'art-top' },
  { id: 'greenery-bow', label: 'Greenery Bow', shortLabel: 'Greenery', composition: 'art-top' },
  { id: 'cottage', label: 'Winter Cottage', shortLabel: 'Cottage', composition: 'text-top' },
  { id: 'minimal', label: 'Minimal Sprig', shortLabel: 'Minimal', composition: 'text-top' },
];

export const DEFAULT_MIX_MOTIFS: MotifId[] = [
  'tree',
  'ornaments',
  'ribbon-bow',
  'greenery-bow',
  'cottage',
  'tree',
  'ornaments',
  'greenery-bow',
  'cottage',
];

export interface TagVectorPalette {
  isInkSaver: boolean;
  pageFill: string;
  cardFill: string;
  cardBorderSubtle: string;
  cutStroke: string;
  punchFill: string;
  punchStroke: string;
  inkStroke: string;
  accentPrimary: string;
  accentSoft: string;
  accentCream: string;
  foliageDark: string;
  foliageMid: string;
  foliageLight: string;
  berryFill: string;
  goldAccent: string;
  snowFill: string;
  headingFill: string;
  scriptFill: string;
  signatureFill: string;
  mutedTextFill: string;
  ruleStroke: string;
  sansFont: string;
  serifFont: string;
  metaFont: string;
}

export const TAG_THEME_PALETTES: Record<ThemeId, TagVectorPalette> = {
  'ink-saver': {
    isInkSaver: true,
    pageFill: '#FFFFFF',
    cardFill: '#FFFFFF',
    cardBorderSubtle: '#E2E8F0',
    cutStroke: '#94A3B8',
    punchFill: '#F1F5F9',
    punchStroke: '#94A3B8',
    inkStroke: '#1F2937',
    accentPrimary: '#374151',
    accentSoft: '#F3F4F6',
    accentCream: '#FFFFFF',
    foliageDark: '#4B5563',
    foliageMid: '#E5E7EB',
    foliageLight: '#F9FAFB',
    berryFill: '#1F2937',
    goldAccent: '#6B7280',
    snowFill: '#F8FAFC',
    headingFill: '#111827',
    scriptFill: '#111827',
    signatureFill: '#374151',
    mutedTextFill: '#6B7280',
    ruleStroke: '#CBD5E1',
    sansFont: '"Helvetica", Arial, sans-serif',
    serifFont: '"Times", Georgia, serif',
    metaFont: '"Helvetica", Arial, sans-serif',
  },
  'blush-pine': {
    isInkSaver: false,
    pageFill: '#FFFFFF',
    cardFill: '#FCFBF9',
    cardBorderSubtle: '#E7E2DA',
    cutStroke: '#B8B0A6',
    punchFill: '#E5E1DB',
    punchStroke: '#A8A095',
    inkStroke: '#2E2A28',
    accentPrimary: '#C6364D',
    accentSoft: '#EBAAB4',
    accentCream: '#EFE7DC',
    foliageDark: '#4E6E52',
    foliageMid: '#7B9679',
    foliageLight: '#A8BC9B',
    berryFill: '#C6364D',
    goldAccent: '#B8965A',
    snowFill: '#E9EEF2',
    headingFill: '#2E2A28',
    scriptFill: '#24201E',
    signatureFill: '#5C554F',
    mutedTextFill: '#7C736B',
    ruleStroke: '#D6CEC4',
    sansFont: '"Times", Georgia, serif',
    serifFont: '"Times", Georgia, serif',
    metaFont: '"Helvetica", Arial, sans-serif',
  },
  'classic-holly': {
    isInkSaver: false,
    pageFill: '#FFFFFF',
    cardFill: '#FFFFFF',
    cardBorderSubtle: '#E5DFD7',
    cutStroke: '#A8A29E',
    punchFill: '#E7E5E4',
    punchStroke: '#A8A29E',
    inkStroke: '#262220',
    accentPrimary: '#B4232E',
    accentSoft: '#DF8B86',
    accentCream: '#F4EDE1',
    foliageDark: '#1F513B',
    foliageMid: '#3C7557',
    foliageLight: '#7DA88A',
    berryFill: '#C82333',
    goldAccent: '#C49A45',
    snowFill: '#EDF2F4',
    headingFill: '#1F513B',
    scriptFill: '#B4232E',
    signatureFill: '#47423E',
    mutedTextFill: '#78716C',
    ruleStroke: '#D6D3D1',
    sansFont: '"Times", Georgia, serif',
    serifFont: '"Times", Georgia, serif',
    metaFont: '"Helvetica", Arial, sans-serif',
  },
  'winter-navy': {
    isInkSaver: false,
    pageFill: '#FFFFFF',
    cardFill: '#FAF9F6',
    cardBorderSubtle: '#DCE2EB',
    cutStroke: '#94A3B8',
    punchFill: '#E2E8F0',
    punchStroke: '#94A3B8',
    inkStroke: '#1B3252',
    accentPrimary: '#B9914C',
    accentSoft: '#C5D3E3',
    accentCream: '#F1EBDF',
    foliageDark: '#234166',
    foliageMid: '#587699',
    foliageLight: '#9AB2CB',
    berryFill: '#9E3A47',
    goldAccent: '#C9A258',
    snowFill: '#E7EEF5',
    headingFill: '#1B3252',
    scriptFill: '#1B3252',
    signatureFill: '#445873',
    mutedTextFill: '#64748B',
    ruleStroke: '#CBD5E1',
    sansFont: '"Times", Georgia, serif',
    serifFont: '"Times", Georgia, serif',
    metaFont: '"Helvetica", Arial, sans-serif',
  },
};
