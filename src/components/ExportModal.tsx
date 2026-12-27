import React, { useState, useEffect } from 'react';
import {
  X, Copy, Check, Download, Share2, Layers, FileText,
  Sparkles, CheckCircle2, Globe, Link2, AlertTriangle,
  ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Loader2,
  Images, LayoutGrid, Smartphone, Palette, SlidersHorizontal, RotateCcw,
  AlignLeft, AlignCenter, AlignRight, Maximize2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PostData, ArtifactRecord } from '../types';
import {
  generateLinkedInText,
  generateXThread,
  generateEmbedHtml,
  detectMarkdownSyntax
} from '../utils/formatters';
import {
  generateLinkedInCarouselPdf,
  renderLinkedInCarouselSlides,
  renderXCarouselSlides,
  downloadXCarouselZip,
  downloadSingleCarouselSlide,
  CarouselSlide,
  CarouselAspect,
  CarouselThemeId,
  CarouselHorizontalAlign,
  CarouselVerticalAlign,
  CarouselFontFamily,
  CarouselStyleOptions,
  CAROUSEL_THEMES,
  FRAME_BORDER_PRESETS,
  FrameBorderColorId,
  DEFAULT_CAROUSEL_STYLE,
  loadSavedCarouselStyle,
  saveCarouselStyle,
  resolveFrameBorderColors,
  computeBestFitCarouselFontSizes
} from '../utils/pdfGenerator';

interface ExportModalProps {
  post: PostData;
  isOpen: boolean;
  onClose: () => void;
  onRecordArtifact?: (artifact: ArtifactRecord) => void;
  onOpenPublishLink?: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  post,
  isOpen,
  onClose,
  onRecordArtifact,
  onOpenPublishLink,
}) => {
  const [activeTab, setActiveTab] = useState<'carousels' | 'text' | 'embeds'>('carousels');
  const [carouselPlatform, setCarouselPlatform] = useState<'linkedin' | 'x'>('linkedin');
  const [textPlatform, setTextPlatform] = useState<'linkedin' | 'x'>('linkedin');

  const [includeFold, setIncludeFold] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isGeneratingZip, setIsGeneratingZip] = useState(false);
  const [xAspect, setXAspect] = useState<CarouselAspect>('4:5');
  const [xPreviewMode, setXPreviewMode] = useState<'swipe' | 'grid'>('swipe');

  const [previewSlides, setPreviewSlides] = useState<CarouselSlide[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const [carouselStyle, setCarouselStyle] = useState<CarouselStyleOptions>(() =>
    loadSavedCarouselStyle()
  );
  const [showStyleCustomizer, setShowStyleCustomizer] = useState(true);

  const updateCarouselStyle = (partial: Partial<CarouselStyleOptions>) => {
    setCarouselStyle((prev) => {
      const next = { ...prev, ...partial };
      saveCarouselStyle(next);
      return next;
    });
  };

  const handleFitText = (target: 'both' | 'polished' | 'raw' = 'both') => {
    const fitted = computeBestFitCarouselFontSizes(post, {
      platform: carouselPlatform,
      aspect: carouselPlatform === 'x' ? xAspect : '4:5',
      style: carouselStyle,
    });
    if (target === 'polished') {
      updateCarouselStyle({ polishedFontSize: fitted.polishedFontSize });
    } else if (target === 'raw') {
      updateCarouselStyle({ rawFontSize: fitted.rawFontSize });
    } else {
      updateCarouselStyle({
        polishedFontSize: fitted.polishedFontSize,
        rawFontSize: fitted.rawFontSize,
      });
    }
  };

  // Render live carousel preview whenever modal is open on the Carousels tab
  useEffect(() => {
    if (!isOpen || activeTab !== 'carousels') return;

    let cancelled = false;
    setPreviewLoading(true);
    setPreviewError('');

    const renderPromise =
      carouselPlatform === 'x'
        ? renderXCarouselSlides(post, xAspect, carouselStyle)
        : renderLinkedInCarouselSlides(post, carouselStyle);

    renderPromise
      .then((slides) => {
        if (cancelled) return;
        setPreviewSlides(slides);
        setActiveSlideIndex((prev) => (prev < slides.length ? prev : 0));
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Carousel preview error:', err);
        setPreviewError('Failed to render carousel preview.');
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, activeTab, carouselPlatform, post, xAspect, carouselStyle]);

  if (!isOpen) return null;

  const triggerConfetti = () => {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 }
    });
  };

  const copyToClipboard = (
    text: string,
    key: string,
    artifactType: ArtifactRecord['type'],
    artifactLabel: string
  ) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    onRecordArtifact?.({
      type: artifactType,
      label: artifactLabel,
      generatedAt: new Date().toISOString(),
    });
    triggerConfetti();
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      await generateLinkedInCarouselPdf(
        post,
        previewSlides.length > 0 ? previewSlides : undefined,
        carouselStyle
      );
      const themeName = CAROUSEL_THEMES[carouselStyle.themeId]?.name || 'Editorial Paper';
      onRecordArtifact?.({
        type: 'linkedin-pdf',
        label: `LinkedIn PDF Carousel (${previewSlides.length || 2} slides, ${themeName})`,
        generatedAt: new Date().toISOString(),
      });
      triggerConfetti();
    } catch (err) {
      console.error('Failed to generate PDF', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleDownloadXZip = async () => {
    try {
      setIsGeneratingZip(true);
      const slides = await downloadXCarouselZip(
        post,
        previewSlides.length > 0 ? previewSlides : undefined,
        xAspect,
        carouselStyle
      );
      const dims = xAspect === '1:1' ? '1080x1080' : '1080x1350';
      const themeName = CAROUSEL_THEMES[carouselStyle.themeId]?.name || 'Editorial Paper';
      onRecordArtifact?.({
        type: 'x-image-carousel',
        label: `X 2-Image Carousel (${slides.length} PNGs, ${dims}, ${themeName})`,
        generatedAt: new Date().toISOString(),
      });
      triggerConfetti();
    } catch (err) {
      console.error('Failed to generate X image carousel ZIP', err);
    } finally {
      setIsGeneratingZip(false);
    }
  };

  const handleDownloadSingleXSlide = () => {
    const slide = previewSlides[activeSlideIndex];
    if (!slide) return;
    downloadSingleCarouselSlide(slide, post.id);
    const dims = xAspect === '1:1' ? '1080x1080' : '1080x1350';
    onRecordArtifact?.({
      type: 'x-image-carousel',
      label: `X Image Slide ${slide.pageNumber}/${previewSlides.length} (${dims} PNG)`,
      generatedAt: new Date().toISOString(),
    });
    triggerConfetti();
  };

  const linkedInText = generateLinkedInText(post, includeFold);
  const xThread = generateXThread(post);
  const embedCode = generateEmbedHtml(post);
  const linkedInMarkdownFound = detectMarkdownSyntax(linkedInText);
  const xMarkdownFound = detectMarkdownSyntax(`${xThread.tweet1}\n${xThread.reply}`);
  const isCustomStyleModified =
    JSON.stringify(carouselStyle) !== JSON.stringify(DEFAULT_CAROUSEL_STYLE);

  const includeToggleItems: Array<{
    key: keyof Pick<
      CarouselStyleOptions,
      'showAuthorHeader' | 'showTitle' | 'showTags' | 'showRawMetadata' | 'showTopSwitchBar' | 'showSwipeButton'
    >;
    label: string;
  }> = [
    { key: 'showAuthorHeader', label: 'Author Card' },
    { key: 'showTitle', label: 'Title' },
    { key: 'showTags', label: 'Tags' },
    { key: 'showRawMetadata', label: 'Date & Context' },
    { key: 'showTopSwitchBar', label: 'Top Toggle Bar' },
    { key: 'showSwipeButton', label: 'Swipe Button' },
  ];

  const lookToggleItems: Array<{
    key: keyof Pick<
      CarouselStyleOptions,
      'addBorder' | 'portraitEffect' | 'showLeftAccentStripe' | 'cardShadow'
    >;
    label: string;
  }> = [
    { key: 'addBorder', label: 'Add Border' },
    { key: 'portraitEffect', label: 'Portrait Effect' },
    { key: 'showLeftAccentStripe', label: 'Accent Stripe' },
    { key: 'cardShadow', label: 'Card Shadow' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-stone-950/60 backdrop-blur-sm animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="w-full max-w-2xl bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-stone-200 flex items-center justify-between gap-2 bg-[#F4F1EA]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-teal-700 text-white shrink-0">
              <Share2 className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 id="export-modal-title" className="font-bold text-sm sm:text-base text-stone-900 truncate">
                Manual Post
              </h3>
              <p className="text-[11px] sm:text-xs text-stone-600 truncate">
                Download visual carousels, copy social text, or grab interactive embeds
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Manual Post modal"
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-200/70 transition shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* 3-Tab Switcher: Carousels | Text | Embeds */}
        <div className="px-4 sm:px-6 py-2.5 bg-[#FCFBF8] border-b border-stone-200">
          <div
            role="tablist"
            aria-label="Export category"
            className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F4F1EA] border border-stone-200"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'carousels'}
              onClick={() => setActiveTab('carousels')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition ${
                activeTab === 'carousels'
                  ? 'bg-white text-amber-900 shadow-sm border border-amber-200'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Images className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Carousels</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'text'}
              onClick={() => setActiveTab('text')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition ${
                activeTab === 'text'
                  ? 'bg-white text-stone-900 shadow-sm border border-stone-300'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Text</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'embeds'}
              onClick={() => setActiveTab('embeds')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition ${
                activeTab === 'embeds'
                  ? 'bg-white text-teal-800 shadow-sm border border-teal-200'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Embeds</span>
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {/* ================================================================= */}
          {/* TAB 1: CAROUSELS (LinkedIn PDF Carousel + X 2-Image PNG Carousel) */}
          {/* ================================================================= */}
          {activeTab === 'carousels' && (
            <div className="space-y-3">
              {/* Sub-switcher: LinkedIn PDF vs X 2-Image */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#FCFBF8] border border-stone-200">
                <button
                  type="button"
                  onClick={() => {
                    setCarouselPlatform('linkedin');
                    setActiveSlideIndex(0);
                  }}
                  className={`flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg text-xs font-semibold transition ${
                    carouselPlatform === 'linkedin'
                      ? 'bg-amber-500 text-stone-950 font-bold shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <span className="w-4 h-4 rounded bg-linkedin-blue text-white font-bold text-[9px] flex items-center justify-center">
                    in
                  </span>
                  <span>LinkedIn PDF Carousel</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCarouselPlatform('x');
                    setActiveSlideIndex(0);
                  }}
                  className={`flex items-center justify-center gap-2 py-1.5 px-3 rounded-lg text-xs font-semibold transition ${
                    carouselPlatform === 'x'
                      ? 'bg-stone-900 text-white font-bold shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <span className="font-bold">𝕏</span>
                  <span>X 2-Image Carousel</span>
                </button>
              </div>

              {/* LIVE PREVIEW + ATTACHED BOTTOM THEME/LOOK CUSTOMIZER */}
              <div className="rounded-2xl border border-stone-200 bg-[#F4F1EA] p-3 sm:p-3.5 space-y-2.5">
                {/* Preview Top Bar: Slide Pills + X Ratio/Mode Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap min-w-0 scroll-strip-x [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                    {previewSlides.map((slide, idx) => (
                      <button
                        key={slide.pageNumber}
                        type="button"
                        onClick={() => {
                          setActiveSlideIndex(idx);
                          if (carouselPlatform === 'x') setXPreviewMode('swipe');
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition border whitespace-nowrap shrink-0 ${
                          activeSlideIndex === idx && (carouselPlatform === 'linkedin' || xPreviewMode === 'swipe')
                            ? slide.kind === 'polished'
                              ? 'bg-teal-700 text-white border-teal-700 shadow-sm'
                              : 'bg-amber-700 text-white border-amber-700 shadow-sm'
                            : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        {slide.pageNumber}. {slide.label}
                      </button>
                    ))}
                  </div>

                  {carouselPlatform === 'linkedin' ? (
                    <span className="text-[11px] font-mono text-stone-500 shrink-0">
                      4:5 • 1080×1350 • {previewSlides.length || 2} slides
                    </span>
                  ) : (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="inline-flex p-0.5 rounded-lg bg-white border border-stone-200">
                        {(['4:5', '1:1'] as const).map((ratio) => (
                          <button
                            key={ratio}
                            type="button"
                            onClick={() => setXAspect(ratio)}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition ${
                              xAspect === ratio
                                ? 'bg-stone-900 text-white'
                                : 'text-stone-600 hover:text-stone-900'
                            }`}
                          >
                            {ratio}
                          </button>
                        ))}
                      </div>
                      <div className="inline-flex p-0.5 rounded-lg bg-white border border-stone-200">
                        <button
                          type="button"
                          onClick={() => setXPreviewMode('swipe')}
                          title="Swipe viewer"
                          aria-label="Swipe viewer"
                          className={`p-1 rounded-md transition ${
                            xPreviewMode === 'swipe'
                              ? 'bg-stone-900 text-white'
                              : 'text-stone-600 hover:text-stone-900'
                          }`}
                        >
                          <Smartphone className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setXPreviewMode('grid')}
                          title="2-Image feed grid"
                          aria-label="2-Image feed grid"
                          className={`p-1 rounded-md transition ${
                            xPreviewMode === 'grid'
                              ? 'bg-stone-900 text-white'
                              : 'text-stone-600 hover:text-stone-900'
                          }`}
                        >
                          <LayoutGrid className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Preview Canvas */}
                {previewLoading && previewSlides.length === 0 ? (
                  <div
                    className={`${
                      carouselPlatform === 'x' && xAspect === '1:1' ? 'aspect-square' : 'aspect-[4/5]'
                    } max-w-[270px] sm:max-w-[300px] mx-auto rounded-xl bg-white border border-stone-200 flex flex-col items-center justify-center gap-2 text-xs text-stone-500`}
                  >
                    <Loader2 className="w-6 h-6 animate-spin text-teal-700" aria-hidden="true" />
                    <span>Rendering slide preview...</span>
                  </div>
                ) : previewError ? (
                  <div className="p-5 text-center text-xs text-red-700 bg-red-50 rounded-xl border border-red-200">
                    {previewError}
                  </div>
                ) : previewSlides.length > 0 ? (
                  carouselPlatform === 'x' && xPreviewMode === 'grid' ? (
                    <div className="max-w-[420px] mx-auto bg-black rounded-2xl p-2.5 border border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
                        <span>2-Image Feed Grid (~7:8 slots)</span>
                        <span>Click slide to inspect</span>
                      </div>
                      <div className="grid grid-cols-2 gap-0.5 rounded-xl overflow-hidden border border-slate-800">
                        {previewSlides.slice(0, 2).map((slide, idx) => (
                          <button
                            key={slide.pageNumber}
                            type="button"
                            onClick={() => {
                              setActiveSlideIndex(idx);
                              setXPreviewMode('swipe');
                            }}
                            className="aspect-[7/8] overflow-hidden bg-stone-100 block"
                          >
                            <img src={slide.dataUrl} alt={slide.label} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="relative flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlideIndex((prev) =>
                            prev === 0 ? previewSlides.length - 1 : prev - 1
                          )
                        }
                        aria-label="Previous carousel slide"
                        className="h-8 w-8 rounded-full bg-white border border-stone-300 shadow-sm text-stone-700 hover:text-stone-950 hover:bg-stone-50 inline-flex items-center justify-center shrink-0 transition"
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <div className="w-full max-w-[260px] sm:max-w-[300px] rounded-xl overflow-hidden border border-stone-300 shadow-md bg-white relative">
                        <img
                          src={previewSlides[activeSlideIndex]?.dataUrl}
                          alt={`Carousel Slide ${activeSlideIndex + 1}: ${previewSlides[activeSlideIndex]?.label}`}
                          className={`w-full h-auto block transition-opacity duration-150 ${
                            previewLoading ? 'opacity-75' : 'opacity-100'
                          }`}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setActiveSlideIndex((prev) =>
                            prev === previewSlides.length - 1 ? 0 : prev + 1
                          )
                        }
                        aria-label="Next carousel slide"
                        className="h-8 w-8 rounded-full bg-white border border-stone-300 shadow-sm text-stone-700 hover:text-stone-950 hover:bg-stone-50 inline-flex items-center justify-center shrink-0 transition"
                      >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )
                ) : null}

                {/* COMPACT HORIZONTAL THEME & LOOK PICKER DIRECTLY BELOW PREVIEW */}
                <div className="rounded-xl border border-stone-200 bg-white px-2.5 py-2 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowStyleCustomizer((prev) => !prev)}
                      aria-expanded={showStyleCustomizer}
                      className="flex items-center gap-1.5 text-[11px] font-bold text-stone-800 hover:text-teal-800 transition"
                    >
                      <Palette className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                      <span>Theme &amp; Look</span>
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#F4F1EA] border border-stone-200 text-stone-600">
                        {CAROUSEL_THEMES[carouselStyle.themeId].name}
                      </span>
                      {showStyleCustomizer ? (
                        <ChevronUp className="w-3 h-3 text-stone-500" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3 h-3 text-stone-500" aria-hidden="true" />
                      )}
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleFitText('both')}
                        className="text-[10px] font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 inline-flex items-center gap-1 px-2 py-0.5 rounded-md transition"
                        title="Automatically fit text to the available slide space, then adjust font size +/- from there"
                      >
                        <Maximize2 className="w-2.5 h-2.5" aria-hidden="true" />
                        <span>Fit Text</span>
                      </button>

                      {isCustomStyleModified && (
                        <button
                          type="button"
                          onClick={() => updateCarouselStyle(DEFAULT_CAROUSEL_STYLE)}
                          className="text-[10px] font-semibold text-stone-600 hover:text-stone-950 inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-stone-100 transition"
                          title="Reset theme & look to defaults"
                        >
                          <RotateCcw className="w-2.5 h-2.5" aria-hidden="true" />
                          <span>Reset</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {showStyleCustomizer && (
                    <div className="space-y-1.5 pt-1 border-t border-stone-100">
                      {/* Row 1: Color Themes (1-line horizontal scroll) */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 w-12 shrink-0">
                          Theme
                        </span>
                        <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap min-w-0 scroll-strip-x flex-1 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                          {(Object.keys(CAROUSEL_THEMES) as CarouselThemeId[]).map((themeKey) => {
                            const t = CAROUSEL_THEMES[themeKey];
                            const isSelected = carouselStyle.themeId === themeKey;
                            const primaryDot =
                              themeKey === 'framed'
                                ? carouselStyle.frameSurface === 'light'
                                  ? '#FFFFFF'
                                  : '#09090B'
                                : themeKey === 'native'
                                  ? carouselStyle.nativeSurface === 'dark'
                                    ? carouselPlatform === 'x'
                                      ? '#000000'
                                      : '#1B1F23'
                                    : '#FFFFFF'
                                  : t.swatchPrimary;
                            const secondaryDot =
                              themeKey === 'framed'
                                ? resolveFrameBorderColors(carouselStyle).start
                                : themeKey === 'native'
                                  ? carouselPlatform === 'x'
                                    ? '#1D9BF0'
                                    : carouselStyle.nativeSurface === 'dark'
                                      ? '#70B5F9'
                                      : '#0A66C2'
                                  : t.swatchSecondary;
                            return (
                              <button
                                key={themeKey}
                                type="button"
                                onClick={() => {
                                  if (themeKey === 'native') {
                                    updateCarouselStyle({
                                      themeId: 'native',
                                      ...(carouselStyle.rawFont === 'mono' ? { rawFont: 'sans' } : {}),
                                    });
                                  } else {
                                    updateCarouselStyle({ themeId: themeKey });
                                  }
                                }}
                                title={t.description}
                                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-semibold border transition whitespace-nowrap shrink-0 ${
                                  isSelected
                                    ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                                    : 'bg-[#FCFBF8] text-stone-700 border-stone-200 hover:bg-stone-100'
                                }`}
                              >
                                <span className="inline-flex items-center -space-x-1 shrink-0" aria-hidden="true">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full border border-stone-300/80"
                                    style={{ backgroundColor: primaryDot }}
                                  />
                                  <span
                                    className="w-2.5 h-2.5 rounded-full border border-white/80"
                                    style={{ backgroundColor: secondaryDot }}
                                  />
                                </span>
                                <span>{t.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Row 1b: Card Surface (Dark / Light) + Padded Border Color */}
                      {carouselStyle.themeId === 'framed' && (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 w-12 shrink-0">
                            Border
                          </span>
                          <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap min-w-0 scroll-strip-x flex-1 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                            {/* Dark / Light Card Surface Switch */}
                            <div className="inline-flex p-0.5 rounded-lg bg-[#F4F1EA] border border-stone-200 shrink-0">
                              {(['dark', 'light'] as const).map((surface) => (
                                <button
                                  key={surface}
                                  type="button"
                                  onClick={() => updateCarouselStyle({ frameSurface: surface })}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-semibold capitalize transition whitespace-nowrap ${
                                    carouselStyle.frameSurface === surface
                                      ? 'bg-white text-stone-900 shadow-sm'
                                      : 'text-stone-600 hover:text-stone-900'
                                  }`}
                                >
                                  {surface}
                                </button>
                              ))}
                            </div>

                            {(
                              Object.keys(FRAME_BORDER_PRESETS) as Array<
                                Exclude<FrameBorderColorId, 'custom'>
                              >
                            ).map((presetKey) => {
                              const preset = FRAME_BORDER_PRESETS[presetKey];
                              const active = carouselStyle.frameBorderColorId === presetKey;
                              return (
                                <button
                                  key={presetKey}
                                  type="button"
                                  onClick={() =>
                                    updateCarouselStyle({ frameBorderColorId: presetKey })
                                  }
                                  className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-semibold border transition whitespace-nowrap shrink-0 ${
                                    active
                                      ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                                      : 'bg-[#FCFBF8] text-stone-700 border-stone-200 hover:bg-stone-100'
                                  }`}
                                >
                                  <span
                                    className="w-3 h-3 rounded-full border border-white/70 shrink-0"
                                    style={{
                                      background: `linear-gradient(135deg, ${preset.start}, ${preset.end})`,
                                    }}
                                    aria-hidden="true"
                                  />
                                  <span>{preset.name}</span>
                                </button>
                              );
                            })}

                            <label
                              className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-semibold border transition whitespace-nowrap shrink-0 cursor-pointer ${
                                carouselStyle.frameBorderColorId === 'custom'
                                  ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                                  : 'bg-[#FCFBF8] text-stone-700 border-stone-200 hover:bg-stone-100'
                              }`}
                              title="Pick custom padded border color"
                            >
                              <input
                                aria-label="Custom padded border color"
                                type="color"
                                value={carouselStyle.customFrameColor}
                                onChange={(e) =>
                                  updateCarouselStyle({
                                    frameBorderColorId: 'custom',
                                    customFrameColor: e.target.value,
                                  })
                                }
                                className="w-3.5 h-3.5 p-0 border-0 rounded-full bg-transparent cursor-pointer shrink-0"
                              />
                              <span>Custom</span>
                            </label>
                          </div>
                        </div>
                      )}

                      {/* Row 1c: Native Post Mode (Light / Dark) */}
                      {carouselStyle.themeId === 'native' && (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 w-12 shrink-0">
                            Mode
                          </span>
                          <div className="flex items-center gap-2 overflow-x-auto flex-nowrap min-w-0 scroll-strip-x flex-1 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                            <div className="inline-flex p-0.5 rounded-lg bg-[#F4F1EA] border border-stone-200 shrink-0">
                              {(['light', 'dark'] as const).map((surface) => (
                                <button
                                  key={surface}
                                  type="button"
                                  onClick={() => updateCarouselStyle({ nativeSurface: surface })}
                                  className={`px-2.5 py-0.5 rounded-md text-[10px] font-semibold capitalize transition whitespace-nowrap ${
                                    carouselStyle.nativeSurface === surface
                                      ? 'bg-white text-stone-900 shadow-sm'
                                      : 'text-stone-600 hover:text-stone-900'
                                  }`}
                                >
                                  {surface}
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                updateCarouselStyle({
                                  showNativeDateTime: !carouselStyle.showNativeDateTime,
                                })
                              }
                              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition whitespace-nowrap shrink-0 ${
                                carouselStyle.showNativeDateTime
                                  ? 'bg-teal-50 border-teal-300 text-teal-900'
                                  : 'bg-[#FCFBF8] border-stone-200 text-stone-500 hover:text-stone-800'
                              }`}
                            >
                              {carouselStyle.showNativeDateTime && (
                                <Check className="w-2.5 h-2.5 text-teal-700 shrink-0" aria-hidden="true" />
                              )}
                              <span>Date &amp; Time</span>
                            </button>

                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-100 border border-stone-200 text-[10px] font-medium text-stone-600 whitespace-nowrap shrink-0">
                              {carouselPlatform === 'linkedin'
                                ? `Matches LinkedIn ${carouselStyle.nativeSurface === 'dark' ? 'Dark' : 'Light'} feed post`
                                : `Matches X ${carouselStyle.nativeSurface === 'dark' ? 'Dark' : 'Light'} feed post`}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Row 2: Things to Include (1-line horizontal scroll) */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 w-12 shrink-0">
                          Include
                        </span>
                        <div className="flex items-center gap-1 overflow-x-auto flex-nowrap min-w-0 scroll-strip-x flex-1 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                          {includeToggleItems.map((item) => {
                            const enabled = carouselStyle[item.key];
                            return (
                              <button
                                key={item.key}
                                type="button"
                                onClick={() => updateCarouselStyle({ [item.key]: !enabled })}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition whitespace-nowrap shrink-0 ${
                                  enabled
                                    ? 'bg-teal-50 border-teal-300 text-teal-900'
                                    : 'bg-[#FCFBF8] border-stone-200 text-stone-500 hover:text-stone-800'
                                }`}
                              >
                                {enabled && <Check className="w-2.5 h-2.5 text-teal-700 shrink-0" aria-hidden="true" />}
                                <span>{item.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Row 3: Look & Effects (1-line horizontal scroll) */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 w-12 shrink-0 inline-flex items-center gap-0.5">
                          <SlidersHorizontal className="w-2.5 h-2.5" aria-hidden="true" />
                          <span>Look</span>
                        </span>
                        <div className="flex items-center gap-1 overflow-x-auto flex-nowrap min-w-0 scroll-strip-x flex-1 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                          <div className="inline-flex p-0.5 rounded-lg bg-[#F4F1EA] border border-stone-200 shrink-0">
                            {(['dots', 'grid', 'clean'] as const).map((tex) => (
                              <button
                                key={tex}
                                type="button"
                                onClick={() => updateCarouselStyle({ backgroundTexture: tex })}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold capitalize transition whitespace-nowrap ${
                                  carouselStyle.backgroundTexture === tex
                                    ? 'bg-white text-stone-900 shadow-sm'
                                    : 'text-stone-600 hover:text-stone-900'
                                }`}
                              >
                                {tex}
                              </button>
                            ))}
                          </div>

                          {lookToggleItems.map((item) => {
                            const enabled = carouselStyle[item.key];
                            return (
                              <button
                                key={item.key}
                                type="button"
                                onClick={() => updateCarouselStyle({ [item.key]: !enabled })}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition whitespace-nowrap shrink-0 ${
                                  enabled
                                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                                    : 'bg-[#FCFBF8] border-stone-200 text-stone-500 hover:text-stone-800'
                                }`}
                              >
                                {enabled && <Check className="w-2.5 h-2.5 text-amber-700 shrink-0" aria-hidden="true" />}
                                <span>{item.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Row 4: Text Alignment (1-line horizontal scroll) */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 w-12 shrink-0">
                          Align
                        </span>
                        <div className="flex items-center gap-1.5 overflow-x-auto flex-nowrap min-w-0 scroll-strip-x flex-1 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                          <div
                            className="inline-flex p-0.5 rounded-lg bg-[#F4F1EA] border border-stone-200 shrink-0"
                            role="group"
                            aria-label="Horizontal text alignment"
                          >
                            {([
                              { value: 'left', label: 'Align left', Icon: AlignLeft },
                              { value: 'center', label: 'Align center', Icon: AlignCenter },
                              { value: 'right', label: 'Align right', Icon: AlignRight },
                            ] as const).map(({ value, label, Icon }) => (
                              <button
                                key={value}
                                type="button"
                                title={label}
                                aria-label={label}
                                onClick={() => updateCarouselStyle({ textAlign: value as CarouselHorizontalAlign })}
                                className={`p-1 rounded-md transition ${
                                  carouselStyle.textAlign === value
                                    ? 'bg-white text-stone-900 shadow-sm'
                                    : 'text-stone-500 hover:text-stone-900'
                                }`}
                              >
                                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            ))}
                          </div>

                          <div
                            className="inline-flex p-0.5 rounded-lg bg-[#F4F1EA] border border-stone-200 shrink-0"
                            role="group"
                            aria-label="Vertical text alignment"
                          >
                            {(['top', 'middle', 'bottom'] as const).map((vAlign) => (
                              <button
                                key={vAlign}
                                type="button"
                                onClick={() => updateCarouselStyle({ verticalAlign: vAlign as CarouselVerticalAlign })}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold capitalize transition whitespace-nowrap ${
                                  carouselStyle.verticalAlign === vAlign
                                    ? 'bg-white text-stone-900 shadow-sm'
                                    : 'text-stone-600 hover:text-stone-900'
                                }`}
                              >
                                {vAlign}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Row 5: Per-Pane Font & Size (1-line horizontal scroll) */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 w-12 shrink-0">
                          Type
                        </span>
                        <div className="flex items-center gap-2 overflow-x-auto flex-nowrap min-w-0 scroll-strip-x flex-1 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                          {([
                            { label: 'Polished', paneKey: 'polished', fontKey: 'polishedFont', sizeKey: 'polishedFontSize', basePx: 26 },
                            { label: 'Human', paneKey: 'raw', fontKey: 'rawFont', sizeKey: 'rawFontSize', basePx: 22 },
                          ] as const).map((pane) => {
                            const activeFont = carouselStyle[pane.fontKey];
                            const currentSize = carouselStyle[pane.sizeKey];
                            const stepSize = (delta: number) => {
                              const seed = currentSize > 0 ? currentSize : pane.basePx;
                              const next = Math.max(10, Math.min(96, seed + delta));
                              updateCarouselStyle({ [pane.sizeKey]: next });
                            };
                            return (
                              <div
                                key={pane.fontKey}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-[#F4F1EA] border border-stone-200 shrink-0"
                              >
                                <span className="text-[10px] font-bold text-stone-600 pl-0.5 pr-1 whitespace-nowrap">
                                  {pane.label}
                                </span>
                                <div className="inline-flex rounded-md bg-stone-200/70 p-0.5 shrink-0">
                                  {(['sans', 'serif', 'mono'] as const).map((f) => (
                                    <button
                                      key={f}
                                      type="button"
                                      onClick={() => updateCarouselStyle({ [pane.fontKey]: f as CarouselFontFamily })}
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold capitalize transition whitespace-nowrap ${
                                        activeFont === f
                                          ? 'bg-white text-stone-900 shadow-sm'
                                          : 'text-stone-600 hover:text-stone-900'
                                      }`}
                                    >
                                      {f}
                                    </button>
                                  ))}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleFitText(pane.paneKey)}
                                  title={`Fit ${pane.label} text to available slide space`}
                                  className="px-1.5 py-0.5 rounded-md bg-teal-50 hover:bg-teal-100 border border-teal-200 text-[10px] font-semibold text-teal-800 inline-flex items-center gap-0.5 transition shrink-0"
                                >
                                  <Maximize2 className="w-2.5 h-2.5" aria-hidden="true" />
                                  <span>Fit</span>
                                </button>
                                <div className="inline-flex items-center rounded-md bg-white border border-stone-200 shrink-0">
                                  <button
                                    type="button"
                                    aria-label={`Decrease ${pane.label} font size`}
                                    onClick={() => stepSize(-2)}
                                    disabled={currentSize > 0 && currentSize <= 10}
                                    className="px-1.5 py-0.5 text-[10px] font-bold text-stone-600 hover:text-stone-950 disabled:opacity-40"
                                  >
                                    -
                                  </button>
                                  <button
                                    type="button"
                                    title={currentSize > 0 ? 'Click to reset to Auto size' : 'Auto font size'}
                                    onClick={() => currentSize > 0 && updateCarouselStyle({ [pane.sizeKey]: 0 })}
                                    className={`px-1 py-0.5 text-[10px] font-semibold tabular-nums whitespace-nowrap ${
                                      currentSize > 0 ? 'text-stone-900 hover:text-amber-700 cursor-pointer' : 'text-stone-500 cursor-default'
                                    }`}
                                  >
                                    {currentSize > 0 ? `${currentSize}px` : 'Auto'}
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={`Increase ${pane.label} font size`}
                                    onClick={() => stepSize(2)}
                                    disabled={currentSize >= 96}
                                    className="px-1.5 py-0.5 text-[10px] font-bold text-stone-600 hover:text-stone-950 disabled:opacity-40"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Download CTAs */}
                {carouselPlatform === 'linkedin' ? (
                  <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-2">
                    <p className="text-[11px] text-stone-600 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
                      <span>Upload via LinkedIn&apos;s <strong>Document</strong> button for an interactive in-feed flip carousel.</span>
                    </p>
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      disabled={isGeneratingPdf || previewLoading}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow-sm transition disabled:opacity-50 shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isGeneratingPdf ? 'Generating PDF...' : 'Download Carousel PDF'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="pt-1 flex flex-col sm:flex-row items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadSingleXSlide}
                      disabled={previewLoading || previewSlides.length === 0}
                      className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 font-semibold text-xs transition disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download Slide {activeSlideIndex + 1} (.png)</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadXZip}
                      disabled={isGeneratingZip || previewLoading || previewSlides.length === 0}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs shadow-sm transition disabled:opacity-50 shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isGeneratingZip ? 'Bundling 2 PNGs...' : 'Download Both PNGs (.zip)'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 2: TEXT (LinkedIn Fold Post + X 2-Tweet Thread)               */}
          {/* ================================================================= */}
          {activeTab === 'text' && (
            <div className="space-y-4">
              {/* Sub-switcher: LinkedIn Text vs X Thread */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#FCFBF8] border border-stone-200">
                <button
                  type="button"
                  onClick={() => setTextPlatform('linkedin')}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition ${
                    textPlatform === 'linkedin'
                      ? 'bg-linkedin-blue text-white font-bold shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <span className="font-bold">in</span>
                  <span>LinkedIn Text</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTextPlatform('x')}
                  className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition ${
                    textPlatform === 'x'
                      ? 'bg-stone-900 text-white font-bold shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <span className="font-bold">𝕏</span>
                  <span>X (Twitter) Thread</span>
                </button>
              </div>

              {textPlatform === 'linkedin' ? (
                <div className="space-y-4">
                  {linkedInMarkdownFound.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="space-y-1">
                        <p className="font-bold text-amber-900">
                          Rich text / Markdown may not render on LinkedIn
                        </p>
                        <p className="text-amber-900/90 leading-relaxed">
                          Detected {linkedInMarkdownFound.join(', ')}. Standard LinkedIn posts only support plain text, so Markdown symbols will appear literally. Use plain text—or switch to the{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('carousels');
                              setCarouselPlatform('linkedin');
                            }}
                            className="font-bold underline hover:text-amber-950"
                          >
                            Carousels
                          </button>{' '}
                          tab.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between bg-[#FCFBF8] p-3.5 rounded-xl border border-stone-200">
                    <div>
                      <p className="text-xs font-semibold text-stone-900">Include Raw Thought Under &ldquo;See More&rdquo; Fold</p>
                      <p className="text-[11px] text-stone-500">Readers read polished post, then click &ldquo;...see more&rdquo; to uncover raw notes</p>
                    </div>
                    <input
                      aria-label="Include raw thought under fold"
                      type="checkbox"
                      checked={includeFold}
                      onChange={(e) => setIncludeFold(e.target.checked)}
                      className="w-4 h-4 rounded text-teal-700 focus:ring-teal-600 bg-white border-stone-300 cursor-pointer"
                    />
                  </div>

                  <div className="relative">
                    <textarea
                      aria-label="LinkedIn formatted text"
                      readOnly
                      value={linkedInText}
                      rows={9}
                      className="w-full text-xs font-mono bg-[#FCFBF8] border border-stone-200 rounded-xl p-3.5 text-stone-800 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        copyToClipboard(
                          linkedInText,
                          'linkedin-text',
                          'linkedin-text',
                          includeFold ? 'LinkedIn Text (With Fold)' : 'LinkedIn Text'
                        )
                      }
                      className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shadow-sm transition"
                    >
                      {copiedKey === 'linkedin-text' ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy Text</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-stone-600 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-teal-700" aria-hidden="true" />
                    Ready to paste into LinkedIn&apos;s &ldquo;Start a post&rdquo; modal.
                  </p>
                </div>
              ) : (
                /* X (TWITTER) THREAD SUB-TAB */
                <div className="space-y-4">
                  {xMarkdownFound.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 text-xs flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="space-y-1">
                        <p className="font-bold text-amber-900">
                          Rich text / Markdown may not render on X
                        </p>
                        <p className="text-amber-900/90 leading-relaxed">
                          Detected {xMarkdownFound.join(', ')}. Standard X posts display plain text only, so Markdown markers (`**`, `#`, `[text](url)`, etc.) will show up as raw characters.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Tweet 1 */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-teal-800">Tweet 1: Polished Hook</span>
                      <span className="text-stone-500 font-mono">{xThread.tweet1.length}/280</span>
                    </div>
                    <div className="relative">
                      <textarea
                        aria-label="Tweet 1 polished hook"
                        readOnly
                        value={xThread.tweet1}
                        rows={3}
                        className="w-full text-xs font-mono bg-[#FCFBF8] border border-stone-200 rounded-xl p-3 text-stone-800 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => copyToClipboard(xThread.tweet1, 'tweet-1', 'x-thread', 'X (Twitter) Thread')}
                        className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs transition"
                        title="Copy Tweet 1"
                      >
                        {copiedKey === 'tweet-1' ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Reply Tweet */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-amber-800">Tweet 2: Raw Brainstorm Reply</span>
                      <span className="text-stone-500 font-mono">{xThread.reply.length}/280</span>
                    </div>
                    <div className="relative">
                      <textarea
                        aria-label="Tweet 2 raw brainstorm reply"
                        readOnly
                        value={xThread.reply}
                        rows={3}
                        className="w-full text-xs font-mono bg-[#FCFBF8] border border-stone-200 rounded-xl p-3 text-stone-800 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => copyToClipboard(xThread.reply, 'tweet-reply', 'x-thread', 'X (Twitter) Thread')}
                        className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs transition"
                        title="Copy Tweet Reply"
                      >
                        {copiedKey === 'tweet-reply' ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FCFBF8] border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <span className="text-stone-600">
                      Want visual slides on X instead of plain text? Attach the 2 PNG slides (Polished + Raw) to your tweet.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('carousels');
                        setCarouselPlatform('x');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto transition"
                    >
                      <Images className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Open 2-Image Carousel</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* TAB 3: EMBEDS & PUBLIC SHARE LINKS                                */}
          {/* ================================================================= */}
          {activeTab === 'embeds' && (
            <div className="space-y-4">
              {/* Public GitHub Share Link Box */}
              <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-teal-700" aria-hidden="true" />
                    Public Shareable Reader Link (Zero-Login)
                  </span>
                </div>
                {post.publicShareUrl ? (
                  <div className="flex items-center gap-2">
                    <input
                      aria-label="Public shareable reader URL"
                      type="text"
                      readOnly
                      value={post.publicShareUrl}
                      className="flex-1 text-xs font-mono bg-white border border-teal-200 rounded-lg px-3 py-1.5 text-stone-800 focus:outline-none min-w-0"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(post.publicShareUrl!);
                        setCopiedKey('public-share-url');
                        triggerConfetti();
                        setTimeout(() => setCopiedKey(null), 2500);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                    >
                      {copiedKey === 'public-share-url' ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedKey === 'public-share-url' ? 'Copied!' : 'Copy'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <p className="text-xs text-stone-700">
                      Publish this post to your Public GitHub Repo to generate a shareable link readers can open without logging in.
                    </p>
                    {onOpenPublishLink && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenPublishLink();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
                      >
                        <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Create Public Link</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              <p className="text-xs text-stone-600">
                Or embed this responsive dual-layer card on your blog (Substack, Medium, Ghost, Webflow) so readers can toggle between polished and raw:
              </p>
              <div className="relative">
                <textarea
                  aria-label="HTML embed snippet"
                  readOnly
                  value={embedCode}
                  rows={6}
                  className="w-full text-xs font-mono bg-[#FCFBF8] border border-stone-200 rounded-xl p-3.5 text-stone-800 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(embedCode, 'embed-code', 'embed-html', 'Interactive HTML Embed')}
                  className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold shadow-sm transition"
                >
                  {copiedKey === 'embed-code' ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Embed Code</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-stone-200 bg-[#F4F1EA] flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-stone-700 hover:text-stone-900 hover:bg-stone-200/70 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
