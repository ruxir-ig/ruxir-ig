export const profile = {
  name: 'Ruchir Kalokhe',
  first: 'Ruchir',
  last: 'Kalokhe',
  role: 'making stuff 🧑‍🍳',
  interests: 'interested in ML, AI eng, and OSS',
  github: 'https://github.com/ruxir-ig',
  linkedin: 'https://linkedin.com/in/ruchirkalokhe',
  twitter: 'https://x.com/ruchirkalokhe',
  location: 'Pune, India',
};

export interface RoleHighlightLink {
  label: string;
  href: string;
}

export interface RoleHighlight {
  label: string;
  prefix: string;
  links?: RoleHighlightLink[];
  suffix?: string;
}

export interface Role {
  org: string;
  orgHref?: string;
  title: string;
  period: string;
  summary: string;
  highlights?: RoleHighlight[];
}

export const experience: Role[] = [
  {
    org: 'In2peta',
    orgHref: 'https://in2peta.com/',
    title: 'Generative AI Engineering Intern',
    period: 'Dec 2025 – Oct 2026',
    summary: 'At In2peta, I built tools for running AI models and tracking what each request cost. I also built GrowthCrew’s lead finder and filtered out unrelated emails from its reply inbox.',
    highlights: [
      { label: 'GPU jobs', prefix: 'I built one API to submit and track GPU jobs across providers like Modal, Koyeb and RunPod, with support for adding or removing providers.' },
      { label: 'Billing', prefix: 'I corrected how we priced cached tokens and counted tokens in streamed responses. I also fixed a dashboard that stopped adding up usage after 100 records.' },
      { label: 'Lead search', prefix: 'I combined live search with a database of 10.6 million US business records and removed duplicate contacts. If either source went down, people could still use results from the other.', links: [
        { label: 'Live', href: 'https://growthcrew.in2peta.com' },
        { label: 'GitHub', href: 'https://github.com/In2Peta-hub/in2peta-growthcrew' },
      ] },
    ],
  },
];

export type ProjectLinkType = 'github' | 'live' | 'pypi' | 'docs' | 'other';

export interface ProjectLinkItem {
  label: string;
  url: string;
  type?: ProjectLinkType;
  hint?: string;
}

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  liveHref?: string;
  pypiHref?: string;
  links?: ProjectLinkItem[];
  tags: string[];
  description: string;
  highlights: string[];
  year: string;
  featured?: boolean;
}

export const projects: Project[] = [
  {
    id: 'hydrous',
    title: 'Hydrous',
    subtitle: 'Lets AI agents look up what was true on a given date',
    href: 'https://github.com/ruxir-ig/hydrous',
    tags: ['Python', 'TypeScript', 'MCP'],
    description: 'When a fact changes, Hydrous keeps the old version and records when it stopped applying. An agent can answer “Who owned this account last month?” even after a handover.',
    highlights: [
      'As-of retrieval, quality-gated extraction, and feedback-loop prevention',
      'Local SQLite, HydraDB OSS graph, or HydraDB cloud behind one interface',
      'Python and TypeScript SDKs, HTTP server, MCP, and a LongMemEval harness',
    ],
    year: '2026',
    featured: true,
  },
  {
    id: 'assetflow',
    title: 'AssetFlow',
    subtitle: 'Keeps two teams from booking the same equipment',
    href: 'https://github.com/ruxir-ig/AssetFlow',
    tags: ['React', 'Express', 'PostgreSQL'],
    description: 'Teams can reserve equipment, request repairs and track who has each item. The server checks for overlapping bookings before confirming a reservation.',
    highlights: [
      'Blocks double-allocation and overlapping bookings in the service layer',
      'Approval-driven maintenance, transfers, and audit consequences',
      'React and Express monorepo backed by PostgreSQL and Prisma',
    ],
    year: '2026',
    featured: true,
  },
  {
    id: 'auscult',
    title: 'Auscult',
    subtitle: 'Lets developers replay AI errors without saving patient names',
    href: 'https://github.com/ruxir-ig/auscult',
    pypiHref: 'https://pypi.org/project/auscult/',
    tags: ['Python', 'Presidio', 'spaCy'],
    description: 'Auscult replaces patient identifiers with consistent labels across prompts, replies and tool calls. If it can’t remove sensitive details, it skips the write.',
    highlights: [
      'Fail-closed capture so sanitizer failures never persist unsanitized text',
      'OpenAI, Anthropic, LangChain/LangGraph, and Codex CLI capture without changing the call path',
      'PHI eval harness under CI with replay, compare, export, and purge',
    ],
    year: '2026',
    featured: true,
  },
  {
    id: 'candis',
    title: 'Candis',
    subtitle: 'Ranks 100,000 candidate profiles in about 13 seconds on a CPU',
    href: 'https://github.com/ruxir-ig/candis',
    tags: ['Python', 'NumPy', 'Embeddings'],
    description: 'I tested whether stuffing a profile with keywords could fool the ranking. Keyword matching put 15 weak profiles in the top 100. Candis put none there.',
    highlights: [
      '15 injected weak profiles entered top-100 under keyword matching; 0 under Candis',
      'Pairwise LLM audit at 83.7% win rate; hand-qrel NDCG@10 0.93+',
      'Prompt-injection audit with 0 effect on final ranking',
    ],
    year: '2026',
    featured: true,
  },
  {
    id: 'tracelink',
    title: 'TraceLink',
    subtitle: 'Traces a faulty batch back to its suppliers and forward to customers',
    href: 'https://github.com/ruxir-ig/mccia-tracelink',
    liveHref: 'https://mccia-tracelink.onrender.com/',
    tags: ['FastAPI', 'React', 'Docker'],
    description: 'A factory team can start with a complaint, find the batch involved and see which other shipments used the same material. TraceLink imports over 40,000 rows in seconds.',
    highlights: [
      'Ingests 40k+ rows in seconds with SHA-256 duplicate detection',
      'Blast-radius and financial-exposure analysis in milliseconds',
      'Live on Render with CI and Firebase-authenticated dashboards',
    ],
    year: '2026',
    featured: true,
  },
  {
    id: 'dealflow',
    title: 'DealFlow360',
    subtitle: 'Helps sales teams take a quote from approval to payment',
    href: 'https://github.com/orion-catchers/dealflow',
    tags: ['Next.js', 'Prisma', 'PostgreSQL'],
    description: 'Our team built a shared workspace for quotes, orders and invoices. I fixed how the quoting tool picks prices for product variants and restricted actions by role.',
    highlights: [
      'Auth hardening: atomic reset-token claims, login rate limits, session purge, admin audit',
      'Role-based capability scoping across navigation, routes, setup, and catalog',
      'Fixed price-rule and variant-pricing resolution in the quotation engine',
    ],
    year: '2026',
  },
  {
    id: 'codex-firefox',
    title: 'Codex for Firefox',
    subtitle: 'Added Linux support for Firefox and Zen',
    href: 'https://github.com/SunkenInTime/codex-computer-use-firefox-zen/pull/16',
    links: [
      {
        label: 'Add-on',
        url: 'https://addons.mozilla.org/firefox/addon/codex-computer-use-for-zen/',
        type: 'other',
        hint: 'Firefox Add-ons',
      },
      {
        label: 'PR',
        url: 'https://github.com/SunkenInTime/codex-computer-use-firefox-zen/pull/16',
        type: 'other',
        hint: 'Merged pull request',
      },
    ],
    tags: ['TypeScript', 'Linux', 'Open source'],
    description: 'I added Linux x64 support to the installer and made it restore the previous setup if installation fails.',
    highlights: [
      'Linux x64 native-messaging bridge packaging and host discovery',
      'Install rollback that restores prior state on failure',
    ],
    year: '2026',
  },
  {
    id: 'musetalk',
    title: 'MuseTalk API',
    subtitle: 'Syncs lip movements in video to an audio track',
    href: 'https://github.com/ruxir-ig/MuseTalk-API',
    tags: ['FastAPI', 'CUDA', 'Docker'],
    description: 'I packaged MuseTalk as a GPU service and sped up the face enhancement step by about 1.8× on an RTX 4060.',
    highlights: [
      'Cut GFPGAN enhancement time by ~1.8× on RTX 4060',
      'Fixed OpenMMLab/MMPose and Docker build-isolation failures',
      'Image-driven inference with production health endpoints',
    ],
    year: '2025',
  },
  {
    id: 'sar',
    title: 'SAR Colorization',
    subtitle: 'Estimates terrain colors from grayscale radar images',
    href: 'https://github.com/ruxir-ig/SAR-Image-Colorization',
    tags: ['PyTorch', 'GANs'],
    description: 'I trained a model in PyTorch to generate a color view of terrain from radar data. The project placed in the top 25 in our internal Smart India Hackathon selection.',
    highlights: [
      'PyTorch GAN pipeline over remote-sensing input',
      'Focused on terrain reconstruction fidelity',
    ],
    year: '2025',
  },
  {
    id: 'nitch',
    title: 'nitch',
    subtitle: 'Shows Linux system details in the terminal',
    href: 'https://github.com/ruxir-ig/nitch',
    tags: ['Nim', 'Linux'],
    description: 'I maintain a fork that recognizes CachyOS and displays its logo and package count.',
    highlights: ['Maintainer; focused on speed and clarity'],
    year: '2025',
  },
];

export interface Post {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  body: string[];
}

export const posts: Post[] = [
  {
    slug: 'hello-world',
    title: 'Hello world',
    date: '2026-12-04',
    excerpt: 'Hello world, this is Ruchir. More to come soon...',
    body: ['Hello world, this is Ruchir. More to come soon...'],
  },
];

/** name, summary, GitHub path, status */
export const contributions = [
  ['Ardia', 'Proposed a fix for a stalled request that could block all new Linux notifications once 64 alerts were pending.', 'ardia-browser/ardia/pull/6686', 'PR #6686'],
  ['Codex for Firefox and Zen', 'Added Linux x64 support and tested the installer on a clean system.', 'SunkenInTime/codex-computer-use-firefox-zen/pull/16', 'Merged · #16'],
  ['ascii-view', 'Switched terminal images from eight colors to 24-bit RGB so gradients survive changes to the terminal theme.', 'gouwsxander/ascii-view/pull/5', 'Merged · #5'],
  ['DIQA', 'Implemented linear regression and stratified data splitting without scikit-learn. Older models still work with the new storage format.', 'aryamaddel/DIQA/pull/2', 'Merged · #2'],
  ['nitch', 'Added CachyOS detection, its logo and a count of installed packages.', 'ruxir-ig/nitch', 'Fork maintainer'],
];
