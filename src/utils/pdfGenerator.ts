import jsPDF from 'jspdf';
import { PostData } from '../types';
import { createZipBlob, dataUrlToUint8Array, triggerDownload } from './zipGenerator';

export type CarouselPlatform = 'linkedin' | 'x';
export type CarouselAspect = '4:5' | '1:1';
export type CarouselThemeId = 'editorial' | 'midnight' | 'ocean' | 'botanical' | 'mono' | 'framed' | 'native';
export type CarouselBackgroundTexture = 'dots' | 'grid' | 'clean';
export type FrameBorderColorId = 'sky' | 'sunset' | 'violet' | 'mint' | 'amber' | 'slate' | 'custom';

export interface FrameBorderPreset {
  id: Exclude<FrameBorderColorId, 'custom'>;
  name: string;
  start: string;
  end: string;
  accent: string;
}

export const FRAME_BORDER_PRESETS: Record<Exclude<FrameBorderColorId, 'custom'>, FrameBorderPreset> = {
  sky: {
    id: 'sky',
    name: 'Cyan Sky',
    start: '#38BDF8',
    end: '#06B6D4',
    accent: '#38BDF8',
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset Coral',
    start: '#FB7185',
    end: '#F59E0B',
    accent: '#FB7185',
  },
  violet: {
    id: 'violet',
    name: 'Electric Violet',
    start: '#818CF8',
    end: '#C084FC',
    accent: '#A78BFA',
  },
  mint: {
    id: 'mint',
    name: 'Emerald Mint',
    start: '#34D399',
    end: '#0D9488',
    accent: '#34D399',
  },
  amber: {
    id: 'amber',
    name: 'Golden Amber',
    start: '#FBBF24',
    end: '#D97706',
    accent: '#FBBF24',
  },
  slate: {
    id: 'slate',
    name: 'Carbon Slate',
    start: '#475569',
    end: '#0F172A',
    accent: '#94A3B8',
  },
};

export type FrameSurfaceMode = 'dark' | 'light';
export type CarouselHorizontalAlign = 'left' | 'center' | 'right';
export type CarouselVerticalAlign = 'top' | 'middle' | 'bottom';
export type CarouselFontFamily = 'sans' | 'serif' | 'mono';

export interface CarouselStyleOptions {
  themeId: CarouselThemeId;
  frameBorderColorId: FrameBorderColorId;
  customFrameColor: string;
  frameSurface: FrameSurfaceMode;
  nativeSurface: FrameSurfaceMode;
  showNativeDateTime: boolean;
  backgroundTexture: CarouselBackgroundTexture;
  textAlign: CarouselHorizontalAlign;
  verticalAlign: CarouselVerticalAlign;
  polishedFont: CarouselFontFamily;
  rawFont: CarouselFontFamily;
  polishedFontSize: number;
  rawFontSize: number;
  showAuthorHeader: boolean;
  showTitle: boolean;
  showTags: boolean;
  showRawMetadata: boolean;
  showTopSwitchBar: boolean;
  showSwipeButton: boolean;
  addBorder: boolean;
  portraitEffect: boolean;
  showLeftAccentStripe: boolean;
  cardShadow: boolean;
}

export const DEFAULT_CAROUSEL_STYLE: CarouselStyleOptions = {
  themeId: 'editorial',
  frameBorderColorId: 'sky',
  customFrameColor: '#38BDF8',
  frameSurface: 'dark',
  nativeSurface: 'light',
  showNativeDateTime: false,
  backgroundTexture: 'dots',
  textAlign: 'left',
  verticalAlign: 'top',
  polishedFont: 'sans',
  rawFont: 'mono',
  polishedFontSize: 0,
  rawFontSize: 0,
  showAuthorHeader: true,
  showTitle: true,
  showTags: true,
  showRawMetadata: true,
  showTopSwitchBar: true,
  showSwipeButton: true,
  addBorder: false,
  portraitEffect: false,
  showLeftAccentStripe: true,
  cardShadow: true,
};

const CAROUSEL_STYLE_STORAGE_KEY = 'ot_carousel_style_v1';

export function loadSavedCarouselStyle(): CarouselStyleOptions {
  try {
    const raw = localStorage.getItem(CAROUSEL_STYLE_STORAGE_KEY);
    if (!raw) return DEFAULT_CAROUSEL_STYLE;
    const parsed = JSON.parse(raw) as Partial<CarouselStyleOptions>;
    return {
      ...DEFAULT_CAROUSEL_STYLE,
      ...parsed,
    };
  } catch {
    return DEFAULT_CAROUSEL_STYLE;
  }
}

export function saveCarouselStyle(style: CarouselStyleOptions): void {
  try {
    localStorage.setItem(CAROUSEL_STYLE_STORAGE_KEY, JSON.stringify(style));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export interface CarouselThemePalette {
  id: CarouselThemeId;
  name: string;
  description: string;
  isDark: boolean;
  swatchPrimary: string;
  swatchSecondary: string;
  canvasBg: string;
  patternColor: string;
  frameBorderColor: string;
  topGradientStart: string;
  topGradientEnd: string;
  switchBarBg: string;
  switchBarBorder: string;
  switchInactiveText: string;
  counterBg: string;
  counterText: string;
  // Polished card tokens
  polishedAccent: string;
  polishedCardBg: string;
  polishedCardBorder: string;
  polishedTitleColor: string;
  polishedTextColor: string;
  polishedHeadingColor: string;
  polishedMutedColor: string;
  polishedCodeBg: string;
  polishedCodeColor: string;
  polishedDividerColor: string;
  polishedFooterBg: string;
  polishedFooterText: string;
  // Raw card tokens
  rawActiveBg: string;
  rawAccent: string;
  rawCardBg: string;
  rawCardBorder: string;
  rawBadgeBg: string;
  rawBadgeBorder: string;
  rawBadgeText: string;
  rawHeaderTitleColor: string;
  rawHeaderSubColor: string;
  rawMetaBg: string;
  rawMetaBorder: string;
  rawMetaText: string;
  rawMetaSubText: string;
  rawTextColor: string;
  rawHeadingColor: string;
  rawCodeBg: string;
  rawCodeColor: string;
  rawDividerColor: string;
  rawFooterBg: string;
  rawFooterBorder: string;
  rawFooterText: string;
}

export const CAROUSEL_THEMES: Record<CarouselThemeId, CarouselThemePalette> = {
  editorial: {
    id: 'editorial',
    name: 'Editorial Paper',
    description: 'Warm stone, deep teal & amber draft card',
    isDark: false,
    swatchPrimary: '#0F766E',
    swatchSecondary: '#D97706',
    canvasBg: '#FCFBF8',
    patternColor: 'rgba(120, 113, 108, 0.14)',
    frameBorderColor: '#D6D3CD',
    topGradientStart: '#0F766E',
    topGradientEnd: '#D97706',
    switchBarBg: '#F4F1EA',
    switchBarBorder: '#E7E2D8',
    switchInactiveText: '#57534E',
    counterBg: '#E7E2D8',
    counterText: '#44403C',
    polishedAccent: '#0F766E',
    polishedCardBg: '#FFFFFF',
    polishedCardBorder: '#E7E2D8',
    polishedTitleColor: '#1C1917',
    polishedTextColor: '#292524',
    polishedHeadingColor: '#0F766E',
    polishedMutedColor: '#57534E',
    polishedCodeBg: '#F4F1EA',
    polishedCodeColor: '#9A3412',
    polishedDividerColor: '#E7E2D8',
    polishedFooterBg: '#0F766E',
    polishedFooterText: '#FFFFFF',
    rawActiveBg: '#B45309',
    rawAccent: '#D97706',
    rawCardBg: '#FBF7EC',
    rawCardBorder: '#FDE68A',
    rawBadgeBg: '#FEF3C7',
    rawBadgeBorder: '#FCD34D',
    rawBadgeText: '#92400E',
    rawHeaderTitleColor: '#451A03',
    rawHeaderSubColor: 'rgba(120, 53, 15, 0.78)',
    rawMetaBg: 'rgba(254, 243, 199, 0.55)',
    rawMetaBorder: 'rgba(253, 230, 138, 0.95)',
    rawMetaText: '#78350F',
    rawMetaSubText: '#92400E',
    rawTextColor: '#1C1917',
    rawHeadingColor: '#92400E',
    rawCodeBg: '#FEF3C7',
    rawCodeColor: '#78350F',
    rawDividerColor: '#FDE68A',
    rawFooterBg: '#F4F1EA',
    rawFooterBorder: '#E7E2D8',
    rawFooterText: '#57534E',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight Ink',
    description: 'Deep slate dark mode with teal & gold glow',
    isDark: true,
    swatchPrimary: '#0F172A',
    swatchSecondary: '#14B8A6',
    canvasBg: '#0F172A',
    patternColor: 'rgba(148, 163, 184, 0.14)',
    frameBorderColor: 'rgba(148, 163, 184, 0.28)',
    topGradientStart: '#14B8A6',
    topGradientEnd: '#F59E0B',
    switchBarBg: '#1E293B',
    switchBarBorder: '#334155',
    switchInactiveText: '#CBD5E1',
    counterBg: '#334155',
    counterText: '#F8FAFC',
    polishedAccent: '#0D9488',
    polishedCardBg: '#1E293B',
    polishedCardBorder: '#334155',
    polishedTitleColor: '#F8FAFC',
    polishedTextColor: '#E2E8F0',
    polishedHeadingColor: '#2DD4BF',
    polishedMutedColor: '#94A3B8',
    polishedCodeBg: '#0F172A',
    polishedCodeColor: '#FCD34D',
    polishedDividerColor: '#334155',
    polishedFooterBg: '#0D9488',
    polishedFooterText: '#FFFFFF',
    rawActiveBg: '#D97706',
    rawAccent: '#F59E0B',
    rawCardBg: '#1C1917',
    rawCardBorder: '#78350F',
    rawBadgeBg: 'rgba(245, 158, 11, 0.18)',
    rawBadgeBorder: 'rgba(245, 158, 11, 0.45)',
    rawBadgeText: '#FCD34D',
    rawHeaderTitleColor: '#FEF3C7',
    rawHeaderSubColor: 'rgba(253, 230, 138, 0.72)',
    rawMetaBg: 'rgba(120, 53, 15, 0.32)',
    rawMetaBorder: 'rgba(217, 119, 6, 0.45)',
    rawMetaText: '#FDE68A',
    rawMetaSubText: '#FCD34D',
    rawTextColor: '#F5F5F4',
    rawHeadingColor: '#FBBF24',
    rawCodeBg: '#292524',
    rawCodeColor: '#FDE68A',
    rawDividerColor: '#44403C',
    rawFooterBg: '#1E293B',
    rawFooterBorder: '#334155',
    rawFooterText: '#E2E8F0',
  },
  ocean: {
    id: 'ocean',
    name: 'Ocean Blueprint',
    description: 'Crisp cobalt blue & sky drafting studio',
    isDark: false,
    swatchPrimary: '#1D4ED8',
    swatchSecondary: '#0284C7',
    canvasBg: '#F4F8FC',
    patternColor: 'rgba(37, 99, 235, 0.13)',
    frameBorderColor: '#BFDBFE',
    topGradientStart: '#1D4ED8',
    topGradientEnd: '#0EA5E9',
    switchBarBg: '#EFF6FF',
    switchBarBorder: '#DBEAFE',
    switchInactiveText: '#475569',
    counterBg: '#DBEAFE',
    counterText: '#1E3A8A',
    polishedAccent: '#1D4ED8',
    polishedCardBg: '#FFFFFF',
    polishedCardBorder: '#DBEAFE',
    polishedTitleColor: '#0F172A',
    polishedTextColor: '#1E293B',
    polishedHeadingColor: '#1D4ED8',
    polishedMutedColor: '#64748B',
    polishedCodeBg: '#EFF6FF',
    polishedCodeColor: '#0369A1',
    polishedDividerColor: '#DBEAFE',
    polishedFooterBg: '#1D4ED8',
    polishedFooterText: '#FFFFFF',
    rawActiveBg: '#0369A1',
    rawAccent: '#0284C7',
    rawCardBg: '#F8FAFC',
    rawCardBorder: '#BAE6FD',
    rawBadgeBg: '#E0F2FE',
    rawBadgeBorder: '#7DD3FC',
    rawBadgeText: '#075985',
    rawHeaderTitleColor: '#0C4A6E',
    rawHeaderSubColor: 'rgba(3, 105, 161, 0.78)',
    rawMetaBg: 'rgba(224, 242, 254, 0.65)',
    rawMetaBorder: 'rgba(125, 211, 252, 0.85)',
    rawMetaText: '#0C4A6E',
    rawMetaSubText: '#0369A1',
    rawTextColor: '#0F172A',
    rawHeadingColor: '#0369A1',
    rawCodeBg: '#E0F2FE',
    rawCodeColor: '#075985',
    rawDividerColor: '#BAE6FD',
    rawFooterBg: '#EFF6FF',
    rawFooterBorder: '#DBEAFE',
    rawFooterText: '#1E3A8A',
  },
  botanical: {
    id: 'botanical',
    name: 'Sage & Terracotta',
    description: 'Deep forest green paired with warm clay',
    isDark: false,
    swatchPrimary: '#166534',
    swatchSecondary: '#C2410C',
    canvasBg: '#F5F7F2',
    patternColor: 'rgba(22, 101, 52, 0.13)',
    frameBorderColor: '#BBF7D0',
    topGradientStart: '#15803D',
    topGradientEnd: '#EA580C',
    switchBarBg: '#ECFDF5',
    switchBarBorder: '#D1FAE5',
    switchInactiveText: '#44403C',
    counterBg: '#D1FAE5',
    counterText: '#14532D',
    polishedAccent: '#166534',
    polishedCardBg: '#FFFFFF',
    polishedCardBorder: '#DCFCE7',
    polishedTitleColor: '#14532D',
    polishedTextColor: '#1C1917',
    polishedHeadingColor: '#15803D',
    polishedMutedColor: '#57534E',
    polishedCodeBg: '#F0FDF4',
    polishedCodeColor: '#9A3412',
    polishedDividerColor: '#DCFCE7',
    polishedFooterBg: '#166534',
    polishedFooterText: '#FFFFFF',
    rawActiveBg: '#C2410C',
    rawAccent: '#EA580C',
    rawCardBg: '#FFF8F3',
    rawCardBorder: '#FED7AA',
    rawBadgeBg: '#FFEDD5',
    rawBadgeBorder: '#FDBA74',
    rawBadgeText: '#9A3412',
    rawHeaderTitleColor: '#7C2D12',
    rawHeaderSubColor: 'rgba(154, 52, 18, 0.78)',
    rawMetaBg: 'rgba(255, 237, 213, 0.6)',
    rawMetaBorder: 'rgba(253, 186, 116, 0.9)',
    rawMetaText: '#7C2D12',
    rawMetaSubText: '#9A3412',
    rawTextColor: '#1C1917',
    rawHeadingColor: '#9A3412',
    rawCodeBg: '#FFEDD5',
    rawCodeColor: '#7C2D12',
    rawDividerColor: '#FED7AA',
    rawFooterBg: '#ECFDF5',
    rawFooterBorder: '#D1FAE5',
    rawFooterText: '#14532D',
  },
  mono: {
    id: 'mono',
    name: 'Crisp Monograph',
    description: 'High-contrast gallery black & white ink',
    isDark: false,
    swatchPrimary: '#171717',
    swatchSecondary: '#737373',
    canvasBg: '#F5F5F5',
    patternColor: 'rgba(23, 23, 23, 0.14)',
    frameBorderColor: '#A3A3A3',
    topGradientStart: '#171717',
    topGradientEnd: '#525252',
    switchBarBg: '#EAEAEA',
    switchBarBorder: '#D4D4D4',
    switchInactiveText: '#525252',
    counterBg: '#D4D4D4',
    counterText: '#171717',
    polishedAccent: '#171717',
    polishedCardBg: '#FFFFFF',
    polishedCardBorder: '#D4D4D4',
    polishedTitleColor: '#171717',
    polishedTextColor: '#262626',
    polishedHeadingColor: '#171717',
    polishedMutedColor: '#525252',
    polishedCodeBg: '#F5F5F5',
    polishedCodeColor: '#171717',
    polishedDividerColor: '#E5E5E5',
    polishedFooterBg: '#171717',
    polishedFooterText: '#FFFFFF',
    rawActiveBg: '#262626',
    rawAccent: '#525252',
    rawCardBg: '#FAFAFA',
    rawCardBorder: '#D4D4D4',
    rawBadgeBg: '#EFEFEF',
    rawBadgeBorder: '#D4D4D4',
    rawBadgeText: '#262626',
    rawHeaderTitleColor: '#171717',
    rawHeaderSubColor: '#525252',
    rawMetaBg: '#F0F0F0',
    rawMetaBorder: '#D4D4D4',
    rawMetaText: '#262626',
    rawMetaSubText: '#525252',
    rawTextColor: '#171717',
    rawHeadingColor: '#262626',
    rawCodeBg: '#EAEAEA',
    rawCodeColor: '#171717',
    rawDividerColor: '#D4D4D4',
    rawFooterBg: '#EAEAEA',
    rawFooterBorder: '#D4D4D4',
    rawFooterText: '#171717',
  },
  framed: {
    id: 'framed',
    name: 'Padded Frame',
    description: 'Floating dark card inside a customizable gradient border',
    isDark: true,
    swatchPrimary: '#09090B',
    swatchSecondary: '#38BDF8',
    canvasBg: '#38BDF8',
    patternColor: 'rgba(255, 255, 255, 0.18)',
    frameBorderColor: 'rgba(255, 255, 255, 0.35)',
    topGradientStart: '#38BDF8',
    topGradientEnd: '#06B6D4',
    switchBarBg: '#141417',
    switchBarBorder: 'rgba(255, 255, 255, 0.12)',
    switchInactiveText: '#A1A1AA',
    counterBg: '#27272A',
    counterText: '#F4F4F5',
    polishedAccent: '#38BDF8',
    polishedCardBg: '#09090B',
    polishedCardBorder: 'rgba(255, 255, 255, 0.12)',
    polishedTitleColor: '#FFFFFF',
    polishedTextColor: '#F4F4F5',
    polishedHeadingColor: '#38BDF8',
    polishedMutedColor: '#A1A1AA',
    polishedCodeBg: '#18181B',
    polishedCodeColor: '#7DD3FC',
    polishedDividerColor: 'rgba(255, 255, 255, 0.12)',
    polishedFooterBg: '#18181B',
    polishedFooterText: '#FFFFFF',
    rawActiveBg: '#D97706',
    rawAccent: '#F59E0B',
    rawCardBg: '#12100E',
    rawCardBorder: 'rgba(255, 255, 255, 0.12)',
    rawBadgeBg: 'rgba(245, 158, 11, 0.16)',
    rawBadgeBorder: 'rgba(245, 158, 11, 0.45)',
    rawBadgeText: '#FCD34D',
    rawHeaderTitleColor: '#FEF3C7',
    rawHeaderSubColor: 'rgba(253, 230, 138, 0.72)',
    rawMetaBg: 'rgba(245, 158, 11, 0.12)',
    rawMetaBorder: 'rgba(245, 158, 11, 0.35)',
    rawMetaText: '#FDE68A',
    rawMetaSubText: '#FCD34D',
    rawTextColor: '#F5F5F4',
    rawHeadingColor: '#FBBF24',
    rawCodeBg: '#292524',
    rawCodeColor: '#FDE68A',
    rawDividerColor: 'rgba(255, 255, 255, 0.12)',
    rawFooterBg: '#1C1917',
    rawFooterBorder: 'rgba(255, 255, 255, 0.12)',
    rawFooterText: '#E7E5E4',
  },
  native: {
    id: 'native',
    name: 'Native Post',
    description: 'Native LinkedIn & X feed text post styling (Light & Dark)',
    isDark: false,
    swatchPrimary: '#FFFFFF',
    swatchSecondary: '#0A66C2',
    canvasBg: '#FFFFFF',
    patternColor: 'rgba(0, 0, 0, 0.05)',
    frameBorderColor: '#E0DFDC',
    topGradientStart: '#0A66C2',
    topGradientEnd: '#1D9BF0',
    switchBarBg: '#F3F2EF',
    switchBarBorder: '#E0DFDC',
    switchInactiveText: '#666666',
    counterBg: '#EDF3F8',
    counterText: '#0A66C2',
    polishedAccent: '#0A66C2',
    polishedCardBg: '#FFFFFF',
    polishedCardBorder: '#E0DFDC',
    polishedTitleColor: '#191919',
    polishedTextColor: '#191919',
    polishedHeadingColor: '#0A66C2',
    polishedMutedColor: '#666666',
    polishedCodeBg: '#F3F2EF',
    polishedCodeColor: '#191919',
    polishedDividerColor: '#EBEBEB',
    polishedFooterBg: '#F3F2EF',
    polishedFooterText: '#191919',
    rawActiveBg: '#191919',
    rawAccent: '#0A66C2',
    rawCardBg: '#FFFFFF',
    rawCardBorder: '#E0DFDC',
    rawBadgeBg: '#F3F2EF',
    rawBadgeBorder: '#E0DFDC',
    rawBadgeText: '#191919',
    rawHeaderTitleColor: '#191919',
    rawHeaderSubColor: '#666666',
    rawMetaBg: '#F8F7F4',
    rawMetaBorder: '#E0DFDC',
    rawMetaText: '#191919',
    rawMetaSubText: '#666666',
    rawTextColor: '#191919',
    rawHeadingColor: '#0A66C2',
    rawCodeBg: '#F3F2EF',
    rawCodeColor: '#191919',
    rawDividerColor: '#EBEBEB',
    rawFooterBg: '#F3F2EF',
    rawFooterBorder: '#E0DFDC',
    rawFooterText: '#191919',
  },
};

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function shiftHexColor(hex: string, delta: number): string {
  const rgb = parseHexRgb(hex);
  if (!rgb) return hex;
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const [r, g, b] = rgb.map((c) => clamp(c + delta));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b
    .toString(16)
    .padStart(2, '0')}`;
}

function isBrightHex(hex: string): boolean {
  const rgb = parseHexRgb(hex);
  if (!rgb) return false;
  const luminance = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  return luminance > 0.6;
}

export function resolveFrameBorderColors(style: CarouselStyleOptions): {
  start: string;
  end: string;
  accent: string;
  contrastText: string;
} {
  if (style.frameBorderColorId === 'custom' && parseHexRgb(style.customFrameColor)) {
    const start = shiftHexColor(style.customFrameColor, 18);
    const end = shiftHexColor(style.customFrameColor, -22);
    const accent = shiftHexColor(style.customFrameColor, 32);
    return {
      start,
      end,
      accent,
      contrastText: isBrightHex(start) ? '#09090B' : '#FFFFFF',
    };
  }
  const preset =
    FRAME_BORDER_PRESETS[
      style.frameBorderColorId === 'custom' ? 'sky' : style.frameBorderColorId
    ] || FRAME_BORDER_PRESETS.sky;
  return {
    start: preset.start,
    end: preset.end,
    accent: preset.accent,
    contrastText: isBrightHex(preset.accent) ? '#09090B' : '#FFFFFF',
  };
}

export interface PdfTextSpan {
  text: string;
  x: number;
  y: number;
  width: number;
  fontSize: number;
  fontFamily: 'helvetica' | 'times' | 'courier';
  fontStyle: 'normal' | 'bold' | 'italic' | 'bolditalic';
}

export interface CarouselRenderOptions {
  platform?: CarouselPlatform;
  aspect?: CarouselAspect;
  style?: Partial<CarouselStyleOptions>;
}

export interface CarouselSlide {
  dataUrl: string;
  label: string;
  kind: 'polished' | 'raw';
  pageNumber: number;
  width: number;
  height: number;
  textSpans?: PdfTextSpan[];
}

const SLIDE_W = 1080;
const SLIDE_H = 1350;
// Render at 1.5x for crisp retina previews & exports while keeping file size lean
const SCALE = 1.5;

interface TextSpan {
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
  strike?: boolean;
}

interface ParsedBlock {
  type: 'heading' | 'paragraph' | 'bullet' | 'numbered' | 'quote' | 'divider' | 'spacer';
  level?: number;
  prefix?: string;
  spans: TextSpan[];
}

/**
 * Parses inline Markdown spans (**bold**, *italic*, `code`, ~~strike~~, [label](url))
 */
function parseInlineSpans(input: string): TextSpan[] {
  const cleaned = input.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, '$1');
  const spans: TextSpan[] = [];
  const tokenRegex = /(\*\*[^*\n]+\*\*|__[^_\n]+__|`[^`\n]+`|~~[^~\n]+~~|\*[^*\n]+\*|_[^_\n]+_)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(cleaned)) !== null) {
    if (match.index > lastIndex) {
      spans.push({ text: cleaned.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('**') || token.startsWith('__')) {
      spans.push({ text: token.slice(2, -2), bold: true });
    } else if (token.startsWith('`')) {
      spans.push({ text: token.slice(1, -1), code: true });
    } else if (token.startsWith('~~')) {
      spans.push({ text: token.slice(2, -2), strike: true });
    } else if (token.startsWith('*') || token.startsWith('_')) {
      spans.push({ text: token.slice(1, -1), italic: true });
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < cleaned.length) {
    spans.push({ text: cleaned.slice(lastIndex) });
  }

  return spans.length > 0 ? spans : [{ text: '' }];
}

/**
 * Parses multi-line text / Markdown into structured layout blocks
 */
function parseContentBlocks(content: string): ParsedBlock[] {
  const lines = (content || '').replace(/\r\n/g, '\n').split('\n');
  const blocks: ParsedBlock[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      // Collapse consecutive spacers
      if (blocks.length > 0 && blocks[blocks.length - 1].type !== 'spacer') {
        blocks.push({ type: 'spacer', spans: [] });
      }
      continue;
    }

    if (/^(?:---|\*\*\*|___)$/.test(trimmed)) {
      blocks.push({ type: 'divider', spans: [] });
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        spans: parseInlineSpans(headingMatch[2]),
      });
      continue;
    }

    const quoteMatch = trimmed.match(/^>\s*(.+)$/);
    if (quoteMatch) {
      blocks.push({
        type: 'quote',
        spans: parseInlineSpans(quoteMatch[1]),
      });
      continue;
    }

    const checklistMatch = trimmed.match(/^[-*]\s+\[([ xX])\]\s+(.+)$/);
    if (checklistMatch) {
      const checked = checklistMatch[1].toLowerCase() === 'x';
      blocks.push({
        type: 'bullet',
        prefix: checked ? '☑' : '☐',
        spans: parseInlineSpans(checklistMatch[2]),
      });
      continue;
    }

    const bulletMatch = trimmed.match(/^(?:[-*•])\s+(.+)$/);
    if (bulletMatch) {
      blocks.push({
        type: 'bullet',
        prefix: '•',
        spans: parseInlineSpans(bulletMatch[1]),
      });
      continue;
    }

    const numMatch = trimmed.match(/^(\d+[.)])\s+(.+)$/);
    if (numMatch) {
      blocks.push({
        type: 'numbered',
        prefix: numMatch[1],
        spans: parseInlineSpans(numMatch[2]),
      });
      continue;
    }

    blocks.push({
      type: 'paragraph',
      spans: parseInlineSpans(trimmed),
    });
  }

  // Strip trailing spacers
  while (blocks.length > 0 && blocks[blocks.length - 1].type === 'spacer') {
    blocks.pop();
  }

  return blocks;
}

interface PositionedLine {
  blockType: ParsedBlock['type'];
  level?: number;
  prefix?: string;
  segments: Array<{
    text: string;
    bold?: boolean;
    italic?: boolean;
    code?: boolean;
    strike?: boolean;
    width: number;
  }>;
  lineHeight: number;
  marginTop: number;
  isFirstLineOfBlock: boolean;
}

function getCanvasFont(
  baseFont: string,
  monoFont: string,
  size: number,
  opts: { bold?: boolean; italic?: boolean; code?: boolean }
): string {
  if (opts.code) {
    return `500 ${Math.round(size * 0.9)}px ${monoFont}`;
  }
  const weight = opts.bold ? '700' : '400';
  const style = opts.italic ? 'italic ' : '';
  return `${style}${weight} ${size}px ${baseFont}`;
}

/**
 * Wraps structured blocks into measured lines for pagination & drawing
 */
function layoutBlocks(
  ctx: CanvasRenderingContext2D,
  blocks: ParsedBlock[],
  maxWidth: number,
  baseFontSize: number,
  baseFont: string,
  monoFont: string
): PositionedLine[] {
  const lines: PositionedLine[] = [];

  for (const block of blocks) {
    if (block.type === 'spacer') {
      lines.push({
        blockType: 'spacer',
        segments: [],
        lineHeight: Math.round(baseFontSize * 0.6),
        marginTop: 0,
        isFirstLineOfBlock: true,
      });
      continue;
    }

    if (block.type === 'divider') {
      lines.push({
        blockType: 'divider',
        segments: [],
        lineHeight: 22,
        marginTop: 8,
        isFirstLineOfBlock: true,
      });
      continue;
    }

    const isHeading = block.type === 'heading';
    const fontSize = isHeading
      ? block.level === 1
        ? Math.round(baseFontSize * 1.32)
        : Math.round(baseFontSize * 1.15)
      : block.type === 'quote'
      ? Math.round(baseFontSize * 0.96)
      : baseFontSize;

    const lineHeight = Math.round(fontSize * 1.46);
    const indent =
      block.type === 'bullet' || block.type === 'numbered'
        ? 36
        : block.type === 'quote'
        ? 26
        : 0;
    const availableWidth = maxWidth - indent;

    // Flatten spans into word tokens preserving styling
    const wordTokens: Array<{
      text: string;
      bold?: boolean;
      italic?: boolean;
      code?: boolean;
      strike?: boolean;
    }> = [];

    for (const span of block.spans) {
      const parts = span.text.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        wordTokens.push({
          text: part,
          bold: span.bold || isHeading,
          italic: span.italic || block.type === 'quote',
          code: span.code,
          strike: span.strike,
        });
      }
    }

    let currentSegments: PositionedLine['segments'] = [];
    let currentLineWidth = 0;
    let isFirst = true;

    const pushLine = () => {
      lines.push({
        blockType: block.type,
        level: block.level,
        prefix: isFirst ? block.prefix : undefined,
        segments: currentSegments,
        lineHeight,
        marginTop: isFirst && isHeading ? 8 : 0,
        isFirstLineOfBlock: isFirst,
      });
      currentSegments = [];
      currentLineWidth = 0;
      isFirst = false;
    };

    for (const token of wordTokens) {
      const isWhitespace = /^\s+$/.test(token.text);
      if (isWhitespace && currentSegments.length === 0) {
        continue;
      }

      ctx.font = getCanvasFont(baseFont, monoFont, fontSize, token);
      const tokenWidth = ctx.measureText(token.text).width;

      if (currentLineWidth + tokenWidth > availableWidth && currentSegments.length > 0 && !isWhitespace) {
        pushLine();
      }

      // Break single ultra-long words if wider than availableWidth
      if (tokenWidth > availableWidth && !isWhitespace) {
        let chunk = '';
        for (const ch of token.text) {
          const nextChunk = chunk + ch;
          const nextW = ctx.measureText(nextChunk).width;
          if (currentLineWidth + nextW > availableWidth && chunk.length > 0) {
            currentSegments.push({ ...token, text: chunk, width: ctx.measureText(chunk).width });
            pushLine();
            chunk = ch;
          } else {
            chunk = nextChunk;
          }
        }
        if (chunk) {
          const w = ctx.measureText(chunk).width;
          currentSegments.push({ ...token, text: chunk, width: w });
          currentLineWidth += w;
        }
        continue;
      }

      if (!(isWhitespace && currentSegments.length === 0)) {
        currentSegments.push({ ...token, width: tokenWidth });
        currentLineWidth += tokenWidth;
      }
    }

    if (currentSegments.length > 0 || isFirst) {
      pushLine();
    }
  }

  return lines;
}

function paginateLines(lines: PositionedLine[], maxPageHeight: number): PositionedLine[][] {
  if (lines.length === 0) return [[]];

  const pages: PositionedLine[][] = [];
  let currentPage: PositionedLine[] = [];
  let currentHeight = 0;

  for (const line of lines) {
    // Skip leading spacer on a brand-new page
    if (currentPage.length === 0 && line.blockType === 'spacer') {
      continue;
    }

    const needed = line.lineHeight + line.marginTop;
    if (currentHeight + needed > maxPageHeight && currentPage.length > 0) {
      // Trim trailing spacer from previous page
      while (currentPage.length > 0 && currentPage[currentPage.length - 1].blockType === 'spacer') {
        currentPage.pop();
      }
      pages.push(currentPage);
      currentPage = [];
      currentHeight = 0;

      if (line.blockType === 'spacer') continue;
    }

    currentPage.push(line);
    currentHeight += needed;
  }

  if (currentPage.length > 0) {
    pages.push(currentPage);
  }

  return pages.length > 0 ? pages : [[]];
}

/**
 * Auto-scales font size down until parsed blocks fit on a single slide,
 * appending an ellipsis on the final visible line only if the minimum font size still overflows.
 */
function fitBlocksToSinglePage(
  ctx: CanvasRenderingContext2D,
  blocks: ParsedBlock[],
  maxWidth: number,
  maxPageHeight: number,
  startFontSize: number,
  minFontSize: number,
  baseFont: string,
  monoFont: string
): { pageLines: PositionedLine[]; fontSize: number } {
  for (let size = startFontSize; size >= minFontSize; size--) {
    const lines = layoutBlocks(ctx, blocks, maxWidth, size, baseFont, monoFont);
    const pages = paginateLines(lines, maxPageHeight);
    if (pages.length <= 1) {
      return { pageLines: pages[0] || [], fontSize: size };
    }
  }

  const fallbackLines = layoutBlocks(ctx, blocks, maxWidth, minFontSize, baseFont, monoFont);
  const pages = paginateLines(fallbackLines, maxPageHeight);
  const firstPage = (pages[0] || []).slice();
  if (pages.length > 1 && firstPage.length > 0) {
    const lastLine = firstPage[firstPage.length - 1];
    ctx.font = getCanvasFont(baseFont, monoFont, minFontSize, {});
    const ellipsisWidth = ctx.measureText(' ...').width;
    lastLine.segments = [
      ...lastLine.segments,
      { text: ' ...', width: ellipsisWidth },
    ];
  }
  return { pageLines: firstPage, fontSize: minFontSize };
}

/**
 * Resolves paginated or single-slide lines while honoring explicit user font sizes
 * (including values computed by Fit Text and subsequent +/- adjustments).
 */
function resolvePagesForSlide(
  ctx: CanvasRenderingContext2D,
  blocks: ParsedBlock[],
  maxWidth: number,
  bodyAreaHeight: number,
  initialFontSize: number,
  userSpecifiedFontSize: number,
  autoMinFontSize: number,
  forceSingleSlide: boolean,
  baseFont: string,
  monoFont: string
): { pages: PositionedLine[][]; fontSize: number } {
  if (!forceSingleSlide) {
    const effectiveSize = userSpecifiedFontSize > 0 ? userSpecifiedFontSize : initialFontSize;
    const lines = layoutBlocks(ctx, blocks, maxWidth, effectiveSize, baseFont, monoFont);
    return { pages: paginateLines(lines, bodyAreaHeight), fontSize: effectiveSize };
  }

  if (userSpecifiedFontSize <= 0) {
    const fitted = fitBlocksToSinglePage(
      ctx,
      blocks,
      maxWidth,
      bodyAreaHeight,
      initialFontSize,
      autoMinFontSize,
      baseFont,
      monoFont
    );
    return { pages: [fitted.pageLines], fontSize: fitted.fontSize };
  }

  const lines = layoutBlocks(ctx, blocks, maxWidth, userSpecifiedFontSize, baseFont, monoFont);
  const pages = paginateLines(lines, bodyAreaHeight);
  const firstPage = (pages[0] || []).slice();
  if (pages.length > 1 && firstPage.length > 0) {
    const lastLine = firstPage[firstPage.length - 1];
    ctx.font = getCanvasFont(baseFont, monoFont, userSpecifiedFontSize, {});
    const ellipsisWidth = ctx.measureText(' ...').width;
    lastLine.segments = [
      ...lastLine.segments,
      { text: ' ...', width: ellipsisWidth },
    ];
  }
  return { pages: [firstPage], fontSize: userSpecifiedFontSize };
}

function findMaxFittingFontSize(
  ctx: CanvasRenderingContext2D,
  blocks: ParsedBlock[],
  maxWidth: number,
  maxAreaHeight: number,
  baseFont: string,
  monoFont: string,
  minSize: number = 10,
  maxSize: number = 72
): number {
  const safeHeight = Math.max(80, Math.floor(maxAreaHeight * 0.96));
  let low = minSize;
  let high = maxSize;
  let best = minSize;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const lines = layoutBlocks(ctx, blocks, maxWidth, mid, baseFont, monoFont);
    const pages = paginateLines(lines, safeHeight);
    if (pages.length <= 1) {
      best = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return best;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function resolveFontStack(
  family: CarouselFontFamily,
  sansFont: string,
  serifFont: string,
  monoFont: string
): string {
  if (family === 'serif') return serifFont;
  if (family === 'mono') return monoFont;
  return sansFont;
}

function measureLinesHeight(lines: PositionedLine[]): number {
  let total = 0;
  for (const line of lines) {
    total += line.marginTop + line.lineHeight;
  }
  return total;
}

function computeAlignedBlockY(
  startY: number,
  areaHeight: number,
  contentHeight: number,
  vertical: CarouselVerticalAlign
): number {
  const extra = Math.max(0, areaHeight - contentHeight);
  if (vertical === 'middle') return startY + Math.round(extra / 2);
  if (vertical === 'bottom') return startY + Math.round(extra);
  return startY;
}

function drawAlignedTitle(
  ctx: CanvasRenderingContext2D,
  titleText: string,
  startX: number,
  y: number,
  maxWidth: number,
  fontSize: number,
  titleFont: string,
  titleColor: string,
  dividerColor: string,
  horizontal: CarouselHorizontalAlign
): number {
  ctx.fillStyle = titleColor;
  ctx.font = `700 ${fontSize}px ${titleFont}`;
  ctx.textBaseline = 'top';

  let clipped = titleText;
  while (clipped.length > 8 && ctx.measureText(clipped).width > maxWidth) {
    clipped = clipped.slice(0, -4) + '...';
  }

  if (horizontal === 'center') {
    ctx.textAlign = 'center';
    ctx.fillText(clipped, startX + maxWidth / 2, y);
  } else if (horizontal === 'right') {
    ctx.textAlign = 'right';
    ctx.fillText(clipped, startX + maxWidth, y);
  } else {
    ctx.textAlign = 'left';
    ctx.fillText(clipped, startX, y);
  }
  ctx.textAlign = 'left';

  const dividerY = y + Math.round(fontSize * 1.55);
  ctx.strokeStyle = dividerColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(startX, dividerY);
  ctx.lineTo(startX + maxWidth, dividerY);
  ctx.stroke();

  return dividerY + 22;
}

function drawLinesOnCanvas(
  ctx: CanvasRenderingContext2D,
  lines: PositionedLine[],
  startX: number,
  startY: number,
  maxWidth: number,
  baseFontSize: number,
  baseFont: string,
  monoFont: string,
  theme: {
    textColor: string;
    headingColor: string;
    accentColor: string;
    quoteBarColor: string;
    codeBg: string;
    codeColor: string;
    dividerColor: string;
  },
  align: {
    horizontal?: CarouselHorizontalAlign;
    vertical?: CarouselVerticalAlign;
    areaHeight?: number;
  } = {}
) {
  const horizontal = align.horizontal ?? 'left';
  const vertical = align.vertical ?? 'top';
  let y = align.areaHeight
    ? computeAlignedBlockY(startY, align.areaHeight, measureLinesHeight(lines), vertical)
    : startY;

  for (const line of lines) {
    y += line.marginTop;

    if (line.blockType === 'spacer') {
      y += line.lineHeight;
      continue;
    }

    if (line.blockType === 'divider') {
      ctx.save();
      ctx.strokeStyle = theme.dividerColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX, y + line.lineHeight / 2);
      ctx.lineTo(startX + maxWidth, y + line.lineHeight / 2);
      ctx.stroke();
      ctx.restore();
      y += line.lineHeight;
      continue;
    }

    const isHeading = line.blockType === 'heading';
    const fontSize = isHeading
      ? line.level === 1
        ? Math.round(baseFontSize * 1.32)
        : Math.round(baseFontSize * 1.15)
      : line.blockType === 'quote'
      ? Math.round(baseFontSize * 0.96)
      : baseFontSize;

    const indent =
      line.blockType === 'bullet' || line.blockType === 'numbered'
        ? 36
        : line.blockType === 'quote'
        ? 26
        : 0;

    const lineContentWidth = line.segments.reduce((sum, seg) => sum + seg.width, 0);
    const prefixReserve = line.prefix ? 24 : 0;

    let x: number;
    if (horizontal === 'center') {
      const totalCenterSpan = prefixReserve + lineContentWidth;
      const blockLeft = startX + Math.max(0, Math.round((maxWidth - totalCenterSpan) / 2));
      x = blockLeft + prefixReserve;

      if (line.blockType === 'quote') {
        ctx.save();
        ctx.fillStyle = theme.quoteBarColor;
        ctx.fillRect(Math.max(startX, blockLeft - 16), y + 4, 5, line.lineHeight - 6);
        ctx.restore();
      }
      if (line.prefix) {
        ctx.save();
        ctx.font = `700 ${fontSize}px ${baseFont}`;
        ctx.fillStyle = theme.accentColor;
        ctx.textBaseline = 'top';
        ctx.fillText(line.prefix, blockLeft, y + 2);
        ctx.restore();
      }
    } else if (horizontal === 'right') {
      x = startX + Math.max(0, maxWidth - lineContentWidth - (line.blockType === 'quote' ? 16 : 0));

      if (line.blockType === 'quote') {
        ctx.save();
        ctx.fillStyle = theme.quoteBarColor;
        ctx.fillRect(startX + maxWidth - 5, y + 4, 5, line.lineHeight - 6);
        ctx.restore();
      }
      if (line.prefix) {
        ctx.save();
        ctx.font = `700 ${fontSize}px ${baseFont}`;
        ctx.fillStyle = theme.accentColor;
        ctx.textBaseline = 'top';
        ctx.fillText(line.prefix, Math.max(startX, x - prefixReserve - 6), y + 2);
        ctx.restore();
      }
    } else {
      if (line.blockType === 'quote') {
        ctx.save();
        ctx.fillStyle = theme.quoteBarColor;
        ctx.fillRect(startX + 4, y + 4, 5, line.lineHeight - 6);
        ctx.restore();
      }
      if (line.prefix) {
        ctx.save();
        ctx.font = `700 ${fontSize}px ${baseFont}`;
        ctx.fillStyle = theme.accentColor;
        ctx.textBaseline = 'top';
        ctx.fillText(line.prefix, startX + 2, y + 2);
        ctx.restore();
      }
      x = startX + indent;
    }

    const textY = y + Math.round((line.lineHeight - fontSize) * 0.25);

    for (const seg of line.segments) {
      ctx.save();
      ctx.font = getCanvasFont(baseFont, monoFont, fontSize, seg);
      ctx.textBaseline = 'top';

      if (seg.code) {
        const padX = 6;
        const padY = 2;
        ctx.fillStyle = theme.codeBg;
        drawRoundedRect(ctx, x - 1, textY - padY, seg.width + padX, fontSize + padY * 2, 6);
        ctx.fill();
        ctx.fillStyle = theme.codeColor;
        ctx.fillText(seg.text, x + 2, textY);
      } else {
        ctx.fillStyle = isHeading ? theme.headingColor : theme.textColor;
        ctx.fillText(seg.text, x, textY);
      }

      if (seg.strike) {
        ctx.strokeStyle = theme.textColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, textY + fontSize * 0.52);
        ctx.lineTo(x + seg.width, textY + fontSize * 0.52);
        ctx.stroke();
      }
      ctx.restore();

      x += seg.width;
    }

    y += line.lineHeight;
  }
}

async function loadCorsSafeImage(src?: string): Promise<HTMLImageElement | null> {
  if (!src) return null;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 2200);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawAvatar(
  ctx: CanvasRenderingContext2D,
  avatarImg: HTMLImageElement | null,
  authorName: string,
  cx: number,
  cy: number,
  radius: number,
  accentHex: string,
  portraitEffect: boolean = false
) {
  if (portraitEffect) {
    // Soft luminous portrait halo + studio depth shadow around avatar
    ctx.save();
    const glow = ctx.createRadialGradient(cx, cy, radius * 0.65, cx, cy, radius * 1.65);
    glow.addColorStop(0, `${accentHex}55`);
    glow.addColorStop(1, `${accentHex}00`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.65, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (avatarImg) {
    ctx.drawImage(avatarImg, cx - radius, cy - radius, radius * 2, radius * 2);
  } else {
    ctx.fillStyle = accentHex;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    const initials = (authorName || 'OT')
      .trim()
      .split(/\s+/)
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(radius * 0.78)}px Inter, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials || 'OT', cx, cy + 2);
  }
  ctx.restore();

  // Ring border
  ctx.save();
  ctx.strokeStyle = portraitEffect ? accentHex : `${accentHex}55`;
  ctx.lineWidth = portraitEffect ? 3.5 : 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawSlideBackdrop(
  ctx: CanvasRenderingContext2D,
  slideW: number,
  slideH: number,
  theme: CarouselThemePalette,
  style: CarouselStyleOptions,
  reverseGradient: boolean
) {
  ctx.fillStyle = theme.canvasBg;
  ctx.fillRect(0, 0, slideW, slideH);

  // Portrait Spotlight & Studio Vignette effect
  if (style.portraitEffect) {
    const spotlight = ctx.createRadialGradient(
      slideW / 2,
      slideH * 0.36,
      slideW * 0.08,
      slideW / 2,
      slideH * 0.45,
      slideW * 0.78
    );
    if (theme.isDark) {
      spotlight.addColorStop(0, `${theme.topGradientStart}24`);
      spotlight.addColorStop(0.6, 'rgba(15, 23, 42, 0.0)');
      spotlight.addColorStop(1, 'rgba(2, 6, 23, 0.55)');
    } else {
      spotlight.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      spotlight.addColorStop(0.62, 'rgba(255, 255, 255, 0.0)');
      spotlight.addColorStop(1, 'rgba(28, 25, 23, 0.11)');
    }
    ctx.fillStyle = spotlight;
    ctx.fillRect(0, 0, slideW, slideH);
  }

  // Surface texture
  if (style.backgroundTexture === 'dots') {
    ctx.fillStyle = theme.patternColor;
    for (let gx = 28; gx < slideW; gx += 28) {
      for (let gy = 28; gy < slideH; gy += 28) {
        ctx.fillRect(gx, gy, 1.6, 1.6);
      }
    }
  } else if (style.backgroundTexture === 'grid') {
    ctx.save();
    ctx.strokeStyle = theme.patternColor;
    ctx.lineWidth = 1;
    for (let gx = 36; gx < slideW; gx += 36) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, slideH);
      ctx.stroke();
    }
    for (let gy = 36; gy < slideH; gy += 36) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(slideW, gy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Top accent gradient bar
  const grad = ctx.createLinearGradient(0, 0, slideW, 0);
  grad.addColorStop(0, reverseGradient ? theme.topGradientEnd : theme.topGradientStart);
  grad.addColorStop(1, reverseGradient ? theme.topGradientStart : theme.topGradientEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, slideW, 14);

  // Outer editorial border frame
  if (style.addBorder) {
    ctx.save();
    ctx.strokeStyle = theme.frameBorderColor;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 22, 24, slideW - 44, slideH - 46, 26);
    ctx.stroke();

    ctx.strokeStyle = `${reverseGradient ? theme.rawAccent : theme.polishedAccent}44`;
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, 30, 32, slideW - 60, slideH - 62, 20);
    ctx.stroke();
    ctx.restore();
  }
}

function drawTopSwitchBar(
  ctx: CanvasRenderingContext2D,
  slideW: number,
  activeSide: 'polished' | 'raw',
  pageNum: number,
  totalSlides: number,
  theme: CarouselThemePalette,
  sansFont: string,
  monoFont: string
) {
  ctx.fillStyle = theme.switchBarBg;
  drawRoundedRect(ctx, 60, 44, slideW - 120, 74, 18);
  ctx.fill();
  ctx.strokeStyle = theme.switchBarBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  if (activeSide === 'polished') {
    ctx.fillStyle = theme.polishedAccent;
    drawRoundedRect(ctx, 70, 54, 365, 54, 12);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 21px ${sansFont}`;
    ctx.fillText('1. AI Polished Post', 70 + 365 / 2, 81);

    ctx.fillStyle = theme.switchInactiveText;
    ctx.font = `600 20px ${sansFont}`;
    ctx.fillText('2. Original Human Thinking  →', 661, 81);
  } else {
    ctx.fillStyle = theme.switchInactiveText;
    ctx.font = `600 20px ${sansFont}`;
    ctx.fillText('←  1. AI Polished Post', 248, 81);

    ctx.fillStyle = theme.rawActiveBg;
    drawRoundedRect(ctx, 434, 54, 440, 54, 12);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 21px ${sansFont}`;
    ctx.fillText('2. Original Human Thinking', 434 + 440 / 2, 81);
  }

  // Slide Counter Badge on right
  ctx.fillStyle = activeSide === 'raw' ? theme.rawBadgeBg : theme.counterBg;
  drawRoundedRect(ctx, 886, 61, 118, 40, 20);
  ctx.fill();
  ctx.fillStyle = activeSide === 'raw' ? theme.rawBadgeText : theme.counterText;
  ctx.font = `700 18px ${monoFont}`;
  ctx.fillText(`${pageNum} / ${totalSlides}`, 945, 81);
  ctx.textAlign = 'left';
}

function drawSwipeFooter(
  ctx: CanvasRenderingContext2D,
  slideW: number,
  footerY: number,
  label: string,
  showArrowButton: boolean,
  bgColor: string,
  borderColor: string | null,
  textColor: string,
  sansFont: string
) {
  const barW = slideW - 120;
  const barH = 76;
  const centerY = footerY + barH / 2;

  ctx.fillStyle = bgColor;
  drawRoundedRect(ctx, 60, footerY, barW, barH, 18);
  ctx.fill();

  if (borderColor) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.fillStyle = textColor;
  ctx.font = `700 22px ${sansFont}`;
  ctx.textBaseline = 'middle';

  if (showArrowButton) {
    ctx.textAlign = 'left';
    ctx.fillText(label, 96, centerY);

    // Pill "Swipe →" tactile button on right edge
    const pillW = 148;
    const pillH = 46;
    const pillX = 60 + barW - pillW - 16;
    const pillY = centerY - pillH / 2;

    ctx.save();
    ctx.fillStyle = borderColor ? textColor : 'rgba(255, 255, 255, 0.22)';
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 12);
    ctx.fill();
    ctx.fillStyle = borderColor ? bgColor : '#FFFFFF';
    ctx.font = `700 19px ${sansFont}`;
    ctx.textAlign = 'center';
    ctx.fillText('Swipe  →', pillX + pillW / 2, centerY + 1);
    ctx.restore();
  } else {
    ctx.textAlign = 'center';
    ctx.fillText(label, slideW / 2, centerY);
  }
  ctx.textAlign = 'left';
}

const WINANSI_SPECIAL_MAP: Record<string, string> = {
  '\u2192': '->',
  '\u2190': '<-',
  '\u2026': '...',
};

function sanitizePdfOverlayText(raw: string): string {
  let out = '';
  for (const ch of raw) {
    if (WINANSI_SPECIAL_MAP[ch]) {
      out += WINANSI_SPECIAL_MAP[ch];
      continue;
    }
    const code = ch.charCodeAt(0);
    if (
      (code >= 0x20 && code <= 0x7e) ||
      (code >= 0xa0 && code <= 0xff) ||
      code === 0x2013 ||
      code === 0x2014 ||
      code === 0x2018 ||
      code === 0x2019 ||
      code === 0x201c ||
      code === 0x201d ||
      code === 0x2022 ||
      code === 0x20ac ||
      code === 0x2122
    ) {
      out += ch;
    }
  }
  return out.replace(/\u00a0/g, ' ');
}

function recordCanvasTextSpan(
  spans: PdfTextSpan[],
  ctx: CanvasRenderingContext2D,
  raw: string,
  x: number,
  y: number,
  maxWidth?: number
) {
  if (!raw) return;
  const hadNonEmptyRaw = raw.trim().length > 0;
  const sanitized = sanitizePdfOverlayText(raw);
  const cleaned = raw !== sanitized ? sanitized.trim() : sanitized;
  if (!cleaned || (hadNonEmptyRaw && cleaned.trim().length === 0)) return;

  const fontMatch = ctx.font.match(/(\d+(?:\.\d+)?)px/);
  const fontSize = fontMatch ? parseFloat(fontMatch[1]) : 16;
  const fullWidth = ctx.measureText(raw).width;
  const width = maxWidth !== undefined ? Math.min(fullWidth, maxWidth) : fullWidth;

  let leftX = x;
  if (ctx.textAlign === 'center') {
    leftX = x - width / 2;
  } else if (ctx.textAlign === 'right' || ctx.textAlign === 'end') {
    leftX = x - width;
  }

  let baselineY = y;
  switch (ctx.textBaseline) {
    case 'top':
    case 'hanging':
      baselineY = y + fontSize * 0.82;
      break;
    case 'middle':
      baselineY = y + fontSize * 0.34;
      break;
    case 'bottom':
    case 'ideographic':
      baselineY = y - fontSize * 0.16;
      break;
    case 'alphabetic':
    default:
      baselineY = y;
      break;
  }

  const isItalic = /\bitalic\b/i.test(ctx.font);
  const isBold = /\b(bold|[6-9]00)\b/i.test(ctx.font);
  const fontFamily: PdfTextSpan['fontFamily'] = /mono|jetbrains|courier|menlo/i.test(ctx.font)
    ? 'courier'
    : /serif|merriweather|georgia|times/i.test(ctx.font)
    ? 'times'
    : 'helvetica';
  const fontStyle: PdfTextSpan['fontStyle'] =
    isBold && isItalic
      ? 'bolditalic'
      : isBold
      ? 'bold'
      : isItalic
      ? 'italic'
      : 'normal';

  spans.push({
    text: cleaned,
    x: leftX,
    y: baselineY,
    width: Math.max(1, width),
    fontSize,
    fontFamily,
    fontStyle,
  });
}

function mergeAdjacentTextSpans(rawSpans: PdfTextSpan[]): PdfTextSpan[] {
  const merged: PdfTextSpan[] = [];
  for (const span of rawSpans) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      prev.fontFamily === span.fontFamily &&
      prev.fontStyle === span.fontStyle &&
      Math.abs(prev.fontSize - span.fontSize) < 0.5 &&
      Math.abs(prev.y - span.y) < 2 &&
      span.x >= prev.x - 2 &&
      span.x <= prev.x + prev.width + prev.fontSize * 0.45
    ) {
      const gap = span.x - (prev.x + prev.width);
      const needsSpace =
        gap > prev.fontSize * 0.16 &&
        !/\s$/.test(prev.text) &&
        !/^\s/.test(span.text);
      prev.text += (needsSpace ? ' ' : '') + span.text;
      prev.width = Math.max(prev.width, span.x + span.width - prev.x);
      continue;
    }
    merged.push({ ...span });
  }
  return merged.filter((s) => s.text.trim().length > 0);
}

function createHiResCanvas(
  slideW: number = SLIDE_W,
  slideH: number = SLIDE_H
): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  getTextSpans: () => PdfTextSpan[];
} {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(slideW * SCALE);
  canvas.height = Math.round(slideH * SCALE);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(SCALE, SCALE);

  const recordedSpans: PdfTextSpan[] = [];
  const originalFillText = ctx.fillText.bind(ctx);
  ctx.fillText = ((text: string, x: number, y: number, maxWidth?: number) => {
    if (maxWidth !== undefined) {
      originalFillText(text, x, y, maxWidth);
    } else {
      originalFillText(text, x, y);
    }
    recordCanvasTextSpan(recordedSpans, ctx, String(text), x, y, maxWidth);
  }) as typeof ctx.fillText;

  return {
    canvas,
    ctx,
    getTextSpans: () => mergeAdjacentTextSpans(recordedSpans),
  };
}

function drawFramedBackdrop(
  ctx: CanvasRenderingContext2D,
  slideW: number,
  slideH: number,
  frameColors: { start: string; end: string; accent: string },
  style: CarouselStyleOptions
) {
  // Vibrant gradient outer padded frame (matching studio screenshot framing)
  const bgGrad = ctx.createLinearGradient(0, 0, slideW, slideH);
  bgGrad.addColorStop(0, frameColors.start);
  bgGrad.addColorStop(1, frameColors.end);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, slideW, slideH);

  // Subtle surface texture on the padded border
  if (style.backgroundTexture === 'dots') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    for (let gx = 28; gx < slideW; gx += 28) {
      for (let gy = 28; gy < slideH; gy += 28) {
        ctx.fillRect(gx, gy, 1.6, 1.6);
      }
    }
  } else if (style.backgroundTexture === 'grid') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1;
    for (let gx = 36; gx < slideW; gx += 36) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, slideH);
      ctx.stroke();
    }
    for (let gy = 36; gy < slideH; gy += 36) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(slideW, gy);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Soft radial studio spotlight glow
  if (style.portraitEffect) {
    const glow = ctx.createRadialGradient(
      slideW / 2,
      slideH * 0.4,
      slideW * 0.08,
      slideW / 2,
      slideH * 0.45,
      slideW * 0.85
    );
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
    glow.addColorStop(0.6, 'rgba(255, 255, 255, 0.0)');
    glow.addColorStop(1, 'rgba(2, 6, 23, 0.24)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, slideW, slideH);
  }

  // Optional outer hairline matte frame
  if (style.addBorder) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, 20, 20, slideW - 40, slideH - 40, 32);
    ctx.stroke();
    ctx.restore();
  }
}

async function renderFramedCarouselSlides(
  post: PostData,
  platform: CarouselPlatform,
  aspect: CarouselAspect,
  style: CarouselStyleOptions
): Promise<CarouselSlide[]> {
  const slideW = SLIDE_W;
  const slideH = aspect === '1:1' ? 1080 : SLIDE_H;
  const forceTwoSlides = platform === 'x';
  const frameColors = resolveFrameBorderColors(style);

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const avatarImg = style.showAuthorHeader ? await loadCorsSafeImage(post.authorAvatar) : null;

  const sansFont = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const serifFont = 'Merriweather, Georgia, serif';
  const monoFont = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
  const polishedBaseFont = resolveFontStack(style.polishedFont, sansFont, serifFont, monoFont);
  const rawBaseFont = resolveFontStack(style.rawFont, sansFont, serifFont, monoFont);

  // Floating dark card dimensions inside generous colored padding
  const pad = 58;
  const cardX = pad;
  const cardY = pad;
  const cardW = slideW - pad * 2;
  const cardH = slideH - pad * 2;
  const contentX = cardX + 46;
  const textMaxWidth = cardW - 92;

  const hasTags = style.showTags && Boolean(post.tags && post.tags.length > 0);
  const topSwitchOffset = style.showTopSwitchBar ? 68 : 0;
  const authorOffset = style.showAuthorHeader ? 98 : 0;
  const footerReserve = style.showSwipeButton ? 84 : 30;
  const tagsReserve = hasTags ? 40 : 0;

  const { ctx: measureCtx } = createHiResCanvas(slideW, slideH);
  const polishedBlocks = parseContentBlocks(post.polishedContent || '(No polished content yet)');
  const polishedTitle =
    style.showTitle && post.title?.trim() && post.title.trim() !== post.id ? post.title.trim() : '';

  const isLongPolished = (post.polishedContent || '').length > 900;
  const initialPolishedFontSize =
    style.polishedFontSize > 0
      ? style.polishedFontSize
      : aspect === '1:1'
      ? isLongPolished
        ? 21
        : 24
      : isLongPolished
      ? 24
      : 27;
  const polishedTitleHeight = polishedTitle ? 72 : 0;

  const polishedStartOffset = 38 + topSwitchOffset + authorOffset;
  const polishedGroupAreaHeight = Math.max(
    200,
    cardH - polishedStartOffset - footerReserve - tagsReserve
  );
  const polishedBodyAreaHeight = Math.max(180, polishedGroupAreaHeight - polishedTitleHeight);

  const polishedResolved = resolvePagesForSlide(
    measureCtx,
    polishedBlocks,
    textMaxWidth,
    polishedBodyAreaHeight,
    initialPolishedFontSize,
    style.polishedFontSize,
    10,
    forceTwoSlides,
    polishedBaseFont,
    monoFont
  );
  const polishedFontSize = polishedResolved.fontSize;
  const polishedPages = polishedResolved.pages;

  // Raw Human Thinking measurement
  const rawBlocks = parseContentBlocks(post.rawContent || '(No raw thoughts captured yet)');
  const isLongRaw = (post.rawContent || '').length > 950;
  const initialRawFontSize =
    style.rawFontSize > 0
      ? style.rawFontSize
      : aspect === '1:1'
      ? isLongRaw
        ? 19
        : 21
      : isLongRaw
      ? 21
      : 23;
  const rawHeaderBlockH = 74 + (style.showRawMetadata ? 68 : 0);
  const rawStartOffset = 38 + topSwitchOffset + rawHeaderBlockH;
  const rawBodyAreaHeight = Math.max(220, cardH - rawStartOffset - footerReserve);

  const rawResolved = resolvePagesForSlide(
    measureCtx,
    rawBlocks,
    textMaxWidth,
    rawBodyAreaHeight,
    initialRawFontSize,
    style.rawFontSize,
    10,
    forceTwoSlides,
    rawBaseFont,
    monoFont
  );
  const rawFontSize = rawResolved.fontSize;
  const rawPages = rawResolved.pages;

  const totalSlides = polishedPages.length + rawPages.length;
  const slides: CarouselSlide[] = [];
  const isLightFrame = style.frameSurface === 'light';
  const lightReadableAccent = isBrightHex(frameColors.end)
    ? shiftHexColor(frameColors.end, -55)
    : frameColors.end;

  const ui = isLightFrame
    ? {
        cardShadowColor: 'rgba(15, 23, 42, 0.28)',
        cardBorder: 'rgba(255, 255, 255, 0.9)',
        switchBg: '#F4F1EA',
        switchBorder: '#E7E2D8',
        switchInactive: '#57534E',
        counterBg: '#E7E2D8',
        counterText: '#292524',
        polishedCardBg: '#FFFFFF',
        polishedTitle: '#1C1917',
        polishedHandle: '#78716C',
        polishedHeadline: '#57534E',
        polishedDivider: '#E7E2D8',
        polishedBody: '#292524',
        polishedHeading: lightReadableAccent,
        polishedCodeBg: '#F4F1EA',
        polishedCodeText: '#9A3412',
        polishedTags: lightReadableAccent,
        footerDivider: '#E7E2D8',
        footerLabel: '#57534E',
        rawCardBg: '#FBF7EC',
        rawBadgeBg: '#FEF3C7',
        rawBadgeBorder: '#FCD34D',
        rawBadgeText: '#92400E',
        rawHeaderTitle: '#451A03',
        rawHeaderSub: 'rgba(120, 53, 15, 0.78)',
        rawDivider: '#FDE68A',
        rawMetaBg: 'rgba(254, 243, 199, 0.65)',
        rawMetaBorder: '#FDE68A',
        rawMetaDate: '#78350F',
        rawMetaCtx: '#92400E',
        rawBody: '#1C1917',
        rawHeading: '#92400E',
        rawCodeBg: '#FEF3C7',
        rawCodeText: '#78350F',
      }
    : {
        cardShadowColor: 'rgba(2, 6, 23, 0.45)',
        cardBorder: 'rgba(255, 255, 255, 0.1)',
        switchBg: '#141418',
        switchBorder: 'rgba(255, 255, 255, 0.09)',
        switchInactive: '#A1A1AA',
        counterBg: '#27272A',
        counterText: '#F4F4F5',
        polishedCardBg: '#09090B',
        polishedTitle: '#FFFFFF',
        polishedHandle: '#71717A',
        polishedHeadline: '#A1A1AA',
        polishedDivider: 'rgba(255, 255, 255, 0.12)',
        polishedBody: '#F4F4F5',
        polishedHeading: frameColors.accent,
        polishedCodeBg: '#18181B',
        polishedCodeText: '#FDE68A',
        polishedTags: frameColors.accent,
        footerDivider: 'rgba(255, 255, 255, 0.1)',
        footerLabel: '#A1A1AA',
        rawCardBg: '#12100E',
        rawBadgeBg: 'rgba(245, 158, 11, 0.16)',
        rawBadgeBorder: 'rgba(245, 158, 11, 0.4)',
        rawBadgeText: '#FCD34D',
        rawHeaderTitle: '#FEF3C7',
        rawHeaderSub: 'rgba(253, 230, 138, 0.72)',
        rawDivider: 'rgba(255, 255, 255, 0.1)',
        rawMetaBg: 'rgba(245, 158, 11, 0.11)',
        rawMetaBorder: 'rgba(245, 158, 11, 0.35)',
        rawMetaDate: '#FDE68A',
        rawMetaCtx: '#FCD34D',
        rawBody: '#F5F5F4',
        rawHeading: '#FBBF24',
        rawCodeBg: '#292524',
        rawCodeText: '#FDE68A',
      };

  const drawFloatingCardShell = (
    ctx: CanvasRenderingContext2D,
    fillHex: string
  ) => {
    ctx.save();
    if (style.cardShadow) {
      ctx.shadowColor = ui.cardShadowColor;
      ctx.shadowBlur = 46;
      ctx.shadowOffsetY = 18;
    }
    ctx.fillStyle = fillHex;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 30);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = ui.cardBorder;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 30);
    ctx.stroke();

    if (style.showLeftAccentStripe) {
      ctx.save();
      ctx.fillStyle = isLightFrame ? lightReadableAccent : frameColors.accent;
      drawRoundedRect(ctx, cardX + 2, cardY + 28, 6, cardH - 56, 3);
      ctx.fill();
      ctx.restore();
    }
  };

  const drawFramedTopSwitch = (
    ctx: CanvasRenderingContext2D,
    activeSide: 'polished' | 'raw',
    pageNum: number
  ) => {
    const barY = cardY + 30;
    const barH = 48;
    ctx.fillStyle = ui.switchBg;
    drawRoundedRect(ctx, contentX, barY, textMaxWidth, barH, 14);
    ctx.fill();
    ctx.strokeStyle = ui.switchBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    if (activeSide === 'polished') {
      ctx.fillStyle = isLightFrame ? lightReadableAccent : frameColors.accent;
      drawRoundedRect(ctx, contentX + 5, barY + 5, 310, barH - 10, 10);
      ctx.fill();

      ctx.fillStyle = isLightFrame ? '#FFFFFF' : frameColors.contrastText;
      ctx.font = `700 18px ${sansFont}`;
      ctx.fillText('1. AI Polished Post', contentX + 5 + 155, barY + barH / 2);

      ctx.fillStyle = ui.switchInactive;
      ctx.font = `600 17px ${sansFont}`;
      ctx.fillText('2. Original Human Thinking →', contentX + 530, barY + barH / 2);
    } else {
      ctx.fillStyle = ui.switchInactive;
      ctx.font = `600 17px ${sansFont}`;
      ctx.fillText('← 1. AI Polished Post', contentX + 160, barY + barH / 2);

      ctx.fillStyle = '#D97706';
      drawRoundedRect(ctx, contentX + 336, barY + 5, 390, barH - 10, 10);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 18px ${sansFont}`;
      ctx.fillText('2. Original Human Thinking', contentX + 336 + 195, barY + barH / 2);
    }

    // Counter pill
    ctx.fillStyle = ui.counterBg;
    drawRoundedRect(ctx, contentX + textMaxWidth - 104, barY + 9, 96, 30, 15);
    ctx.fill();
    ctx.fillStyle = ui.counterText;
    ctx.font = `700 16px ${monoFont}`;
    ctx.fillText(`${pageNum} / ${totalSlides}`, contentX + textMaxWidth - 56, barY + barH / 2);
    ctx.textAlign = 'left';
  };

  const drawFramedBottomFooter = (
    ctx: CanvasRenderingContext2D,
    label: string,
    showButton: boolean
  ) => {
    const lineY = cardY + cardH - 78;
    ctx.strokeStyle = ui.footerDivider;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(contentX, lineY);
    ctx.lineTo(contentX + textMaxWidth, lineY);
    ctx.stroke();

    const rowY = lineY + 34;
    ctx.fillStyle = ui.footerLabel;
    ctx.font = `600 18px ${sansFont}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(label, contentX, rowY);

    if (showButton) {
      const btnW = 140;
      const btnH = 40;
      const btnX = contentX + textMaxWidth - btnW;
      const btnY = rowY - btnH / 2;

      const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX + btnW, btnY);
      btnGrad.addColorStop(0, frameColors.start);
      btnGrad.addColorStop(1, frameColors.end);
      ctx.fillStyle = btnGrad;
      drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 12);
      ctx.fill();

      ctx.fillStyle = frameColors.contrastText;
      ctx.font = `700 17px ${sansFont}`;
      ctx.textAlign = 'center';
      ctx.fillText('Swipe  →', btnX + btnW / 2, rowY + 1);
      ctx.textAlign = 'left';
    }
  };

  // RENDER FRAMED POLISHED SLIDES
  polishedPages.forEach((pageLines, idx) => {
    const pageNum = idx + 1;
    const { canvas, ctx, getTextSpans } = createHiResCanvas(slideW, slideH);

    drawFramedBackdrop(ctx, slideW, slideH, frameColors, style);
    drawFloatingCardShell(ctx, ui.polishedCardBg);

    if (style.showTopSwitchBar) {
      drawFramedTopSwitch(ctx, 'polished', pageNum);
    }

    let cursorY = cardY + 38 + topSwitchOffset;

    if (style.showAuthorHeader) {
      drawAvatar(
        ctx,
        avatarImg,
        post.authorName,
        contentX + 34,
        cursorY + 34,
        34,
        isLightFrame ? lightReadableAccent : frameColors.accent,
        style.portraitEffect
      );

      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = ui.polishedTitle;
      ctx.font = `700 26px ${sansFont}`;
      ctx.fillText(post.authorName || 'Author', contentX + 86, cursorY + 29);

      if (post.authorHandle) {
        const nameW = ctx.measureText(post.authorName || 'Author').width;
        ctx.fillStyle = ui.polishedHandle;
        ctx.font = `500 19px ${monoFont}`;
        ctx.fillText(post.authorHandle, Math.min(contentX + 98 + nameW, contentX + textMaxWidth - 160), cursorY + 29);
      }

      if (post.authorTitle) {
        ctx.fillStyle = ui.polishedHeadline;
        ctx.font = `400 18px ${sansFont}`;
        let headline = post.authorTitle;
        while (headline.length > 10 && ctx.measureText(headline).width > textMaxWidth - 96) {
          headline = headline.slice(0, -4) + '...';
        }
        ctx.fillText(headline, contentX + 86, cursorY + 60);
      }

      cursorY += authorOffset;
    }

    const hasFirstTitle = idx === 0 && Boolean(polishedTitle);
    const titleFontForSlide = style.polishedFont === 'mono' ? monoFont : serifFont;
    const totalGroupH = (hasFirstTitle ? polishedTitleHeight : 0) + measureLinesHeight(pageLines);
    const groupAvailH = cardY + cardH - footerReserve - tagsReserve - cursorY;
    let alignedStartY = computeAlignedBlockY(
      cursorY,
      groupAvailH,
      totalGroupH,
      style.verticalAlign
    );

    if (hasFirstTitle) {
      alignedStartY = drawAlignedTitle(
        ctx,
        polishedTitle,
        contentX,
        alignedStartY,
        textMaxWidth,
        30,
        titleFontForSlide,
        ui.polishedTitle,
        ui.polishedDivider,
        style.textAlign
      );
    }

    drawLinesOnCanvas(
      ctx,
      pageLines,
      contentX,
      alignedStartY,
      textMaxWidth,
      polishedFontSize,
      polishedBaseFont,
      monoFont,
      {
        textColor: ui.polishedBody,
        headingColor: ui.polishedHeading,
        accentColor: ui.polishedHeading,
        quoteBarColor: ui.polishedHeading,
        codeBg: ui.polishedCodeBg,
        codeColor: ui.polishedCodeText,
        dividerColor: ui.polishedDivider,
      },
      {
        horizontal: style.textAlign,
        vertical: 'top',
      }
    );

    if (idx === polishedPages.length - 1 && hasTags) {
      ctx.font = `600 18px ${sansFont}`;
      ctx.fillStyle = ui.polishedTags;
      ctx.textBaseline = 'bottom';
      ctx.fillText(post.tags.slice(0, 5).join('   '), contentX, cardY + cardH - (style.showSwipeButton ? 94 : 30));
    }

    if (style.showSwipeButton) {
      const footerLabel =
        idx < polishedPages.length - 1
          ? 'Continue reading AI Polished Post'
          : platform === 'x'
          ? 'Next image: Unfiltered human draft'
          : 'Next slide: Unfiltered human draft';
      drawFramedBottomFooter(ctx, footerLabel, true);
    }

    slides.push({
      dataUrl: canvas.toDataURL('image/png'),
      label: polishedPages.length > 1 ? `AI Polished Post (${idx + 1}/${polishedPages.length})` : 'AI Polished Post',
      kind: 'polished',
      pageNumber: pageNum,
      width: slideW,
      height: slideH,
      textSpans: getTextSpans(),
    });
  });

  // RENDER FRAMED RAW HUMAN THINKING SLIDES
  rawPages.forEach((pageLines, idx) => {
    const pageNum = polishedPages.length + idx + 1;
    const { canvas, ctx, getTextSpans } = createHiResCanvas(slideW, slideH);

    drawFramedBackdrop(ctx, slideW, slideH, frameColors, style);
    drawFloatingCardShell(ctx, ui.rawCardBg);

    if (style.showTopSwitchBar) {
      drawFramedTopSwitch(ctx, 'raw', pageNum);
    }

    let cursorY = cardY + 38 + topSwitchOffset;

    ctx.fillStyle = ui.rawBadgeBg;
    drawRoundedRect(ctx, contentX, cursorY, 44, 44, 12);
    ctx.fill();
    ctx.strokeStyle = ui.rawBadgeBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = `22px ${sansFont}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🧠', contentX + 22, cursorY + 23);
    ctx.textAlign = 'left';

    ctx.textBaseline = 'top';
    ctx.fillStyle = ui.rawHeaderTitle;
    ctx.font = `700 20px ${sansFont}`;
    ctx.fillText('ORIGINAL HUMAN THINKING', contentX + 58, cursorY + 2);

    ctx.fillStyle = ui.rawHeaderSub;
    ctx.font = `400 16px ${sansFont}`;
    ctx.fillText('Raw notes, mind maps, drafts & resources', contentX + 58, cursorY + 28);

    ctx.fillStyle = ui.rawBadgeBg;
    drawRoundedRect(ctx, contentX + textMaxWidth - 134, cursorY + 5, 134, 32, 10);
    ctx.fill();
    ctx.strokeStyle = ui.rawBadgeBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = ui.rawBadgeText;
    ctx.font = `600 14px ${sansFont}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Unedited draft', contentX + textMaxWidth - 67, cursorY + 21);
    ctx.textAlign = 'left';

    ctx.strokeStyle = ui.rawDivider;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(contentX, cursorY + 60);
    ctx.lineTo(contentX + textMaxWidth, cursorY + 60);
    ctx.stroke();

    cursorY += 74;

    if (style.showRawMetadata) {
      ctx.fillStyle = ui.rawMetaBg;
      drawRoundedRect(ctx, contentX, cursorY, textMaxWidth, 48, 12);
      ctx.fill();
      ctx.strokeStyle = ui.rawMetaBorder;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const stripCenterY = cursorY + 24;
      const originDateText = post.rawNoteDate?.trim() || 'Captured raw draft';
      ctx.fillStyle = ui.rawMetaDate;
      ctx.font = `600 16px ${monoFont}`;
      ctx.textBaseline = 'middle';
      ctx.fillText(`🕒 ${originDateText}`, contentX + 16, stripCenterY);

      const dateW = ctx.measureText(`🕒 ${originDateText}`).width;
      const rawContext = post.rawNoteContext?.trim();
      if (rawContext) {
        const contextX = contentX + 16 + dateW + 20;
        const maxCtxW = contentX + textMaxWidth - 16 - contextX;
        if (maxCtxW > 110) {
          ctx.fillStyle = ui.rawMetaCtx;
          ctx.font = `italic 16px ${sansFont}`;
          let ctxDisplay = `•  ${rawContext}`;
          while (ctxDisplay.length > 8 && ctx.measureText(ctxDisplay).width > maxCtxW) {
            ctxDisplay = ctxDisplay.slice(0, -4) + '...';
          }
          ctx.fillText(ctxDisplay, contextX, stripCenterY);
        }
      }
      cursorY += 68;
    }

    drawLinesOnCanvas(
      ctx,
      pageLines,
      contentX,
      cursorY,
      textMaxWidth,
      rawFontSize,
      rawBaseFont,
      monoFont,
      {
        textColor: ui.rawBody,
        headingColor: ui.rawHeading,
        accentColor: '#D97706',
        quoteBarColor: '#F59E0B',
        codeBg: ui.rawCodeBg,
        codeColor: ui.rawCodeText,
        dividerColor: ui.rawDivider,
      },
      {
        horizontal: style.textAlign,
        vertical: style.verticalAlign,
        areaHeight: rawBodyAreaHeight,
      }
    );

    if (style.showSwipeButton) {
      const hasMoreRaw = idx < rawPages.length - 1;
      const footerLabel = hasMoreRaw
        ? 'Continue reading raw notes'
        : `Original Thinking  •  ${post.authorName || 'Author'}${post.authorHandle ? ` (${post.authorHandle})` : ''}`;
      drawFramedBottomFooter(ctx, footerLabel, hasMoreRaw);
    }

    slides.push({
      dataUrl: canvas.toDataURL('image/png'),
      label: rawPages.length > 1 ? `Original Human Thinking (${idx + 1}/${rawPages.length})` : 'Original Human Thinking',
      kind: 'raw',
      pageNumber: pageNum,
      width: slideW,
      height: slideH,
      textSpans: getTextSpans(),
    });
  });

  return slides;
}

function drawVectorGlobe(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, cy, r * 0.46, r, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.stroke();
  ctx.restore();
}

function formatNativeXTimestamp(iso?: string): string {
  const parsed = iso ? new Date(iso) : new Date();
  const date = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const timeStr = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  const dateStr = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return `${timeStr} · ${dateStr}`;
}

async function renderNativeCarouselSlides(
  post: PostData,
  platform: CarouselPlatform,
  aspect: CarouselAspect,
  style: CarouselStyleOptions
): Promise<CarouselSlide[]> {
  const slideW = SLIDE_W;
  const slideH = aspect === '1:1' ? 1080 : SLIDE_H;
  const forceTwoSlides = platform === 'x';
  const isDark = style.nativeSurface === 'dark';

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const avatarImg = style.showAuthorHeader ? await loadCorsSafeImage(post.authorAvatar) : null;

  const nativeSans =
    platform === 'linkedin'
      ? '-apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
      : '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const serifFont = 'Merriweather, Georgia, serif';
  const monoFont = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
  const polishedBaseFont = resolveFontStack(style.polishedFont, nativeSans, serifFont, monoFont);
  const rawBaseFont = resolveFontStack(style.rawFont, nativeSans, serifFont, monoFont);

  const tokens =
    platform === 'linkedin'
      ? isDark
        ? {
            canvasBg: '#1B1F23',
            cardBorder: '#38434F',
            textPrimary: '#E9EAEA',
            textSecondary: '#A1A6AB',
            accent: '#70B5F9',
            pillBg: '#282F36',
            pillActiveBg: 'rgba(112, 181, 249, 0.16)',
            pillBorder: '#38434F',
            divider: '#303841',
            codeBg: '#282F36',
            codeColor: '#E9EAEA',
            rawNoteBg: '#22272C',
            rawNoteBorder: '#38434F',
            rawAccent: '#FBBF24',
            rawBadgeBg: 'rgba(245, 158, 11, 0.16)',
            rawBadgeText: '#FCD34D',
            swipeBtnText: '#1B1F23',
          }
        : {
            canvasBg: '#FFFFFF',
            cardBorder: '#E0DFDC',
            textPrimary: '#191919',
            textSecondary: '#666666',
            accent: '#0A66C2',
            pillBg: '#F3F2EF',
            pillActiveBg: '#EDF3F8',
            pillBorder: '#E0DFDC',
            divider: '#EBEBEB',
            codeBg: '#F3F2EF',
            codeColor: '#191919',
            rawNoteBg: '#F8F7F4',
            rawNoteBorder: '#E0DFDC',
            rawAccent: '#B45309',
            rawBadgeBg: '#FEF3C7',
            rawBadgeText: '#92400E',
            swipeBtnText: '#FFFFFF',
          }
      : isDark
      ? {
          canvasBg: '#000000',
          cardBorder: '#2F3336',
          textPrimary: '#E7E9EA',
          textSecondary: '#71767B',
          accent: '#1D9BF0',
          pillBg: '#16181C',
          pillActiveBg: 'rgba(29, 155, 240, 0.16)',
          pillBorder: '#2F3336',
          divider: '#2F3336',
          codeBg: '#16181C',
          codeColor: '#E7E9EA',
          rawNoteBg: '#16181C',
          rawNoteBorder: '#2F3336',
          rawAccent: '#F59E0B',
          rawBadgeBg: 'rgba(245, 158, 11, 0.16)',
          rawBadgeText: '#FCD34D',
          swipeBtnText: '#FFFFFF',
        }
      : {
          canvasBg: '#FFFFFF',
          cardBorder: '#EFF3F4',
          textPrimary: '#0F1419',
          textSecondary: '#536471',
          accent: '#1D9BF0',
          pillBg: '#F7F9F9',
          pillActiveBg: 'rgba(29, 155, 240, 0.12)',
          pillBorder: '#CFD9DE',
          divider: '#EFF3F4',
          codeBg: '#F7F9F9',
          codeColor: '#0F1419',
          rawNoteBg: '#F7F9F9',
          rawNoteBorder: '#CFD9DE',
          rawAccent: '#D97706',
          rawBadgeBg: 'rgba(245, 158, 11, 0.14)',
          rawBadgeText: '#92400E',
          swipeBtnText: '#FFFFFF',
        };

  const padX = platform === 'linkedin' ? 68 : 72;
  const contentWidth = slideW - padX * 2;

  const topSwitchOffset = style.showTopSwitchBar ? 64 : 0;
  const authorOffset = style.showAuthorHeader ? (platform === 'linkedin' ? 114 : 102) : 0;
  const footerReserve = style.showNativeDateTime || style.showSwipeButton ? 82 : 44;
  const hasTags = style.showTags && Boolean(post.tags && post.tags.length > 0);
  const tagsReserve = hasTags ? 46 : 0;

  const { ctx: measureCtx } = createHiResCanvas(slideW, slideH);

  // In Native Post mode, blend title smoothly into body as a bold opening hook if present
  const rawTitle =
    style.showTitle && post.title?.trim() && post.title.trim() !== post.id ? post.title.trim() : '';
  const bodySource = (post.polishedContent || '(No polished content yet)').trim();
  const shouldPrependHook =
    Boolean(rawTitle) && !bodySource.toLowerCase().startsWith(rawTitle.toLowerCase());
  const polishedMarkdown = shouldPrependHook ? `**${rawTitle}**\n\n${bodySource}` : bodySource;
  const polishedBlocks = parseContentBlocks(polishedMarkdown);

  const isLongPolished = polishedMarkdown.length > 900;
  const initialPolishedFontSize =
    style.polishedFontSize > 0
      ? style.polishedFontSize
      : aspect === '1:1'
      ? isLongPolished
        ? 22
        : 25
      : isLongPolished
      ? 24
      : platform === 'x'
      ? 28
      : 27;

  const polishedStartY = 46 + topSwitchOffset + authorOffset;
  const polishedBodyAreaHeight = Math.max(
    220,
    slideH - polishedStartY - footerReserve - tagsReserve - 16
  );

  const polishedResolved = resolvePagesForSlide(
    measureCtx,
    polishedBlocks,
    contentWidth,
    polishedBodyAreaHeight,
    initialPolishedFontSize,
    style.polishedFontSize,
    10,
    forceTwoSlides,
    polishedBaseFont,
    monoFont
  );
  const polishedFontSize = polishedResolved.fontSize;
  const polishedPages = polishedResolved.pages;

  // Raw Human Thinking layout
  const rawBlocks = parseContentBlocks(post.rawContent || '(No raw thoughts captured yet)');
  const isLongRaw = (post.rawContent || '').length > 950;
  const initialRawFontSize =
    style.rawFontSize > 0
      ? style.rawFontSize
      : aspect === '1:1'
      ? isLongRaw
        ? 20
        : 23
      : isLongRaw
      ? 22
      : 25;

  const rawMetaCardOffset = style.showRawMetadata ? 84 : 48;
  const rawStartY = 46 + topSwitchOffset + authorOffset + rawMetaCardOffset;
  const rawBodyAreaHeight = Math.max(220, slideH - rawStartY - footerReserve - 16);

  const rawResolved = resolvePagesForSlide(
    measureCtx,
    rawBlocks,
    contentWidth,
    rawBodyAreaHeight,
    initialRawFontSize,
    style.rawFontSize,
    10,
    forceTwoSlides,
    rawBaseFont,
    monoFont
  );
  const rawFontSize = rawResolved.fontSize;
  const rawPages = rawResolved.pages;

  const totalSlides = polishedPages.length + rawPages.length;
  const slides: CarouselSlide[] = [];

  const drawNativeCanvasBase = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = tokens.canvasBg;
    ctx.fillRect(0, 0, slideW, slideH);

    if (style.addBorder) {
      ctx.save();
      ctx.strokeStyle = tokens.cardBorder;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, 22, 22, slideW - 44, slideH - 44, 24);
      ctx.stroke();
      ctx.restore();
    }
  };

  const drawNativeTopSwitch = (
    ctx: CanvasRenderingContext2D,
    activeSide: 'polished' | 'raw',
    pageNum: number
  ) => {
    const barY = 38;
    const barH = 42;
    ctx.fillStyle = tokens.pillBg;
    drawRoundedRect(ctx, padX, barY, contentWidth, barH, 21);
    ctx.fill();
    ctx.strokeStyle = tokens.pillBorder;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    const leftPillW = 292;
    const rightPillW = 352;
    if (activeSide === 'polished') {
      ctx.fillStyle = tokens.pillActiveBg;
      drawRoundedRect(ctx, padX + 4, barY + 4, leftPillW, barH - 8, 17);
      ctx.fill();
      ctx.fillStyle = tokens.accent;
      ctx.font = `700 17px ${nativeSans}`;
      ctx.fillText('✨ AI Polished Post', padX + 4 + leftPillW / 2, barY + barH / 2);

      ctx.fillStyle = tokens.textSecondary;
      ctx.font = `500 16px ${nativeSans}`;
      ctx.fillText('Original Human Thinking →', padX + leftPillW + 190, barY + barH / 2);
    } else {
      ctx.fillStyle = tokens.textSecondary;
      ctx.font = `500 16px ${nativeSans}`;
      ctx.fillText('← AI Polished Post', padX + 150, barY + barH / 2);

      const rightX = padX + 318;
      ctx.fillStyle = tokens.rawBadgeBg;
      drawRoundedRect(ctx, rightX, barY + 4, rightPillW, barH - 8, 17);
      ctx.fill();
      ctx.fillStyle = tokens.rawBadgeText;
      ctx.font = `700 17px ${nativeSans}`;
      ctx.fillText('🧠 Original Human Thinking', rightX + rightPillW / 2, barY + barH / 2);
    }

    // Minimal native counter pill on far right
    ctx.fillStyle = tokens.textSecondary;
    ctx.font = `600 16px ${monoFont}`;
    ctx.fillText(`${pageNum} / ${totalSlides}`, padX + contentWidth - 46, barY + barH / 2);
    ctx.textAlign = 'left';
  };

  const drawNativeAuthorHeader = (
    ctx: CanvasRenderingContext2D,
    startY: number,
    isRawSlide: boolean
  ) => {
    const avatarR = platform === 'linkedin' ? 38 : 36;
    const avatarCx = padX + avatarR;
    const avatarCy = startY + avatarR;

    drawAvatar(
      ctx,
      avatarImg,
      post.authorName,
      avatarCx,
      avatarCy,
      avatarR,
      tokens.accent,
      false
    );

    const textX = padX + avatarR * 2 + 18;
    const maxMetaW = padX + contentWidth - 16 - textX;
    ctx.textBaseline = 'alphabetic';

    if (platform === 'linkedin') {
      const displayName = post.authorName || 'Author';
      ctx.fillStyle = tokens.textPrimary;
      ctx.font = `600 26px ${nativeSans}`;
      ctx.fillText(displayName, textX, startY + 26);

      const nameW = ctx.measureText(displayName).width;
      if (nameW + 64 < maxMetaW) {
        ctx.fillStyle = tokens.textSecondary;
        ctx.font = `400 20px ${nativeSans}`;
        ctx.fillText('• 1st', textX + nameW + 10, startY + 25);
      }

      if (post.authorTitle) {
        ctx.fillStyle = tokens.textSecondary;
        ctx.font = `400 19px ${nativeSans}`;
        let headline = post.authorTitle;
        while (headline.length > 8 && ctx.measureText(headline).width > maxMetaW) {
          headline = headline.slice(0, -4) + '...';
        }
        ctx.fillText(headline, textX, startY + 54);
      }

      const subTimeText = isRawSlide && post.rawNoteDate?.trim()
        ? `${post.rawNoteDate.trim()}  •  `
        : 'Public  •  ';
      ctx.fillStyle = tokens.textSecondary;
      ctx.font = `400 17px ${nativeSans}`;
      const timeY = post.authorTitle ? startY + 80 : startY + 56;
      ctx.fillText(subTimeText, textX, timeY);
      const timeW = ctx.measureText(subTimeText).width;
      drawVectorGlobe(ctx, textX + timeW + 8, timeY - 5, 7.5, tokens.textSecondary);
    } else {
      const displayName = post.authorName || 'Author';
      ctx.fillStyle = tokens.textPrimary;
      ctx.font = `700 26px ${nativeSans}`;
      ctx.fillText(displayName, textX, startY + 30);

      const handle = post.authorHandle || '@author';
      ctx.fillStyle = tokens.textSecondary;
      ctx.font = `400 21px ${nativeSans}`;
      ctx.fillText(handle, textX, startY + 60);
    }
  };

  const drawNativeFooter = (
    ctx: CanvasRenderingContext2D,
    hasMore: boolean,
    pageNum: number,
    isRawSlide: boolean
  ) => {
    const showTimestamp = style.showNativeDateTime;
    const showNextPill = style.showSwipeButton && hasMore;
    if (!showTimestamp && !showNextPill) return;

    const divY = slideH - 78;
    const rowY = slideH - 50;

    if (showTimestamp) {
      ctx.strokeStyle = tokens.divider;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padX, divY);
      ctx.lineTo(padX + contentWidth, divY);
      ctx.stroke();

      ctx.fillStyle = tokens.textSecondary;
      ctx.font = `400 19px ${nativeSans}`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      const tsLabel =
        isRawSlide && post.rawNoteDate?.trim()
          ? post.rawNoteDate.trim()
          : formatNativeXTimestamp(post.createdAt);
      ctx.fillText(tsLabel, padX, rowY);
    }

    if (showNextPill) {
      const pillW = 148;
      const pillH = 34;
      const pillX = padX + contentWidth - pillW;
      const pillY = rowY - pillH / 2;
      ctx.fillStyle = tokens.accent;
      drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 17);
      ctx.fill();

      ctx.fillStyle = tokens.swipeBtnText;
      ctx.font = `700 16px ${nativeSans}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        platform === 'x' ? `Image ${pageNum + 1}  →` : `Slide ${pageNum + 1}  →`,
        pillX + pillW / 2,
        rowY + 1
      );
      ctx.textAlign = 'left';
    }
  };

  // RENDER NATIVE POLISHED SLIDE(S)
  polishedPages.forEach((pageLines, idx) => {
    const pageNum = idx + 1;
    const { canvas, ctx, getTextSpans } = createHiResCanvas(slideW, slideH);

    drawNativeCanvasBase(ctx);

    if (style.showTopSwitchBar) {
      drawNativeTopSwitch(ctx, 'polished', pageNum);
    }

    if (style.showAuthorHeader) {
      drawNativeAuthorHeader(ctx, 46 + topSwitchOffset, false);
    }

    const linesH = measureLinesHeight(pageLines);
    const alignedStartY = computeAlignedBlockY(
      polishedStartY,
      polishedBodyAreaHeight,
      linesH,
      style.verticalAlign
    );

    drawLinesOnCanvas(
      ctx,
      pageLines,
      padX,
      alignedStartY,
      contentWidth,
      polishedFontSize,
      polishedBaseFont,
      monoFont,
      {
        textColor: tokens.textPrimary,
        headingColor: tokens.textPrimary,
        accentColor: tokens.accent,
        quoteBarColor: tokens.accent,
        codeBg: tokens.codeBg,
        codeColor: tokens.codeColor,
        dividerColor: tokens.divider,
      },
      {
        horizontal: style.textAlign,
        vertical: 'top',
      }
    );

    if (idx === polishedPages.length - 1 && hasTags) {
      const footerTopLimit = slideH - footerReserve - 16;
      const naturalTagY =
        style.verticalAlign === 'top'
          ? Math.min(alignedStartY + linesH + 22, footerTopLimit)
          : footerTopLimit;
      ctx.save();
      ctx.font = `500 ${Math.max(19, Math.round(polishedFontSize * 0.85))}px ${nativeSans}`;
      ctx.fillStyle = tokens.accent;
      ctx.textBaseline = 'top';
      const tagsStr = post.tags.slice(0, 5).join('  ');
      if (style.textAlign === 'center') {
        ctx.textAlign = 'center';
        ctx.fillText(tagsStr, padX + contentWidth / 2, naturalTagY);
      } else if (style.textAlign === 'right') {
        ctx.textAlign = 'right';
        ctx.fillText(tagsStr, padX + contentWidth, naturalTagY);
      } else {
        ctx.textAlign = 'left';
        ctx.fillText(tagsStr, padX, naturalTagY);
      }
      ctx.restore();
    }

    drawNativeFooter(ctx, pageNum < totalSlides, pageNum, false);

    slides.push({
      dataUrl: canvas.toDataURL('image/png'),
      label: polishedPages.length > 1 ? `AI Polished Post (${idx + 1}/${polishedPages.length})` : 'AI Polished Post',
      kind: 'polished',
      pageNumber: pageNum,
      width: slideW,
      height: slideH,
      textSpans: getTextSpans(),
    });
  });

  // RENDER NATIVE RAW HUMAN THINKING SLIDE(S)
  rawPages.forEach((pageLines, idx) => {
    const pageNum = polishedPages.length + idx + 1;
    const { canvas, ctx, getTextSpans } = createHiResCanvas(slideW, slideH);

    drawNativeCanvasBase(ctx);

    if (style.showTopSwitchBar) {
      drawNativeTopSwitch(ctx, 'raw', pageNum);
    }

    const headerStartY = 46 + topSwitchOffset;
    if (style.showAuthorHeader) {
      drawNativeAuthorHeader(ctx, headerStartY, true);
    }

    // Subtle native quote/origin banner distinguishing Human Thinking while preserving native look
    const metaBoxY = headerStartY + authorOffset;
    if (style.showRawMetadata) {
      ctx.fillStyle = tokens.rawNoteBg;
      drawRoundedRect(ctx, padX, metaBoxY, contentWidth, 64, 14);
      ctx.fill();
      ctx.strokeStyle = tokens.rawNoteBorder;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = tokens.rawAccent;
      drawRoundedRect(ctx, padX + 2, metaBoxY + 12, 5, 40, 3);
      ctx.fill();

      ctx.textBaseline = 'top';
      ctx.fillStyle = tokens.textPrimary;
      ctx.font = `700 17px ${nativeSans}`;
      ctx.fillText('🧠 Original Human Thinking  ·  Unedited draft', padX + 20, metaBoxY + 12);

      const datePart = post.rawNoteDate?.trim() || 'Captured raw note';
      const ctxPart = post.rawNoteContext?.trim();
      let subLine = ctxPart ? `${datePart}  •  ${ctxPart}` : datePart;
      ctx.fillStyle = tokens.textSecondary;
      ctx.font = `400 16px ${nativeSans}`;
      const maxSubW = contentWidth - 36;
      while (subLine.length > 10 && ctx.measureText(subLine).width > maxSubW) {
        subLine = subLine.slice(0, -4) + '...';
      }
      ctx.fillText(subLine, padX + 20, metaBoxY + 37);
    } else {
      ctx.fillStyle = tokens.rawBadgeBg;
      drawRoundedRect(ctx, padX, metaBoxY, 272, 32, 16);
      ctx.fill();
      ctx.fillStyle = tokens.rawBadgeText;
      ctx.font = `700 15px ${nativeSans}`;
      ctx.textBaseline = 'middle';
      ctx.fillText('🧠 Original Human Thinking', padX + 16, metaBoxY + 16);
    }

    drawLinesOnCanvas(
      ctx,
      pageLines,
      padX,
      rawStartY,
      contentWidth,
      rawFontSize,
      rawBaseFont,
      monoFont,
      {
        textColor: tokens.textPrimary,
        headingColor: tokens.textPrimary,
        accentColor: tokens.accent,
        quoteBarColor: tokens.rawAccent,
        codeBg: tokens.codeBg,
        codeColor: tokens.codeColor,
        dividerColor: tokens.divider,
      },
      {
        horizontal: style.textAlign,
        vertical: style.verticalAlign,
        areaHeight: rawBodyAreaHeight,
      }
    );

    drawNativeFooter(ctx, idx < rawPages.length - 1, pageNum, true);

    slides.push({
      dataUrl: canvas.toDataURL('image/png'),
      label: rawPages.length > 1 ? `Original Human Thinking (${idx + 1}/${rawPages.length})` : 'Original Human Thinking',
      kind: 'raw',
      pageNumber: pageNum,
      width: slideW,
      height: slideH,
      textSpans: getTextSpans(),
    });
  });

  return slides;
}

/**
 * Renders carousel slides (Polished + Raw Human Origin, auto-paginated if long)
 * as high-resolution PNG Data URLs for LinkedIn PDF or X multi-image carousels.
 */
export async function renderCarouselSlides(
  post: PostData,
  options: CarouselRenderOptions = {}
): Promise<CarouselSlide[]> {
  const platform: CarouselPlatform = options.platform ?? 'linkedin';
  const aspect: CarouselAspect = options.aspect ?? '4:5';
  const style: CarouselStyleOptions = {
    ...DEFAULT_CAROUSEL_STYLE,
    ...(options.style || {}),
  };

  if (style.themeId === 'framed') {
    return renderFramedCarouselSlides(post, platform, aspect, style);
  }

  if (style.themeId === 'native') {
    return renderNativeCarouselSlides(post, platform, aspect, style);
  }

  const theme = CAROUSEL_THEMES[style.themeId] || CAROUSEL_THEMES.editorial;

  const slideW = SLIDE_W;
  const slideH = aspect === '1:1' ? 1080 : SLIDE_H;
  const forceTwoSlides = platform === 'x';

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const avatarImg = style.showAuthorHeader ? await loadCorsSafeImage(post.authorAvatar) : null;

  const sansFont = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const serifFont = 'Merriweather, Georgia, serif';
  const monoFont = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
  const polishedBaseFont = resolveFontStack(style.polishedFont, sansFont, serifFont, monoFont);
  const rawBaseFont = resolveFontStack(style.rawFont, sansFont, serifFont, monoFont);

  // Dynamic vertical geometry responding smoothly to visibility toggles
  const topBlockEnd = style.showTopSwitchBar ? 142 : 52;
  const footerY = slideH - 128;
  const polishedCardTop = style.showAuthorHeader ? topBlockEnd + 144 : topBlockEnd;
  const cardBottom = style.showSwipeButton ? footerY - 28 : slideH - 54;
  const polishedCardH = cardBottom - polishedCardTop;

  const rawCardTop = topBlockEnd;
  const rawCardH = cardBottom - rawCardTop;

  const hasTags = style.showTags && Boolean(post.tags && post.tags.length > 0);
  const tagsReserve = hasTags ? 42 : 0;
  const tagsY = cardBottom - 26;

  // Measure & paginate Polished content
  const { ctx: measureCtx } = createHiResCanvas(slideW, slideH);

  const polishedBlocks = parseContentBlocks(post.polishedContent || '(No polished content yet)');
  const polishedTitle =
    style.showTitle && post.title?.trim() && post.title.trim() !== post.id ? post.title.trim() : '';

  const isLongPolished = (post.polishedContent || '').length > 900;
  const initialPolishedFontSize =
    style.polishedFontSize > 0
      ? style.polishedFontSize
      : aspect === '1:1'
      ? isLongPolished
        ? 22
        : 24
      : isLongPolished
      ? 25
      : 28;
  const polishedTextMaxWidth = slideW - 200;
  const polishedTitleHeight = polishedTitle ? 78 : 0;
  const polishedGroupAreaHeight = Math.max(
    220,
    polishedCardH - 84 - tagsReserve
  );
  const polishedBodyAreaHeight = Math.max(200, polishedGroupAreaHeight - polishedTitleHeight);

  const polishedResolved = resolvePagesForSlide(
    measureCtx,
    polishedBlocks,
    polishedTextMaxWidth,
    polishedBodyAreaHeight,
    initialPolishedFontSize,
    style.polishedFontSize,
    10,
    forceTwoSlides,
    polishedBaseFont,
    monoFont
  );
  const polishedFontSize = polishedResolved.fontSize;
  const polishedPages = polishedResolved.pages;

  // Measure & paginate Raw Human Thinking content
  const rawBlocks = parseContentBlocks(post.rawContent || '(No raw thoughts captured yet)');
  const isLongRaw = (post.rawContent || '').length > 950;
  const initialRawFontSize =
    style.rawFontSize > 0
      ? style.rawFontSize
      : aspect === '1:1'
      ? isLongRaw
        ? 20
        : 22
      : isLongRaw
      ? 22
      : 24;
  const rawTextMaxWidth = slideW - 200;
  const rawHeaderOffset = style.showRawMetadata ? 194 : 122;
  const rawBodyAreaHeight = Math.max(240, rawCardH - rawHeaderOffset - 26);

  const rawResolved = resolvePagesForSlide(
    measureCtx,
    rawBlocks,
    rawTextMaxWidth,
    rawBodyAreaHeight,
    initialRawFontSize,
    style.rawFontSize,
    10,
    forceTwoSlides,
    rawBaseFont,
    monoFont
  );
  const rawFontSize = rawResolved.fontSize;
  const rawPages = rawResolved.pages;

  const totalSlides = polishedPages.length + rawPages.length;
  const slides: CarouselSlide[] = [];

  // ----------------------------------------------------------------------
  // RENDER POLISHED SLIDE(S)
  // ----------------------------------------------------------------------
  polishedPages.forEach((pageLines, idx) => {
    const pageNum = idx + 1;
    const { canvas, ctx, getTextSpans } = createHiResCanvas(slideW, slideH);

    drawSlideBackdrop(ctx, slideW, slideH, theme, style, false);

    if (style.showTopSwitchBar) {
      drawTopSwitchBar(ctx, slideW, 'polished', pageNum, totalSlides, theme, sansFont, monoFont);
    }

    // Optional Author Header Card
    if (style.showAuthorHeader) {
      ctx.save();
      if (style.cardShadow) {
        ctx.shadowColor = theme.isDark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(28, 25, 23, 0.05)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 5;
      }
      ctx.fillStyle = theme.polishedCardBg;
      drawRoundedRect(ctx, 60, topBlockEnd, slideW - 120, 120, 20);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = theme.polishedCardBorder;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, 60, topBlockEnd, slideW - 120, 120, 20);
      ctx.stroke();

      drawAvatar(
        ctx,
        avatarImg,
        post.authorName,
        126,
        topBlockEnd + 60,
        38,
        theme.polishedAccent,
        style.portraitEffect
      );

      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = theme.polishedTitleColor;
      ctx.font = `700 28px ${sansFont}`;
      ctx.fillText(post.authorName || 'Author', 184, topBlockEnd + 52);

      if (post.authorHandle) {
        const nameWidth = ctx.measureText(post.authorName || 'Author').width;
        ctx.fillStyle = theme.polishedMutedColor;
        ctx.font = `500 20px ${monoFont}`;
        ctx.fillText(post.authorHandle, Math.min(198 + nameWidth, 720), topBlockEnd + 52);
      }

      if (post.authorTitle) {
        ctx.fillStyle = theme.polishedMutedColor;
        ctx.font = `400 20px ${sansFont}`;
        let headline = post.authorTitle;
        while (headline.length > 10 && ctx.measureText(headline).width > 740) {
          headline = headline.slice(0, -4) + '...';
        }
        ctx.fillText(headline, 184, topBlockEnd + 88);
      }
    }

    // Main Content Card
    ctx.save();
    if (style.cardShadow) {
      ctx.shadowColor = theme.isDark ? 'rgba(0, 0, 0, 0.4)' : 'rgba(28, 25, 23, 0.06)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
    }
    ctx.fillStyle = theme.polishedCardBg;
    drawRoundedRect(ctx, 60, polishedCardTop, slideW - 120, polishedCardH, 24);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = theme.polishedCardBorder;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 60, polishedCardTop, slideW - 120, polishedCardH, 24);
    ctx.stroke();

    // Left accent stripe inside card
    if (style.showLeftAccentStripe) {
      ctx.fillStyle = theme.polishedAccent;
      drawRoundedRect(ctx, 60, polishedCardTop, 10, polishedCardH, 4);
      ctx.fill();
    }

    const bodyStartY = polishedCardTop + 48;
    const hasFirstTitle = idx === 0 && Boolean(polishedTitle);
    const titleFontForSlide = style.polishedFont === 'mono' ? monoFont : serifFont;
    const totalGroupH = (hasFirstTitle ? polishedTitleHeight : 0) + measureLinesHeight(pageLines);
    const groupAvailH = cardBottom - bodyStartY - tagsReserve - 12;
    let alignedStartY = computeAlignedBlockY(
      bodyStartY,
      groupAvailH,
      totalGroupH,
      style.verticalAlign
    );

    if (hasFirstTitle) {
      alignedStartY = drawAlignedTitle(
        ctx,
        polishedTitle,
        104,
        alignedStartY,
        polishedTextMaxWidth,
        32,
        titleFontForSlide,
        theme.polishedTitleColor,
        theme.polishedDividerColor,
        style.textAlign
      );
    }

    drawLinesOnCanvas(
      ctx,
      pageLines,
      104,
      alignedStartY,
      polishedTextMaxWidth,
      polishedFontSize,
      polishedBaseFont,
      monoFont,
      {
        textColor: theme.polishedTextColor,
        headingColor: theme.polishedHeadingColor,
        accentColor: theme.polishedAccent,
        quoteBarColor: theme.polishedAccent,
        codeBg: theme.polishedCodeBg,
        codeColor: theme.polishedCodeColor,
        dividerColor: theme.polishedDividerColor,
      },
      {
        horizontal: style.textAlign,
        vertical: 'top',
      }
    );

    // Optional Tags strip at bottom of content card (on last polished page)
    if (idx === polishedPages.length - 1 && hasTags) {
      ctx.font = `600 19px ${sansFont}`;
      ctx.fillStyle = theme.polishedHeadingColor;
      ctx.textBaseline = 'bottom';
      const tagsStr = post.tags.slice(0, 5).join('   ');
      ctx.fillText(tagsStr, 104, tagsY);
    }

    // Optional Bottom Call-to-Flip Swipe Footer
    if (style.showSwipeButton) {
      const footerText =
        idx < polishedPages.length - 1
          ? 'Continue reading AI Polished Post'
          : platform === 'x'
          ? 'Next image: Unfiltered human draft'
          : 'Next slide: Unfiltered human draft';

      drawSwipeFooter(
        ctx,
        slideW,
        footerY,
        footerText,
        true,
        theme.polishedFooterBg,
        null,
        theme.polishedFooterText,
        sansFont
      );
    }

    slides.push({
      dataUrl: canvas.toDataURL('image/png'),
      label: polishedPages.length > 1 ? `AI Polished Post (${idx + 1}/${polishedPages.length})` : 'AI Polished Post',
      kind: 'polished',
      pageNumber: pageNum,
      width: slideW,
      height: slideH,
      textSpans: getTextSpans(),
    });
  });

  // ----------------------------------------------------------------------
  // RENDER RAW HUMAN THINKING SLIDE(S) — STUDIO PANE AESTHETIC
  // ----------------------------------------------------------------------
  rawPages.forEach((pageLines, idx) => {
    const pageNum = polishedPages.length + idx + 1;
    const { canvas, ctx, getTextSpans } = createHiResCanvas(slideW, slideH);

    drawSlideBackdrop(ctx, slideW, slideH, theme, style, true);

    if (style.showTopSwitchBar) {
      drawTopSwitchBar(ctx, slideW, 'raw', pageNum, totalSlides, theme, sansFont, monoFont);
    }

    // Studio Right Pane Card
    ctx.save();
    if (style.cardShadow) {
      ctx.shadowColor = theme.isDark ? 'rgba(0, 0, 0, 0.4)' : 'rgba(28, 25, 23, 0.06)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
    }
    ctx.fillStyle = theme.rawCardBg;
    drawRoundedRect(ctx, 60, rawCardTop, slideW - 120, rawCardH, 24);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = theme.rawCardBorder;
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 60, rawCardTop, slideW - 120, rawCardH, 24);
    ctx.stroke();

    // Left accent stripe inside card
    if (style.showLeftAccentStripe) {
      ctx.fillStyle = theme.rawAccent;
      drawRoundedRect(ctx, 60, rawCardTop, 10, rawCardH, 4);
      ctx.fill();
    }

    // Studio Pane Card Header
    ctx.fillStyle = theme.rawBadgeBg;
    drawRoundedRect(ctx, 100, rawCardTop + 28, 48, 48, 12);
    ctx.fill();
    ctx.strokeStyle = theme.rawBadgeBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = `24px ${sansFont}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🧠', 124, rawCardTop + 53);
    ctx.textAlign = 'left';

    ctx.textBaseline = 'top';
    ctx.fillStyle = theme.rawHeaderTitleColor;
    ctx.font = `700 21px ${sansFont}`;
    ctx.fillText('ORIGINAL HUMAN THINKING', 164, rawCardTop + 31);

    ctx.fillStyle = theme.rawHeaderSubColor;
    ctx.font = `400 17px ${sansFont}`;
    ctx.fillText('Raw notes, mind maps, drafts & resources', 164, rawCardTop + 59);

    // Unedited draft pill on top right
    ctx.fillStyle = theme.rawBadgeBg;
    drawRoundedRect(ctx, slideW - 238, rawCardTop + 34, 142, 34, 10);
    ctx.fill();
    ctx.strokeStyle = theme.rawBadgeBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = theme.rawBadgeText;
    ctx.font = `600 15px ${sansFont}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Unedited draft', slideW - 167, rawCardTop + 51);
    ctx.textAlign = 'left';

    // Header divider
    ctx.strokeStyle = theme.rawDividerColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(100, rawCardTop + 94);
    ctx.lineTo(slideW - 96, rawCardTop + 94);
    ctx.stroke();

    // Optional Context Origin Inputs Strip (matching Studio Pane)
    if (style.showRawMetadata) {
      const stripY = rawCardTop + 112;
      const stripCenterY = stripY + 27;

      ctx.fillStyle = theme.rawMetaBg;
      drawRoundedRect(ctx, 100, stripY, slideW - 196, 54, 14);
      ctx.fill();
      ctx.strokeStyle = theme.rawMetaBorder;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Minimal clock icon
      ctx.save();
      ctx.strokeStyle = theme.rawAccent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(124, stripCenterY, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(124, stripCenterY - 5);
      ctx.lineTo(124, stripCenterY);
      ctx.lineTo(128, stripCenterY + 3);
      ctx.stroke();
      ctx.restore();

      const originDateText = post.rawNoteDate?.trim() || 'Captured raw draft';
      ctx.fillStyle = theme.rawMetaText;
      ctx.font = `600 17px ${monoFont}`;
      ctx.textBaseline = 'middle';
      ctx.fillText(originDateText, 144, stripCenterY);

      const dateWidth = ctx.measureText(originDateText).width;
      const rawContext = post.rawNoteContext?.trim();
      if (rawContext) {
        const contextStartX = 144 + dateWidth + 24;
        const maxContextW = slideW - 116 - contextStartX;
        if (maxContextW > 120) {
          ctx.fillStyle = theme.rawAccent;
          ctx.font = `600 17px ${sansFont}`;
          ctx.fillText('•', contextStartX, stripCenterY);

          ctx.fillStyle = theme.rawMetaSubText;
          ctx.font = `italic 17px ${sansFont}`;
          let contextDisplay = rawContext;
          while (
            contextDisplay.length > 8 &&
            ctx.measureText(contextDisplay).width > maxContextW - 22
          ) {
            contextDisplay = contextDisplay.slice(0, -4) + '...';
          }
          ctx.fillText(contextDisplay, contextStartX + 18, stripCenterY);
        }
      }
    }

    // Raw Content Body
    drawLinesOnCanvas(
      ctx,
      pageLines,
      100,
      rawCardTop + rawHeaderOffset,
      rawTextMaxWidth,
      rawFontSize,
      rawBaseFont,
      monoFont,
      {
        textColor: theme.rawTextColor,
        headingColor: theme.rawHeadingColor,
        accentColor: theme.rawActiveBg,
        quoteBarColor: theme.rawAccent,
        codeBg: theme.rawCodeBg,
        codeColor: theme.rawCodeColor,
        dividerColor: theme.rawDividerColor,
      },
      {
        horizontal: style.textAlign,
        vertical: style.verticalAlign,
        areaHeight: rawBodyAreaHeight,
      }
    );

    // Optional Bottom Editorial Footer
    if (style.showSwipeButton) {
      const hasMoreRaw = idx < rawPages.length - 1;
      const rawFooter = hasMoreRaw
        ? 'Continue reading raw notes'
        : `Original Thinking  •  ${post.authorName || 'Author'}${post.authorHandle ? ` (${post.authorHandle})` : ''}`;

      drawSwipeFooter(
        ctx,
        slideW,
        footerY,
        rawFooter,
        hasMoreRaw,
        theme.rawFooterBg,
        theme.rawFooterBorder,
        theme.rawFooterText,
        sansFont
      );
    }

    slides.push({
      dataUrl: canvas.toDataURL('image/png'),
      label: rawPages.length > 1 ? `Original Human Thinking (${idx + 1}/${rawPages.length})` : 'Original Human Thinking',
      kind: 'raw',
      pageNumber: pageNum,
      width: slideW,
      height: slideH,
      textSpans: getTextSpans(),
    });
  });

  return slides;
}

/**
 * Renders 4:5 (1080x1350) carousel slides for LinkedIn PDF Document posts.
 */
export async function renderLinkedInCarouselSlides(
  post: PostData,
  style?: Partial<CarouselStyleOptions>
): Promise<CarouselSlide[]> {
  return renderCarouselSlides(post, { platform: 'linkedin', aspect: '4:5', style });
}

/**
 * Renders 2 PNG image carousel slides optimized for X 2-image posts (4:5 or 1:1).
 */
export async function renderXCarouselSlides(
  post: PostData,
  aspect: CarouselAspect = '4:5',
  style?: Partial<CarouselStyleOptions>
): Promise<CarouselSlide[]> {
  return renderCarouselSlides(post, { platform: 'x', aspect, style });
}

/**
 * Downloads a single carousel slide as a high-resolution PNG file.
 */
export function downloadSingleCarouselSlide(slide: CarouselSlide, postId: string): void {
  const safeId = (postId || 'original-thinking').replace(/[^a-zA-Z0-9_-]/g, '-');
  const padded = String(slide.pageNumber).padStart(2, '0');
  const kindSlug = slide.kind === 'polished' ? 'polished' : 'raw';
  triggerDownload(slide.dataUrl, `${safeId}-x-slide-${padded}-${kindSlug}.png`);
}

/**
 * Bundles the 2 X image carousel slides into a ZIP archive of numbered PNGs and downloads it.
 */
export async function downloadXCarouselZip(
  post: PostData,
  preRenderedSlides?: CarouselSlide[],
  aspect: CarouselAspect = '4:5',
  style?: Partial<CarouselStyleOptions>
): Promise<CarouselSlide[]> {
  const slides =
    preRenderedSlides && preRenderedSlides.length > 0
      ? preRenderedSlides
      : await renderXCarouselSlides(post, aspect, style);

  const safeId = (post.id || 'original-thinking').replace(/[^a-zA-Z0-9_-]/g, '-');
  const entries = slides.map((slide) => {
    const padded = String(slide.pageNumber).padStart(2, '0');
    const kindSlug = slide.kind === 'polished' ? 'polished' : 'raw';
    return {
      name: `${safeId}-x-carousel/${padded}-${kindSlug}.png`,
      data: dataUrlToUint8Array(slide.dataUrl),
    };
  });

  const zipBlob = createZipBlob(entries);
  const blobUrl = URL.createObjectURL(zipBlob);
  triggerDownload(blobUrl, `${safeId}-x-image-carousel.zip`);
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
  return slides;
}

/**
 * Computes the largest font sizes (within 10..72px) that fit both Polished and Raw
 * Human Thinking copy cleanly into a single slide's available card area.
 */
export function computeBestFitCarouselFontSizes(
  post: PostData,
  options: CarouselRenderOptions = {}
): { polishedFontSize: number; rawFontSize: number } {
  const platform: CarouselPlatform = options.platform ?? 'linkedin';
  const aspect: CarouselAspect = options.aspect ?? '4:5';
  const style: CarouselStyleOptions = {
    ...DEFAULT_CAROUSEL_STYLE,
    ...(options.style || {}),
  };

  const slideW = SLIDE_W;
  const slideH = aspect === '1:1' ? 1080 : SLIDE_H;
  const { ctx: measureCtx } = createHiResCanvas(slideW, slideH);

  const defaultSans = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const nativeSans =
    platform === 'linkedin'
      ? '-apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
      : '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const sansFont = style.themeId === 'native' ? nativeSans : defaultSans;
  const serifFont = 'Merriweather, Georgia, serif';
  const monoFont = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
  const polishedBaseFont = resolveFontStack(style.polishedFont, sansFont, serifFont, monoFont);
  const rawBaseFont = resolveFontStack(style.rawFont, sansFont, serifFont, monoFont);

  const hasTags = style.showTags && Boolean(post.tags && post.tags.length > 0);
  const polishedTitle =
    style.showTitle && post.title?.trim() && post.title.trim() !== post.id ? post.title.trim() : '';

  let polishedMaxW: number;
  let polishedAreaH: number;
  let polishedBlocks: ParsedBlock[];
  let rawMaxW: number;
  let rawAreaH: number;
  const rawBlocks = parseContentBlocks(post.rawContent || '(No raw thoughts captured yet)');

  if (style.themeId === 'framed') {
    const pad = 58;
    const cardW = slideW - pad * 2;
    const cardH = slideH - pad * 2;
    const textMaxW = cardW - 92;
    const topSwitchOffset = style.showTopSwitchBar ? 68 : 0;
    const authorOffset = style.showAuthorHeader ? 98 : 0;
    const footerReserve = style.showSwipeButton ? 84 : 30;
    const tagsReserve = hasTags ? 40 : 0;
    const titleH = polishedTitle ? 72 : 0;

    polishedBlocks = parseContentBlocks(post.polishedContent || '(No polished content yet)');
    polishedMaxW = textMaxW;
    polishedAreaH = Math.max(
      180,
      cardH - (38 + topSwitchOffset + authorOffset) - footerReserve - tagsReserve - titleH
    );

    const rawHeaderBlockH = 74 + (style.showRawMetadata ? 68 : 0);
    rawMaxW = textMaxW;
    rawAreaH = Math.max(220, cardH - (38 + topSwitchOffset + rawHeaderBlockH) - footerReserve);
  } else if (style.themeId === 'native') {
    const padX = platform === 'linkedin' ? 68 : 72;
    const contentWidth = slideW - padX * 2;
    const topSwitchOffset = style.showTopSwitchBar ? 64 : 0;
    const authorOffset = style.showAuthorHeader ? (platform === 'linkedin' ? 114 : 102) : 0;
    const footerReserve = style.showNativeDateTime || style.showSwipeButton ? 82 : 44;
    const tagsReserve = hasTags ? 46 : 0;

    const bodySource = (post.polishedContent || '(No polished content yet)').trim();
    const shouldPrependHook =
      Boolean(polishedTitle) && !bodySource.toLowerCase().startsWith(polishedTitle.toLowerCase());
    const polishedMarkdown = shouldPrependHook ? `**${polishedTitle}**\n\n${bodySource}` : bodySource;
    polishedBlocks = parseContentBlocks(polishedMarkdown);
    polishedMaxW = contentWidth;
    polishedAreaH = Math.max(
      220,
      slideH - (46 + topSwitchOffset + authorOffset) - footerReserve - tagsReserve - 16
    );

    const rawMetaCardOffset = style.showRawMetadata ? 84 : 48;
    rawMaxW = contentWidth;
    rawAreaH = Math.max(
      220,
      slideH - (46 + topSwitchOffset + authorOffset + rawMetaCardOffset) - footerReserve - 16
    );
  } else {
    const textMaxW = slideW - 200;
    const topBlockEnd = style.showTopSwitchBar ? 142 : 52;
    const footerY = slideH - 128;
    const polishedCardTop = style.showAuthorHeader ? topBlockEnd + 144 : topBlockEnd;
    const cardBottom = style.showSwipeButton ? footerY - 28 : slideH - 54;
    const polishedCardH = cardBottom - polishedCardTop;
    const tagsReserve = hasTags ? 42 : 0;
    const titleH = polishedTitle ? 78 : 0;

    polishedBlocks = parseContentBlocks(post.polishedContent || '(No polished content yet)');
    polishedMaxW = textMaxW;
    polishedAreaH = Math.max(200, polishedCardH - 84 - tagsReserve - titleH);

    const rawCardH = cardBottom - topBlockEnd;
    const rawHeaderOffset = style.showRawMetadata ? 194 : 122;
    rawMaxW = textMaxW;
    rawAreaH = Math.max(240, rawCardH - rawHeaderOffset - 26);
  }

  return {
    polishedFontSize: findMaxFittingFontSize(
      measureCtx,
      polishedBlocks,
      polishedMaxW,
      polishedAreaH,
      polishedBaseFont,
      monoFont,
      10,
      72
    ),
    rawFontSize: findMaxFittingFontSize(
      measureCtx,
      rawBlocks,
      rawMaxW,
      rawAreaH,
      rawBaseFont,
      monoFont,
      10,
      72
    ),
  };
}

/**
 * Generates an in-feed PDF Carousel for LinkedIn from the rendered slides,
 * embedding an invisible selectable vector text layer over every slide.
 */
export async function generateLinkedInCarouselPdf(
  post: PostData,
  preRenderedSlides?: CarouselSlide[],
  style?: Partial<CarouselStyleOptions>
): Promise<void> {
  const slides =
    preRenderedSlides && preRenderedSlides.length > 0
      ? preRenderedSlides
      : await renderLinkedInCarouselSlides(post, style);

  const slideW = slides[0]?.width || SLIDE_W;
  const slideH = slides[0]?.height || SLIDE_H;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: [slideW, slideH],
    compress: true,
  });

  doc.setProperties({
    title: post.title?.trim() || 'Original Thinking Carousel',
    author: post.authorName?.trim() || undefined,
    creator: 'Original Thinking',
  });

  slides.forEach((slide, index) => {
    if (index > 0) {
      doc.addPage([slide.width || slideW, slide.height || slideH], 'portrait');
    }
    doc.addImage(
      slide.dataUrl,
      'PNG',
      0,
      0,
      slide.width || slideW,
      slide.height || slideH,
      undefined,
      'FAST'
    );

    if (slide.textSpans && slide.textSpans.length > 0) {
      for (const span of slide.textSpans) {
        if (!span.text.trim()) continue;
        doc.setFont(span.fontFamily, span.fontStyle);
        doc.setFontSize(span.fontSize);
        const pdfWidth = doc.getTextWidth(span.text);
        const horizontalScale =
          pdfWidth > 0 && span.width > 0
            ? Math.max(0.55, Math.min(1.5, span.width / pdfWidth))
            : 1;
        doc.text(span.text, span.x, span.y, {
          renderingMode: 'invisible',
          baseline: 'alphabetic',
          horizontalScale,
        });
      }
    }
  });

  const safeId = (post.id || 'original-thinking').replace(/[^a-zA-Z0-9_-]/g, '-');
  doc.save(`${safeId}-linkedin-toggle-carousel.pdf`);
}
