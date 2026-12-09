import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ImagePlus,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_PROFILE_STATE,
  EXTRA_TECH_OPTIONS,
  type FeaturedBuild,
  type FocusArea,
  type ProfileState,
  type TechItem,
} from '../data/profileData';
import { generateAvatarSvg, generateReadmeMarkdown } from '../utils/readmeGenerator';

interface ProfileEditorProps {
  profile: ProfileState;
  onUpdate: (patch: Partial<ProfileState>) => void;
  onReset: () => void;
  onOpenPhotoModal: () => void;
}

type EditorSection =
  | 'identity'
  | 'about'
  | 'stack'
  | 'builds'
  | 'widgets'
  | 'export';

export function ProfileEditor({
  profile,
  onUpdate,
  onReset,
  onOpenPhotoModal,
}: ProfileEditorProps) {
  const [section, setSection] = useState<EditorSection>('identity');
  const [copied, setCopied] = useState(false);
  const [customSkillName, setCustomSkillName] = useState('');
  const [customSkillId, setCustomSkillId] = useState('');

  const readmeMarkdown = generateReadmeMarkdown(profile);

  const allKnownSkills: TechItem[] = [
    ...DEFAULT_PROFILE_STATE.techStack,
    ...EXTRA_TECH_OPTIONS,
    ...profile.techStack.filter(
      (t) =>
        !DEFAULT_PROFILE_STATE.techStack.some((d) => d.id === t.id) &&
        !EXTRA_TECH_OPTIONS.some((e) => e.id === t.id),
    ),
  ];

  function toggleSkill(skill: TechItem) {
    const exists = profile.techStack.some((t) => t.id === skill.id);
    if (exists) {
      onUpdate({ techStack: profile.techStack.filter((t) => t.id !== skill.id) });
    } else {
      onUpdate({ techStack: [...profile.techStack, skill] });
    }
  }

  function addCustomSkill() {
    const id = customSkillId.trim().toLowerCase().replace(/\s+/g, '');
    const name = customSkillName.trim();
    if (!id || !name) return;
    if (profile.techStack.some((t) => t.id === id)) return;
    onUpdate({
      techStack: [
        ...profile.techStack,
        { id, name, category: 'Tools', accent: '#38BDF8' },
      ],
    });
    setCustomSkillId('');
    setCustomSkillName('');
  }

  function updateFocusArea(index: number, patch: Partial<FocusArea>) {
    const next = profile.focusAreas.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item,
    );
    onUpdate({ focusAreas: next });
  }

  function updateBuild(index: number, patch: Partial<FeaturedBuild>) {
    const next = profile.featuredBuilds.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item,
    );
    onUpdate({ featuredBuilds: next });
  }

  function addBuild() {
    const nextNum = String(profile.featuredBuilds.length + 1).padStart(2, '0');
    onUpdate({
      featuredBuilds: [
        ...profile.featuredBuilds,
        {
          number: nextNum,
          title: 'New Project',
          description: 'Describe what this project builds and solves.',
          stack: ['TypeScript', 'React'],
          url: `https://github.com/${profile.handle}`,
        },
      ],
    });
  }

  function removeBuild(index: number) {
    const remaining = profile.featuredBuilds
      .filter((_, idx) => idx !== index)
      .map((item, idx) => ({ ...item, number: String(idx + 1).padStart(2, '0') }));
    onUpdate({ featuredBuilds: remaining });
  }

  function updateDirection(index: number, value: string) {
    const next = profile.currentDirection.map((d, idx) => (idx === index ? value : d));
    onUpdate({ currentDirection: next });
  }

  function addDirection() {
    onUpdate({
      currentDirection: [...profile.currentDirection, 'Shipping new open-source tools.'],
    });
  }

  function removeDirection(index: number) {
    onUpdate({
      currentDirection: profile.currentDirection.filter((_, idx) => idx !== index),
    });
  }

  async function copyReadme() {
    try {
      await navigator.clipboard.writeText(readmeMarkdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  }

  function downloadReadme() {
    const blob = new Blob([readmeMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'README.md';
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadAvatar() {
    const svg = generateAvatarSvg(profile.avatarSource);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'avatar.svg';
    a.click();
    URL.revokeObjectURL(url);
  }

  const tabs: { id: EditorSection; label: string }[] = [
    { id: 'identity', label: 'Identity & Photo' },
    { id: 'about', label: 'About & Direction' },
    { id: 'stack', label: 'Tech Stack' },
    { id: 'builds', label: 'Featured Builds' },
    { id: 'widgets', label: 'GitHub Widgets' },
    { id: 'export', label: 'README.md Export' },
  ];

  return (
    <div className="space-y-6">
      {/* Editor Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Customize GitHub Profile
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Update your photo, bio, featured projects, and analytics widgets, then export your ready-to-commit README.md.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={copyReadme}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-500 hover:text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied README.md' : 'Copy README.md'}
          </button>
          <button
            type="button"
            onClick={downloadReadme}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
          >
            <Download className="h-3.5 w-3.5" />
            Download README.md
          </button>
        </div>
      </div>

      {/* Section Sub-Nav */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-[#0d1117] p-1.5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id)}
            className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              section === tab.id
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Identity & Photo */}
      {section === 'identity' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col items-center rounded-xl border border-slate-800 bg-[#0d1117] p-6 text-center lg:col-span-4">
            <img
              src={profile.avatarSource}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="h-32 w-32 rounded-full border-2 border-blue-500/60 object-cover"
            />
            <h2 className="mt-4 text-base font-bold text-white">{profile.name}</h2>
            <p className="font-mono text-xs text-slate-400">@{profile.handle}</p>

            <button
              type="button"
              onClick={onOpenPhotoModal}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
            >
              <ImagePlus className="h-4 w-4" />
              Upload or Change Photo
            </button>

            <div className="mt-5 w-full text-left">
              <label
                htmlFor="readme-image-ref"
                className="mb-1 block text-xs font-medium text-slate-400"
              >
                Image Path in README.md
              </label>
              <input
                id="readme-image-ref"
                type="text"
                value={profile.readmeImageRef}
                onChange={(e) => onUpdate({ readmeImageRef: e.target.value })}
                placeholder="./avatar.svg or ./images/AmosBBA.png"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 rounded-xl border border-slate-800 bg-[#0d1117] p-6 sm:grid-cols-2 lg:col-span-8">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Display Name
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => onUpdate({ name: e.target.value })}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Studio / Brand Name
              </label>
              <input
                type="text"
                value={profile.brand}
                onChange={(e) => onUpdate({ brand: e.target.value })}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                GitHub Username
              </label>
              <input
                type="text"
                value={profile.handle}
                onChange={(e) => onUpdate({ handle: e.target.value })}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Motto
              </label>
              <input
                type="text"
                value={profile.motto}
                onChange={(e) => onUpdate({ motto: e.target.value })}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Tagline
              </label>
              <input
                type="text"
                value={profile.tagline}
                onChange={(e) => onUpdate({ tagline: e.target.value })}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Animated Typing Headlines (one per line)
              </label>
              <textarea
                rows={4}
                value={profile.typingLines.join('\n')}
                onChange={(e) =>
                  onUpdate({ typingLines: e.target.value.split('\n') })
                }
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Portfolio URL
              </label>
              <input
                type="url"
                value={profile.links.portfolio}
                onChange={(e) =>
                  onUpdate({ links: { ...profile.links, portfolio: e.target.value } })
                }
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">
                Website URL
              </label>
              <input
                type="url"
                value={profile.links.website}
                onChange={(e) =>
                  onUpdate({ links: { ...profile.links, website: e.target.value } })
                }
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* About & Current Direction */}
      {section === 'about' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-6">
            <label className="mb-2 block text-sm font-semibold text-white">
              About Me Summary
            </label>
            <textarea
              rows={3}
              value={profile.aboutSummary}
              onChange={(e) => onUpdate({ aboutSummary: e.target.value })}
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm leading-relaxed text-slate-200 focus:border-blue-500 focus:outline-none"
            />

            <h3 className="mb-3 mt-6 text-sm font-semibold text-white">
              Focus Areas
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.focusAreas.map((area, idx) => (
                <div
                  key={idx}
                  className="space-y-2.5 rounded-lg border border-slate-800 bg-slate-950/60 p-4"
                >
                  <input
                    type="text"
                    value={area.title}
                    onChange={(e) => updateFocusArea(idx, { title: e.target.value })}
                    className="w-full rounded-md border border-slate-800 bg-[#0d1117] px-3 py-1.5 text-sm font-semibold text-white focus:border-blue-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={area.detail}
                    onChange={(e) => updateFocusArea(idx, { detail: e.target.value })}
                    className="w-full rounded-md border border-slate-800 bg-[#0d1117] px-3 py-1.5 text-xs text-slate-300 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">
                Current Direction Bullet Points
              </h3>
              <button
                type="button"
                onClick={addDirection}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-blue-500"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Point
              </button>
            </div>
            <div className="space-y-2.5">
              {profile.currentDirection.map((line, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={line}
                    onChange={(e) => updateDirection(idx, e.target.value)}
                    className="flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeDirection(idx)}
                    aria-label="Remove direction item"
                    className="rounded-lg border border-slate-800 bg-slate-950 p-2 text-slate-400 transition hover:border-rose-500/50 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tech Stack */}
      {section === 'stack' && (
        <div className="space-y-6 rounded-xl border border-slate-800 bg-[#0d1117] p-6">
          <div>
            <h2 className="text-base font-bold text-white">Select Technologies</h2>
            <p className="mt-1 text-xs text-slate-400">
              Toggle skills displayed on your profile and exported to skillicons.dev in README.md.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
            {allKnownSkills.map((skill) => {
              const active = profile.techStack.some((t) => t.id === skill.id);
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${
                    active
                      ? 'border-blue-500 bg-blue-500/15 text-white'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <span className="truncate">{skill.name}</span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-blue-400" />}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-800 pt-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Add Custom Skill Icon
            </h3>
            <div className="flex flex-wrap gap-2.5">
              <input
                type="text"
                value={customSkillName}
                onChange={(e) => setCustomSkillName(e.target.value)}
                placeholder="Display Name (e.g. NestJS)"
                className="min-w-[180px] flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
              />
              <input
                type="text"
                value={customSkillId}
                onChange={(e) => setCustomSkillId(e.target.value)}
                placeholder="skillicons ID (e.g. nestjs)"
                className="min-w-[160px] flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-blue-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={addCustomSkill}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Skill
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Featured Builds */}
      {section === 'builds' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Edit your featured repositories or add new builds.
            </p>
            <button
              type="button"
              onClick={addBuild}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Build
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {profile.featuredBuilds.map((build, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-slate-800 bg-[#0d1117] p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-blue-400">
                    Project {build.number}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeBuild(idx)}
                    aria-label={`Remove ${build.title}`}
                    className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <input
                  type="text"
                  value={build.title}
                  onChange={(e) => updateBuild(idx, { title: e.target.value })}
                  placeholder="Project Title"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm font-semibold text-white focus:border-blue-500 focus:outline-none"
                />

                <textarea
                  rows={2}
                  value={build.description}
                  onChange={(e) => updateBuild(idx, { description: e.target.value })}
                  placeholder="Project description"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-300 focus:border-blue-500 focus:outline-none"
                />

                <input
                  type="text"
                  value={build.stack.join(', ')}
                  onChange={(e) =>
                    updateBuild(idx, {
                      stack: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Stack (comma-separated, e.g. Next.js, TypeScript, Supabase)"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
                />

                <input
                  type="url"
                  value={build.url}
                  onChange={(e) => updateBuild(idx, { url: e.target.value })}
                  placeholder="https://github.com/..."
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-300 focus:border-blue-500 focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GitHub Widgets */}
      {section === 'widgets' && (
        <div className="rounded-xl border border-slate-800 bg-[#0d1117] p-6">
          <h2 className="text-base font-bold text-white">
            GitHub README Sections & Widgets
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Choose which analytics and workflow widgets are included in your generated README.md.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {(
              [
                ['showProfileViews', 'Profile Views Counter Badge'],
                ['showMetricsSvg', 'Live GitHub Metrics (metrics.svg)'],
                ['showGitHubStats', 'GitHub Stats & Top Languages Cards'],
                ['showStreakStats', 'Contribution Streak Card'],
                ['showTrophies', 'GitHub Profile Trophies'],
                ['showActivityGraph', 'Contribution Activity Graph'],
                ['showContributionSnake', 'Animated Contribution Snake'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-slate-200 transition hover:border-slate-700"
              >
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={profile.widgets[key]}
                  onChange={(e) =>
                    onUpdate({
                      widgets: {
                        ...profile.widgets,
                        [key]: e.target.checked,
                      },
                    })
                  }
                  className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-blue-600"
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {/* README.md Export */}
      {section === 'export' && (
        <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0d1117] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">
                Generated README.md & avatar.svg
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Copy or download these files and push them to your{' '}
                <code className="text-blue-300">{profile.handle}/{profile.handle}</code> repository.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href="/images/built-by-amos-logo.svg"
                download="built-by-amos-logo.svg"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-500"
              >
                <Download className="h-3.5 w-3.5" />
                Download Logo SVG
              </a>
              <button
                type="button"
                onClick={downloadAvatar}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-500"
              >
                <Download className="h-3.5 w-3.5" />
                Download avatar.svg
              </button>
              <button
                type="button"
                onClick={copyReadme}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy Markdown'}
              </button>
            </div>
          </div>

          <pre className="max-h-[520px] overflow-auto rounded-xl border border-slate-800 bg-[#050811] p-4 font-mono text-xs leading-relaxed text-slate-300">
            {readmeMarkdown}
          </pre>
        </div>
      )}
    </div>
  );
}
