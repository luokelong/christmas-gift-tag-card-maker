export type PaperSize = 'letter' | 'a4';

export interface PaperConfig {
  id: PaperSize;
  shortLabel: string;
  label: string;
  widthPt: number;
  heightPt: number;
  marginPt: number;
}

export type ThemeId = 'ink-saver' | 'blush-pine' | 'classic-holly' | 'winter-navy';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  isPro: boolean;
  swatchClasses: [string, string, string];
}

export type LayoutDensity = '6-up' | '9-up';

export type CutGuideStyle = 'dashed' | 'crops' | 'none';

export type MotifId =
  | 'tree'
  | 'ornaments'
  | 'ribbon-bow'
  | 'greenery-bow'
  | 'cottage'
  | 'minimal';

export interface CardSlotConfig {
  motif: MotifId;
  recipient: string;
  customGreeting: string;
  customSender: string;
}

export interface GiftCardFormState extends Record<string, unknown> {
  paperSize: PaperSize;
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
}

export type HostTier = 'free' | 'pro';

export interface HostContext {
  tier: HostTier;
  remainingQuota: number;
}

export interface ExportMeta {
  pageSize: PaperSize;
  widthPt: number;
  heightPt: number;
  filename: string;
  isProTheme: boolean;
  requestId?: string;
}

export interface ExportPayload extends ExportMeta {
  requestId: string;
  svgs: string[];
}

export type ExportMode = 'ios' | 'android' | 'iframe' | 'standalone';

export interface ExportResult {
  mode: ExportMode;
  requestId: string;
  pageCount: number;
  totalBytes: number;
  payload: ExportPayload;
}

export type ExportCompleteStatus = 'success' | 'error' | 'cancelled';

export interface ExportCompleteEvent {
  requestId?: string;
  status: ExportCompleteStatus;
  message?: string;
}

export interface ToastNotice {
  id: number;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'error';
}
