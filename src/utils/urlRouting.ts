export interface PublicViewParams {
  owner: string;
  repo: string;
  postSlug: string;
  branch?: string;
}

export type PostUrlErrorKind =
  | 'invalid-url'
  | 'not-found'
  | 'corrupted'
  | 'rate-limit'
  | 'network';

export interface InvalidPostUrlInfo {
  kind: PostUrlErrorKind;
  title: string;
  message: string;
  requestedUrl: string;
  owner?: string;
  repo?: string;
  postSlug?: string;
  branch?: string;
}

export type ParsedAppRoute =
  | { mode: 'public'; params: PublicViewParams }
  | { mode: 'invalid-url'; error: InvalidPostUrlInfo }
  | { mode: 'app'; page: 'landing' | 'studio' };

const ALLOWED_ROOT_PATHS = new Set([
  '',
  '/',
  '/index.html',
  '/original-thinking',
  '/original-thinking/',
  '/original-thinking/index.html',
]);

const GITHUB_OWNER_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const GITHUB_REPO_REGEX = /^[a-zA-Z0-9._-]+$/;

export function isValidGitHubOwner(owner: string): boolean {
  return GITHUB_OWNER_REGEX.test(owner);
}

export function isValidGitHubRepo(repo: string): boolean {
  return Boolean(repo) && repo !== '.' && repo !== '..' && !repo.includes('..') && GITHUB_REPO_REGEX.test(repo);
}

export function isValidPostSlug(slug: string): boolean {
  const clean = slug.replace(/\.md$/i, '').trim();
  return (
    Boolean(clean) &&
    clean !== '.' &&
    clean !== '..' &&
    !clean.includes('..') &&
    !/[\\/\0\r\n]/.test(clean)
  );
}

export function isValidGitHubBranch(branch: string): boolean {
  return (
    Boolean(branch) &&
    branch !== '.' &&
    branch !== '..' &&
    !branch.includes('..') &&
    !branch.startsWith('/') &&
    !branch.endsWith('/') &&
    !/[\s\0~^:?*[\\]/.test(branch)
  );
}

export function getCleanBasePath(pathname: string = window.location.pathname): string {
  if (pathname === '/original-thinking' || pathname.startsWith('/original-thinking/')) {
    return '/original-thinking/';
  }
  return '/';
}

export function parseAppRoute(
  loc: { pathname: string; search: string; hash: string } = window.location
): ParsedAppRoute {
  const { pathname, search, hash } = loc;
  const requestedUrl = `${pathname}${search}${hash}` || '/';

  try {
    const params = new URLSearchParams(search);

    // Redirected from GitHub Pages 404.html for unknown paths
    if (params.has('invalid_path')) {
      const originalPath = params.get('invalid_path')?.trim() || pathname || '/';
      return {
        mode: 'invalid-url',
        error: {
          kind: 'invalid-url',
          title: 'Page or Post Not Found',
          message:
            'The URL you opened does not point to a valid Original Thinking post or page.',
          requestedUrl: originalPath,
        },
      };
    }

    // Direct navigation to an unrecognized path (e.g. SPA fallback in dev/preview)
    if (!ALLOWED_ROOT_PATHS.has(pathname)) {
      return {
        mode: 'invalid-url',
        error: {
          kind: 'invalid-url',
          title: 'Page or Post Not Found',
          message:
            'This URL path does not match a valid page or shareable post link.',
          requestedUrl,
        },
      };
    }

    // Any post-viewer query param present -> validate as a post URL
    const hasPostQueryParam =
      params.has('u') || params.has('repo') || params.has('post') || params.has('b');

    if (hasPostQueryParam) {
      const owner = params.get('u')?.trim() || '';
      const repo = params.get('repo')?.trim() || '';
      const postSlug = params.get('post')?.trim() || '';
      const branch = params.get('b')?.trim() || '';

      const missing: string[] = [];
      if (!owner) missing.push('u (GitHub username)');
      if (!repo) missing.push('repo (repository name)');
      if (!postSlug) missing.push('post (post slug)');

      if (missing.length > 0) {
        return {
          mode: 'invalid-url',
          error: {
            kind: 'invalid-url',
            title: 'Incomplete Post URL',
            message: `This post link is missing required parameter${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}. Make sure you copied the full URL.`,
            requestedUrl,
            owner: owner || undefined,
            repo: repo || undefined,
            postSlug: postSlug || undefined,
            branch: branch || undefined,
          },
        };
      }

      if (
        !isValidGitHubOwner(owner) ||
        !isValidGitHubRepo(repo) ||
        !isValidPostSlug(postSlug) ||
        (branch && !isValidGitHubBranch(branch))
      ) {
        return {
          mode: 'invalid-url',
          error: {
            kind: 'invalid-url',
            title: 'Invalid Post URL',
            message:
              'One or more parts of this post URL contain invalid characters or formatting.',
            requestedUrl,
            owner,
            repo,
            postSlug,
            branch: branch || undefined,
          },
        };
      }

      return {
        mode: 'public',
        params: {
          owner,
          repo,
          postSlug,
          branch: branch || undefined,
        },
      };
    }

    // Guessed legacy post query parameter without repository context
    if (params.has('slug') && !params.has('view')) {
      return {
        mode: 'invalid-url',
        error: {
          kind: 'invalid-url',
          title: 'Incomplete Post URL',
          message:
            'This link only includes a post slug without the required GitHub username (?u=...) and repository (?repo=...).',
          requestedUrl,
          postSlug: params.get('slug')?.trim() || undefined,
        },
      };
    }

    if (params.has('view')) {
      const view = params.get('view')?.trim();
      if (view === 'studio') {
        return { mode: 'app', page: 'studio' };
      }
      if (view === 'landing' || view === '') {
        return { mode: 'app', page: 'landing' };
      }
      return {
        mode: 'invalid-url',
        error: {
          kind: 'invalid-url',
          title: 'Invalid URL View',
          message: `The view parameter "${view}" is not recognized.`,
          requestedUrl,
        },
      };
    }

    if (hash === '#studio') {
      return { mode: 'app', page: 'studio' };
    }

    return { mode: 'app', page: 'landing' };
  } catch {
    return {
      mode: 'invalid-url',
      error: {
        kind: 'invalid-url',
        title: 'Invalid Post URL',
        message: 'Unable to parse this URL.',
        requestedUrl,
      },
    };
  }
}
