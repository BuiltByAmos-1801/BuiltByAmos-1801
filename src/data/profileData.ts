export interface FocusArea {
  icon: 'globe' | 'layers' | 'bot' | 'rocket';
  title: string;
  detail: string;
}

export interface TechItem {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend & DB' | 'Tools';
  accent: string;
}

export interface FeaturedBuild {
  number: string;
  title: string;
  description: string;
  stack: string[];
  url: string;
}

export interface WorkflowInfo {
  name: string;
  file: string;
  schedule: string;
  summary: string;
}

export interface WidgetToggles {
  showProfileViews: boolean;
  showMetricsSvg: boolean;
  showGitHubStats: boolean;
  showStreakStats: boolean;
  showTrophies: boolean;
  showActivityGraph: boolean;
  showContributionSnake: boolean;
}

export interface ProfileState {
  name: string;
  brand: string;
  handle: string;
  motto: string;
  tagline: string;
  avatarSource: string; // URL, /images/..., or data:image/...
  readmeImageRef: string; // Path or URL written into README.md
  useAnimatedAvatarRing: boolean;
  typingLines: string[];
  links: {
    portfolio: string;
    projects: string;
    website: string;
    github: string;
  };
  aboutSummary: string;
  focusAreas: FocusArea[];
  techStack: TechItem[];
  featuredBuilds: FeaturedBuild[];
  currentDirection: string[];
  widgets: WidgetToggles;
}

export const AVATAR_PRESETS = [
  {
    id: 'amos-bba',
    label: 'Amos BBA Portrait',
    src: '/images/AmosBBA.png',
    readmePath: './images/AmosBBA.png',
  },
  {
    id: 'main-author',
    label: 'Main Author Photo',
    src: '/images/MainAuthorAmos.png',
    readmePath: './images/MainAuthorAmos.png',
  },
  {
    id: 'github-avatar',
    label: 'GitHub Account Avatar',
    src: 'https://avatars.githubusercontent.com/u/240141476?v=4',
    readmePath: 'https://avatars.githubusercontent.com/u/240141476?v=4',
  },
];

export const DEFAULT_PROFILE_STATE: ProfileState = {
  name: 'Amos Anand',
  brand: 'Built by Amos',
  handle: 'BuiltByAmos-1801',
  motto: 'DESIGN · DEVELOP · GROW',
  tagline: 'Building digital experiences that drive business growth.',
  avatarSource: '/images/AmosBBA.png',
  readmeImageRef: './avatar.svg',
  useAnimatedAvatarRing: true,
  typingLines: [
    "Hey, I'm Amos Anand",
    'Web Developer | Software Builder',
    'AI Automation | SaaS Explorer',
    'Building digital experiences that drive business growth',
  ],
  links: {
    portfolio: 'https://portfolio-nine-wine-pvfkm3d3dg.vercel.app/',
    projects: 'https://github.com/BuiltByAmos-1801?tab=repositories',
    website: 'https://builtwithamos.great-site.net/',
    github: 'https://github.com/BuiltByAmos-1801',
  },
  aboutSummary:
    "I'm Amos Anand, building under Built by Amos. I create responsive websites, practical business software and automation experiments. I enjoy learning by building real projects and improving them step by step.",
  focusAreas: [
    {
      icon: 'globe',
      title: 'Web development',
      detail: 'Websites, dashboards and full-stack applications',
    },
    {
      icon: 'layers',
      title: 'Business software',
      detail: 'CRM and operational workflows',
    },
    {
      icon: 'bot',
      title: 'AI & automation',
      detail: 'Python services, Telegram workflows and API integrations',
    },
    {
      icon: 'rocket',
      title: 'Product building',
      detail: 'SaaS ideas and tools for everyday business needs',
    },
  ],
  techStack: [
    { id: 'html', name: 'HTML5', category: 'Frontend', accent: '#E34F26' },
    { id: 'css', name: 'CSS3', category: 'Frontend', accent: '#1572B6' },
    { id: 'js', name: 'JavaScript', category: 'Frontend', accent: '#F7DF1E' },
    { id: 'ts', name: 'TypeScript', category: 'Frontend', accent: '#3178C6' },
    { id: 'react', name: 'React', category: 'Frontend', accent: '#61DAFB' },
    { id: 'nextjs', name: 'Next.js', category: 'Frontend', accent: '#FFFFFF' },
    { id: 'tailwind', name: 'Tailwind CSS', category: 'Frontend', accent: '#06B6D4' },
    { id: 'python', name: 'Python', category: 'Backend & DB', accent: '#3776AB' },
    { id: 'fastapi', name: 'FastAPI', category: 'Backend & DB', accent: '#009688' },
    { id: 'nodejs', name: 'Node.js', category: 'Backend & DB', accent: '#339933' },
    { id: 'appwrite', name: 'Appwrite', category: 'Backend & DB', accent: '#FD366E' },
    { id: 'supabase', name: 'Supabase', category: 'Backend & DB', accent: '#3ECF8E' },
    { id: 'mongodb', name: 'MongoDB', category: 'Backend & DB', accent: '#47A248' },
    { id: 'sqlite', name: 'SQLite', category: 'Backend & DB', accent: '#60A5FA' },
    { id: 'git', name: 'Git', category: 'Tools', accent: '#F05032' },
    { id: 'github', name: 'GitHub', category: 'Tools', accent: '#E2E8F0' },
    { id: 'vscode', name: 'VS Code', category: 'Tools', accent: '#007ACC' },
  ],
  featuredBuilds: [
    {
      number: '01',
      title: 'BuiltByAmos CRM',
      description:
        'Partner onboarding, lead submissions, commission tracking and admin workflows.',
      stack: ['Next.js', 'TypeScript', 'Supabase'],
      url: 'https://github.com/BuiltByAmos-1801/BuiltByAmos_CRM',
    },
    {
      number: '02',
      title: 'AI Automation',
      description:
        'AI-assisted content generation with Telegram subscription and usage workflows.',
      stack: ['Python', 'FastAPI', 'SQLAlchemy'],
      url: 'https://github.com/BuiltByAmos-1801/AI-Automation',
    },
    {
      number: '03',
      title: 'Business Automation',
      description:
        'Backend workflows for lead collection, messaging, email and invoices.',
      stack: ['Python', 'FastAPI', 'SQLite'],
      url: 'https://github.com/BuiltByAmos-1801/Business_Automation_Tool',
    },
    {
      number: '04',
      title: 'FindMyDoor',
      description:
        'Rental marketplace prototype for property discovery and listings.',
      stack: ['React', 'TypeScript', 'Vite', 'Appwrite'],
      url: 'https://github.com/BuiltByAmos-1801/FindMyDoor-BuiltByAmos',
    },
    {
      number: '05',
      title: 'ShivamAutomobile',
      description:
        'Automobile workshop and spare-parts business web application.',
      stack: ['Next.js', 'TypeScript', 'MongoDB'],
      url: 'https://github.com/BuiltByAmos-1801/ShivamAutomobile',
    },
    {
      number: '06',
      title: 'Social Media Automation',
      description:
        'Telegram-led social media automation project and API experiments.',
      stack: ['Python', 'FastAPI', 'Telegram'],
      url: 'https://github.com/BuiltByAmos-1801/social-media-automation-bot',
    },
  ],
  currentDirection: [
    'Growing Built by Amos as a web and software development studio.',
    'Creating useful business tools with simple, subscription-friendly workflows.',
    'Exploring AI and automation to reduce repetitive work.',
    'Learning by shipping projects and improving from feedback.',
  ],
  widgets: {
    showProfileViews: true,
    showMetricsSvg: true,
    showGitHubStats: true,
    showStreakStats: true,
    showTrophies: true,
    showActivityGraph: true,
    showContributionSnake: true,
  },
};

export const EXTRA_TECH_OPTIONS: TechItem[] = [
  { id: 'docker', name: 'Docker', category: 'Tools', accent: '#2496ED' },
  { id: 'postgres', name: 'PostgreSQL', category: 'Backend & DB', accent: '#4169E1' },
  { id: 'prisma', name: 'Prisma', category: 'Backend & DB', accent: '#E2E8F0' },
  { id: 'firebase', name: 'Firebase', category: 'Backend & DB', accent: '#FFCA28' },
  { id: 'graphql', name: 'GraphQL', category: 'Backend & DB', accent: '#E10098' },
  { id: 'redis', name: 'Redis', category: 'Backend & DB', accent: '#DC382D' },
  { id: 'vercel', name: 'Vercel', category: 'Tools', accent: '#FFFFFF' },
  { id: 'figma', name: 'Figma', category: 'Tools', accent: '#F24E1E' },
  { id: 'linux', name: 'Linux', category: 'Tools', accent: '#FCC624' },
];

export const WORKFLOWS: WorkflowInfo[] = [
  {
    name: 'GitHub Metrics',
    file: '.github/workflows/metrics.yml',
    schedule: 'Daily at 00:23 UTC',
    summary:
      'Generates metrics.svg using lowlighter/metrics with achievements, languages, habits, isocalendar, and notable contributions.',
  },
  {
    name: 'Generate Snake Animation',
    file: '.github/workflows/snake.yml',
    schedule: 'Daily at 00:00 UTC',
    summary:
      'Generates dark contribution grid snake SVGs via Platane/snk/svg-only@v3 and publishes them to the output branch.',
  },
  {
    name: 'Profile Auto Update',
    file: '.github/workflows/update.yml',
    schedule: 'Weekly on Sunday 00:00 UTC',
    summary:
      'Runs periodic repository heartbeat checks for profile metrics and SVG synchronization.',
  },
];

export const LOCAL_SVG_ASSETS = [
  { title: 'Built by Amos Wordmark', path: '/images/built-by-amos-logo.svg', description: 'BA metallic gold & silver studio logo' },
  { title: 'Hero Banner', path: '/assets/banner.svg', description: 'Glassmorphic Built by Amos banner' },
  { title: 'Core Capabilities', path: '/assets/skills.svg', description: 'Animated capability bars (Frontend, Backend, UI/UX, AI)' },
  { title: 'Animated Avatar', path: '/avatar.svg', description: 'Triple-ring rotating neon avatar frame' },
  { title: 'Typing Banner', path: '/assets/typing.svg', description: 'Cycling role highlights SVG' },
  { title: 'Mesh Header', path: '/assets/header.svg', description: 'Animated cyber-mesh header nodes' },
  { title: 'Wave Footer', path: '/assets/footer.svg', description: 'Animated dual-wave footer banner' },
  { title: 'BBA Monogram', path: '/assets/logo.svg', description: 'Hexagon BBA studio emblem' },
];
