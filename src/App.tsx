import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Bot,
  Camera,
  Code2,
  ExternalLink,
  FolderGit2,
  GitFork,
  Globe,
  Layers,
  Pencil,
  Rocket,
  Sparkles,
  Star,
  Terminal,
  Users,
  Workflow,
} from 'lucide-react';
import {
  DEFAULT_PROFILE_STATE,
  LOCAL_SVG_ASSETS,
  WORKFLOWS,
  type ProfileState,
  type TechItem,
} from './data/profileData';
import { TypingHeadline } from './components/TypingHeadline';
import { ContributionSnake } from './components/ContributionSnake';
import { ProfilePhotoModal } from './components/ProfilePhotoModal';
import { ProfileEditor } from './components/ProfileEditor';

const STORAGE_KEY = 'builtbyamos_profile_v1';

interface GitHubUserStats {
  public_repos: number;
  followers: number;
  following: number;
  bio: string | null;
  html_url: string;
}

interface GitHubRepoSummary {
  name: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
}

const FOCUS_ICONS: Record<string, typeof Globe> = {
  globe: Globe,
  layers: Layers,
  bot: Bot,
  rocket: Rocket,
};

function loadSavedProfile(): ProfileState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE_STATE;
    const parsed = JSON.parse(raw) as Partial<ProfileState>;
    return {
      ...DEFAULT_PROFILE_STATE,
      ...parsed,
      links: { ...DEFAULT_PROFILE_STATE.links, ...(parsed.links ?? {}) },
      widgets: { ...DEFAULT_PROFILE_STATE.widgets, ...(parsed.widgets ?? {}) },
    };
  } catch {
    return DEFAULT_PROFILE_STATE;
  }
}

export function App() {
  const [profile, setProfile] = useState<ProfileState>(loadSavedProfile);
  const [viewMode, setViewMode] = useState<'profile' | 'editor' | 'assets'>('profile');
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [stackFilter, setStackFilter] = useState<'All' | TechItem['category']>('All');
  const [ghUser, setGhUser] = useState<GitHubUserStats | null>(null);
  const [ghRepos, setGhRepos] = useState<GitHubRepoSummary[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    let active = true;
    setLoadingStats(true);

    async function fetchGitHubProfile() {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${encodeURIComponent(profile.handle)}`),
          fetch(
            `https://api.github.com/users/${encodeURIComponent(profile.handle)}/repos?per_page=100&sort=updated`,
          ),
        ]);

        if (!active) return;

        if (userRes.ok) {
          const userData = (await userRes.json()) as GitHubUserStats;
          setGhUser(userData);
        }
        if (reposRes.ok) {
          const reposData = (await reposRes.json()) as GitHubRepoSummary[];
          setGhRepos(reposData);
        }
      } catch {
        // Degrade gracefully when offline or rate-limited
      } finally {
        if (active) setLoadingStats(false);
      }
    }

    fetchGitHubProfile();
    return () => {
      active = false;
    };
  }, [profile.handle]);

  function updateProfile(patch: Partial<ProfileState>) {
    setProfile((prev) => ({ ...prev, ...patch }));
  }

  function resetProfile() {
    setProfile(DEFAULT_PROFILE_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  const activeTech =
    profile.techStack.length > 0 ? profile.techStack : DEFAULT_PROFILE_STATE.techStack;
  const filteredTech =
    stackFilter === 'All'
      ? activeTech
      : activeTech.filter((item) => item.category === stackFilter);

  const totalStars = ghRepos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = ghRepos.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  const topLanguages = (() => {
    const counts = new Map<string, number>();
    for (const repo of ghRepos) {
      if (repo.language) {
        counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
      }
    }
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    if (sorted.length > 0) return sorted;
    return [
      ['TypeScript', 5],
      ['Python', 4],
      ['JavaScript', 3],
      ['HTML', 2],
      ['CSS', 2],
    ] as [string, number][];
  })();

  return (
    <div className="min-h-screen bg-[#050811] text-slate-200">
      {/* Top Bar: 3 clean zones */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#050811]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#top"
            onClick={() => setViewMode('profile')}
            className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-white"
          >
            {profile.brand}
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex">
            <a
              href="#about"
              onClick={() => setViewMode('profile')}
              className="shrink-0 whitespace-nowrap transition hover:text-white hover:underline hover:underline-offset-4"
            >
              About
            </a>
            <a
              href="#stack"
              onClick={() => setViewMode('profile')}
              className="shrink-0 whitespace-nowrap transition hover:text-white hover:underline hover:underline-offset-4"
            >
              Stack
            </a>
            <a
              href="#builds"
              onClick={() => setViewMode('profile')}
              className="shrink-0 whitespace-nowrap transition hover:text-white hover:underline hover:underline-offset-4"
            >
              Builds
            </a>
            <a
              href="#metrics"
              onClick={() => setViewMode('profile')}
              className="shrink-0 whitespace-nowrap transition hover:text-white hover:underline hover:underline-offset-4"
            >
              Metrics
            </a>
            <a
              href="#connect"
              onClick={() => setViewMode('profile')}
              className="shrink-0 whitespace-nowrap transition hover:text-white hover:underline hover:underline-offset-4"
            >
              Connect
            </a>
          </nav>

          <button
            type="button"
            onClick={() =>
              setViewMode((prev) => (prev === 'editor' ? 'profile' : 'editor'))
            }
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
          >
            <Pencil className="h-3.5 w-3.5" />
            {viewMode === 'editor' ? 'View Profile' : 'Edit Profile'}
          </button>
        </div>
      </header>

      {/* Workspace Mode Toolbar */}
      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/70 pb-4">
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0d1117] p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setViewMode('profile')}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 transition ${
                viewMode === 'profile'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Profile Preview
            </button>
            <button
              type="button"
              onClick={() => setViewMode('editor')}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 transition ${
                viewMode === 'editor'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Customize & Export README
            </button>
            <button
              type="button"
              onClick={() => setViewMode('assets')}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 transition ${
                viewMode === 'assets'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Repo SVGs & Workflows
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPhotoModalOpen(true)}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-700 bg-[#0d1117] px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-blue-500 hover:text-white"
          >
            <Camera className="h-3.5 w-3.5 text-blue-400" />
            Update Profile Image
          </button>
        </div>
      </div>

      {viewMode === 'editor' ? (
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <ProfileEditor
            profile={profile}
            onUpdate={updateProfile}
            onReset={resetProfile}
            onOpenPhotoModal={() => setPhotoModalOpen(true)}
          />
        </main>
      ) : viewMode === 'assets' ? (
        <main className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6">
          <section>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs tracking-wider text-blue-400">
                  Imported Repository Assets
                </p>
                <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                  Custom SVG Banners & Visuals
                </h1>
              </div>
              <p className="text-sm text-slate-400">
                Renders of the SVG assets stored in <code className="text-blue-300">/assets</code> and root.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {LOCAL_SVG_ASSETS.map((asset) => (
                <div
                  key={asset.path}
                  className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1117]"
                >
                  <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
                    <div>
                      <h2 className="text-sm font-semibold text-white">{asset.title}</h2>
                      <p className="text-xs text-slate-400">{asset.description}</p>
                    </div>
                    <code className="font-mono text-[11px] text-blue-300">{asset.path}</code>
                  </div>
                  <div className="flex min-h-[160px] items-center justify-center bg-[#06090f] p-4">
                    <img
                      src={asset.path}
                      alt={asset.title}
                      className="max-h-56 w-full object-contain"
                    />
                  </div>
                </div>
              ))}

              <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1117]">
                <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white">Author Portraits</h2>
                    <p className="text-xs text-slate-400">PNG images from /images</p>
                  </div>
                  <code className="font-mono text-[11px] text-blue-300">/images/*.png</code>
                </div>
                <div className="flex items-center justify-center gap-6 bg-[#06090f] p-6">
                  <img
                    src="/images/AmosBBA.png"
                    alt="AmosBBA"
                    className="h-32 w-32 rounded-xl border border-slate-700 object-cover"
                  />
                  <img
                    src="/images/MainAuthorAmos.png"
                    alt="MainAuthorAmos"
                    className="h-32 w-32 rounded-xl border border-slate-700 object-cover"
                  />
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-6">
              <p className="font-mono text-xs tracking-wider text-blue-400">
                Automation Configs
              </p>
              <h2 className="mt-1 text-2xl font-bold text-white">
                GitHub Actions Workflows
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {WORKFLOWS.map((wf) => (
                <div
                  key={wf.file}
                  className="rounded-xl border border-slate-800 bg-[#0d1117] p-5"
                >
                  <div className="mb-3 flex items-center gap-2 text-blue-400">
                    <Workflow className="h-4 w-4" />
                    <span className="font-mono text-xs">{wf.schedule}</span>
                  </div>
                  <h3 className="text-base font-semibold text-white">{wf.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{wf.summary}</p>
                  <code className="mt-4 inline-block font-mono text-[11px] text-slate-300">
                    {wf.file}
                  </code>
                </div>
              ))}
            </div>
          </section>
        </main>
      ) : (
        <main id="top" className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">
          {/* Hero Section */}
          <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#070b16] via-[#0d1425] to-[#171538] p-6 sm:p-10">
            <img
              src="/assets/header.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div className="relative z-10 flex flex-col items-center text-center">
              <img
                src="/images/built-by-amos-logo.svg"
                alt="Built by Amos — Building digital experiences that drive business growth"
                className="mb-6 w-full max-w-md drop-shadow-[0_6px_24px_rgba(0,0,0,0.5)]"
              />

              <div className="group relative mb-5 flex h-40 w-40 items-center justify-center sm:h-44 sm:w-44">
                {profile.useAnimatedAvatarRing && (
                  <div
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-dashed border-blue-400/70"
                    aria-hidden="true"
                  />
                )}
                <img
                  src={profile.avatarSource}
                  alt={`${profile.name} — GitHub profile photo`}
                  referrerPolicy="no-referrer"
                  className={`h-36 w-36 object-cover sm:h-40 sm:w-40 ${
                    profile.useAnimatedAvatarRing
                      ? 'rounded-full border-2 border-cyan-400/75 shadow-[0_0_24px_rgba(37,99,235,0.28)]'
                      : 'rounded-2xl border border-slate-700'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setPhotoModalOpen(true)}
                  aria-label="Change profile photo"
                  className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900/95 text-slate-200 shadow-lg transition hover:border-blue-400 hover:bg-blue-600 hover:text-white"
                >
                  <Camera className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-blue-300">
                <span>{profile.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.motto}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-400">@{profile.handle}</span>
              </div>

              <h1 className="mt-2.5 text-balance text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                {profile.name}
              </h1>

              <div className="mt-4">
                <TypingHeadline
                  lines={
                    profile.typingLines.filter((l) => l.trim().length > 0).length > 0
                      ? profile.typingLines.filter((l) => l.trim().length > 0)
                      : DEFAULT_PROFILE_STATE.typingLines
                  }
                />
              </div>

              <p className="mt-4 max-w-xl text-sm italic text-slate-300 sm:text-base">
                “{profile.tagline}”
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={profile.links.portfolio}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                >
                  <Globe className="h-4 w-4" />
                  Portfolio
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={profile.links.projects}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-700 bg-[#0d1117] px-4 py-2 text-xs font-semibold text-white transition hover:border-blue-500 hover:text-blue-300"
                >
                  <FolderGit2 className="h-4 w-4" />
                  Projects
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={profile.links.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-700 bg-[#0d1117] px-4 py-2 text-xs font-semibold text-white transition hover:border-blue-500 hover:text-blue-300"
                >
                  <Sparkles className="h-4 w-4" />
                  Website
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </section>

          <hr className="my-12 border-slate-800/80" />

          {/* About Me & Core Capabilities */}
          <section id="about" className="grid items-stretch gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-bold tracking-tight text-white">About Me</h2>
              <p className="mt-3 text-base leading-relaxed text-slate-300">
                {profile.aboutSummary}
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {profile.focusAreas.map((area, idx) => {
                  const Icon = FOCUS_ICONS[area.icon] ?? Code2;
                  return (
                    <div
                      key={`${area.title}-${idx}`}
                      className="rounded-xl border border-slate-800 bg-[#0d1117] p-4 transition hover:border-slate-700"
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0 text-blue-400" />
                        <h3 className="text-sm font-semibold text-white">{area.title}</h3>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">
                        {area.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0d1117] p-5 lg:col-span-5">
              <div>
                <p className="mb-3 font-mono text-xs text-blue-400">
                  Core Capabilities
                </p>
                <img
                  src="/assets/skills.svg"
                  alt="Core Capabilities Dashboard"
                  className="w-full rounded-lg"
                />
              </div>
              <div className="mt-4 overflow-hidden rounded-lg border border-slate-800/80 bg-[#06090f] p-2">
                <img src="/assets/typing.svg" alt="Role highlights" className="w-full" />
              </div>
            </div>
          </section>

          <hr className="my-12 border-slate-800/80" />

          {/* Tech Stack */}
          <section id="stack">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">Tech Stack</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Technologies drawn from project work and experiments across repositories.
                </p>
              </div>

              <div className="flex flex-wrap gap-1 rounded-lg border border-slate-800 bg-[#0d1117] p-1 text-xs">
                {(['All', 'Frontend', 'Backend & DB', 'Tools'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setStackFilter(cat)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 font-medium transition ${
                      stackFilter === cat
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
              {filteredTech.map((tech) => (
                <div
                  key={tech.id}
                  className="rounded-xl border border-slate-800 bg-[#0d1117] px-3.5 py-3 transition hover:border-slate-700"
                >
                  <p className="truncate text-sm font-semibold text-slate-100">{tech.name}</p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">{tech.category}</p>
                </div>
              ))}
            </div>
          </section>

          <hr className="my-12 border-slate-800/80" />

          {/* Featured Builds */}
          <section id="builds">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">Featured Builds</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Selected repositories include prototypes and works in progress.
                </p>
              </div>
              <a
                href={profile.links.projects}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-blue-400 hover:text-blue-300"
              >
                View all repositories
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {profile.featuredBuilds.map((build) => (
                <a
                  key={`${build.number}-${build.title}`}
                  href={build.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0d1117] p-5 transition hover:border-blue-500/60"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-bold text-white transition group-hover:text-blue-400">
                        <span className="mr-2 font-mono text-xs font-semibold text-slate-400 tabular-nums">
                          {build.number}.
                        </span>
                        {build.title}
                      </h3>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-400" />
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {build.description}
                    </p>
                  </div>

                  <p className="mt-4 border-t border-slate-800/80 pt-3 font-mono text-xs text-slate-400">
                    {build.stack.join(' · ')}
                  </p>
                </a>
              ))}
            </div>
          </section>

          <hr className="my-12 border-slate-800/80" />

          {/* Live GitHub Metrics & Contribution Snake */}
          <section id="metrics" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold tracking-tight text-white">
                GitHub Analytics & Contribution Flow
              </h2>
              <span className="font-mono text-xs text-slate-400">
                {loadingStats
                  ? 'Syncing live GitHub profile...'
                  : ghUser
                  ? `Live data from github.com/${profile.handle}`
                  : 'Showing cached repository metrics'}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-4">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-medium">Public Repositories</span>
                  <FolderGit2 className="h-4 w-4 text-blue-400" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                  {ghUser?.public_repos ?? profile.featuredBuilds.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-4">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-medium">Total Stars</span>
                  <Star className="h-4 w-4 text-blue-400" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                  {ghRepos.length > 0 ? totalStars : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-4">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-medium">Total Forks</span>
                  <GitFork className="h-4 w-4 text-blue-400" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                  {ghRepos.length > 0 ? totalForks : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-4">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-medium">Followers / Following</span>
                  <Users className="h-4 w-4 text-blue-400" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                  {ghUser ? `${ghUser.followers} / ${ghUser.following}` : '—'}
                </p>
              </div>
            </div>

            {profile.widgets.showGitHubStats && (
              <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
                  <Activity className="h-4 w-4 text-blue-400" />
                  Most Used Languages Across Repositories
                </div>
                <div className="space-y-3">
                  {topLanguages.map(([lang, count]) => {
                    const maxCount = topLanguages[0]?.[1] ?? 1;
                    const pct = Math.round((count / maxCount) * 100);
                    return (
                      <div key={lang} className="space-y-1">
                        <div className="flex justify-between font-mono text-xs tabular-nums">
                          <span className="text-slate-200">{lang}</span>
                          <span className="text-blue-400">
                            {count} {count === 1 ? 'repo' : 'repos'}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-400"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {profile.widgets.showContributionSnake && <ContributionSnake />}
          </section>

          <hr className="my-12 border-slate-800/80" />

          {/* Current Direction */}
          <section className="rounded-2xl border border-slate-800 bg-[#0d1117] p-6 sm:p-8">
            <h2 className="mb-4 text-2xl font-bold tracking-tight text-white">
              Current Direction
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {profile.currentDirection.map((item, idx) => (
                <li
                  key={`${item}-${idx}`}
                  className="flex items-start gap-3 rounded-lg border border-slate-800/80 bg-[#06090f] p-4 text-sm text-slate-300"
                >
                  <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Connect Footer */}
          <footer
            id="connect"
            className="mt-12 overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1117]"
          >
            <div className="px-6 pt-8 text-center">
              <h2 className="text-xl font-bold text-white">Connect</h2>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={profile.links.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                >
                  <Globe className="h-4 w-4" />
                  Website · {profile.brand}
                </a>
                <a
                  href={profile.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-700 bg-[#070a12] px-4 py-2 text-xs font-semibold text-white transition hover:border-blue-400"
                >
                  <Code2 className="h-4 w-4" />
                  GitHub · {profile.handle}
                </a>
              </div>

              <img
                src="/images/built-by-amos-logo.svg"
                alt="Built by Amos — Building digital experiences that drive business growth"
                className="mx-auto mt-6 w-full max-w-xs"
              />
              <p className="mt-2 font-mono text-xs tracking-wider text-slate-400">
                {profile.motto}
              </p>
            </div>

            <img
              src="/assets/footer.svg"
              alt="Built by Amos footer wave"
              className="mt-4 w-full"
            />
          </footer>
        </main>
      )}

      <ProfilePhotoModal
        isOpen={photoModalOpen}
        profile={profile}
        onClose={() => setPhotoModalOpen(false)}
        onUpdate={updateProfile}
      />
    </div>
  );
}

export default App;
