import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { GiftTagCanvas } from './components/GiftTagCanvas';
import {
  DEFAULT_MIX_MOTIFS,
  MOTIF_OPTIONS,
  THEME_OPTIONS,
} from './components/giftTagThemes';
import type {
  CardSlotConfig,
  CutGuideStyle,
  GiftCardFormState,
  HostContext,
  HostTier,
  LayoutDensity,
  MotifId,
  PaperSize,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const TOOL_SLUG = 'christmas-gift-tag-card-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_MOTIF_IDS = new Set<MotifId>(MOTIF_OPTIONS.map((option) => option.id));
const VALID_CUT_STYLES = new Set<CutGuideStyle>(['dashed', 'crops', 'none']);

function createDefaultCards(): CardSlotConfig[] {
  return DEFAULT_MIX_MOTIFS.map((motif) => ({
    motif,
    recipient: '',
    customGreeting: '',
    customSender: '',
  }));
}

const DEFAULT_FORM_STATE: GiftCardFormState = {
  paperSize: 'letter',
  layoutDensity: '6-up',
  themeId: 'ink-saver',
  globalTopGreeting: 'MERRY',
  globalMainGreeting: 'Christmas',
  globalClosing: 'WITH LOVE,',
  globalSender: 'THE HARRISON FAMILY',
  showPunchHole: true,
  cutGuideStyle: 'dashed',
  includeBackSheet: false,
  cards: createDefaultCards(),
};

function sanitizeCardSlot(raw: unknown, fallback: CardSlotConfig): CardSlotConfig {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...fallback };
  }
  const obj = raw as Record<string, unknown>;
  const motif: MotifId =
    typeof obj.motif === 'string' && VALID_MOTIF_IDS.has(obj.motif as MotifId)
      ? (obj.motif as MotifId)
      : fallback.motif;
  const recipient =
    typeof obj.recipient === 'string' ? obj.recipient.slice(0, 28) : fallback.recipient;
  const customGreeting =
    typeof obj.customGreeting === 'string'
      ? obj.customGreeting.slice(0, 28)
      : fallback.customGreeting;
  const customSender =
    typeof obj.customSender === 'string'
      ? obj.customSender.slice(0, 36)
      : fallback.customSender;

  return { motif, recipient, customGreeting, customSender };
}

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: GiftCardFormState
): GiftCardFormState {
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const layoutDensity: LayoutDensity =
    raw.layoutDensity === '6-up' || raw.layoutDensity === '9-up'
      ? raw.layoutDensity
      : defaults.layoutDensity;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;
  const globalTopGreeting =
    typeof raw.globalTopGreeting === 'string'
      ? raw.globalTopGreeting.slice(0, 24)
      : defaults.globalTopGreeting;
  const globalMainGreeting =
    typeof raw.globalMainGreeting === 'string'
      ? raw.globalMainGreeting.slice(0, 28)
      : defaults.globalMainGreeting;
  const globalClosing =
    typeof raw.globalClosing === 'string'
      ? raw.globalClosing.slice(0, 30)
      : defaults.globalClosing;
  const globalSender =
    typeof raw.globalSender === 'string'
      ? raw.globalSender.slice(0, 36)
      : defaults.globalSender;
  const showPunchHole =
    typeof raw.showPunchHole === 'boolean' ? raw.showPunchHole : defaults.showPunchHole;
  const cutGuideStyle: CutGuideStyle =
    typeof raw.cutGuideStyle === 'string' &&
    VALID_CUT_STYLES.has(raw.cutGuideStyle as CutGuideStyle)
      ? (raw.cutGuideStyle as CutGuideStyle)
      : defaults.cutGuideStyle;
  const includeBackSheet =
    typeof raw.includeBackSheet === 'boolean'
      ? raw.includeBackSheet
      : defaults.includeBackSheet;

  const rawCards = Array.isArray(raw.cards) ? raw.cards : [];
  const cards = defaults.cards.map((fallback, idx) =>
    sanitizeCardSlot(rawCards[idx], fallback)
  );

  return {
    paperSize,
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
  };
}

function toSafeFilename(sender: string, mainGreeting: string): string {
  const source = sender.trim() || mainGreeting.trim();
  const slug = source
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 44);
  return `${slug ? `${slug}-gift-tags` : TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    paperSize,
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
  } = formState;

  const activeCardCount = layoutDensity === '6-up' ? 6 : 9;
  const pageCount = includeBackSheet ? 2 : 1;

  const [selectedCardIndex, setSelectedCardIndex] = useState<number>(0);
  const clampedSelectedIndex = Math.min(selectedCardIndex, activeCardCount - 1);
  const selectedCard = cards[clampedSelectedIndex] ?? cards[0];

  const updateFormField = useCallback(
    <K extends keyof GiftCardFormState>(field: K, value: GiftCardFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const updateSelectedCardField = useCallback(
    <K extends keyof CardSlotConfig>(field: K, value: CardSlotConfig[K]) => {
      setFormState((prev) => {
        const idx = Math.min(clampedSelectedIndex, prev.cards.length - 1);
        const current = prev.cards[idx];
        if (!current || current[field] === value) {
          return prev;
        }
        const nextCards = prev.cards.slice();
        nextCards[idx] = { ...current, [field]: value };
        return { ...prev, cards: nextCards };
      });
    },
    [clampedSelectedIndex, setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState({
      ...DEFAULT_FORM_STATE,
      cards: createDefaultCards(),
    });
    setSelectedCardIndex(0);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored default greetings, 6-up mixed motifs, US Letter size, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const handleMixAllMotifs = useCallback(() => {
    setFormState((prev) => ({
      ...prev,
      cards: prev.cards.map((card, idx) => ({
        ...card,
        motif: DEFAULT_MIX_MOTIFS[idx % DEFAULT_MIX_MOTIFS.length],
      })),
    }));
    showToast({
      tone: 'info',
      title: 'Mixed botanical set applied',
      detail: 'Assigned all 5 festive holiday motifs across your gift tag sheet.',
    });
  }, [setFormState, showToast]);

  const handleApplyMotifToAll = useCallback(() => {
    const activeMotif = selectedCard.motif;
    const motifLabel =
      MOTIF_OPTIONS.find((m) => m.id === activeMotif)?.label ?? 'selected motif';
    setFormState((prev) => ({
      ...prev,
      cards: prev.cards.map((card) => ({
        ...card,
        motif: activeMotif,
      })),
    }));
    showToast({
      tone: 'info',
      title: 'Applied to all cards',
      detail: `All cards on the sheet now use ${motifLabel}.`,
    });
  }, [selectedCard.motif, setFormState, showToast]);

  const handleClearCardOverrides = useCallback(() => {
    setFormState((prev) => {
      const idx = Math.min(clampedSelectedIndex, prev.cards.length - 1);
      const nextCards = prev.cards.slice();
      nextCards[idx] = {
        ...nextCards[idx],
        recipient: '',
        customGreeting: '',
        customSender: '',
      };
      return { ...prev, cards: nextCards };
    });
  }, [clampedSelectedIndex, setFormState]);

  const handleSelectCardFromCanvas = useCallback((cardIndex: number) => {
    setSelectedCardIndex(cardIndex);
  }, []);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const hasSelectedCardOverrides = Boolean(
    selectedCard.recipient.trim() ||
      selectedCard.customGreeting.trim() ||
      selectedCard.customSender.trim()
  );

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(globalSender, globalMainGreeting);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Sheet Copy & Layout */}
      <section aria-labelledby="section-copy-layout" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-copy-layout" className="text-xs font-semibold text-slate-900">
            1. Sheet Copy &amp; Layout
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Layout Density Selector */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Cards Per Sheet</span>
          <div
            role="group"
            aria-label="Cards per sheet"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {(
              [
                { id: '6-up', label: '6 Tall Tags (3 × 2)' },
                { id: '9-up', label: '9 Classic Tags (3 × 3)' },
              ] as const
            ).map((opt) => {
              const active = layoutDensity === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFormField('layoutDensity', opt.id)}
                  className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-medium font-tabular whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Global Top & Display Greetings */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <label htmlFor="global-top-greeting" className="text-xs font-medium text-slate-700">
                Top Line
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {globalTopGreeting.length}/24
              </span>
            </div>
            <input
              id="global-top-greeting"
              type="text"
              value={globalTopGreeting}
              maxLength={24}
              onChange={(e) => updateFormField('globalTopGreeting', e.target.value)}
              placeholder="MERRY"
              className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <label htmlFor="global-main-greeting" className="text-xs font-medium text-slate-700">
                Display Greeting
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {globalMainGreeting.length}/28
              </span>
            </div>
            <input
              id="global-main-greeting"
              type="text"
              value={globalMainGreeting}
              maxLength={28}
              onChange={(e) => updateFormField('globalMainGreeting', e.target.value)}
              placeholder="Christmas"
              className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Closing Line */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="global-closing" className="text-xs font-medium text-slate-700">
              Closing Line
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {globalClosing.length}/30
            </span>
          </div>
          <input
            id="global-closing"
            type="text"
            value={globalClosing}
            maxLength={30}
            onChange={(e) => updateFormField('globalClosing', e.target.value)}
            placeholder="WITH LOVE,"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        {/* Global Sender / Family Name */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="global-sender" className="text-xs font-medium text-slate-700">
              From / Family Name
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {globalSender.length}/36
            </span>
          </div>
          <input
            id="global-sender"
            type="text"
            value={globalSender}
            maxLength={36}
            onChange={(e) => updateFormField('globalSender', e.target.value)}
            placeholder="THE HARRISON FAMILY"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Tag Finishing & Back Side */}
      <section aria-labelledby="section-finishing" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-finishing" className="text-xs font-semibold text-slate-900">
            2. Tag Finishing &amp; Back Side
          </h2>
          <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
            {pageCount === 2 ? '2 pages · Duplex' : '1 page'}
          </span>
        </div>

        {/* Cut Guide Style */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Cut Guides</span>
          <div
            role="group"
            aria-label="Cut guide style"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {(
              [
                { id: 'dashed', label: 'Dashed' },
                { id: 'crops', label: 'Crop Marks' },
                { id: 'none', label: 'None' },
              ] as const
            ).map((opt) => {
              const active = cutGuideStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFormField('cutGuideStyle', opt.id)}
                  className={`min-h-[34px] px-2 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Toggle Rows */}
        <div className="space-y-2">
          <label className="flex items-center justify-between gap-3 py-1.5 cursor-pointer select-none">
            <div className="min-w-0">
              <span className="text-xs font-medium text-slate-800 block">
                Top Punch Hole Guide
              </span>
              <span className="text-[11px] text-slate-500 block leading-snug">
                Centered circle marker for ribbon or baker&rsquo;s twine
              </span>
            </div>
            <input
              type="checkbox"
              checked={showPunchHole}
              onChange={(e) => updateFormField('showPunchHole', e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-slate-900 accent-slate-900 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-slate-900"
            />
          </label>

          <label className="flex items-center justify-between gap-3 py-1.5 cursor-pointer select-none">
            <div className="min-w-0">
              <span className="text-xs font-medium text-slate-800 block">
                Include To/From Back Sheet (Page 2)
              </span>
              <span className="text-[11px] text-slate-500 block leading-snug">
                Mirrored writing lines aligned for double-sided printing
              </span>
            </div>
            <input
              type="checkbox"
              checked={includeBackSheet}
              onChange={(e) => updateFormField('includeBackSheet', e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-slate-900 accent-slate-900 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-slate-900"
            />
          </label>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Individual Cards (Slot-by-Slot Overrides) */}
      <section aria-labelledby="section-individual-cards" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-individual-cards" className="text-xs font-semibold text-slate-900">
            3. Individual Cards
          </h2>
          <div className="flex items-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={handleMixAllMotifs}
              className="font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
            >
              Mix All 5
            </button>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <button
              type="button"
              onClick={handleApplyMotifToAll}
              className="font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
            >
              Sync Motif
            </button>
          </div>
        </div>

        {/* 3-Column Sheet Slot Map */}
        <div
          role="group"
          aria-label="Select card slot to edit"
          className="grid grid-cols-3 gap-1.5"
        >
          {Array.from({ length: activeCardCount }, (_, idx) => {
            const slot = cards[idx];
            const isSelected = clampedSelectedIndex === idx;
            const motifShort =
              MOTIF_OPTIONS.find((m) => m.id === slot.motif)?.shortLabel ?? 'Tag';
            const hasOverride = Boolean(
              slot.recipient.trim() ||
                slot.customGreeting.trim() ||
                slot.customSender.trim()
            );

            return (
              <button
                key={idx}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedCardIndex(idx)}
                className={`min-h-[42px] px-2 py-1.5 rounded-xl border text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-semibold font-tabular leading-tight">
                  <span>Card {idx + 1}</span>
                  {hasOverride ? (
                    <span
                      className={`text-[10px] font-normal ${
                        isSelected ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      Custom
                    </span>
                  ) : null}
                </div>
                <div
                  className={`text-[11px] truncate mt-0.5 leading-tight ${
                    isSelected ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {slot.recipient.trim() || motifShort}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Card Fields */}
        <div className="pt-2 space-y-3 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800 font-tabular">
              Editing Card {clampedSelectedIndex + 1} of {activeCardCount}
            </span>
            {hasSelectedCardOverrides ? (
              <button
                type="button"
                onClick={handleClearCardOverrides}
                className="text-[11px] font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
              >
                Clear text overrides
              </button>
            ) : (
              <span className="text-[11px] text-slate-400">Using sheet defaults</span>
            )}
          </div>

          {/* Motif Picker */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-slate-700 block">
              Illustration Motif
            </span>
            <div
              role="group"
              aria-label={`Illustration motif for card ${clampedSelectedIndex + 1}`}
              className="grid grid-cols-3 gap-1.5"
            >
              {MOTIF_OPTIONS.map((option) => {
                const isSelected = selectedCard.motif === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => updateSelectedCardField('motif', option.id)}
                    className={`min-h-[34px] px-2 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap truncate transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                      isSelected
                        ? 'border-slate-900 bg-slate-100 text-slate-900 font-semibold'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {option.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Per-Card Recipient */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="card-recipient" className="text-xs font-medium text-slate-700">
                To / Recipient (Optional)
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {selectedCard.recipient.length}/28
              </span>
            </div>
            <input
              id="card-recipient"
              type="text"
              value={selectedCard.recipient}
              maxLength={28}
              onChange={(e) => updateSelectedCardField('recipient', e.target.value)}
              placeholder="e.g., Sarah &amp; Liam"
              className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>

          {/* Per-Card Custom Greeting & Custom Sender */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <label htmlFor="card-greeting" className="text-xs font-medium text-slate-700">
                  Custom Greeting
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {selectedCard.customGreeting.length}/28
                </span>
              </div>
              <input
                id="card-greeting"
                type="text"
                value={selectedCard.customGreeting}
                maxLength={28}
                onChange={(e) => updateSelectedCardField('customGreeting', e.target.value)}
                placeholder={globalMainGreeting || 'Christmas'}
                className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <label htmlFor="card-sender" className="text-xs font-medium text-slate-700">
                  Custom From
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {selectedCard.customSender.length}/36
                </span>
              </div>
              <input
                id="card-sender"
                type="text"
                value={selectedCard.customSender}
                maxLength={36}
                onChange={(e) => updateSelectedCardField('customSender', e.target.value)}
                placeholder={globalSender || 'THE HARRISON FAMILY'}
                className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            4. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Cardstock Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 65–110 lb (176–300 gsm) matte cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; in your PDF viewer so every gift tag keeps crisp
          proportions and stays safely inside the 36 pt printer margin.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Double-Sided Back Sheet
          </strong>
          When printing Page 2 (To/From backs), choose &ldquo;Flip on Long Edge&rdquo; in your
          printer dialog so mirrored backs line up behind each front card.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Trim &amp; Punch Finishing
          </strong>
          Cut cleanly along dashed guides or corner crop marks with a paper trimmer, then punch
          the top circle marker with a 1/8–1/4 in hole punch for twine or velvet ribbon.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Christmas Gift Tag & Card Maker"
      toolSubtitle="Customize layouts, festive motifs, greetings & To/From backs"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <GiftTagCanvas
          paper={paper}
          layoutDensity={layoutDensity}
          themeId={themeId}
          globalTopGreeting={globalTopGreeting}
          globalMainGreeting={globalMainGreeting}
          globalClosing={globalClosing}
          globalSender={globalSender}
          showPunchHole={showPunchHole}
          cutGuideStyle={cutGuideStyle}
          includeBackSheet={includeBackSheet}
          cards={cards}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onSelectCard={handleSelectCardFromCanvas}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
