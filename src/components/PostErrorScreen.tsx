import React from 'react';
import {
  Brain,
  AlertCircle,
  AlertTriangle,
  FileWarning,
  WifiOff,
  Clock,
  ArrowRight,
  Home,
  RotateCcw,
  LucideIcon,
} from 'lucide-react';
import { PostUrlErrorKind } from '../utils/urlRouting';

export interface PostErrorScreenProps {
  kind: PostUrlErrorKind;
  title?: string;
  message: string;
  requestedUrl?: string;
  owner?: string;
  repo?: string;
  postSlug?: string;
  branch?: string;
  onRetry?: () => void;
  onGoHome: () => void;
  onOpenStudio: () => void;
}

const ERROR_META: Record<
  PostUrlErrorKind,
  {
    badge: string;
    defaultTitle: string;
    pillClass: string;
    iconBgClass: string;
    Icon: LucideIcon;
  }
> = {
  'invalid-url': {
    badge: 'Invalid Link',
    defaultTitle: 'Invalid Post URL',
    pillClass: 'bg-amber-50 border-amber-200 text-amber-900',
    iconBgClass: 'bg-amber-50 border-amber-200 text-amber-700',
    Icon: AlertTriangle,
  },
  'not-found': {
    badge: '404 • Post Not Found',
    defaultTitle: 'We couldn’t find this post',
    pillClass: 'bg-rose-50 border-rose-200 text-rose-900',
    iconBgClass: 'bg-rose-50 border-rose-200 text-rose-600',
    Icon: FileWarning,
  },
  corrupted: {
    badge: 'Unreadable Post',
    defaultTitle: 'This post file cannot be displayed',
    pillClass: 'bg-amber-50 border-amber-200 text-amber-900',
    iconBgClass: 'bg-amber-50 border-amber-200 text-amber-700',
    Icon: AlertCircle,
  },
  'rate-limit': {
    badge: 'Temporarily Limited',
    defaultTitle: 'GitHub API Rate Limit Reached',
    pillClass: 'bg-amber-50 border-amber-200 text-amber-900',
    iconBgClass: 'bg-amber-50 border-amber-200 text-amber-700',
    Icon: Clock,
  },
  network: {
    badge: 'Connection Issue',
    defaultTitle: 'Unable to Load Post',
    pillClass: 'bg-stone-100 border-stone-300 text-stone-800',
    iconBgClass: 'bg-stone-100 border-stone-200 text-stone-700',
    Icon: WifiOff,
  },
};

export const PostErrorScreen: React.FC<PostErrorScreenProps> = ({
  kind,
  title,
  message,
  requestedUrl,
  owner,
  repo,
  postSlug,
  branch,
  onRetry,
  onGoHome,
  onOpenStudio,
}) => {
  const meta = ERROR_META[kind];
  const { Icon } = meta;
  const heading = title || meta.defaultTitle;
  const hasRepoDetails = Boolean(owner || repo || postSlug);

  return (
    <div className="min-h-screen bg-[#FCFBF8] text-stone-900 flex flex-col font-sans">
      {/* Clean Top Bar */}
      <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-[#FCFBF8]/95 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2.5 min-w-0 text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-stone-900 flex items-center justify-center shadow-md shadow-stone-900/15 ring-1 ring-stone-800 shrink-0 group-hover:bg-stone-800 transition">
              <Brain className="w-4 h-4 text-amber-400" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block font-bold text-sm sm:text-base text-stone-900 truncate">
                Original<span className="font-serif italic font-semibold text-teal-700 ml-0.5">Thinking</span>
              </span>
              <span className="block text-[11px] text-stone-500 truncate">
                Public Post Reader
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onGoHome}
              className="min-h-[38px] px-3 rounded-xl bg-white hover:bg-[#F4F1EA] border border-stone-200 text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5 transition"
            >
              <Home className="w-3.5 h-3.5 text-stone-500" aria-hidden="true" />
              <span className="hidden sm:inline">Home</span>
            </button>

            <button
              type="button"
              onClick={onOpenStudio}
              className="min-h-[38px] px-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition shadow-sm"
            >
              <span>Open Studio</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Error Card */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-6 py-10 sm:py-16 flex items-center justify-center">
        <div
          role="alert"
          className="w-full max-w-xl bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="flex flex-col items-center text-center space-y-3.5">
            <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center ${meta.iconBgClass}`}>
              <Icon className="w-7 h-7" aria-hidden={true} />
            </div>

            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold uppercase tracking-wider ${meta.pillClass}`}
            >
              {meta.badge}
            </span>

            <div className="space-y-1.5">
              <h1 className="text-xl sm:text-2xl font-bold text-stone-900 tracking-tight">
                {heading}
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-md mx-auto">
                {message}
              </p>
            </div>
          </div>

          {/* Requested URL / Target Details */}
          {(hasRepoDetails || requestedUrl) && (
            <div className="bg-[#F4F1EA]/80 border border-stone-200 rounded-xl p-3.5 space-y-2 text-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                Requested Post Link Details
              </p>

              {hasRepoDetails ? (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]">
                  {owner && (
                    <div className="bg-white/80 rounded-lg px-2.5 py-1.5 border border-stone-200/80 min-w-0">
                      <dt className="text-[10px] font-sans font-semibold text-stone-400">Owner</dt>
                      <dd className="text-stone-800 truncate">{owner}</dd>
                    </div>
                  )}
                  {repo && (
                    <div className="bg-white/80 rounded-lg px-2.5 py-1.5 border border-stone-200/80 min-w-0">
                      <dt className="text-[10px] font-sans font-semibold text-stone-400">Repository</dt>
                      <dd className="text-stone-800 truncate">{repo}</dd>
                    </div>
                  )}
                  {postSlug && (
                    <div className="bg-white/80 rounded-lg px-2.5 py-1.5 border border-stone-200/80 min-w-0 sm:col-span-2">
                      <dt className="text-[10px] font-sans font-semibold text-stone-400">Post Slug</dt>
                      <dd className="text-stone-800 break-all">{postSlug}</dd>
                    </div>
                  )}
                  {branch && (
                    <div className="bg-white/80 rounded-lg px-2.5 py-1.5 border border-stone-200/80 min-w-0 sm:col-span-2">
                      <dt className="text-[10px] font-sans font-semibold text-stone-400">Branch</dt>
                      <dd className="text-stone-800 truncate">{branch}</dd>
                    </div>
                  )}
                </dl>
              ) : null}

              {requestedUrl && (
                <div className="bg-white/80 rounded-lg px-2.5 py-1.5 border border-stone-200/80">
                  <span className="block text-[10px] font-semibold text-stone-400 mb-0.5">
                    URL Path &amp; Query
                  </span>
                  <code className="block font-mono text-[11px] text-stone-700 break-all">
                    {requestedUrl}
                  </code>
                </div>
              )}
            </div>
          )}

          {/* Helpful Troubleshooting Hints */}
          <div className="bg-[#FCFBF8] border border-stone-200/80 rounded-xl p-3.5 space-y-1.5 text-xs text-stone-600">
            <p className="font-semibold text-stone-800 text-[11px] uppercase tracking-wider">
              What you can check
            </p>
            <ul className="list-disc pl-4 space-y-1 text-[11.5px] leading-relaxed">
              <li>Make sure the entire share link was copied without missing characters.</li>
              <li>
                Confirm the post is still published in a <strong>public</strong> GitHub repository and wasn&apos;t renamed or removed.
              </li>
              <li>
                Valid share links follow the format:{' '}
                <code className="font-mono text-[11px] bg-stone-100 px-1 py-0.5 rounded text-stone-800">
                  ?u=username&amp;repo=public-posts&amp;post=slug
                </code>
              </li>
            </ul>
          </div>

          {/* Recovery CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="min-h-[40px] px-4 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-semibold inline-flex items-center gap-1.5 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Try Again</span>
              </button>
            )}

            <button
              type="button"
              onClick={onGoHome}
              className="min-h-[40px] px-4 rounded-xl bg-white hover:bg-[#F4F1EA] border border-stone-300 text-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 transition"
            >
              <Home className="w-3.5 h-3.5 text-stone-600" aria-hidden="true" />
              <span>Go to Home</span>
            </button>

            <button
              type="button"
              onClick={onOpenStudio}
              className="min-h-[40px] px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition shadow-sm"
            >
              <span>Create in Studio</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </main>

      <footer className="border-t border-stone-200 bg-[#FCFBF8] py-4 px-4 text-center text-xs text-stone-500">
        <p>Original Thinking • Public Post Reader (Powered by GitHub Pages)</p>
      </footer>
    </div>
  );
};
