import React, { useState, useEffect } from 'react';
import {
  Brain, Sparkles, ArrowRight, CheckCircle2, Link2, Layers,
  ChevronLeft, ChevronRight, Globe, ThumbsUp, MessageSquare,
  Repeat2, Send, Heart, Bookmark, MapPin
} from 'lucide-react';

export type HeroScenarioId =
  | 'dual-pane'
  | 'linkedin-text-post'
  | 'linkedin-pdf-post'
  | 'x-carousel-post'
  | 'x-text-post';

interface HeroScenarioMeta {
  id: HeroScenarioId;
  shortLabel: string;
  badgeText: string;
  subtitle: string;
}

const HERO_SCENARIOS: HeroScenarioMeta[] = [
  {
    id: 'dual-pane',
    shortLabel: '1. Dual-Pane Studio',
    badgeText: 'Dual-Layer Desk Preview',
    subtitle: 'Write raw thinking on the right, keep polished social copy on the left.',
  },
  {
    id: 'linkedin-text-post',
    shortLabel: '2. LinkedIn Text Post',
    badgeText: 'LinkedIn Feed • Text Fold',
    subtitle: 'Polished hook up front with raw notes hidden cleanly under “…see more”.',
  },
  {
    id: 'linkedin-pdf-post',
    shortLabel: '3. LinkedIn PDF Post',
    badgeText: 'LinkedIn Feed • Document Flip',
    subtitle: 'Interactive in-feed Document post letting readers flip slides inline.',
  },
  {
    id: 'x-carousel-post',
    shortLabel: '4. X Carousel Post',
    badgeText: 'X Feed • 2-Image Grid',
    subtitle: 'Side-by-side 7:8 image cards in the X timeline that swipe full-screen.',
  },
  {
    id: 'x-text-post',
    shortLabel: '5. X Text Post',
    badgeText: 'X Feed • 2-Tweet Thread',
    subtitle: '280-char takeaway tweet + thread reply with your raw timestamped draft.',
  },
];

interface HeroScenarioCarouselProps {
  onEnterStudio: () => void;
}

export const HeroScenarioCarousel: React.FC<HeroScenarioCarouselProps> = ({ onEnterStudio }) => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const [previewMode, setPreviewMode] = useState<'split' | 'polished' | 'raw'>('split');
  const [linkedInFoldExpanded, setLinkedInFoldExpanded] = useState(true);
  const [linkedInDocSlide, setLinkedInDocSlide] = useState<0 | 1>(0);

  const activeScenario = HERO_SCENARIOS[scenarioIdx];

  // Auto-advance to the next scenario every 4 seconds (pauses only while hovering)
  useEffect(() => {
    if (isHovering) return;
    const timer = window.setTimeout(() => {
      setScenarioIdx((prev) => (prev + 1) % HERO_SCENARIOS.length);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [scenarioIdx, isHovering, resetTick]);

  const setUserInteracted = (_paused: boolean) => {
    setResetTick((t) => t + 1);
  };

  const selectScenario = (idx: number) => {
    setResetTick((t) => t + 1);
    setScenarioIdx(idx);
  };

  const stepScenario = (delta: number) => {
    setResetTick((t) => t + 1);
    setScenarioIdx((prev) => (prev + delta + HERO_SCENARIOS.length) % HERO_SCENARIOS.length);
  };

  return (
    <div
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      className="w-full max-w-5xl rounded-3xl bg-[#F3EFE6] border border-stone-200 shadow-xl overflow-hidden text-left"
    >
      {/* Carousel Navigation & Scenario Pill Strip */}
      <div className="px-3.5 sm:px-6 pt-3 pb-2.5 bg-[#EAE4D7] border-b border-stone-200/90 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-xs font-mono text-stone-700 shrink-0">
              <Layers className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
              <span>{activeScenario.badgeText}</span>
            </span>
            <span className="hidden md:inline text-xs text-stone-600 truncate">
              {activeScenario.subtitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            {/* Keep internal Dual-Pane sub-toggle when on Scenario 1 */}
            {activeScenario.id === 'dual-pane' && (
              <div
                role="group"
                aria-label="Preview layer selector"
                className="hidden sm:inline-flex items-center gap-1 p-0.5 rounded-xl bg-white/85 border border-stone-200"
              >
                <button
                  type="button"
                  onClick={() => {
                    setUserInteracted(true);
                    setPreviewMode('split');
                  }}
                  aria-pressed={previewMode === 'split'}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                    previewMode === 'split'
                      ? 'bg-stone-900 text-white shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Side-by-Side
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserInteracted(true);
                    setPreviewMode('polished');
                  }}
                  aria-pressed={previewMode === 'polished'}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                    previewMode === 'polished'
                      ? 'bg-teal-700 text-white shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Left: AI Polished
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserInteracted(true);
                    setPreviewMode('raw');
                  }}
                  aria-pressed={previewMode === 'raw'}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                    previewMode === 'raw'
                      ? 'bg-amber-500 text-stone-950 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Right: Human Thinking
                </button>
              </div>
            )}

            {/* Carousel Step Controls */}
            <div className="inline-flex items-center gap-1 bg-white/85 border border-stone-200 rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => stepScenario(-1)}
                aria-label="Previous scenario"
                className="h-7 w-7 rounded-lg hover:bg-stone-100 text-stone-700 hover:text-stone-950 inline-flex items-center justify-center transition"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="px-1.5 text-[11px] font-mono font-bold text-stone-700">
                {scenarioIdx + 1} / {HERO_SCENARIOS.length}
              </span>
              <button
                type="button"
                onClick={() => stepScenario(1)}
                aria-label="Next scenario"
                className="h-7 w-7 rounded-lg hover:bg-stone-100 text-stone-700 hover:text-stone-950 inline-flex items-center justify-center transition"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal 7-Scenario Selector Strip */}
        <div
          role="tablist"
          aria-label="Showcase scenarios"
          className="flex items-center gap-1.5 overflow-x-auto flex-nowrap pb-0.5 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]"
        >
          {HERO_SCENARIOS.map((item, idx) => {
            const active = idx === scenarioIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectScenario(idx)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-stone-900 text-white border-stone-900 shadow-sm'
                    : 'bg-white/80 text-stone-600 border-stone-200/90 hover:bg-white hover:text-stone-950'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* =================================================================== */}
      {/* SCENARIO STAGE BODY                                                 */}
      {/* =================================================================== */}
      <div className="p-4 sm:p-6 min-h-[340px] flex flex-col justify-center">
        {/* 1. EXISTING DUAL-PANE STUDIO */}
        {activeScenario.id === 'dual-pane' && (
          <div className="space-y-3">
            {/* Mobile-only layer switch */}
            <div className="flex sm:hidden items-center justify-center gap-1 p-1 rounded-xl bg-white/80 border border-stone-200">
              {(['split', 'polished', 'raw'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setUserInteracted(true);
                    setPreviewMode(mode);
                  }}
                  className={`flex-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition ${
                    previewMode === mode
                      ? mode === 'polished'
                        ? 'bg-teal-700 text-white'
                        : mode === 'raw'
                        ? 'bg-amber-500 text-stone-950'
                        : 'bg-stone-900 text-white'
                      : 'text-stone-600'
                  }`}
                >
                  {mode === 'split' ? 'Both' : mode === 'polished' ? 'Polished' : 'Raw'}
                </button>
              ))}
            </div>

            <div
              className={`grid gap-4 ${
                previewMode === 'split' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {(previewMode === 'split' || previewMode === 'polished') && (
                <div className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
                  <div>
                    <span className="block text-[9px] font-mono font-medium uppercase tracking-[0.2em] text-stone-400/75 mb-1.5 select-none pointer-events-none">
                      Left Pane
                    </span>
                    <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-stone-100">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-800 uppercase tracking-wider">
                        <Sparkles className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                        AI Polished Post
                      </span>
                      <span className="text-[11px] font-mono text-stone-500">LinkedIn / X ready</span>
                    </div>
                    <p className="text-sm sm:text-[15px] text-stone-800 leading-relaxed prose-pretty">
                      &ldquo;Most teams automate too early. After 500k+ agent runs, one lesson stood out:
                      determinism beats cleverness. Gate every side effect with explicit validation—and keep
                      human judgment in the loop.&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                    <span className="inline-flex items-center gap-1.5 text-teal-700 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Grammar &amp; flow polished
                    </span>
                    <span className="font-mono text-[11px] text-stone-600 bg-stone-100 px-2 py-0.5 rounded">
                      + Original Thinking Link
                    </span>
                  </div>
                </div>
              )}

              {(previewMode === 'split' || previewMode === 'raw') && (
                <div className="rounded-2xl bg-[#FBF7EC] border border-amber-200/80 p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4">
                  <div>
                    <span className="block text-[9px] font-mono font-medium uppercase tracking-[0.2em] text-amber-800/45 mb-1.5 select-none pointer-events-none">
                      Right Pane
                    </span>
                    <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-amber-200/70">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 uppercase tracking-wider">
                        <Brain className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
                        Original Human Thinking
                      </span>
                      <span className="text-[11px] font-mono text-amber-800">Raw notes + mind map</span>
                    </div>
                    <div className="text-xs sm:text-sm font-mono text-stone-800 leading-relaxed space-y-2">
                      <p className="font-semibold text-amber-950">
                        6:18 AM scratch notes after debugging staging for 4 hrs...
                      </p>
                      <p className="text-stone-700">
                        - Agent ran an unindexed DROP on staging analytics.<br />
                        - Customers freaked out at 100% autonomy.<br />
                        - Mind map + incident postmortem links attached below.
                      </p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-amber-200/70 flex items-center justify-between text-xs text-amber-900/90">
                    <span>Raw drafts, mind maps &amp; resources</span>
                    <span className="font-mono text-[11px] font-semibold">Unfiltered</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 2. LINKEDIN TEXT POST (UNDER SEE-MORE FOLD) */}
        {activeScenario.id === 'linkedin-text-post' && (
          <div className="max-w-xl mx-auto w-full rounded-2xl bg-white border border-stone-200 shadow-md overflow-hidden">
            <div className="p-4 flex items-start justify-between border-b border-stone-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-linkedin-blue text-white font-bold text-xs flex items-center justify-center">
                  AR
                </div>
                <div>
                  <p className="text-xs font-bold text-stone-900">
                    Alex Rivera <span className="text-stone-400 font-normal">• 1st</span>
                  </p>
                  <p className="text-[11px] text-stone-500">Head of Engineering at ScaleForge</p>
                  <p className="text-[10px] text-stone-400 flex items-center gap-1">
                    <span>1h • Edited •</span>
                    <Globe className="w-2.5 h-2.5" aria-hidden="true" />
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold text-linkedin-blue">+ Follow</span>
            </div>

            <div className="p-4 space-y-3 text-xs sm:text-[13px] text-stone-800 leading-relaxed">
              <p>
                Most teams automate too early. After 500k+ agent runs, one lesson stood out: determinism beats cleverness. Gate every side effect with validation.
              </p>

              <button
                type="button"
                onClick={() => {
                  setUserInteracted(true);
                  setLinkedInFoldExpanded((prev) => !prev);
                }}
                className="text-xs font-semibold text-stone-500 hover:text-stone-900"
              >
                {linkedInFoldExpanded ? '▾ Expanded “…see more” fold' : '▸ Click “…see more” to reveal raw notes'}
              </button>

              {linkedInFoldExpanded && (
                <div className="p-3 rounded-xl bg-[#FCFBF8] border border-stone-200 font-mono text-[11px] text-stone-700 space-y-1.5">
                  <p className="font-bold text-amber-900">🧠 ORIGINAL HUMAN THINKING (UNFILTERED)</p>
                  <p className="text-stone-500">📅 Nov 4 • 6:18 AM &nbsp; 📌 After staging incident</p>
                  <p>- Agent ran unindexed DROP on staging analytics.</p>
                  <p>- Customers panicked at 100% autonomy.</p>
                  <p className="text-teal-700 font-semibold pt-1">
                    🔍 Toggle full post: ?u=you&amp;repo=public-posts&amp;post=ai-agents-reality
                  </p>
                </div>
              )}
            </div>

            <div className="px-4 py-2 border-t border-stone-100 grid grid-cols-4 text-[11px] font-semibold text-stone-500">
              <span className="flex items-center justify-center gap-1 py-1"><ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" /> Like</span>
              <span className="flex items-center justify-center gap-1 py-1"><MessageSquare className="w-3.5 h-3.5" aria-hidden="true" /> Comment</span>
              <span className="flex items-center justify-center gap-1 py-1"><Repeat2 className="w-3.5 h-3.5" aria-hidden="true" /> Repost</span>
              <span className="flex items-center justify-center gap-1 py-1"><Send className="w-3.5 h-3.5" aria-hidden="true" /> Send</span>
            </div>
          </div>
        )}

        {/* 5. LINKEDIN PDF CAROUSEL POST (IN-FEED INTERACTIVE DOCUMENT VIEWER) */}
        {activeScenario.id === 'linkedin-pdf-post' && (
          <div className="max-w-xl mx-auto w-full rounded-2xl bg-white border border-stone-200 shadow-md overflow-hidden">
            <div className="p-3.5 flex items-center justify-between border-b border-stone-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-linkedin-blue text-white font-bold text-xs flex items-center justify-center">
                  AR
                </div>
                <div>
                  <p className="text-xs font-bold text-stone-900">Alex Rivera • Document Post</p>
                  <p className="text-[10px] text-stone-500">Polished takeaway caption + embedded 2-slide flip PDF</p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-linkedin-blue font-semibold">
                In-Feed Flip
              </span>
            </div>

            <div className="px-4 pt-3 pb-2 text-xs text-stone-800">
              Published the polished summary below — flip to slide 2 right here in the feed for my unfiltered 6 AM notes 👇
            </div>

            {/* Interactive Embedded PDF Document Viewport */}
            <div className="mx-4 mb-3 rounded-xl border border-stone-300 overflow-hidden bg-[#F4F1EA]">
              <div className="px-3 py-2 bg-stone-900 text-white flex items-center justify-between text-[11px]">
                <span className="font-semibold truncate">
                  {linkedInDocSlide === 0
                    ? 'Slide 1 / 2 — AI Polished Post'
                    : 'Slide 2 / 2 — Original Human Thinking'}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setUserInteracted(true);
                      setLinkedInDocSlide((prev) => (prev === 0 ? 1 : 0));
                    }}
                    aria-label="Previous LinkedIn PDF slide"
                    className="px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 font-bold transition"
                  >
                    ◀
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUserInteracted(true);
                      setLinkedInDocSlide((prev) => (prev === 0 ? 1 : 0));
                    }}
                    aria-label="Next LinkedIn PDF slide"
                    className="px-2 py-0.5 rounded bg-teal-600 hover:bg-teal-500 font-bold transition"
                  >
                    {linkedInDocSlide === 0 ? 'Flip to Raw ▶' : 'Back to Polished ▶'}
                  </button>
                </div>
              </div>

              <div className="p-4">
                {linkedInDocSlide === 0 ? (
                  <div className="rounded-xl bg-white border border-stone-200 border-l-4 border-l-teal-700 p-4 space-y-2 shadow-sm">
                    <div className="flex items-center justify-between text-[10px] font-bold text-teal-800 uppercase">
                      <span>✨ 1. AI Polished Post</span>
                      <span className="text-stone-400">Page 1 of 2</span>
                    </div>
                    <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">
                      &ldquo;Most teams automate too early. Determinism beats cleverness—gate every side effect with explicit validation and keep human judgment in the loop.&rdquo;
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl bg-[#FBF7EC] border border-amber-300 border-l-4 border-l-amber-500 p-4 space-y-2 shadow-sm">
                    <div className="flex items-center justify-between text-[10px] font-bold text-amber-950 uppercase">
                      <span>🧠 2. Original Human Thinking</span>
                      <span className="font-mono text-amber-800">Nov 4 • 6:18 AM</span>
                    </div>
                    <p className="font-mono text-xs text-stone-800 leading-relaxed">
                      - Agent ran an unindexed DROP on staging analytics.<br />
                      - Customers freaked out at 100% autonomy.<br />
                      - Incident notes + raw mind map preserved.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 6. X IMAGE CAROUSEL POST (2 SIDE-BY-SIDE FEED IMAGES) */}
        {activeScenario.id === 'x-carousel-post' && (
          <div className="max-w-xl mx-auto w-full rounded-2xl bg-black text-white border border-slate-800 shadow-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center">
                  AR
                </div>
                <div>
                  <p className="text-xs font-bold text-white">
                    Alex Rivera <span className="text-slate-400 font-normal">@arivera_builds • 1h</span>
                  </p>
                  <p className="text-[11px] text-slate-400">2-Image Feed Grid (~7:8 each → tap to swipe full-screen)</p>
                </div>
              </div>
              <span className="text-sm font-bold text-slate-300">𝕏</span>
            </div>

            <p className="text-xs sm:text-[13px] text-slate-100 leading-relaxed">
              Determinism beats cleverness in production agents. Polished takeaway vs. my raw 6 AM incident notes — tap either card to swipe 👇
            </p>

            {/* 2-Image Side-by-Side Feed Grid */}
            <div className="grid grid-cols-2 gap-1 rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
              <div className="p-3 bg-[#FCFBF8] text-stone-900 flex flex-col justify-between gap-2 min-h-[155px]">
                <div className="space-y-1.5">
                  <span className="inline-block px-2 py-0.5 rounded bg-teal-700 text-white text-[9px] font-bold">
                    1. AI Polished Post
                  </span>
                  <p className="text-[11px] text-stone-800 leading-snug">
                    Gate every agent side effect with explicit validation and keep human judgment in the loop.
                  </p>
                </div>
                <span className="text-[9px] font-semibold text-teal-700">Slide 1 • 4:5 PNG</span>
              </div>

              <div className="p-3 bg-[#FBF7EC] text-stone-900 flex flex-col justify-between gap-2 min-h-[155px]">
                <div className="space-y-1.5">
                  <span className="inline-block px-2 py-0.5 rounded bg-amber-700 text-white text-[9px] font-bold">
                    2. Original Thinking
                  </span>
                  <p className="font-mono text-[10px] text-stone-800 leading-snug">
                    6:18 AM raw notes:<br />
                    - DROP on staging<br />
                    - Guardrails &gt; autonomy
                  </p>
                </div>
                <span className="text-[9px] font-semibold text-amber-800">Slide 2 • 4:5 PNG</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <span className="inline-flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" aria-hidden="true" /> 14</span>
              <span className="inline-flex items-center gap-1"><Repeat2 className="w-3.5 h-3.5" aria-hidden="true" /> 28</span>
              <span className="inline-flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" /> 194</span>
              <span className="inline-flex items-center gap-1"><Bookmark className="w-3.5 h-3.5" aria-hidden="true" /> 42</span>
            </div>
          </div>
        )}

        {/* 7. X TEXT POST (2-TWEET THREAD) */}
        {activeScenario.id === 'x-text-post' && (
          <div className="max-w-xl mx-auto w-full rounded-2xl bg-white border border-stone-200 shadow-md p-4 space-y-1">
            {/* Tweet 1 */}
            <div className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className="w-9 h-9 rounded-full bg-stone-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  AR
                </div>
                <div className="w-0.5 flex-1 bg-stone-200 my-1.5" />
              </div>
              <div className="flex-1 pb-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <p className="font-bold text-stone-900">
                    Alex Rivera <span className="text-stone-400 font-normal">@arivera_builds • 1h</span>
                  </p>
                  <span className="text-[10px] font-mono text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">
                    Tweet 1 • Polished
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] text-stone-800 leading-relaxed">
                  Most teams automate too early. After 500k+ agent runs: determinism beats cleverness. Gate every side effect cleanly.
                </p>
                <p className="text-[11px] font-mono text-teal-700">
                  🔍 Toggle raw draft: ?u=you&amp;repo=public-posts&amp;post=ai-agents-reality
                </p>
              </div>
            </div>

            {/* Tweet 2 (Raw Reply) */}
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-bold text-xs flex items-center justify-center shrink-0">
                🧠
              </div>
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <p className="font-bold text-stone-900">
                    Alex Rivera <span className="text-stone-400 font-normal">Replying</span>
                  </p>
                  <span className="text-[10px] font-mono text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded">
                    Tweet 2 • Raw Origin
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#FBF7EC] border border-amber-200 font-mono text-[11px] text-stone-800 space-y-1">
                  <p className="font-bold text-amber-950">🧠 ORIGINAL BRAIN DUMP (Nov 4 • 6:18 AM):</p>
                  <p>&ldquo;- Agent ran unindexed DROP on staging... customers panicked.&rdquo;</p>
                  <p className="text-amber-800 flex items-center gap-1 pt-0.5">
                    <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" /> Context: Debugging staging for 4 hrs
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Carousel Indicator Dots + Shareable URL Strip */}
      <div className="px-4 sm:px-6 py-3 bg-white border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-stone-700 min-w-0">
          <Link2 className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
          <span className="text-stone-500 hidden sm:inline">Shareable URL:</span>
          <code className="font-mono text-teal-800 bg-teal-50 border border-teal-200/70 px-2 py-0.5 rounded truncate max-w-[230px] sm:max-w-none">
            ?u=you&amp;repo=public-posts&amp;post=ai-agents-reality
          </code>
        </div>

        {/* Dot Indicators */}
        <div className="flex items-center gap-1.5" aria-label="Scenario slide dots">
          {HERO_SCENARIOS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectScenario(idx)}
              aria-label={`Go to ${item.shortLabel}`}
              className={`h-2 rounded-full transition-all ${
                idx === scenarioIdx ? 'w-6 bg-teal-700' : 'w-2 bg-stone-300 hover:bg-stone-400'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onEnterStudio}
          className="text-xs font-bold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 shrink-0"
        >
          <span>Try this in Studio</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
