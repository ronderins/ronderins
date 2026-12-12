import { useEffect, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import {
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  FolderGit2,
  GitFork,
  Link2,
  MapPin,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { ContributionsGraph } from './components/ContributionsGraph';
import { OmmivoInteractiveSpotlight } from './components/OmmivoInteractiveSpotlight';
import { ProjectDivider } from './components/ProjectDivider';
import { SonnodInteractiveSpotlight } from './components/SonnodInteractiveSpotlight';
import {
  ThemeToggle,
  type ThemeTransitionStyle,
} from './components/ThemeToggle';

interface GitHubProfile {
  login: string;
  name: string;
  avatar_url: string;
  bio: string;
  location: string;
  blog: string;
  followers: number;
  following: number;
  public_repos: number;
  html_url: string;
}

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
}

type ActiveTab = 'overview' | 'repositories' | 'readme';

const FALLBACK_PROFILE: GitHubProfile = {
  login: 'ronderins',
  name: 'Ronderins',
  avatar_url: 'https://github.com/ronderins.png',
  bio: 'Creator of Ommivo & Sonnod — crafting multilingual accessibility universes and music-social frequencies.',
  location: 'Earth',
  blog: 'https://ommivo.com',
  followers: 128,
  following: 24,
  public_repos: 18,
  html_url: 'https://github.com/ronderins',
};

const README_SNIPPET = `<div align="center">
  <p align="center">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./creator-of-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./creator-of-light.svg" />
      <img src="./creator-of-dark.svg" alt="Creator of:" width="820" />
    </picture>
  </p>

  <p align="center">
    <a href="https://sonnod.com">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="./sonnod-logo-dark.svg" />
        <source media="(prefers-color-scheme: light)" srcset="./sonnod-logo-light.svg" />
        <img src="./sonnod-logo-dark.svg" alt="Sonnod" width="880" />
      </picture>
    </a>
  </p>

  <p align="center">
    <a href="https://sonnod.com"><img src="./sonnod-spotlight.svg" alt="Sonnod Architecture Spotlight" width="880" /></a>
  </p>

  <p align="center">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./project-divider-dark.svg" />
      <source media="(prefers-color-scheme: light)" srcset="./project-divider-light.svg" />
      <img src="./project-divider-dark.svg" alt="" width="880" />
    </picture>
  </p>

  <p align="center">
    <a href="https://ommivo.com">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="./ommivo-logo-dark.svg" />
        <source media="(prefers-color-scheme: light)" srcset="./ommivo-logo-light.svg" />
        <img src="./ommivo-logo-dark.svg" alt="Ommivo" width="880" />
      </picture>
    </a>
  </p>

  <p align="center">
    <a href="https://ommivo.com"><img src="./ommivo-spotlight.svg" alt="Ommivo Architecture Spotlight" width="880" /></a>
  </p>
</div>`;

const TRANSITION_ORDER: ThemeTransitionStyle[] = [
  'radial',
  'crossfade',
];

function getInitialDark(): boolean {
  if (typeof document !== 'undefined') {
    return document.documentElement.classList.contains('dark');
  }
  return true;
}

export function App() {
  const [isDark, setIsDark] = useState<boolean>(getInitialDark);
  const [transitionStyle, setTransitionStyle] =
    useState<ThemeTransitionStyle>('radial');
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [profile, setProfile] = useState<GitHubProfile>(FALLBACK_PROFILE);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [copiedReadme, setCopiedReadme] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetch('https://api.github.com/users/ronderins', {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.login) {
          setProfile({
            login: data.login,
            name: data.name || data.login,
            avatar_url: data.avatar_url || FALLBACK_PROFILE.avatar_url,
            bio: data.bio || FALLBACK_PROFILE.bio,
            location: data.location || FALLBACK_PROFILE.location,
            blog: data.blog || FALLBACK_PROFILE.blog,
            followers:
              typeof data.followers === 'number'
                ? data.followers
                : FALLBACK_PROFILE.followers,
            following:
              typeof data.following === 'number'
                ? data.following
                : FALLBACK_PROFILE.following,
            public_repos:
              typeof data.public_repos === 'number'
                ? data.public_repos
                : FALLBACK_PROFILE.public_repos,
            html_url: data.html_url || FALLBACK_PROFILE.html_url,
          });
        }
      })
      .catch(() => {});

    fetch(
      'https://api.github.com/users/ronderins/repos?sort=updated&per_page=6',
      { signal: controller.signal },
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data)) {
          setRepos(data);
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  const handleToggleTheme = (event: MouseEvent<HTMLButtonElement>) => {
    const nextDark = !isDark;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const root = document.documentElement;
    root.style.setProperty('--vt-x', `${x}px`);
    root.style.setProperty('--vt-y', `${y}px`);
    root.style.setProperty('--vt-r', `${maxRadius}px`);
    root.setAttribute('data-theme-transition', transitionStyle);

    const applyTheme = () => {
      root.classList.toggle('dark', nextDark);
      try {
        localStorage.setItem('ronderins-theme', nextDark ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
      setIsDark(nextDark);
    };

    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };

    if (typeof docWithVT.startViewTransition === 'function') {
      const transition = docWithVT.startViewTransition(() => {
        flushSync(applyTheme);
      });
      transition.finished.finally(() => {
        root.removeAttribute('data-theme-transition');
      });
    } else {
      applyTheme();
    }
  };

  const handleCycleTransitionStyle = () => {
    setTransitionStyle((prev) => {
      const idx = TRANSITION_ORDER.indexOf(prev);
      return TRANSITION_ORDER[(idx + 1) % TRANSITION_ORDER.length];
    });
  };

  const handleCopyReadme = async () => {
    try {
      await navigator.clipboard.writeText(README_SNIPPET);
      setCopiedReadme(true);
      setTimeout(() => setCopiedReadme(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const themeSuffix = isDark ? 'dark' : 'light';

  return (
    <div className="min-h-screen bg-[#f6f8fa] text-[#1f2328] dark:bg-[#0d1117] dark:text-[#e6edf3] theme-surface">
      {/* Compact 3-zone GitHub-inspired Top Header */}
      <header className="theme-surface sticky top-0 z-30 border-b border-[#d0d7de] bg-[#f6f8fa]/90 backdrop-blur-md dark:border-[#30363d] dark:bg-[#010409]/90">
        <div className="mx-auto flex h-12 max-w-[1260px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <a
              href={profile.html_url}
              target="_blank"
              rel="noreferrer"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#d0d7de] bg-white text-xs font-semibold text-[#1f2328] transition-colors hover:border-[#8c959f] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#e6edf3]"
              aria-label="Open ronderins on GitHub"
            >
              R
            </a>
            <span className="truncate text-sm font-semibold tracking-tight">
              {profile.login}
            </span>
          </div>

          <nav
            aria-label="Profile navigation"
            className="hidden sm:flex items-center gap-1"
          >
            {(
              [
                { id: 'overview', label: 'Overview', icon: BookOpen },
                { id: 'repositories', label: 'Repositories', icon: FolderGit2 },
                { id: 'readme', label: 'README.md', icon: Sparkles },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'text-[#1f2328] dark:text-[#e6edf3]'
                      : 'text-[#57606a] hover:bg-[#eaeef2] hover:text-[#1f2328] dark:text-[#8b949e] dark:hover:bg-[#21262d] dark:hover:text-[#e6edf3]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                  {active && (
                    <span className="absolute right-2 -bottom-[9px] left-2 h-0.5 rounded-full bg-[#fd8c73]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center">
            <ThemeToggle
              isDark={isDark}
              transitionStyle={transitionStyle}
              onToggle={handleToggleTheme}
              onCycleStyle={handleCycleTransitionStyle}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1260px] px-4 py-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[248px_minmax(0,1fr)]">
          {/* Compact Left Profile Sidebar */}
          <aside className="flex flex-col gap-3">
            <div className="flex items-center gap-4 lg:flex-col lg:items-start lg:gap-2.5">
              <img
                src={profile.avatar_url}
                alt={profile.name}
                className="h-16 w-16 rounded-full border border-[#d0d7de] object-cover dark:border-[#30363d] lg:h-44 lg:w-44"
              />
              <div>
                <h1 className="text-xl font-semibold leading-tight tracking-tight text-[#1f2328] dark:text-[#e6edf3]">
                  {profile.name}
                </h1>
                <p className="text-sm font-normal text-[#57606a] dark:text-[#8b949e]">
                  @{profile.login}
                </p>
              </div>
            </div>

            <p className="text-[13px] leading-relaxed text-[#57606a] dark:text-[#8b949e]">
              {profile.bio}
            </p>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#57606a] dark:text-[#8b949e]">
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                <strong className="font-mono-num font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                  {profile.followers}
                </strong>{' '}
                followers
              </span>
              <span>·</span>
              <span>
                <strong className="font-mono-num font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                  {profile.following}
                </strong>{' '}
                following
              </span>
              <span>·</span>
              <span>
                <strong className="font-mono-num font-semibold text-[#1f2328] dark:text-[#e6edf3]">
                  {profile.public_repos}
                </strong>{' '}
                repos
              </span>
            </div>

            <div className="flex flex-col gap-1.5 border-t border-[#d0d7de] pt-2.5 text-xs text-[#57606a] dark:border-[#30363d] dark:text-[#8b949e] theme-surface">
              {profile.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{profile.location}</span>
                </div>
              )}
              <a
                href="https://ommivo.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:text-[#0969da] dark:hover:text-[#58a6ff]"
              >
                <Link2 className="h-3.5 w-3.5 shrink-0" />
                <span>ommivo.com</span>
              </a>
              <a
                href="https://sonnod.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:text-[#0969da] dark:hover:text-[#58a6ff]"
              >
                <Link2 className="h-3.5 w-3.5 shrink-0" />
                <span>sonnod.com</span>
              </a>
            </div>
          </aside>

          {/* Right Column */}
          <div className="min-w-0 flex flex-col gap-3.5">
            {/* Mobile Tabs */}
            <div className="flex sm:hidden items-center gap-1 border-b border-[#d0d7de] pb-2 dark:border-[#30363d]">
              {(['overview', 'repositories', 'readme'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize ${
                    activeTab === tab
                      ? 'bg-[#eaeef2] text-[#1f2328] dark:bg-[#21262d] dark:text-[#e6edf3]'
                      : 'text-[#57606a] dark:text-[#8b949e]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <>
                <section
                  aria-label="Profile README"
                  className="theme-surface rounded-xl bg-white px-5 py-3 sm:px-8 sm:py-3.5 dark:bg-[#0d1117]"
                >
                  <div className="mb-2 flex items-center text-[11px] text-[#57606a] dark:text-[#8b949e]">
                    <span className="font-mono-num">
                      {profile.login} / README.md
                    </span>
                  </div>

                  <div className="flex flex-col items-center">
                    <img
                      src={`/creator-of-${themeSuffix}.svg`}
                      alt="Creator of:"
                      className="mb-1 h-auto w-full max-w-[680px] select-none"
                      draggable={false}
                    />

                    <section
                      aria-label="Sonnod Architecture Spotlight"
                      className="flex w-full flex-col items-center"
                    >
                      <a
                        href="https://sonnod.com"
                        target="_blank"
                        rel="noreferrer"
                        className="group relative flex w-full max-w-[780px] justify-center rounded-xl transition-transform duration-300 ease-out hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50"
                      >
                        <img
                          src={`/sonnod-logo-${themeSuffix}.svg`}
                          alt="Sonnod — An intimate music-social frequency crafted for dropping and discovering unreleased tracks, spotting live concerts on a real-time radar, and connecting artists and fans by shared taste."
                          className="h-auto w-full select-none"
                          draggable={false}
                        />
                      </a>
                      <div className="mt-2.5 w-full max-w-[860px] overflow-hidden rounded-none border-0 bg-transparent shadow-none outline-none">
                        <SonnodInteractiveSpotlight href="https://sonnod.com" />
                      </div>
                    </section>

                    <ProjectDivider isOmmivoOpen isSonnodOpen />

                    <section
                      aria-label="Ommivo Architecture Spotlight"
                      className="flex w-full flex-col items-center"
                    >
                      <a
                        href="https://ommivo.com"
                        target="_blank"
                        rel="noreferrer"
                        className="group relative flex w-full max-w-[780px] justify-center rounded-xl transition-transform duration-300 ease-out hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50"
                      >
                        <img
                          src={`/ommivo-logo-${themeSuffix}.svg`}
                          alt="Ommivo — A multilingual learning & accessibility universe uniting real-time translation in 300+ languages, a 3D sign-language hologram simulator, CEFR mastery (A1–C2), challenge arenas & video rooms."
                          className="h-auto w-full select-none"
                          draggable={false}
                        />
                      </a>
                      <div className="mt-8 w-full max-w-[860px] overflow-hidden rounded-none border-0 bg-transparent shadow-none outline-none">
                        <OmmivoInteractiveSpotlight href="https://ommivo.com" />
                      </div>
                    </section>
                  </div>
                </section>

                <ContributionsGraph isDark={isDark} />
              </>
            )}

            {activeTab === 'repositories' && (
              <section className="theme-surface rounded-xl border border-[#d0d7de] bg-white p-5 dark:border-[#30363d] dark:bg-[#0d1117]">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-semibold">
                    Recent Public Repositories
                  </h2>
                  <a
                    href={`${profile.html_url}?tab=repositories`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[#0969da] hover:underline dark:text-[#58a6ff]"
                  >
                    <span>View on GitHub</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                {repos.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {repos.map((repo) => (
                      <a
                        key={repo.id}
                        href={repo.html_url}
                        target="_blank"
                        rel="noreferrer"
                        className="theme-surface flex flex-col justify-between rounded-lg border border-[#d0d7de] p-3.5 transition-colors hover:border-[#8c959f] dark:border-[#30363d] dark:hover:border-[#6e7681]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-semibold text-[#0969da] dark:text-[#58a6ff]">
                              {repo.name}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-[#57606a] dark:text-[#8b949e]">
                            {repo.description || 'Profile and showcase assets.'}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center gap-4 text-[11px] text-[#57606a] dark:text-[#8b949e]">
                          {repo.language && <span>{repo.language}</span>}
                          <span className="font-mono-num inline-flex items-center gap-1">
                            <Star className="h-3 w-3" />
                            {repo.stargazers_count}
                          </span>
                          <span className="font-mono-num inline-flex items-center gap-1">
                            <GitFork className="h-3 w-3" />
                            {repo.forks_count}
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#57606a] dark:text-[#8b949e]">
                    Public repositories for @{profile.login} are linked via{' '}
                    <a
                      href={profile.html_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#0969da] hover:underline dark:text-[#58a6ff]"
                    >
                      github.com/{profile.login}
                    </a>
                    .
                  </p>
                )}
              </section>
            )}

            {activeTab === 'readme' && (
              <section className="theme-surface rounded-xl border border-[#d0d7de] bg-white p-5 dark:border-[#30363d] dark:bg-[#0d1117]">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-mono-num text-xs font-medium text-[#57606a] dark:text-[#8b949e]">
                    README.md
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyReadme}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#d0d7de] px-2.5 py-1 text-xs font-medium text-[#1f2328] transition-colors hover:bg-[#f3f4f6] dark:border-[#30363d] dark:text-[#e6edf3] dark:hover:bg-[#21262d]"
                  >
                    {copiedReadme ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy markup</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="font-mono-num overflow-x-auto rounded-lg border border-[#d0d7de] bg-[#f6f8fa] p-4 text-[11.5px] leading-relaxed text-[#1f2328] dark:border-[#30363d] dark:bg-[#161b22] dark:text-[#e6edf3]">
                  <code>{README_SNIPPET}</code>
                </pre>
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
