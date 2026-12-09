import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Bot,
  Code2,
  ExternalLink,
  FolderGit2,
  GitFork,
  Globe,
  Layers,
  Rocket,
  Sparkles,
  Star,
  Terminal,
  Users,
  Workflow,
} from 'lucide-react';
import {
  ABOUT_SUMMARY,
  CURRENT_DIRECTION,
  FEATURED_BUILDS,
  FOCUS_AREAS,
  LOCAL_SVG_ASSETS,
  PROFILE,
  TECH_STACK,
  WORKFLOWS,
  type TechItem,
} from './data/profileData';
import { TypingHeadline } from './components/TypingHeadline';
import { ContributionSnake } from './components/ContributionSnake';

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

export function App() {
  const [activeTab, setActiveTab] = useState<'profile' | 'assets'>('profile');
  const [stackFilter, setStackFilter] = useState<'All' | TechItem['category']>('All');
  const [ghUser, setGhUser] = useState<GitHubUserStats | null>(null);
  const [ghRepos, setGhRepos] = useState<GitHubRepoSummary[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchGitHubProfile() {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${PROFILE.handle}`),
          fetch(`https://api.github.com/users/${PROFILE.handle}/repos?per_page=100&sort=updated`),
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
        // Public API may be unreachable offline; UI degrades gracefully to README metrics
      } finally {
        if (active) setLoadingStats(false);
      }
    }

    fetchGitHubProfile();
    return () => {
      active = false;
    };
  }, []);

  const filteredTech =
    stackFilter === 'All'
      ? TECH_STACK
      : TECH_STACK.filter((item) => item.category === stackFilter);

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
    <div className="min-h-screen bg-[#020617] text-slate-200">
      {/* Subtle Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#020617]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="#top" className="flex items-center gap-3">
            <img src="/assets/logo.svg" alt="Built by Amos monogram" className="h-9 w-9" />
            <div>
              <span className="block text-sm font-bold tracking-wider text-white">
                {PROFILE.brand.toUpperCase()}
              </span>
              <span className="block font-mono text-[11px] text-blue-400">
                @{PROFILE.handle}
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            <a href="#about" className="transition hover:text-blue-400">
              About
            </a>
            <a href="#stack" className="transition hover:text-blue-400">
              Tech Stack
            </a>
            <a href="#builds" className="transition hover:text-blue-400">
              Featured Builds
            </a>
            <a href="#metrics" className="transition hover:text-blue-400">
              Metrics
            </a>
            <a href="#connect" className="transition hover:text-blue-400">
              Connect
            </a>
          </nav>

          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/90 p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`rounded-md px-3 py-1.5 transition ${
                activeTab === 'profile'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Profile
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('assets')}
              className={`rounded-md px-3 py-1.5 transition ${
                activeTab === 'assets'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Repo SVGs & Workflows
            </button>
          </div>
        </div>
      </header>

      {activeTab === 'assets' ? (
        <main className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
          <section>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
                  Imported Repository Assets
                </p>
                <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                  Custom SVG Banners & Visuals
                </h1>
              </div>
              <p className="text-sm text-slate-400">
                Direct renders of the SVG assets stored in <code className="text-blue-300">/assets</code> and root.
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
                    <code className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-blue-300">
                      {asset.path}
                    </code>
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
                  <code className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-blue-300">
                    /images/*.png
                  </code>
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
              <p className="font-mono text-xs uppercase tracking-widest text-violet-400">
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
                  <code className="mt-4 inline-block rounded bg-slate-900 px-2 py-1 font-mono text-[11px] text-slate-300">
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
          <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#1e1b4b] p-6 shadow-2xl sm:p-10">
            <img
              src="/assets/header.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="relative mb-5 h-40 w-40 sm:h-44 sm:w-44">
                <img
                  src="/avatar.svg"
                  alt="Amos Anand — GitHub profile photo"
                  className="h-full w-full drop-shadow-[0_0_24px_rgba(88,166,255,0.28)]"
                />
              </div>

              <p className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-cyan-400">
                {PROFILE.brand} · {PROFILE.motto}
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-5xl">
                {PROFILE.name.toUpperCase()}
              </h1>

              <div className="mt-4">
                <TypingHeadline lines={PROFILE.typingLines} />
              </div>

              <p className="mt-4 max-w-xl text-sm italic text-slate-300 sm:text-base">
                “{PROFILE.tagline}”
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={PROFILE.links.portfolio}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#00B4D8] px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-950 transition hover:bg-cyan-300"
                >
                  <Globe className="h-4 w-4" />
                  Portfolio
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={PROFILE.links.projects}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:border-blue-500 hover:text-blue-300"
                >
                  <FolderGit2 className="h-4 w-4" />
                  Projects
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={PROFILE.links.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-500"
                >
                  <Sparkles className="h-4 w-4" />
                  BuiltWithAmos
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </section>

          <img src="/assets/divider.svg" alt="" className="my-10 h-1 w-full rounded-full opacity-75" />

          {/* About Me & Core Capabilities */}
          <section id="about" className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-4 flex items-center gap-2">
                <span className="text-blue-400">◈</span>
                <h2 className="text-xl font-bold text-white sm:text-2xl">About Me</h2>
              </div>
              <p className="text-base leading-relaxed text-slate-300">{ABOUT_SUMMARY}</p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {FOCUS_AREAS.map((area) => {
                  const Icon = FOCUS_ICONS[area.icon] ?? Code2;
                  return (
                    <div
                      key={area.title}
                      className="rounded-xl border border-slate-800 bg-[#0d1117] p-4 transition hover:border-blue-500/40"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400">
                          <Icon className="h-4 w-4" />
                        </div>
                        <h3 className="text-sm font-semibold text-white">{area.title}</h3>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">{area.detail}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0d1117] p-5 lg:col-span-5">
              <div>
                <p className="mb-3 font-mono text-xs uppercase tracking-wider text-cyan-400">
                  Core Capabilities Dashboard
                </p>
                <img
                  src="/assets/skills.svg"
                  alt="Core Capabilities Dashboard"
                  className="w-full rounded-lg"
                />
              </div>
              <div className="mt-4 overflow-hidden rounded-lg border border-slate-800/80 bg-[#06090f] p-2">
                <img
                  src="/assets/typing.svg"
                  alt="Role highlights"
                  className="w-full"
                />
              </div>
            </div>
          </section>

          <img src="/assets/divider.svg" alt="" className="my-10 h-1 w-full rounded-full opacity-75" />

          {/* Tech Stack */}
          <section id="stack">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-blue-400">◈</span>
                  <h2 className="text-xl font-bold text-white sm:text-2xl">Tech Stack</h2>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Technologies shown are drawn from my project work and experiments; individual repositories use different stacks.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 rounded-lg border border-slate-800 bg-[#0d1117] p-1 text-xs">
                {(['All', 'Frontend', 'Backend & DB', 'Tools'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setStackFilter(cat)}
                    className={`rounded-md px-3 py-1.5 font-medium transition ${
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
                  className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#0d1117] px-3.5 py-3 transition hover:border-slate-700 hover:bg-slate-900"
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: tech.accent }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-100">{tech.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{tech.category}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <img src="/assets/divider.svg" alt="" className="my-10 h-1 w-full rounded-full opacity-75" />

          {/* Featured Builds */}
          <section id="builds">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-blue-400">◈</span>
                  <h2 className="text-xl font-bold text-white sm:text-2xl">Featured Builds</h2>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Selected repositories include prototypes and works in progress. Explore each repository for its current status.
                </p>
              </div>
              <a
                href={PROFILE.links.projects}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
              >
                View all repositories
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {FEATURED_BUILDS.map((build) => (
                <a
                  key={build.number}
                  href={build.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0d1117] p-5 transition hover:border-blue-500/60 hover:bg-slate-900/90"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-bold text-cyan-400">
                          {build.number} /
                        </span>
                        <h3 className="text-base font-bold text-white transition group-hover:text-blue-400">
                          {build.title}
                        </h3>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-400" />
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                      {build.description}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
                    {build.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </a>
              ))}
            </div>
          </section>

          <img src="/assets/divider.svg" alt="" className="my-10 h-1 w-full rounded-full opacity-75" />

          {/* Live GitHub Metrics & Contribution Snake */}
          <section id="metrics" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-blue-400">◈</span>
                <h2 className="text-xl font-bold text-white sm:text-2xl">
                  GitHub Analytics & Contribution Flow
                </h2>
              </div>
              <span className="font-mono text-xs text-slate-400">
                {loadingStats
                  ? 'Syncing live GitHub profile...'
                  : ghUser
                  ? `Live data from github.com/${PROFILE.handle}`
                  : 'Showing cached repository metrics'}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-4">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-medium">Public Repositories</span>
                  <FolderGit2 className="h-4 w-4 text-blue-400" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold text-white">
                  {ghUser?.public_repos ?? FEATURED_BUILDS.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-4">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-medium">Total Stars</span>
                  <Star className="h-4 w-4 text-violet-400" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold text-white">
                  {ghRepos.length > 0 ? totalStars : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-4">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-medium">Total Forks</span>
                  <GitFork className="h-4 w-4 text-cyan-400" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold text-white">
                  {ghRepos.length > 0 ? totalForks : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-4">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-medium">Followers / Following</span>
                  <Users className="h-4 w-4 text-blue-400" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold text-white">
                  {ghUser ? `${ghUser.followers} / ${ghUser.following}` : '—'}
                </p>
              </div>
            </div>

            {/* Top Languages Breakdown */}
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
                      <div className="flex justify-between font-mono text-xs">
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

            {/* Interactive Contribution Snake */}
            <ContributionSnake />
          </section>

          <img src="/assets/divider.svg" alt="" className="my-10 h-1 w-full rounded-full opacity-75" />

          {/* Current Direction */}
          <section className="rounded-2xl border border-slate-800 bg-[#0d1117] p-6 sm:p-8">
            <div className="mb-4 flex items-center gap-2">
              <span className="text-blue-400">◈</span>
              <h2 className="text-xl font-bold text-white sm:text-2xl">Current Direction</h2>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {CURRENT_DIRECTION.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-lg border border-slate-800/80 bg-[#06090f] p-4 text-sm text-slate-300"
                >
                  <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Connect Footer */}
          <footer id="connect" className="mt-12 overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1117]">
            <div className="px-6 pt-8 text-center">
              <div className="mb-4 inline-flex items-center gap-2">
                <span className="text-blue-400">◈</span>
                <h2 className="text-xl font-bold text-white">Connect</h2>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href={PROFILE.links.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-blue-500"
                >
                  <Globe className="h-4 w-4" />
                  Website · BuiltWithAmos
                </a>
                <a
                  href={PROFILE.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#111827] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:border-blue-400"
                >
                  <Code2 className="h-4 w-4" />
                  GitHub · BuiltByAmos-1801
                </a>
              </div>

              <p className="mt-6 text-sm font-bold tracking-widest text-white">
                {PROFILE.brand.toUpperCase()}
              </p>
              <p className="mt-1 font-mono text-xs tracking-wider text-slate-400">
                {PROFILE.motto}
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
    </div>
  );
}

export default App;
